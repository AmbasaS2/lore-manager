const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const { JSDOM } = require('jsdom');

const source = readFileSync(join(__dirname, '../index.js'), 'utf8');
const tick = () => new Promise(resolve => setImmediate(resolve));
const deferred = () => {
    let resolve;
    const promise = new Promise(done => { resolve = done; });
    return { promise, resolve };
};
const data = book => ({ entries: { 4: { uid: 4, order: 0, comment: book, content: 'Original in ' + book } } });

async function fixture(options = {}) {
    const { createStandaloneLibrary } = await import(pathToFileURL(join(__dirname, '../library-shelf.js')).href);
    const dom = new JSDOM('<body></body>', { url: 'http://localhost', pretendToBeVisual: true });
    dom.window.confirm = () => true;
    const metrics = { lists: 0, links: 0, books: [], translations: [] };
    const library = createStandaloneLibrary({
        document: dom.window.document,
        listBooks: () => { metrics.lists++; return ['A', 'B', 'C']; },
        linkedBooks: () => { metrics.links++; return null; },
        loadBook: async book => { metrics.books.push(book); return options.loadBook ? options.loadBook(book) : data(book); },
        loadTranslations: async book => { metrics.translations.push(book); },
        translationFor: () => ({}),
        getTheme: () => 'mac',
        getType: () => 'general',
        ...options.callbacks,
    });
    const query = selector => dom.window.document.querySelector(selector);
    const click = action => {
        const button = query('[data-action="' + action + '"]');
        assert.ok(button, action);
        button.click();
    };
    return { library, query, click, metrics, window: dom.window, finish() { library.close({ force: true }); dom.window.close(); } };
}

test('closed startup keeps standalone code, translation files and token cache off the critical path', () => {
    const getFunction = name => source.match(new RegExp('^(?:async )?function ' + name + '\\([^]*?^}', 'm'))?.[0];
    assert.doesNotMatch(source, /^import[^\r\n]+['"]\.\/library-shelf\.js['"]/m);
    assert.match(getFunction('loadStandaloneLibrary'), /import\('\.\/library-shelf\.js'\)/);
    assert.match(getFunction('restoreStandaloneLibraryAfterReload'), /if \(!readLibrarySessionPosition\(document\).*return/);
    assert.doesNotMatch(getFunction('init'), /translationFiles\.start|loadTranslationBook|loadPersistedTokenCache|createWorkspace/);
});

test('silent default filter and deferred named filter preserve the host update boundary', () => {
    const text = source.match(/^function installEntryStateFilter\([^]*?^}/m)[0];
    const run = new Function('worldInfoFilter', 'getSettings', 'state', 'ENTRY_STATE_FILTER', text + '\nreturn installEntryStateFilter;');
    const calls = [];
    let preference = 'all';
    const state = { editorUiSuspended: true };
    const worldInfoFilter = { filterFunctions: {}, setFilterData: (...args) => calls.push(args) };
    const install = run(worldInfoFilter, () => ({ entryFilter: preference }), state, 'activation');
    install();
    assert.deepEqual(calls, [['activation', 'all', true]]);
    preference = 'constant';
    install();
    assert.equal(state.editorFilterNeedsHydration, true);
    assert.equal(calls.length, 1);
    state.editorUiSuspended = false;
    install();
    assert.equal(state.editorFilterNeedsHydration, false);
    assert.deepEqual(calls[1], ['activation', 'constant', false]);
});

test('minimizing a submitted search cancels its remaining reads and avoids refreshing the hidden shelf', async () => {
    const first = deferred();
    const f = await fixture({ loadBook: book => book === 'A' ? first.promise : data(book) });
    try {
        f.library.refreshShelfContext();
        assert.equal(f.metrics.lists, 0);
        f.library.open();
        assert.equal(f.metrics.lists, 1);
        assert.deepEqual(f.metrics.books, []);
        f.click('shelf-search-toggle');
        const input = f.query('#slb-library-shelf-search');
        input.value = 'original';
        input.dispatchEvent(new f.window.InputEvent('input', { bubbles: true }));
        assert.deepEqual(f.metrics.books, []);
        f.click('shelf-search-toggle');
        assert.deepEqual(f.metrics.books, ['A']);
        f.click('minimize');
        f.library.refreshShelfContext();
        assert.equal(f.metrics.lists, 1);
        assert.equal(f.library.isShelfVisible(), false);
        first.resolve(data('A'));
        await tick();
        assert.deepEqual(f.metrics.books, ['A']);
        assert.deepEqual(f.metrics.translations, ['A']);
        f.click('restore');
        assert.equal(f.library.isShelfVisible(), true);
        assert.equal(f.query('.slb-library-global-panel'), null);
    } finally { f.finish(); }
});

test('a translation finishing during minimize updates only the restored reader', async () => {
    const pending = deferred();
    let translated = false;
    const writes = [];
    const f = await fixture({ callbacks: {
        translationFor: () => ({ text: translated ? 'Saved translation' : '' }),
        translateOne: async (book, entry) => {
            writes.push([book, entry.uid]);
            await pending.promise;
            translated = true;
        },
    } });
    try {
        assert.equal(await f.library.openEntry('A', 4), true);
        const original = f.query('.slb-library-detail');
        f.click('translate');
        f.click('minimize');
        pending.resolve();
        await tick();
        assert.deepEqual(writes, [['A', 4]]);
        assert.equal(f.query('.slb-library-detail'), original);
        f.click('restore');
        assert.match(f.query('.slb-library-reading').textContent, /Saved translation/);
    } finally { f.finish(); }
});

test('an old write cannot redraw a new reader that reuses the same UID', async () => {
    const pending = deferred();
    const writes = [];
    const f = await fixture({ callbacks: {
        saveContent: async (book, uid, before, after) => {
            writes.push([book, uid, before, after]);
            await pending.promise;
            const fresh = data(book);
            fresh.entries[uid].content = after;
            return fresh;
        },
    } });
    try {
        assert.equal(await f.library.openEntry('A', 4), true);
        f.click('edit');
        f.query('.slb-library-editor-text').value = 'New content for A';
        f.click('save-edit');
        f.library.close({ force: true });
        assert.equal(await f.library.openEntry('B', 4), true);
        const newer = f.query('.slb-library-detail');
        pending.resolve();
        await tick();
        assert.deepEqual(writes, [['A', '4', 'Original in A', 'New content for A']]);
        assert.equal(f.query('.slb-library-detail'), newer);
        assert.match(newer.textContent, /Original in B/);
    } finally { f.finish(); }
});

test('saving one original entry patches its mounted row without rebuilding the reader', async () => {
    const f = await fixture({ callbacks: {
        saveContent: async (book, uid, before, after) => {
            const fresh = data(book);
            assert.equal(fresh.entries[uid].content, before);
            fresh.entries[uid].content = after;
            return fresh;
        },
    } });
    try {
        assert.equal(await f.library.openEntry('A', 4), true);
        const frame = f.query('.slb-library-reader-frame');
        f.click('edit');
        f.query('.slb-library-editor-text').value = 'Updated source';
        f.click('save-edit');
        await tick();
        assert.equal(f.query('.slb-library-reader-frame'), frame);
        assert.equal(f.query('.slb-library-editor-text'), null);
        assert.match(f.query('.slb-library-reading').textContent, /Updated source/);
    } finally { f.finish(); }
});
