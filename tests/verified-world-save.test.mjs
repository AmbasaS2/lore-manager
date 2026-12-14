import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createVerifiedWorldSaver, sameLorebook } from '../verified-world-save.js';

function fixture() {
    const disk = new Map([['Book', { entries: { 0: { content: 'original', constant: true } }, stlo: { budget: 80 }, custom: { keep: true } }]]);
    const cache = new Map([['Book', structuredClone(disk.get('Book'))]]);
    const stats = { writes: 0, recovered: 0, committed: 0 };
    let saveMode = 'normal';
    const saver = createVerifiedWorldSaver({
        read: async name => { if (!disk.has(name)) throw Error('missing'); return structuredClone(disk.get(name)); },
        list: async () => [...disk.keys()],
        load: async name => structuredClone(cache.get(name) ?? disk.get(name)),
        cache,
        save: async (name, data, immediate) => {
            assert.equal(immediate, true);
            stats.writes++;
            cache.set(name, structuredClone(data)); // host optimistic cache
            if (saveMode === 'throw') throw Error('network error');
            if (saveMode === 'newer') { cache.set(name, { entries: { 9: { content: 'native pending' } } }); return; }
            if (saveMode !== 'silent') disk.set(name, structuredClone(data));
        },
        onCommitted: async () => { stats.committed++; },
        onRecovered: async () => { stats.recovered++; },
    });
    return { disk, cache, stats, saver, mode: value => { saveMode = value; } };
}
function injectionFixture(extra = {}, nexus = null) {
    const f = fixture();
    const data = f.disk.get('Book');
    Object.assign(data.entries[0], {
        uid: 0, key: ['one'], keysecondary: ['two'], selective: false, selectiveLogic: 2,
        position: 4, order: 321, vectorized: false, disable: false, ...extra,
    });
    data.entries[1] = { uid: 1, content: 'other', constant: true };
    data.originalData = { entries: [{ uid: 0, enabled: true, extensions: { custom: 42 } }] };
    f.cache.set('Book', structuredClone(data));
    const source = readFileSync(new URL('../index.js', import.meta.url), 'utf8');
    const save = new Function('verifiedWorldSaver', 'sameLorebook', 'withLibraryEditSync', 'withSlothLorebookWriteLane',
        'setWIOriginalDataValue', 'globalThis', 'world_info_position',
        source.slice(source.indexOf('function findLibraryEntry('), source.indexOf('async function withLibraryEditSync(')) +
        source.slice(source.indexOf('function matchesInjectionEntry('), source.indexOf('async function saveLibraryOriginal(')) +
        'return saveLibraryInjection;'
    )(f.saver, sameLorebook, (book, uid, fn) => fn(), (book, fn) => fn(), (world, uid, key, value) => {
        const target = world.originalData.entries.find(item => item.uid === uid);
        if (key === 'extensions.vectorized') target.extensions.vectorized = value;
        else target[key] = value;
    }, { STMBSlothBudget: { getRoles: () => ({ nexus }) } }, { atDepth: 4 });
    return { ...f, data, apply: (mode, view = data.entries[0]) => save('Book', view, mode) };
}
test('library activation tolerates only native noSave defaults and writes the original disk fields', async () => {
    const f = injectionFixture({ position: 0, role: 0 });
    const view = f.cache.get('Book').entries[0];
    Object.assign(view, { role: null, characterFilter: { isExclude: false, names: [], tags: [] } });
    await assert.rejects(f.saver.prepare('Book')); // unrelated save paths retain strict comparison
    const saved = (await f.apply('normal', view)).entries[0];
    assert.equal(saved.role, 0);
    assert.equal(Object.hasOwn(saved, 'characterFilter'), false);
    for (const edit of [{ role: null }, { characterFilter: { isExclude: false, names: ['Name'], tags: [] } }, { order: 42 }]) {
        const other = injectionFixture({ position: 4, role: 0 });
        Object.assign(other.cache.get('Book').entries[0], edit);
        await assert.rejects(other.apply('normal'));
        assert.equal(other.stats.writes, 0);
    }
});
test('library activation writes only native flags and matching import fields', async () => {
    const f = injectionFixture({ comment: 'Core Memory' });
    const expected = structuredClone(f.data);
    Object.assign(expected.entries[0], { constant: false, disable: true });
    Object.assign(expected.originalData.entries[0], { constant: false, enabled: false });
    expected.originalData.entries[0].extensions.vectorized = false;
    assert.deepEqual(await f.apply('disabled'), expected);
    assert.equal(f.stats.writes, 1);
    await assert.rejects(f.apply('vectorized'));
    assert.equal(f.stats.writes, 1);
});
test('library activation preserves manual Scene mode and recognizes linked Nexus by role', async () => {
    const f = injectionFixture({ STMB_slothSceneRecallApplied: 'constant' });
    const scene = (await f.apply('vectorized')).entries[0];
    assert.equal(scene.STMB_slothSceneRecallApplied, 'vector');
    assert.equal(scene.STMB_slothSceneRecallOverride, 'vector');
    const core = injectionFixture({ comment: 'Core Memory' }, 'Book');
    assert.equal((await core.apply('disabled')).entries[0].STMB_slothRecallMode, 'disabled');
    const npc = injectionFixture({ STMB_slothNexusKind: 'npc', disable: true, STMB_slothRecallMode: 'disabled' });
    assert.equal(Object.hasOwn((await npc.apply('normal')).entries[0], 'STMB_slothRecallMode'), false);
});
test('library activation rejects ambiguous UIDs and unconfirmed writes', async () => {
    const f = injectionFixture();
    f.data.entries[1].uid = f.cache.get('Book').entries[1].uid = 0;
    await assert.rejects(f.apply('normal'));
    assert.equal(f.stats.writes, 0);
    const failed = injectionFixture();
    failed.mode('silent');
    await assert.rejects(failed.apply('disabled'));
    assert.deepEqual(failed.cache.get('Book'), failed.data);
    assert.equal(failed.stats.committed, 0);
});
test('verified save preserves unrelated STLO and unknown fields; ordering of object keys is irrelevant', async () => {
    const f = fixture();
    assert.equal(sameLorebook({ a: 1, b: 2 }, { b: 2, a: 1 }), true);
    assert.equal(sameLorebook([1,2], [2,1]), false);
    const before = await f.saver.prepare('Book');
    const next = structuredClone(before);
    next.entries[0].content = 'edited';
    const saved = await f.saver.commit('Book', next, before);
    assert.deepEqual(saved, f.disk.get('Book'));
    assert.equal(saved.stlo.budget, 80);
    assert.equal(saved.custom.keep, true);
    assert.equal(f.stats.writes, 1);
    assert.equal(f.stats.committed, 1);
});
test('stale cached book, pending native edit and deleted book fail without writing', async () => {
    for (const change of ['disk', 'cache', 'deleted']) {
        const f = fixture();
        if (change === 'disk') f.disk.get('Book').stlo.budget = 100;
        if (change === 'cache') f.cache.get('Book').entries[0].content = 'unsaved';
        if (change === 'deleted') f.disk.delete('Book');
        await assert.rejects(f.saver.prepare('Book'));
        assert.equal(f.stats.writes, 0);
    }
});
test('change after preparation refuses to overwrite disk or pending native cache', async () => {
    for (const side of ['disk', 'cache']) {
        const f = fixture(), before = await f.saver.prepare('Book');
        const next = structuredClone(before);
        next.entries[0].constant = false;
        f[side].get('Book').stlo.budget = 200;
        await assert.rejects(f.saver.commit('Book', next, before));
        assert.equal(f[side].get('Book').stlo.budget, 200);
        assert.equal(f.stats.writes, 0);
    }
});
test('silent native save failure reconciles optimistic cache from verified disk; network error evicts only own cache', async () => {
    for (const mode of ['silent', 'throw', 'newer']) {
        const f = fixture(), before = await f.saver.prepare('Book');
        const next = structuredClone(before);
        next.entries[0].content = 'never persisted';
        f.mode(mode);
        await assert.rejects(f.saver.commit('Book', next, before));
        assert.deepEqual(f.disk.get('Book'), before);
        assert.equal(f.stats.committed, 0);
        if (mode === 'silent') { assert.deepEqual(f.cache.get('Book'), before); assert.equal(f.stats.recovered, 1); }
        if (mode === 'throw') assert.equal(f.cache.has('Book'), false);
        if (mode === 'newer') assert.equal(f.cache.get('Book').entries[9].content, 'native pending');
    }
});
test('restore copy cannot overwrite a name created after initial check', async () => {
    const f = fixture();
    const baseline = await f.saver.prepare('Copy', {create:true});
    assert.equal(baseline, null);
    f.disk.set('Copy', {entries:{1:{content:'newer'}}});
    await assert.rejects(f.saver.commit('Copy', {entries:{}}, baseline));
    assert.equal(f.stats.writes, 0);
    assert.equal(f.disk.get('Copy').entries[1].content, 'newer');
    const clean = await f.saver.prepare('New', {create:true});
    assert.deepEqual(await f.saver.commit('New', {entries:{0:{content:'backup'}}}, clean), f.disk.get('New'));
});
