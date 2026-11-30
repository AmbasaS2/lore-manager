import test from 'node:test';
import assert from 'node:assert/strict';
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
