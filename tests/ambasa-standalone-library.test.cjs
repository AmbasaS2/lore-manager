
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const productionURL = pathToFileURL(join(__dirname, '..', 'library-shelf.js')).href;
const css = readFileSync(join(__dirname, '..', 'library-shelf.css'), 'utf8');
const index = readFileSync(join(__dirname, '..', 'index.js'), 'utf8');

async function production() { return import(productionURL); }
function data(count = 3) {
    const entries = {};
    for (let i = 0; i < count; i++) {
        entries[i] = {
            uid: i, displayIndex: i,
            comment: (i === 0 ? '2024/06/10 · ' : '') + (i === 1 ? 'Dana Dawson' : 'Event ' + i),
            content: 'Original line ' + i + '\nImportant details about entry ' + i,
            key: ['keyword' + i], constant: i === 0,
            probability: 60 + i, excludeRecursion: true, preventRecursion: false,
        };
    }
    return { entries };
}
function fixture({ count = 3, linked = new Set(['Memory Peter', 'Cody Core']), type = 'general', translate = true, autoOnOpen = false, memoryView = 'page', getEntryTokenCount = null } = {}) {
    const dom = new JSDOM('<html><head></head><body><div id="WorldInfo"><div id="world_popup_entries_list"></div></div></body></html>',
        { runScripts: 'outside-only', pretendToBeVisual: true });
    const w = dom.window;
    w.confirm = () => true;
    const types = { 'Memory Peter': type, 'Cody Core': 'world', 'Cody Locations': 'people' };
    const books = ['Memory Peter', 'Cody Core', 'Cody Locations'];
    const calls = { loaded: [], translations: [], sources: [], savedTranslations: [], ai: [], auto: [], advanced: [], notify: [] };
    const records = new Map();
    const tagsByBook = {};
    const tagSaves = [];
    const entriesByBook = Object.fromEntries(books.map(name => [name, data(count)]));
    if (translate) records.set('Memory Peter:0', { text: '한국어 번역 첫째', title: '번역 제목 0', stale: false });
    let lib;
    let linkedOnly = true;
    return { dom, w, calls, books, types, records, entriesByBook, tagsByBook, tagSaves,
        async build() {
            const { createStandaloneLibrary } = await production();
            lib = createStandaloneLibrary({
                document: w.document,
                getEntryTokenCount,
                listBooks: () => books,
                linkedBooks: () => linked,
                loadBook: async name => {
                    calls.loaded.push(name);
                    return structuredClone(entriesByBook[name]);
                },
                saveContent: async (name, uid, prev, next) => {
                    calls.sources.push({ name, uid, prev, next });
                    const target = entriesByBook[name].entries[uid];
                    if (target.content !== prev) throw Error('concurrent edit');
                    target.content = next;
                    return structuredClone(entriesByBook[name]);
                },
                loadTranslations: async name => { calls.translations.push(name); },
                translationFor: (name, item) => records.get(name + ':' + item.uid)
                    || { text: '', pair: { sourceLanguage: 'English', translationLanguage: 'Korean' } },
                translateOne: async (name, item) => {
                    calls.ai.push([name, item.uid]);
                    records.set(name + ':' + item.uid, { text: '새 번역 내용', title: '새 번역 제목', key: '번역 키워드' });
                },
                autoTranslateOne: autoOnOpen ? async (name,item,{stillCurrent,allowSave}) => {
                    if (!stillCurrent() || records.get(name+':'+item.uid)?.text) return false;
                    calls.auto.push([name,item.uid]);
                    if (!allowSave()) return false;
                    records.set(name+':'+item.uid,{text:'자동 번역 '+item.uid,title:'자동 제목 '+item.uid});
                    return true;
                } : null,
                getMemoryView: () => memoryView,
                saveTranslation: async (name, item, next, old) => {
                    calls.savedTranslations.push([name, item.uid, next, old]);
                    if ((records.get(name + ':' + item.uid)?.text || '') !== old) throw Error('translation conflict');
                    records.set(name + ':' + item.uid, { text: next });
                },
                openAdvanced: (name, uid) => { calls.advanced.push([name, uid]); },
                getType: name => types[name] || 'general',
                setType: (name, value) => { types[name] = value; },
                getTags: name => tagsByBook[name] || [],
                setTags: async (name, tags) => { tagsByBook[name] = tags; tagSaves.push({name,tags}); },
                getTheme: () => 'antique',
                getLinkedOnly: () => linkedOnly,
                setLinkedOnly: async enabled => { linkedOnly = enabled; },
                notify: (message, tone) => calls.notify.push([message, tone]),
            });
            return lib;
        },
        click(selector, index = 0) {
            const target = w.document.querySelectorAll(selector)[index];
            assert.ok(target, 'missing ' + selector + ' #' + index);
            target.click();
        },
        get(libInstance) {
            return libInstance || lib;
        },
        async load(name = 'Memory Peter') {
            this.click('[data-action="select-book"][data-book="' + name + '"]');
            await new Promise(resolve => setImmediate(resolve));
            await new Promise(resolve => setImmediate(resolve));
        }
    };
}

test('uses numeric Order rather than editor displayIndex without mutating the source', async () => {
    const { orderedLoreEntries, uniqueLibraryBooks, LIBRARY_BOOK_TYPES } = await production();
    const mixed = data();
    mixed.entries[0].displayIndex = 10;
    mixed.entries[1].displayIndex = 30;
    mixed.entries[2].displayIndex = 20;
    mixed.entries[0].order = 30;
    mixed.entries[1].order = '10';
    mixed.entries[2].order = 20;
    const original = JSON.stringify(mixed);
    assert.deepEqual(orderedLoreEntries(mixed).map(x => x.uid), [1, 2, 0]);
    assert.equal(JSON.stringify(mixed), original);
    assert.deepEqual(orderedLoreEntries({ entries: { 0: { uid: 0, content: 'a' }, 1: { uid: 1, content: 'b' } } }).map(x => x.uid), [0, 1]);
    assert.equal(Object.keys(LIBRARY_BOOK_TYPES).length, 4);
    assert.deepEqual(uniqueLibraryBooks(['A', 'A', 'B'], new Set(['A'])), [
        { name: 'A', linked: true }, { name: 'B', linked: false }
    ]);
});

test('numeric Order sorts mixed, equal and invalid values consistently, including reversed display indices', async () => {
    const { orderedLoreEntries } = await production();
    const values = [undefined, '10', null, -2, 10, '', 0, 'bad', 2, false];
    const mixed = { entries: Object.fromEntries(values.map((order, uid) => [
        uid, { uid, order, displayIndex: 100 - uid, content: 'Entry ' + uid },
    ])) };
    const before = JSON.stringify(mixed);
    assert.deepEqual(orderedLoreEntries(mixed).map(x => x.uid), [3, 6, 8, 1, 4, 0, 2, 5, 7, 9]);
    assert.equal(JSON.stringify(mixed), before);
    const memory = { entries: Object.fromEntries(Array.from({ length: 56 }, (_, i) => [
        i, { uid: i, order: i + 1, displayIndex: i < 32 ? i + 1 : 115 - i, content: 'Memory ' + i },
    ])) };
    const expected = Array.from({ length: 56 }, (_, i) => i + 1);
    assert.deepEqual(orderedLoreEntries(memory).map(x => x.order), expected);
    assert.deepEqual(orderedLoreEntries(memory).reverse().map(x => x.order), expected.slice().reverse());
});

test('start screen shows linked lorebooks only, with explicit all-books option; no automatic loading or AI', async () => {
    const f = fixture();
    try {
        const lib = await f.build();
        lib.open();
        assert.equal(f.w.document.querySelectorAll('.slb-library-book-spine').length, 2);
        assert.equal(f.calls.loaded.length, 0);
        assert.equal(f.calls.ai.length, 0);
        const linkedCheck = f.w.document.querySelector('#slb-library-linked-only');
        assert.ok(linkedCheck.checked);
        linkedCheck.checked = false;
        linkedCheck.dispatchEvent(new f.w.Event('change', { bubbles: true }));
        await new Promise(resolve => setImmediate(resolve));
        assert.equal(f.w.document.querySelectorAll('.slb-library-book-spine').length, 3);
        await f.load('Cody Locations');
        assert.deepEqual(f.calls.loaded, ['Cody Locations']);
        assert.deepEqual(f.calls.translations, ['Cody Locations']);
        assert.equal(f.w.document.querySelector('#slb-library-overlay').dataset.theme, 'antique');
        assert.equal(f.w.document.querySelector('#slb-library-book-type').value, 'people');
    } finally { f.dom.window.close(); }
});

test('catalog applies its language control to bounded excerpts and opens one detail with navigation', async () => {
    const f = fixture();
    try {
        const lib = await f.build();
        lib.open();
        await f.load();
        assert.equal(f.w.document.querySelectorAll('.slb-library-catalog-card').length, 3);
        assert.equal(f.w.document.querySelectorAll('.slb-library-detail').length, 0);
        assert.match(f.w.document.querySelector('.slb-library-list-pages').getAttribute('aria-label'),/3개 항목/);
        assert.equal(f.w.document.querySelector('.slb-library-catalog-card p'), null, 'excerpt does not add arbitrary prose markup');
        assert.ok(f.w.document.querySelector('.slb-library-card-excerpt'), 'v72 real source excerpt appears on catalog card');
        const firstCard=f.w.document.querySelector('.slb-library-catalog-card');
        assert.equal(firstCard.querySelector('strong').textContent, '번역 제목 0');
        assert.match(firstCard.querySelector('.slb-library-card-excerpt').textContent, /한국어 번역 첫째/);
        f.click('[data-action="book-language"]');
        assert.match(f.w.document.querySelector('.slb-library-card-excerpt').textContent, /Original line 0/);
        f.click('[data-action="book-language"]');
        f.click('[data-action="entry"][data-uid="0"]');
        assert.equal(f.w.document.querySelectorAll('.slb-library-catalog-card').length, 3,
            'the card directory remains above the selected record');
        assert.equal(f.w.document.querySelectorAll('.slb-library-detail').length, 1);
        assert.equal(f.w.document.querySelector('.slb-library-catalog-position').textContent, '01 / 03');
        assert.match(f.w.document.querySelector('.slb-library-prose').textContent, /한국어 번역 첫째/);
        assert.equal(f.w.document.querySelectorAll('[data-action="both"]').length, 0);
        f.click('[data-action="book-language"]');
        assert.match(f.w.document.querySelector('.slb-library-prose').textContent, /Original line 0/);
        f.click('[data-action="catalog-next"]');
        assert.equal(f.w.document.querySelector('.slb-library-catalog-position').textContent, '02 / 03');
        f.click('[data-action="catalog-prev"]');
        assert.equal(f.w.document.querySelector('.slb-library-catalog-position').textContent, '01 / 03');
        f.click('[data-action="catalog-back"]');
        assert.equal(f.w.document.querySelectorAll('.slb-library-catalog-card').length, 3);
        assert.equal(f.w.document.querySelectorAll('.slb-library-detail').length, 0);
    } finally { f.dom.window.close(); }
});

test('diary selects records from its index and pages two at a time without 240 DOM pages', async () => {
    const f = fixture({ count: 240, type: 'memory' });
    try {
        const lib = await f.build();
        lib.open();
        await f.load();
        assert.equal(f.w.document.querySelectorAll('.slb-library-diary-page').length, 2);
        assert.match(f.w.document.querySelector('.slb-library-diary-date').textContent, /2024-06-10/);
        assert.equal(f.w.document.querySelector('#slb-library-diary-select'), null);
        assert.equal(f.w.document.querySelectorAll('[data-action="diary-entry"]').length, 5);
        f.click('[data-action="diary-next"]');
        assert.equal(f.w.document.querySelectorAll('.slb-library-diary-page').length, 2);
        assert.equal(f.w.document.querySelector('.slb-library-diary-page').dataset.uid, '2');
        assert.equal(f.w.document.querySelector('[data-action="diary-entry"][data-index="2"]').classList.contains('is-selected'), true);
        assert.equal(f.calls.ai.length, 0, 'rendering memory never runs the AI');
        assert.equal(f.w.document.querySelectorAll('[data-slb-editor-pending]').length, 0);
    } finally { f.dom.window.close(); }
});

test('world encyclopedia opens first reference; contacts open names only until chosen', async () => {
    const f = fixture({ linked: null });
    try {
        const lib = await f.build();
        lib.open();
        await f.load('Cody Core');
        assert.equal(f.w.document.querySelector('#slb-library-overlay .slb-library-body').dataset.type, 'world');
        assert.equal(f.w.document.querySelectorAll('.slb-library-index-item').length, 3);
        assert.equal(f.w.document.querySelector('.slb-library-detail-world').dataset.uid, '0');
        f.click('[data-action="entry"][data-uid="2"]');
        assert.equal(f.w.document.querySelector('.slb-library-detail-world').dataset.uid, '2');
        f.click('[data-action="books"]');
        await f.load('Cody Locations');
        assert.equal(f.w.document.querySelector('#slb-library-overlay .slb-library-body').dataset.type, 'people');
        assert.equal(f.w.document.querySelector('.slb-library-detail-people'), null);
        assert.equal(f.w.document.querySelectorAll('.slb-library-person-row').length, 3);
        f.click('[data-action="entry"][data-uid="1"]');
        assert.equal(f.w.document.querySelector('.slb-library-detail-people h3').textContent, 'Dana Dawson');
        assert.ok(f.w.document.querySelector('.slb-library-avatar'), 'contacts use an initial when no portrait exists');
    } finally { f.dom.window.close(); }
});

test('per-book type setting is independent of world entry data and has all four choices', async () => {
    const f = fixture();
    try {
        const lib = await f.build();
        const snapshot = JSON.stringify(f.entriesByBook['Memory Peter']);
        lib.open();
        await f.load();
        const select = f.w.document.querySelector('#slb-library-book-type');
        assert.equal(select.options.length, 4);
        select.value = 'people';
        select.dispatchEvent(new f.w.Event('change', { bubbles: true }));
        assert.equal(f.types['Memory Peter'], 'people');
        assert.equal(JSON.stringify(f.entriesByBook['Memory Peter']), snapshot);
        assert.equal(f.calls.sources.length, 0);
        assert.equal(f.calls.savedTranslations.length, 0);
    } finally { f.dom.window.close(); }
});

test('source edit saves only after explicit button, preserves original activation attributes', async () => {
    const f = fixture();
    try {
        const lib = await f.build();
        lib.open();
        await f.load();
        f.click('[data-action="entry"][data-uid="0"]');
        f.click('[data-action="book-language"]');
        f.click('[data-action="edit"]');
        const area = f.w.document.querySelector('.slb-library-editor-text');
        assert.ok(area);
        area.value = 'New content';
        area.dispatchEvent(new f.w.Event('input', { bubbles: true }));
        assert.equal(f.calls.sources.length, 0, 'input alone never saves');
        f.click('[data-action="save-edit"]');
        await new Promise(resolve => setImmediate(resolve));
        assert.equal(f.calls.sources.length, 1);
        assert.equal(f.entriesByBook['Memory Peter'].entries[0].content, 'New content');
        assert.equal(f.entriesByBook['Memory Peter'].entries[0].probability, 60);
        assert.equal(f.entriesByBook['Memory Peter'].entries[0].excludeRecursion, true);
        assert.equal(f.entriesByBook['Memory Peter'].entries[0].constant, true);
    } finally { f.dom.window.close(); }
});

test('unsaved editing asks before closing; cancel stays in modal and preserves text', async () => {
    const f = fixture();
    try {
        const lib = await f.build();
        lib.open();
        await f.load();
        f.click('[data-action="entry"][data-uid="1"]');
        f.click('[data-action="edit"]');
        const area = f.w.document.querySelector('.slb-library-editor-text');
        area.value = 'not saved';
        f.w.confirm = () => { throw Error('Browser confirmation must not be used'); };
        f.click('[data-action="close"]');
        assert.ok(f.w.document.querySelector('.slb-library-shell .slb-library-confirm-dialog'));
        f.click('[data-action="confirm-cancel"]');
        await new Promise(resolve=>setImmediate(resolve));
        assert.equal(lib.isOpen(), true);
        assert.equal(f.w.document.querySelector('.slb-library-editor-text').value, 'not saved');
        f.click('[data-action="close"]');
        f.click('[data-action="confirm-accept"]');
        await new Promise(resolve=>setImmediate(resolve));
        assert.equal(lib.isOpen(), false);
        assert.equal(f.calls.sources.length, 0);
    } finally { f.dom.window.close(); }
});

test('manual translation edit never saves the source and passes the previous text for conflict checking', async () => {
    const f = fixture();
    try {
        const lib = await f.build();
        lib.open();
        await f.load();
        f.click('[data-action="entry"][data-uid="0"]');
        f.click('[data-action="edit"]');
        f.w.document.querySelector('.slb-library-editor-text').value = '새로 쓴 번역';
        f.click('[data-action="save-edit"]');
        await new Promise(resolve => setImmediate(resolve));
        assert.deepEqual(f.calls.savedTranslations, [['Memory Peter', 0, '새로 쓴 번역', '한국어 번역 첫째']]);
        assert.equal(f.calls.sources.length, 0);
        assert.equal(f.records.get('Memory Peter:0').text, '새로 쓴 번역');
    } finally { f.dom.window.close(); }
});

test('explicit single-entry AI action starts once, with no external confirmation', async () => {
    const f = fixture();
    try {
        const lib = await f.build();
        lib.open();
        await f.load();
        f.click('[data-action="entry"][data-uid="2"]');
        f.w.confirm = () => { throw Error('No native browser confirmation'); };
        f.click('[data-action="translate"]');
        assert.equal(f.w.document.querySelector('.slb-library-confirm-dialog'),null);
        f.click('[data-action="translate"]');
        await new Promise(resolve => setImmediate(resolve));
        assert.deepEqual(f.calls.ai, [['Memory Peter', 2]]);
        assert.equal(f.calls.notify.filter(([message,tone])=>message==='AI 번역 중…'&&tone==='progress').length,1);
        assert.match(f.w.document.querySelector('.slb-library-detail .slb-library-prose').textContent, /새 번역 내용/);
    } finally { f.dom.window.close(); }
});

test('advanced settings deep link leaves the modal and targets the exact original UID', async () => {
    const f = fixture();
    try {
        const lib = await f.build();
        lib.open();
        await f.load();
        f.click('[data-action="entry"][data-uid="2"]');
        f.click('[data-action="advanced"]');
        assert.equal(lib.isOpen(), false);
        assert.deepEqual(f.calls.advanced, [['Memory Peter', '2']]);
    } finally { f.dom.window.close(); }
});

test('untrusted lorebook text stays literal; modal does not inject markup or run HTML', async () => {
    const f = fixture();
    f.entriesByBook['Memory Peter'].entries[0].comment = '<img src=x onerror=alert(1)>';
    f.entriesByBook['Memory Peter'].entries[0].content = '<script>window.infected=true</script>';
    try {
        const lib = await f.build();
        lib.open();
        await f.load();
        f.click('[data-action="entry"][data-uid="0"]');
        assert.equal(f.w.document.querySelector('#slb-library-overlay img'), null);
        assert.equal(f.w.document.querySelector('#slb-library-overlay script'), null);
        f.click('[data-action="book-language"]');
        assert.match(f.w.document.querySelector('.slb-library-prose').textContent, /<script>/);
    } finally { f.dom.window.close(); }
});

test('library CSS is isolated, enforces mobile fullscreen and removes dual reading view', () => {
    assert.match(css, /#slb-library-overlay .slb-library-shell\s*\{/);
    assert.match(css, /height:\s*100dvh/);
    assert.doesNotMatch(css, /slb-library-split/);
    assert.match(css, /@media \(max-width:\s*760px\)/);
    assert.doesNotMatch(css, /#WorldInfo/);
    assert.match(index, /new URL\('\.\/library-shelf\.css', import\.meta\.url\)/);
    assert.match(index, /getSettings\(\)\.managerMode === 'native'/);
});

test('translation with no saved record can be created manually with no paid AI call', async () => {
    const f = fixture({ translate: false });
    try {
        const lib = await f.build();
        lib.open();
        await f.load();
        f.click('[data-action="entry"][data-uid="2"]');
        assert.match(f.w.document.querySelector('.slb-library-prose').textContent, /Original line 2/,
            'missing translation defaults to the original rather than a blank page');
        f.click('[data-action="book-language"]');
        f.click('[data-action="book-language"]');
        assert.equal(f.w.document.querySelector('.slb-library-confirm-dialog'), null);
        assert.match(f.w.document.querySelector('.slb-library-prose').textContent, /Original line 2/);
        assert.equal(f.calls.ai.length, 0);
        f.click('[data-action="edit-translation"]');
        const input = f.w.document.querySelector('.slb-library-editor-text');
        assert.equal(input.value, '');
        input.value = '수동 번역 내용';
        assert.equal(f.calls.ai.length, 0);
        assert.equal(f.calls.savedTranslations.length, 0);
        f.click('[data-action="save-edit"]');
        await new Promise(resolve => setImmediate(resolve));
        assert.equal(f.records.get('Memory Peter:2')?.text, '수동 번역 내용');
        assert.equal(f.calls.ai.length, 0);
        assert.equal(f.calls.sources.length, 0);
    } finally { f.dom.window.close(); }
});

test('old asynchronous book response cannot replace a newly selected book or corrupt its entries', async () => {
    const f = fixture({ linked: null });
    const lib = await f.build();
    try {
        let resolveSlow;
        const original = f.entriesByBook['Memory Peter'];
        // Rebuild the fixture with a slow first response by replacing its
        // underlying book object after creating a second library instance.
        const { createStandaloneLibrary } = await production();
        const delays = [];
        const standalone = createStandaloneLibrary({
            document: f.w.document,
            listBooks: () => f.books,
            linkedBooks: () => null,
            loadBook: book => {
                if (book === 'Memory Peter') return new Promise(resolve => { resolveSlow = resolve; });
                return Promise.resolve(f.entriesByBook[book]);
            },
            loadTranslations: async () => {},
            translationFor: () => ({ text: '' }),
            saveContent: async () => {},
            saveTranslation: async () => {},
            translateOne: async () => {},
            openAdvanced: () => {},
            getType: book => f.types[book],
            setType: () => {},
            getTheme: () => 'antique',
            notify: () => {},
        });
        standalone.open();
        f.click('[data-action="select-book"][data-book="Memory Peter"]');
        f.click('[data-action="books"]');
        f.click('[data-action="select-book"][data-book="Cody Core"]');
        await new Promise(resolve => setImmediate(resolve));
        resolveSlow(original);
        await new Promise(resolve => setImmediate(resolve));
        assert.equal(f.w.document.querySelector('.slb-library-current').textContent, 'Cody Core');
        assert.equal(f.w.document.querySelector('.slb-library-body').dataset.type, 'world');
        assert.equal(f.w.document.querySelectorAll('.slb-library-index-item').length, 3);
        assert.equal(delays.length, 0);
    } finally { f.dom.window.close(); }
});

test('diary book language switches all records; missing translation falls back without AI', async () => {
    const f = fixture({ count: 3, type: 'memory' });
    try {
        const lib = await f.build();
        lib.open();
        await f.load();
        const pages = [...f.w.document.querySelectorAll('.slb-library-diary-page')];
        assert.equal(pages.length, 2);
        assert.equal(pages[0].querySelector('.slb-library-reading').dataset.readView, 'translated');
        assert.equal(pages[1].querySelector('.slb-library-reading').dataset.readView, 'source');
        f.click('[data-action="book-language"]');
        let updated = [...f.w.document.querySelectorAll('.slb-library-diary-page')];
        assert.equal(updated[0].querySelector('.slb-library-reading').dataset.readView, 'source');
        assert.equal(updated[1].querySelector('.slb-library-reading').dataset.readView, 'source');
        f.click('[data-action="book-language"]');
        assert.equal(updated[0].querySelector('.slb-library-reading').dataset.readView, 'translated');
        assert.equal(updated[1].querySelector('.slb-library-reading').dataset.readView, 'source');
        assert.equal(f.w.document.querySelector('.slb-library-confirm-dialog'), null);
        assert.equal(f.calls.ai.length, 0);
        assert.equal(f.w.document.querySelectorAll('[data-action="toggle-view"]').length, 0);
        f.click('[data-action="translate"][data-uid="1"]');
        await new Promise(resolve => setImmediate(resolve));
        updated = [...f.w.document.querySelectorAll('.slb-library-diary-page')];
        assert.equal(updated[0].querySelector('.slb-library-reading').dataset.readView, 'translated');
        assert.equal(updated[1].querySelector('.slb-library-reading').dataset.readView, 'translated');
        assert.equal(f.w.document.querySelectorAll('[data-action="both"]').length, 0);
        assert.deepEqual(f.calls.ai, [['Memory Peter', 1]]);
    } finally { f.dom.window.close(); }
});

test('bookshelf displays physical spines, no source file requests before selection, and original book order', async () => {
    const f=fixture({linked:null});
    try{
        const lib=await f.build();
        lib.open();
        const spines=[...f.w.document.querySelectorAll('.slb-library-book-spine')];
        assert.equal(spines.length,3);
        assert.deepEqual(spines.map(item=>item.dataset.book),f.books);
        assert.equal(spines[0].getAttribute('title'),'Memory Peter');
        assert.equal(spines[0].getAttribute('aria-label'),'Memory Peter · 로어북 열기');
        assert.deepEqual(f.calls.loaded,[]);
        assert.deepEqual(f.calls.translations,[]);
        assert.deepEqual(f.calls.ai,[]);
        assert.deepEqual(f.calls.sources,[]);
        f.click('[data-action="select-book"][data-book="Memory Peter"]');
        await new Promise(resolve=>setImmediate(resolve));
        assert.deepEqual(f.calls.loaded,['Memory Peter']);
    }finally{f.dom.window.close()}
});

test('one book can belong to multiple tag shelves, filtering uses settings metadata only', async()=>{
    const f=fixture({linked:null});
    try{
        f.tagsByBook['Memory Peter']=['기억','마법 세계'];
        f.tagsByBook['Cody Core']=['마법 세계'];
        const lib=await f.build();lib.open();
        assert.equal(f.w.document.querySelectorAll('.slb-library-book-spine').length,3);
        const tagChoice=f.w.document.querySelector('#slb-library-shelf-tag-select');
        tagChoice.value='tag:기억';
        tagChoice.dispatchEvent(new f.w.Event('change',{bubbles:true}));
        assert.deepEqual([...f.w.document.querySelectorAll('.slb-library-book-spine')].map(b=>b.dataset.book),['Memory Peter']);
        const tagChoiceWorld=f.w.document.querySelector('#slb-library-shelf-tag-select');
        tagChoiceWorld.value='tag:마법 세계';
        tagChoiceWorld.dispatchEvent(new f.w.Event('change',{bubbles:true}));
        assert.deepEqual([...f.w.document.querySelectorAll('.slb-library-book-spine')].map(b=>b.dataset.book),['Memory Peter','Cody Core']);
        { const picker=f.w.document.querySelector("#slb-library-shelf-tag-select"); picker.value="untagged"; picker.dispatchEvent(new f.w.Event("change",{bubbles:true})); }
        assert.deepEqual([...f.w.document.querySelectorAll('.slb-library-book-spine')].map(b=>b.dataset.book),['Cody Locations']);
        assert.equal(f.calls.loaded.length,0);
        assert.equal(f.calls.translations.length,0);
        assert.equal(f.calls.ai.length,0);
        assert.equal(f.tagSaves.length,0);
    }finally{f.dom.window.close()}
});

test('book tags are edited directly inside the opened book and never in the shelf',async()=>{
    const f=fixture({linked:null});
    try{
        const lib=await f.build();lib.open();
        assert.equal(f.w.document.querySelector('[data-action="tag-mode"]'),null);
        await f.load('Memory Peter');
        const tag=f.w.document.querySelector('#slb-library-book-tag-input');
        assert.ok(tag,'tag input visible without an extra edit click');
        assert.equal(tag.value,'');
        assert.equal(f.w.document.querySelector('[data-action="book-tag-save"]').disabled,true);
        tag.value='기억,  세계관, 기억';
        tag.dispatchEvent(new f.w.Event('input',{bubbles:true}));
        assert.equal(f.w.document.querySelector('[data-action="book-tag-save"]').disabled,false);
        assert.equal(f.tagSaves.length,0,'typing tags does not save');
        f.click('[data-action="book-tag-save"]');
        await new Promise(resolve=>setImmediate(resolve));
        assert.deepEqual(f.tagsByBook['Memory Peter'],['기억','세계관']);
        assert.equal(f.tagSaves.length,1);
        assert.equal(f.calls.sources.length,0);
        assert.equal(f.calls.ai.length,0);
        assert.deepEqual(f.calls.loaded,['Memory Peter']);
        f.click('[data-action="books"]');
        assert.equal(f.w.document.querySelectorAll('.slb-library-tag-chip').length,0);
        const tagChoice=f.w.document.querySelector('#slb-library-shelf-tag-select');
        tagChoice.value='tag:기억';
        tagChoice.dispatchEvent(new f.w.Event('change',{bubbles:true}));
        assert.deepEqual([...f.w.document.querySelectorAll('.slb-library-book-spine')].map(node=>node.dataset.book),['Memory Peter']);
    }finally{f.dom.window.close()}
});

test('invalid or unchanged book tags cannot save, and dirty tag field prevents accidental leaving',async()=>{
    const f=fixture({linked:null});
    try{
        f.tagsByBook['Memory Peter']=['기억'];
        const lib=await f.build();lib.open();
        await f.load();
        let input=f.w.document.querySelector('#slb-library-book-tag-input');
        assert.equal(input.value,'기억');
        assert.equal(f.w.document.querySelector('[data-action="book-tag-save"]').disabled,true);
        f.click('[data-action="book-tag-save"]');
        assert.equal(f.tagSaves.length,0);
        input.value=Array.from({length:9},(_,i)=>'tag'+i).join(',');
        input.dispatchEvent(new f.w.Event('input',{bubbles:true}));
        f.click('[data-action="book-tag-save"]');
        await new Promise(resolve=>setImmediate(resolve));
        assert.equal(f.tagSaves.length,0);
        assert.ok(f.w.document.querySelector('#slb-library-book-tag-input'),'invalid input stays editable');
        f.click('[data-action="books"]');
        assert.ok(f.w.document.querySelector('.slb-library-confirm-dialog'));
        f.click('[data-action="confirm-cancel"]');
        await new Promise(resolve=>setImmediate(resolve));
        assert.equal(f.w.document.querySelector('.slb-library-body').dataset.type,'general');
        assert.equal(f.w.document.querySelector('#slb-library-book-tag-input').value,input.value);
        f.click('[data-action="books"]');
        f.click('[data-action="confirm-accept"]');
        await new Promise(resolve=>setImmediate(resolve));
        assert.equal(f.w.document.querySelector('.slb-library-body').dataset.type,'books');
        assert.deepEqual(f.tagsByBook['Memory Peter'],['기억']);
    }finally{f.dom.window.close()}
});

test('shelf limits initial DOM to three physical rows even for 240 books and expands by two rows',async()=>{
    const {assertShelfRows}=require('./fixture-v10-shelf.cjs');
    const {createStandaloneLibrary}=await production();
    const dom=new JSDOM('<html><body></body></html>',{runScripts:'outside-only'});
    const w=dom.window;
    try{
        const names=Array.from({length:240},(_,i)=>'책 '+i);
        let loads=0,translations=0,tagMapReads=0,individualTagReads=0;
        const lib=createStandaloneLibrary({
            document:w.document,listBooks:()=>names,linkedBooks:()=>new Set(names),
            loadBook:async()=>{loads++;return data();},loadTranslations:async()=>{translations++;},
            translationFor:()=>({text:''}),saveContent:async()=>{},translateOne:async()=>{},
            saveTranslation:async()=>{},openAdvanced:()=>{},getType:()=> 'general',
            setType:()=>{},getTags:()=>{individualTagReads++;return [];},
            getTagMap:()=>{tagMapReads++;return {};},setTags:async()=>{},getTheme:()=> 'antique',notify:()=>{},
        });
        lib.open();
        const grid=()=>w.document.querySelector('.slb-library-book-spines');
        const shown=assertShelfRows(grid(),'.slb-library-book-spine',3,names.length);
        assert.equal(tagMapReads,1,'metadata snapshot is read once per shelf view');
        assert.equal(individualTagReads,0,'never repeat settings reads for each of 240 books');
        assert.equal(w.document.querySelector('.slb-library-shelf-summary span').textContent,'240권 중 '+shown+'권 표시');
        w.document.querySelector('[data-action="shelf-more"]').click();
        assertShelfRows(grid(),'.slb-library-book-spine',5,names.length);
        assert.equal(tagMapReads,2,'more view reuses a single metadata snapshot');
        assert.equal(loads,0);
        assert.equal(translations,0);
        assert.equal(w.document.querySelectorAll('[data-action="shelf-tag"]').length,0);
    }finally{dom.window.close()}
});

test('book spines use Unicode-aware vertical writing and keep theme fonts scoped', async()=>{
    const {assertScopedShelfFonts}=require('./fixture-v10-shelf.cjs');
    const sourceCss=readFileSync(join(__dirname,'../library-shelf.css'),'utf8');
    assert.match(sourceCss, /writing-mode:\s*vertical-rl/);
    assert.match(sourceCss, /text-orientation:\s*mixed/);
    assertScopedShelfFonts(sourceCss);
    assert.match(sourceCss, /overflow-x:\s*auto/);
    assert.match(sourceCss, /#slb-library-overlay button\.slb-library-book-spine/);
    const {normalizeLibraryTags}=await production();
    assert.deepEqual(normalizeLibraryTags(['기억','뉴욕','기억',' ',null]),['기억','뉴욕']);
});

test('unsaved book tags survive same-book controls and keep the modal open when exit is declined',async()=>{
    const f=fixture({linked:null});
    try{
        const lib=await f.build();lib.open();
        await f.load();
        f.click('[data-action="entry"][data-uid="0"]');
        const input=f.w.document.querySelector('#slb-library-book-tag-input');
        input.value='미저장 태그';
        input.dispatchEvent(new f.w.Event('input',{bubbles:true}));
        f.click('[data-action="book-language"]');
        assert.equal(f.w.document.querySelector('#slb-library-book-tag-input').value,'미저장 태그',
            'recreating the book reading pane preserves typed tag draft');
        f.click('[data-action="close"]');
        assert.ok(f.w.document.querySelector('.slb-library-confirm-dialog'));
        f.click('[data-action="confirm-cancel"]');
        await new Promise(resolve=>setImmediate(resolve));
        assert.equal(lib.isOpen(),true);
        assert.equal(f.w.document.querySelector('#slb-library-book-tag-input').value,'미저장 태그');
        assert.equal(f.tagSaves.length,0);
        f.click('[data-action="close"]');
        f.click('[data-action="confirm-accept"]');
        await new Promise(resolve=>setImmediate(resolve));
        assert.equal(lib.isOpen(),false);
    }finally{f.dom.window.close()}
});


test('book language never prompts for AI; explicit menu translates once', async () => {
    const f = fixture({ translate: false });
    try {
        const lib = await f.build();
        lib.open();
        await f.load();
        f.click('[data-action="entry"][data-uid="2"]');
        f.w.confirm = () => { throw Error('No native browser confirmation'); };
        f.click('[data-action="book-language"]');
        assert.equal(f.w.document.querySelector('.slb-library-confirm-dialog'), null);
        assert.equal(f.calls.ai.length, 0);
        assert.match(f.w.document.querySelector('.slb-library-prose').textContent, /Original line 2/);
        f.click('[data-action="book-language"]');
        assert.equal(f.calls.ai.length, 0);
        f.click('[data-action="translate"][data-uid="2"]');
        await new Promise(resolve => setImmediate(resolve));
        assert.deepEqual(f.calls.ai, [['Memory Peter', 2]]);
        const detail = f.w.document.querySelector('.slb-library-detail');
        assert.match(detail.querySelector('.slb-library-prose').textContent, /새 번역 내용/);
        assert.match(detail.querySelector('.slb-library-title-text').textContent, /새 번역 제목/);
        assert.match(detail.querySelector('.slb-library-entry-keywords').textContent, /번역 키워드/);
        f.click('[data-action="book-language"]');
        f.click('[data-action="book-language"]');
        assert.equal(f.calls.ai.length, 1);
        assert.equal(f.w.document.querySelector('.slb-library-confirm-dialog'), null);
        assert.deepEqual(f.entriesByBook['Memory Peter'].entries[2].key, ['keyword2']);
    } finally { f.dom.window.close(); }
});

test('independent catalog only automatically translates actual opened entries, never preview list or rerender',async()=>{
 const f=fixture({count:6,translate:false,autoOnOpen:true});
 const flush=()=>new Promise(resolve=>setImmediate(resolve));
 try{
    const lib=await f.build();lib.open();await f.load();
    assert.deepEqual(f.calls.auto,[]);
    f.click('[data-action="entry"][data-uid="1"]');
    await flush();
    assert.deepEqual(f.calls.auto,[['Memory Peter',1]]);
    assert.match(f.w.document.querySelector('.slb-library-prose').textContent,/자동 번역 1/);
    lib.refreshTranslations('Memory Peter');await flush();
    assert.equal(f.calls.auto.length,1);
    f.click('[data-action="catalog-next"]');await flush();
    assert.deepEqual(f.calls.auto,[['Memory Peter',1],['Memory Peter',2]]);
    f.click('[data-action="catalog-prev"]');await flush();
    assert.equal(f.calls.auto.length,2);
 }finally{f.dom.window.close();}
});
test('independent memory timeline auto-translates only expanded record and external UID opens',async()=>{
 const f=fixture({count:6,type:'memory',translate:false,autoOnOpen:true,memoryView:'timeline'});
 const flush=()=>new Promise(resolve=>setImmediate(resolve));
 try{
    const lib=await f.build();lib.open();await f.load();
    assert.deepEqual(f.calls.auto,[]);
    f.click('[data-action="memory-toggle-full"][data-uid="1"]');await flush();
    assert.deepEqual(f.calls.auto,[['Memory Peter',1]]);
    assert.match(f.w.document.querySelector('.slb-library-memory-expanded .slb-library-prose').textContent,/자동 번역 1/);
    assert.equal(await lib.openEntry('Cody Core',3),true);await flush();
    assert.deepEqual(f.calls.auto,[['Memory Peter',1],['Cody Core',3]]);
    assert.match(f.w.document.querySelector('.slb-library-prose').textContent,/자동 번역 3/);
 }finally{f.dom.window.close();}
});

test('dialogue highlights preserve original text, emphasis, code and links', async () => {
    const {highlightLibraryDialogue} = await production();
    const dom = new JSDOM('<div id="body"><p>“Hello <em>world</em>!” and "again". <code>"code"</code> <a href="#">"link"</a></p><p>Unmatched " opening</p><p>different paragraph"</p></div>');
    try {
        const body = dom.window.document.querySelector('#body');
        const before = body.textContent;
        highlightLibraryDialogue(body);
        assert.equal(body.textContent, before);
        assert.deepEqual([...body.querySelectorAll('.slb-library-dialogue')].map(n=>n.textContent), ['“Hello ', 'world', '!”', '"again"']);
        assert.equal(body.querySelector('code .slb-library-dialogue'), null);
        assert.equal(body.querySelector('a .slb-library-dialogue'), null);
        assert.equal(body.querySelector('em').textContent, 'world');
    } finally { dom.window.close(); }
});

test('reader shows source token count and real UID only for mounted details', async () => {
    const calls = [];
    const f = fixture({count:240, type:'memory', memoryView:'timeline',
        getEntryTokenCount: async (book, entry) => { calls.push([book,entry.uid,entry.content]); return 168; }});
    const settle = () => new Promise(resolve=>setTimeout(resolve,35));
    try {
        const lib = await f.build(); lib.open(); await f.load(); await settle();
        assert.equal(calls.length,0,'collapsed timeline does not tokenize 240 entries');
        f.click('[data-action="memory-toggle-full"][data-uid="0"]'); await settle();
        const detail=f.w.document.querySelector('.slb-library-detail[data-uid="0"]');
        assert.equal(detail.lastElementChild.textContent,'토큰 168 · UID 0');
        assert.deepEqual(calls,[['Memory Peter',0,f.entriesByBook['Memory Peter'].entries[0].content]]);
        assert.equal(detail.querySelector('.slb-library-reading').dataset.readView,'translated');
        f.click('[data-action="memory-toggle-full"][data-uid="0"]');
        assert.equal(f.w.document.querySelector('.slb-library-entry-meta'),null);
        assert.equal(calls.length,1);
    } finally {f.dom.window.close();}
});
