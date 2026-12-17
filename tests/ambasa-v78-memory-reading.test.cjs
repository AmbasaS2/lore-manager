const { test } = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const libURL = pathToFileURL(join(__dirname, '..', 'library-shelf.js')).href;
const tick = () => new Promise(resolve => setImmediate(resolve));

async function fixture(theme = 'mac', width = 390, initial = 'timeline', openBook = true, markdown = null) {
    const { createStandaloneLibrary } = await import(libURL);
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { pretendToBeVisual: true });
    const win = dom.window;
    Object.defineProperty(win, 'innerWidth', { configurable: true, value: width });
    win.confirm = () => true;
    const entries = Object.fromEntries(Array.from({ length: 240 }, (_, i) => [
        i, { uid: i, order: i, comment: 'Record ' + i,
            content: i === 3 ? 'Old plain record without date or result. ' + 'x'.repeat(250)
                : '**Timeline**: 1975 September ' + (i + 1) + '\n\n**Scene**\nFull scene ' + i + '\n\n**Result**\nOutcome ' + i },
    ]));
    const original = JSON.stringify(entries);
    const state = { mode: initial, size: 5, order: 'normal', reads: 0, writes: 0, viewWrites: 0, rejectView: false, fullRenders: 0 };
    const lib = createStandaloneLibrary({
        document: win.document, listBooks: () => ['Book'], linkedBooks: () => new Set(['Book']),
        loadBook: async () => { state.reads++; return { entries }; },
        loadTranslations: async () => {},
        renderReadMarkdown: markdown ? (target, content) => { state.fullRenders++; markdown(target, content); } : null,
        translationFor: (_book, entry) => entry.uid === 1 ? { title:'번역 1',text:'**타임라인**: 1975년 9월 2일\n\n**장면**\n번역 본문\n\n**결과**\n번역 결과' } : {},
        saveContent: async () => { state.writes++; }, saveTranslation: async () => { state.writes++; },
        translateOne: async () => { state.writes++; }, openAdvanced: () => {},
        getType: () => 'memory', getTypeMap: () => ({ Book: 'memory' }), setType: () => {},
        getTags: () => [], getTagMap: () => ({}), setTags: async () => {},
        getTheme: () => theme, getListPageSize: () => state.size, setListPageSize: async n => { state.size = n; },
        getListOrder: () => state.order, setListOrder: async n => { state.order = n; },
        getMemoryView: () => state.mode, setMemoryView: async mode => { if (state.rejectView) throw new Error('save failed'); state.mode = mode; state.viewWrites++; },
        getLinkedOnly: () => true, notify: () => {},
    });
    const q = sel => win.document.querySelector(sel);
    const all = sel => [...win.document.querySelectorAll(sel)];
    const click = sel => { const el = q(sel); assert.ok(el, 'Missing '+sel); el.click(); };
    const mode = async name => {
        const select = q('#slb-library-reader-memory-view');
        assert.ok(select);
        q('.slb-library-book-meta').open = true;
        select.value = name;
        select.dispatchEvent(new win.Event('change', { bubbles: true }));
        await tick();
        q('.slb-library-book-meta').open = false;
    };
    const records = () => all('.slb-library-memory-record');
    lib.open(); if (openBook) { click('[data-action="select-book"]'); await tick(); }
    return { dom,win,lib,q,all,click,mode,records,state,entries,original };
}
test('timeline excerpt is the exact beginning of the displayed full body; dates and Result remain accurate', async () => {
    const { memoryTimelinePreview } = await import(libURL);
    const body='The first sentence continues. ' + 'Long scene. '.repeat(40) + '\n\n**Result**\nActual result';
    const parsed=memoryTimelinePreview('**Timeline**: 1975-09-01\n\n**Scene**\n'+body);
    assert.equal(parsed.date,'1975-09-01');
    assert.equal(parsed.body,body);
    assert.ok(parsed.body.startsWith(parsed.text.slice(0,-1)));
    assert.equal(parsed.text.at(-1),'…');
    const korean=memoryTimelinePreview('**타임라인**: 1975년 9월 2일\n\n**장면**\n사건\n\n**결과**\n결과 문장');
    assert.deepEqual(korean,{date:'1975년 9월 2일',text:'사건\n\n**결과**\n결과 문장',body:'사건\n\n**결과**\n결과 문장'});
    const unknown='**Timeline**: unknown\n\n**Scene**\nFull\n\n**Result**\nActual result';
    assert.equal(memoryTimelinePreview(unknown).body,unknown);
    assert.deepEqual(memoryTimelinePreview('No date or result'), {date:'',text:'No date or result',body:'No date or result'});
    assert.equal(memoryTimelinePreview('x'.repeat(240)).text, 'x'.repeat(100)+'…');
    assert.equal(memoryTimelinePreview('한'.repeat(100)).text,'한'.repeat(100));
    assert.equal(memoryTimelinePreview('한'.repeat(101)).text,'한'.repeat(100)+'…');
    assert.equal(memoryTimelinePreview('🦥'.repeat(100)).text,'🦥'.repeat(100));
    const emoji=memoryTimelinePreview('🦥'.repeat(220));
    assert.equal(Array.from(emoji.text).length,101);
    assert.ok(emoji.body.startsWith(emoji.text.slice(0,-1)));
    assert.equal(memoryTimelinePreview('**Scene**: not a heading\nMore').body,'**Scene**: not a heading\nMore');
});
test('all four skins: 240 entries use bounded initial batches and append without replacing previous DOM', async () => {
    for (const theme of ['mac','blackberry','ebook','antique']) {
        const f=await fixture(theme);
        try {
            assert.equal(f.records().length,5);
            assert.equal(f.all('.slb-library-detail').length,0);
            assert.equal(f.q('#slb-library-reader-memory-view').value,'timeline');
            assert.equal(f.all('[data-action="memory-view"], .slb-library-memory-views').length,0);
            assert.ok(f.q('#slb-library-memory-contents .slb-library-page-size-select'));
            assert.equal(f.q('#slb-library-memory-contents').hidden,true);
            assert.equal(f.all('.slb-library-page-size-select').length,1);
            assert.match(f.records()[0].querySelector('.slb-library-memory-preview').textContent,/^Full scene 0/);
            assert.match(f.records()[1].querySelector('.slb-library-memory-preview').textContent,/^번역 본문/);
            assert.match(f.records()[3].querySelector('.slb-library-memory-preview').textContent,/^Old plain record/);
            assert.equal(f.records()[0].querySelector('.slb-library-memory-excerpt-label'),null);
            const previous = f.records()[0];
            f.click('[data-action="memory-more"]');
            assert.equal(f.records().length,10);
            assert.equal(f.records()[0],previous);
            assert.equal(f.state.reads,1);
            await f.mode('continuous');
            assert.equal(f.records().length,5);
            assert.equal(f.all('.slb-library-detail').length,5);
            assert.match(f.records()[0].textContent,/Full scene 0/);
            const detail=f.q('.slb-library-detail[data-uid="0"]');
            f.click('[data-action="memory-more"]');
            assert.equal(f.records().length,10);
            assert.equal(f.q('.slb-library-detail[data-uid="0"]'),detail);
            f.click('[data-action="book-language"]');
            assert.match(f.records()[1].textContent,/Full scene 1/);
            await f.mode('page');
            assert.equal(f.q('.slb-library-diary-page').dataset.uid,'0');
            assert.ok(f.q('[data-action="diary-next"]'));
            assert.equal(f.state.writes,0);
            assert.equal(JSON.stringify(f.entries),f.original);
        } finally {f.dom.window.close();}
    }
});
test('timeline expands only the selected record, and page/view navigation folds records without extra loads', async () => {
    const f=await fixture();
    try {
        f.click('[data-action="memory-more"]');
        const oldRecords = f.records();
        const target = oldRecords[7];
        const toggle = target.querySelector('[data-action="memory-toggle-full"]');
        assert.equal(toggle.getAttribute('aria-expanded'),'false');
        toggle.click();
        assert.equal(toggle.getAttribute('aria-expanded'),'true');
        assert.equal(f.q('.slb-library-diary-page'),null);
        assert.equal(f.q('.slb-library-detail').dataset.uid,'7');
        const prose=f.q('.slb-library-prose');
        const summary=target.querySelector('.slb-library-memory-preview');
        // This fixture deliberately omits the full renderer, so the expanded
        // raw fallback retains its original Markdown while the preview formats it.
        assert.equal(summary.textContent,prose.textContent.replace('**Result**','Result'));
        assert.equal(summary.querySelector('strong').textContent,'Result');
        assert.match(prose.textContent,/^Full scene 7/);
        assert.match(prose.textContent,/Outcome 7$/);
        assert.equal(target.querySelector('.slb-library-reader-tools').compareDocumentPosition(prose) & f.win.Node.DOCUMENT_POSITION_FOLLOWING,f.win.Node.DOCUMENT_POSITION_FOLLOWING);
        assert.equal(prose.compareDocumentPosition(toggle) & f.win.Node.DOCUMENT_POSITION_FOLLOWING,f.win.Node.DOCUMENT_POSITION_FOLLOWING);
        assert.equal(target.querySelector('.slb-library-memory-summary').hidden,true);
        assert.deepEqual(f.records(),oldRecords);
        assert.equal(f.all('.slb-library-detail').length,1);
        assert.equal(f.state.mode,'timeline');
        assert.equal(f.q('#slb-library-reader-memory-view').value,'timeline');
        toggle.click();
        assert.equal(toggle.getAttribute('aria-expanded'),'false');
        assert.equal(target.querySelector('.slb-library-memory-summary').hidden,false);
        assert.equal(f.all('.slb-library-detail').length,0);
        assert.deepEqual(f.records(),oldRecords);
        toggle.click();
        f.click('[data-action="memory-list-next"]');
        assert.equal(f.all('.slb-library-detail').length,0);
        assert.equal(f.state.viewWrites,0);
        await f.mode('continuous');
        assert.equal(f.records()[0].dataset.uid,'5');
        assert.ok(f.q('[data-action="memory-more-prev"]:not([hidden])'));
        f.click('[data-action="memory-more-prev"]');
        assert.equal(f.records()[0].dataset.uid,'0');
        assert.equal(f.records().length,10);
        const size=f.q('.slb-library-page-size-select'); size.value='10'; size.dispatchEvent(new f.win.Event('change',{bubbles:true})); await tick();
        assert.equal(f.records().length,10);
        const order=f.q('.slb-library-order-select'); order.value='reverse'; order.dispatchEvent(new f.win.Event('change',{bubbles:true})); await tick();
        assert.equal(f.records()[0].dataset.uid,'239');
        assert.equal(f.records().length,10);
        await f.mode('timeline');
        await f.lib.openEntry('Book',123); await tick();
        assert.equal(f.q('.slb-library-detail').dataset.uid,'123');
        assert.ok(f.q('.slb-library-memory-timeline'));
        assert.equal(f.q('.slb-library-diary-page'),null);
        assert.equal(f.state.reads,1);
        assert.equal(f.state.writes,0);
        assert.equal(JSON.stringify(f.entries),f.original);
    } finally {f.dom.window.close();}
});
test('unsaved edits block changing reader mode', async () => {
    const f=await fixture('mac',390,'continuous');
    try {
        f.click('[data-action="more-tools"][data-uid="0"]');
        f.click('[data-action="edit"][data-uid="0"]');
        f.q('.slb-library-editor-text').value='unsaved text';
        await f.mode('timeline');
        f.click('[data-action="confirm-cancel"]');
        await tick();
        assert.equal(f.state.mode,'continuous');
        assert.equal(f.q('.slb-library-editor-text').value,'unsaved text');
        assert.equal(f.state.viewWrites,0);
        assert.equal(f.q('#slb-library-reader-memory-view').value,'continuous');
    } finally {f.dom.window.close();}
});

test('book menu persists a reader preference, reopens it, and recovers from save failure', async () => {
    const f=await fixture('mac',390,'timeline',false);
    try {
        assert.equal(f.q('#slb-library-memory-view'),null);
        assert.equal(f.state.reads,0);
        f.click('[data-action="select-book"]'); await tick();
        await f.mode('continuous');
        assert.equal(f.state.mode,'continuous');
        assert.equal(f.records().length,5);
        assert.ok(f.q('.slb-library-memory-continuous'));
        const first=f.records()[0];
        f.state.rejectView=true;
        await f.mode('page');
        assert.equal(f.state.mode,'continuous');
        assert.equal(f.q('#slb-library-reader-memory-view').value,'continuous');
        assert.equal(f.q('#slb-library-reader-memory-view').disabled,false);
        assert.equal(f.records()[0],first);
        f.state.rejectView=false;
        await f.mode('page');
        assert.ok(f.q('.slb-library-diary-page'));
        f.lib.close();
        f.lib.open(); f.click('[data-action="select-book"]'); await tick();
        assert.ok(f.q('.slb-library-diary-page'));
        assert.equal(f.q('#slb-library-reader-memory-view').value,'page');
        assert.equal(f.state.writes,0);
    } finally {f.dom.window.close();}
});
test('timeline expands lazily with actual translated/source content, preserves other records, and protects unsaved edits', async () => {
    const f=await fixture();
    try {
        const first=f.records()[0],second=f.records()[1];
        f.click('[data-action="memory-toggle-full"][data-uid="1"]');
        assert.match(second.querySelector('.slb-library-prose').textContent,/번역 본문/);
        assert.equal(f.records()[0],first);
        f.click('[data-action="book-language"]');
        assert.match(second.querySelector('.slb-library-prose').textContent,/Full scene 1/);
        f.click('[data-action="memory-toggle-full"][data-uid="0"]');
        const firstDetail=first.querySelector('.slb-library-detail');
        f.click('[data-action="memory-more"]');
        assert.equal(first.querySelector('.slb-library-detail'),firstDetail);
        assert.equal(f.records().length,10);
        f.click('[data-action="more-tools"][data-uid="1"]');
        f.click('[data-action="edit"][data-uid="1"]');
        f.q('.slb-library-editor-text').value='unsaved';
        f.click('[data-action="memory-toggle-full"][data-uid="1"]');
        f.click('[data-action="confirm-cancel"]');
        await tick();
        assert.equal(f.q('.slb-library-editor-text').value,'unsaved');
        f.click('[data-action="memory-toggle-full"][data-uid="1"]');
        f.click('[data-action="confirm-accept"]');
        await tick();
        assert.equal(second.querySelector('.slb-library-detail'),null);
        assert.match(second.querySelector('.slb-library-memory-preview').textContent,/^Full scene 1/);
        assert.equal(first.querySelector('.slb-library-detail'),firstDetail);
        assert.equal(f.state.reads,1);
        assert.equal(f.state.writes,0);
        assert.equal(JSON.stringify(f.entries),f.original);
        await f.mode('page');
        assert.equal(f.state.mode,'page');
        assert.ok(f.q('.slb-library-diary-page'));
        assert.equal(f.q('.slb-library-memory-expanded'),null);
        await f.mode('timeline');
        assert.equal(f.all('.slb-library-detail').length,0);
    } finally {f.dom.window.close();}
});

test('timeline page size change folds every record and clears the discarded editor', async () => {
    const f=await fixture();
    try {
        f.click('[data-action="memory-toggle-full"][data-uid="1"]');
        f.click('[data-action="more-tools"][data-uid="1"]');
        f.click('[data-action="edit"][data-uid="1"]');
        f.q('.slb-library-editor-text').value='draft';
        const size=f.q('.slb-library-page-size-select');
        size.value='10'; size.dispatchEvent(new f.win.Event('change',{bubbles:true}));
        f.click('[data-action="confirm-accept"]'); await tick();
        assert.equal(f.all('.slb-library-detail').length,0);
        f.click('[data-action="memory-toggle-full"][data-uid="1"]');
        assert.equal(f.q('.slb-library-editor-text'),null);
        assert.match(f.q('.slb-library-detail').textContent,/번역 본문/);
        assert.equal(f.state.writes,0);
    } finally {f.dom.window.close();}
});
test('external content update refreshes only the changed timeline preview and full record', async () => {
    const f=await fixture();
    try {
        const first=f.records()[0],second=f.records()[1],third=f.records()[2];
        f.click('[data-action="memory-toggle-full"][data-uid="0"]');
        const changed=structuredClone(f.entries);
        changed[0].content='**Scene**\nUpdated full scene\n\n**Result**\nUpdated result';
        changed[2].content='**Scene**\nUpdated other scene\n\n**Result**\nUpdated other result';
        f.lib.onExternalWorldUpdate('Book',{entries:changed});
        assert.equal(f.records()[0],first);
        assert.equal(f.records()[1],second);
        assert.equal(f.records()[2],third);
        assert.match(first.querySelector('.slb-library-detail').textContent,/Updated full scene/);
        assert.match(third.querySelector('.slb-library-memory-preview').textContent,/^Updated other scene/);
        f.click('[data-action="memory-toggle-full"][data-uid="0"]');
        assert.match(first.querySelector('.slb-library-memory-preview').textContent,/^Updated full scene/);
        assert.equal(f.state.reads,1);
        assert.equal(f.state.writes,0);
    } finally {f.dom.window.close();}
});

test('long timeline preview is a true prefix, and language tools and Result follow the prose', async () => {
    const f=await fixture();
    try {
        const record=f.records()[3],other=f.records()[4];
        const preview=record.querySelector('.slb-library-memory-preview').textContent;
        assert.equal(preview.at(-1),'…');
        f.click('[data-action="memory-toggle-full"][data-uid="3"]');
        const prose=record.querySelector('.slb-library-prose');
        assert.ok(prose.textContent.startsWith(preview.slice(0,-1)));
        assert.equal(prose.textContent,f.entries[3].content);
        assert.equal(prose.parentElement.firstElementChild,prose);
        assert.equal(record.lastElementChild.dataset.action,'memory-toggle-full');
        assert.equal(f.records()[4],other);
        f.click('[data-action="memory-toggle-full"][data-uid="3"]');
        assert.equal(record.querySelector('.slb-library-memory-preview').textContent,preview);
        assert.equal(f.state.reads,1);
        assert.equal(f.state.writes,0);
    } finally {f.dom.window.close();}
});

test('bounded timeline inline formatting uses only safe paired markup, preserves literal syntax and Unicode', async () => {
    const { appendTimelinePreviewInline, memoryTimelinePreview } = await import(libURL);
    const dom = new JSDOM('<p></p>');
    const p = dom.window.document.querySelector('p');
    const render = source => { p.replaceChildren(); appendTimelinePreviewInline(p, source); };
    try {
        render('**Result**\n__결과__ *기울임* _em_ ~~취소~~ ***강조***');
        assert.equal(p.textContent,'Result\n결과 기울임 em 취소 강조');
        assert.deepEqual([...p.querySelectorAll('strong')].map(n=>n.textContent),['Result','결과','강조']);
        assert.deepEqual([...p.querySelectorAll('em')].map(n=>n.textContent),['기울임','em','강조']);
        assert.equal(p.querySelector('del').textContent,'취소');
        render('**outer *inner* text**');
        assert.equal(p.querySelector('strong em').textContent,'inner');
        render('file_name_here 2 * 3 * 4 **unclosed');
        assert.equal(p.textContent,'file_name_here 2 * 3 * 4 **unclosed');
        assert.equal(p.querySelector('em,strong'),null);
        render('\\*literal\\* `**code**` \\_word\\_');
        assert.equal(p.textContent,'*literal* **code** _word_');
        assert.equal(p.querySelector('code').textContent,'**code**');
        assert.equal(p.querySelector('strong,em'),null);
        render('<img src=x onerror=alert(1)> ![image](https://example.invalid/a) [link](javascript:alert(1))');
        assert.equal(p.querySelector('img,a,script,iframe'),null);
        assert.match(p.textContent,/^<img src=x/);
        const raw='**'+'🦥'.repeat(140)+'**';
        const bounded=memoryTimelinePreview(raw);
        render(bounded.text);
        assert.equal(p.textContent,bounded.text,'unpaired syntax at the excerpt boundary stays literal');
        assert.equal(Array.from(p.textContent).length,101);
        assert.equal(bounded.body,raw);
    } finally { dom.window.close(); }
});

test('timeline formats source and translated excerpts without full rendering, image mounting or data writes', async () => {
    const f=await fixture('mac',390,'timeline',true,(target,content)=>{target.textContent=content;});
    try {
        const first=f.records()[0], second=f.records()[1];
        const preview=record=>record.querySelector('.slb-library-memory-preview');
        assert.equal(preview(first).querySelector('strong').textContent,'Result');
        assert.equal(preview(second).querySelector('strong').textContent,'결과');
        assert.equal(f.state.fullRenders,0);
        assert.equal(f.all('.slb-library-detail,img').length,0);
        f.click('[data-action="memory-more"]');
        assert.equal(f.records()[0],first);
        assert.equal(f.state.fullRenders,0);
        f.click('[data-action="memory-toggle-full"][data-uid="1"]');
        assert.equal(f.state.fullRenders,1);
        f.click('[data-action="book-language"]');
        f.click('[data-action="memory-toggle-full"][data-uid="1"]');
        assert.equal(preview(second).querySelector('strong').textContent,'Result');
        assert.equal(f.all('.slb-library-detail').length,0);
        assert.equal(f.state.reads,1);
        assert.equal(f.state.writes,0);
        assert.equal(JSON.stringify(f.entries),f.original);
    } finally {f.dom.window.close();}
});

test('bounded timeline previews render ATX headings without expanding or interpreting HTML', async () => {
    const { appendTimelinePreviewInline } = await import(libURL);
    const dom = new JSDOM('<p></p>');
    const p = dom.window.document.querySelector('p');
    try {
        const source = '## Result\nPlain **bold**\n##제목\n### Last ###\n#hashtag';
        appendTimelinePreviewInline(p, source);
        assert.deepEqual([...p.querySelectorAll('.slb-library-preview-heading')].map(n=>n.textContent), ['Result','제목','Last']);
        assert.equal(p.textContent, 'Result\nPlain bold\n제목\nLast\n#hashtag');
        p.replaceChildren();
        const fenced = '\x60\x60\x60\n## literal\n\x60\x60\x60\n## <img src=x>';
        appendTimelinePreviewInline(p, fenced);
        assert.equal(p.querySelectorAll('.slb-library-preview-heading').length,1);
        assert.equal(p.querySelector('.slb-library-preview-heading').textContent,'<img src=x>');
        assert.equal(p.querySelector('img'),null);
        assert.match(p.textContent,/## literal/);
    } finally { dom.window.close(); }
});

test('timeline preview keeps exact text and compresses paragraph breaks without full rendering',async()=>{
    const f=await fixture('antique',390,'timeline',true,(target,content)=>{target.textContent=content;});
    try {
        const p=f.records()[0].querySelector('.slb-library-memory-preview');
        const separator=p.querySelector('.slb-library-preview-paragraph-break');
        assert.ok(separator,'blank-line run must have a compact visual separator');
        assert.match(separator.textContent,/\n[\t ]*\n/);
        assert.equal(f.state.fullRenders,0);
    }finally{f.dom.window.close();}
});
