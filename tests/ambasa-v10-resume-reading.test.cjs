const { test } = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');

const tick = () => new Promise(resolve => setImmediate(resolve));
const resumeButton = '[data-action="resume-reading"]';

async function fixture({ saved = null, postpone = false } = {}) {
    const { createStandaloneLibrary } = await import('../library-shelf.js');
    const dom = new JSDOM('<body></body>', { pretendToBeVisual: true, url: 'http://localhost' });
    const { window } = dom;
    const doc = window.document;
    const writes = [];
    const reads = [];
    const books = ['A', 'B'];
    const files = Object.fromEntries(books.map(book => [book, {
        entries: Object.fromEntries(Array.from({ length: 24 }, (_, uid) => [uid, {
            uid, order: uid, comment: book + ' entry ' + uid, content: book + ' source ' + uid,
        }])),
    }]));
    let durable = saved;
    let order = 'normal';
    let theme = 'mac';
    let deferBook;
    let lib;
    const query = selector => doc.querySelector(selector);
    const click = selector => {
        const target = query(selector);
        assert.ok(target, selector);
        target.click();
    };
    const scroll = () => query('.slb-library-screen-scroll') || query('.slb-library-body');
    const rect = (top, height) => ({ top, bottom: top + height, height, width: 640, left: 0, right: 640 });
    const nativeRect = window.Element.prototype.getBoundingClientRect;
    window.Element.prototype.getBoundingClientRect = function () {
        if (this === scroll()) return rect(0, 600);
        if (this.classList.contains('slb-library-detail')) return rect(256 - scroll().scrollTop, 1600);
        return nativeRect.call(this);
    };
    function reopen(scope = 'fixture-user') {
        lib?.close();
        lib = createStandaloneLibrary({
            document: doc,
            listBooks: () => books,
            linkedBooks: () => new Set(books),
            getTheme: () => theme,
            setTheme: async value => { theme = value; },
            getType: () => 'general',
            getListOrder: () => order,
            loadBook: async name => {
                reads.push(name);
                if (deferBook && name === 'A') await deferBook;
                return files[name];
            },
            loadTranslations: async () => {},
            translationFor: (_book, entry) => ({ text: 'translation ' + entry.uid }),
            getRecent: () => durable,
            setRecent: value => { writes.push(value); if (!postpone) durable = value; },
            getResumeScope: () => scope,
            notify: () => {},
        });
        lib.open();
        return lib;
    }
    function setTheme(value) {
        const input = query('#slb-library-theme-mode');
        input.value = value;
        input.dispatchEvent(new window.Event('change', { bubbles: true }));
    }
    return { window, query, click, scroll, reads, writes, files, reopen, setTheme,
        reverse: () => { order = 'reverse'; },
        defer: () => { let resolve; deferBook = new Promise(done => { resolve = done; }); return resolve; },
        setDurable: value => { durable = value; },
        close: () => { lib.close({ force: true }); window.close(); } };
}

test('shelf resumes the UID after reordering and restores the read position across lifecycle changes', async () => {
    const f = await fixture({ postpone: true });
    try {
        const lib = f.reopen();
        assert.equal(f.query(resumeButton).hidden, true);
        assert.deepEqual(f.reads, []);
        assert.equal(await lib.openEntry('A', '19'), true);
        f.click('[data-action="book-language"]');
        f.scroll().scrollTop = 896;
        const event = 'onscrollend' in f.scroll() ? 'scrollend' : 'scroll';
        for (let n = 0; n < 20; n++) f.scroll().dispatchEvent(new f.window.Event(event));
        assert.ok(f.writes.length <= 3, 'unchanged scroll positions do not repeatedly persist');
        f.click('[data-action="minimize"]');
        assert.equal(f.writes.at(-1).offset, 640);
        f.click('[data-action="restore"]');
        assert.equal(f.scroll().scrollTop, 896);
        f.setTheme('ebook');
        await tick();
        assert.equal(f.query('.slb-library-detail').dataset.uid, '19');
        assert.equal(f.scroll().scrollTop, 896);
        f.click('[data-action="books"]');
        assert.match(f.query(resumeButton).textContent, /A · A entry 19/);

        const writesBeforeReopen = f.writes.length;
        lib.close();
        lib.open();
        assert.equal(f.writes.length, writesBeforeReopen);
        f.reverse();
        f.reopen();
        assert.match(f.query(resumeButton).textContent, /A · A entry 19/);
        f.click(resumeButton);
        await tick();
        assert.equal(f.query('.slb-library-detail').dataset.uid, '19');
        assert.equal(f.scroll().scrollTop, 896);
        assert.match(f.query('.slb-library-detail').textContent, /A source 19/);
    } finally { f.close(); }
});

test('legacy positions obtain a title and missing UID never opens a substitute', async () => {
    const f = await fixture({ saved: { book: 'A', uid: 16 } });
    try {
        const lib = f.reopen();
        assert.equal(f.query(resumeButton).hidden, false);
        await tick();
        assert.deepEqual(f.reads, ['A']);
        assert.match(f.query(resumeButton).textContent, /A · A entry 16/);
        delete f.files.A.entries[16];
        f.click(resumeButton);
        await tick();
        assert.equal(f.query('.slb-library-detail'), null);
        assert.equal(f.query(resumeButton).hidden, true);
        assert.equal(f.writes.at(-1), null);
        assert.equal(lib.isOpen(), true);
    } finally { f.close(); }
});

test('a late resume cannot take over a different book and a pending position is account scoped', async () => {
    const f = await fixture({ saved: { book: 'A', uid: '19', title: 'A entry 19' }, postpone: true });
    try {
        f.reopen();
        const finish = f.defer();
        f.click(resumeButton);
        f.click('[data-action="select-book"][data-book="B"]');
        await tick();
        assert.equal(f.query('.slb-library-detail'), null);
        assert.match(f.query('[data-action="entry"]').textContent, /B entry 0/);
        finish();
        await tick();
        assert.equal(f.query('.slb-library-detail'), null);
        assert.match(f.query('[data-action="entry"]').textContent, /B entry 0/);
        assert.equal(f.writes.at(-1).book, 'B');

        f.setDurable({ book: 'A', uid: '1', title: 'A entry 1', updatedAt: Date.now() + 1000 });
        f.reopen();
        assert.match(f.query(resumeButton).textContent, /A · A entry 1/);
        f.click('[data-action="select-book"][data-book="B"]');
        await tick();
        f.setDurable(null);
        f.reopen('different-user');
        assert.equal(f.query(resumeButton).hidden, true);
    } finally { f.close(); }
});

test('a pending resume stays minimized and completes on restore', async () => {
    const f = await fixture({ saved: { book: 'A', uid: '19', title: 'A entry 19' } });
    try {
        f.reopen();
        const finish = f.defer();
        f.click(resumeButton);
        f.click('[data-action="minimize"]');
        finish();
        await tick();
        assert.equal(f.query('.slb-library-shell').hidden, true);
        assert.equal(f.query('.slb-library-detail'), null);
        f.click('[data-action="restore"]');
        await tick();
        assert.equal(f.query('.slb-library-detail').dataset.uid, '19');
    } finally { f.close(); }
});
