const {test}=require('node:test');
const assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {pathToFileURL}=require('node:url');
const root=join(__dirname,'..');
const url=pathToFileURL(join(root,'library-shelf.js')).href;
const css=readFileSync(join(root,'library-shelf.css'),'utf8');
const index=readFileSync(join(root,'index.js'),'utf8');

async function fixture({theme='clean',count=36}={}){
    const {createStandaloneLibrary}=await import(url);
    const dom=new JSDOM('<!doctype html><html><body></body></html>',{runScripts:'outside-only',pretendToBeVisual:true});
    const w=dom.window;w.confirm=()=>true;
    const names=Array.from({length:count},(_,i)=>'Book '+(i+1));
    const tags={'Book 1':['기억','중요'],'Book 2':['중요'],'Book 3':['설정']};
    const covers={'Book 1':'/user/images/personal-cover.png'};
    const stats={loads:0,translateReads:0,ai:0,settingsSaves:0,coverMapReads:0};
    const state={theme,variant:'mac'};
    const lib=createStandaloneLibrary({
        document:w.document,listBooks:()=>names,linkedBooks:()=>new Set(names),
        loadBook:async()=>{stats.loads++;return {entries:{1:{uid:1,comment:'첫 번째 기록',content:'원문',displayIndex:0}}}},
        loadTranslations:async()=>{stats.translateReads++},
        translationFor:()=>({text:''}),saveContent:async()=>{},saveTranslation:async()=>{},
        translateOne:async()=>{stats.ai++},openAdvanced:()=>{},
        getType:()=> 'general',getTypeMap:()=>({}),
        setType:()=>{},getTags:name=>tags[name]??[],getTagMap:()=>tags,setTags:async()=>{},
        getTheme:()=>state.theme,setTheme:async v=>{state.theme=v;stats.settingsSaves++},
        getCleanVariant:()=>state.variant,setCleanVariant:async v=>{state.variant=v;stats.settingsSaves++},
        getBookCover:name=>covers[name]||'',getBookCoverMap:()=>{stats.coverMapReads++;return covers},
        getLinkedOnly:()=>false,setLinkedOnly:async()=>{},notify:()=>{}
    });
    lib.open();
    const q=s=>w.document.querySelector(s);
    const qa=s=>[...w.document.querySelectorAll(s)];
    const resizeTo=(shellWidth,bodyWidth)=>{
        Object.defineProperty(q('.slb-library-shell'),'clientWidth',{configurable:true,value:shellWidth});
        Object.defineProperty(q('.slb-library-body'),'clientWidth',{configurable:true,value:bodyWidth});
        q('#slb-library-shelf-tag-select').dispatchEvent(new w.Event("change",{bubbles:true}));
    };
    return {dom,w,lib,q,qa,stats,tags,covers,state,resizeTo};
}

test('wider E-book shelves add columns while keeping three initial rows and bounded covers',async()=>{
    const {assertShelfRows,shelfColumns}=require('./fixture-v10-shelf.cjs');
    const f=await fixture();
    try{
        f.resizeTo(360,320);
        const grid=()=>f.q('.slb-library-cover-grid');
        const compactCount=assertShelfRows(grid(),'.slb-library-cover-item',3,36);
        const compactCols=shelfColumns(grid());
        assert.equal(f.qa('.slb-library-cover-face').length,0);
        assert.equal(f.q('.slb-library-cover-image').getAttribute('src'),'/user/images/personal-cover.png');
        assert.equal(f.qa('.slb-library-cover-overline').every(x=>!x.textContent.includes('LORE LIBRARY')),true);
        const prior=f.qa('.slb-library-cover-item').map(x=>x.querySelector('[data-action="select-book"]').dataset.book);
        f.resizeTo(440,396);
        assert.ok(shelfColumns(grid())>compactCols);
        assertShelfRows(grid(),'.slb-library-cover-item',3,36);
        assert.deepEqual(f.qa('.slb-library-cover-item').slice(0,compactCount).map(x=>x.querySelector('[data-action="select-book"]').dataset.book),prior);
        f.q('[data-action="shelf-more"]').click();
        assertShelfRows(grid(),'.slb-library-cover-item',5,36);
        assert.deepEqual([f.stats.loads,f.stats.translateReads,f.stats.ai],[0,0,0]);
    }finally{f.dom.window.close();}
});

test('classic binding material/palette follows book identity, not book type or active filter',async()=>{
    const {assertShelfRows}=require('./fixture-v10-shelf.cjs');
    const f=await fixture({theme:'antique',count:120});
    try{
        f.resizeTo(360,320);
        assertShelfRows(f.q('.slb-library-book-spines'),'.slb-library-book-spine',3,120);
        const book=f.q('.slb-library-book-spine');
        assert.ok(/slb-library-binding-(leather|linen|cloth)/.test(book.className));
        assert.ok(f.q('[data-action="select-book"][data-book="Book 3"]').classList.contains('slb-library-spine-type-general'),
            'general book must use FILE binding, regardless of shelf color order');
        const originalClass=book.className;
        const tag = f.q('#slb-library-shelf-tag-select');
        tag.value='tag:기억';
        tag.dispatchEvent(new f.w.Event('change',{bubbles:true}));
        assert.equal(f.q('.slb-library-book-spine').dataset.book,'Book 1');
        assert.equal(f.q('.slb-library-book-spine').className,originalClass);
        assert.match(css,/#59636b/i,'approved slate replaces rejected ochre');
        assert.doesNotMatch(css,/#A66C3F/i);
        assert.equal(f.stats.loads,0);
    }finally{f.dom.window.close();}
});

test('custom saved tags live in compact dropdown; filters change only metadata, not lore entries',async()=>{
    const f=await fixture({theme:'antique'});
    try{
        const selects=f.qa('#slb-library-shelf-tag-select option').map(x=>({value:x.value,text:x.textContent}));
        assert.deepEqual(selects.slice(1),[
            {value:'untagged',text:'미분류'},
            {value:'tag:기억',text:'기억'},
            {value:'tag:중요',text:'중요'},
            {value:'tag:설정',text:'설정'}
        ]);
        assert.equal(f.qa('[data-action="shelf-tag"]').length,0);
        const control=f.q('#slb-library-shelf-tag-select');
        control.value='tag:중요';
        control.dispatchEvent(new f.w.Event('change',{bubbles:true}));
        assert.deepEqual(f.qa('.slb-library-book-spine').map(b=>b.dataset.book),['Book 1','Book 2']);
        { const picker=f.q("#slb-library-shelf-tag-select"); picker.value="untagged"; picker.dispatchEvent(new f.w.Event("change",{bubbles:true})); }
        assert.ok(f.qa('.slb-library-book-spine').every(e=>!['Book 1','Book 2','Book 3'].includes(e.dataset.book)));
        assert.deepEqual([f.stats.loads,f.stats.translateReads,f.stats.ai],[0,0,0]);
    }finally{f.dom.window.close();}
});

test('uploaded cover and editor remain available while default art is unique and compact',async()=>{
    const {assertShelfRows}=require('./fixture-v10-shelf.cjs');
    const f=await fixture({theme:'clean',count:24});
    try{
        assert.ok(f.q('.slb-library-cover-image'),'preexisting user cover remains visible');
        assert.equal(f.q('.slb-library-cover-image').loading,'lazy');
        assert.ok(f.q('[data-action="cover-config"][data-book="Book 1"]'));
        const shown=assertShelfRows(f.q('.slb-library-cover-grid'),'.slb-library-cover-item',3,24);
        assert.equal(f.qa('.slb-library-cover-type-general').length,shown,
            'stored general book type owns the cover template');
        assert.equal(f.qa('.slb-library-type-variant-0, .slb-library-type-variant-1, .slb-library-type-variant-2').length,shown);
        assert.match(css,/\[data-library-theme="ebook"\] \.slb-library-cover-art\s*\{[^}]*width:\s*min\(94px,\s*100%\)/);
        assert.match(css,/repeat\(var\(--slb-shelf-columns,\s*6\),\s*minmax\(0,\s*1fr\)\)/);
        assert.equal(f.stats.loads,0);
    }finally{f.dom.window.close();}
});

test('center resize and gear are actual separate controls; no redundant header/footer copy',async()=>{
    const f=await fixture();
    try{
        const toolbar=f.q('.slb-library-header-actions');
        assert.deepEqual([...toolbar.querySelectorAll('[data-action]')].map(x=>x.dataset.action),['book-language','minimize','settings','close']);
        assert.equal(f.q('.slb-library-heading small'),null);
        assert.ok(f.q('.slb-library-settings-button .fa-solid.fa-gear'),'Font Awesome solid gear icon');
        assert.ok(f.q('.slb-library-minimize-button .fa-solid.fa-minus'),'Font Awesome minimize icon');
        assert.ok(f.q('.slb-library-close .fa-solid.fa-xmark'),'Font Awesome solid close icon');
        assert.ok(f.q('.slb-library-resize-grip svg path'),'three slash resize SVG');
        assert.equal(f.q('.slb-library-footer small'),null);
        assert.doesNotMatch(f.q('.slb-library-footer').textContent,/AI 자동 실행 없음/);
        assert.match(css,/\.slb-library-body\[data-type="books"\] \+ \.slb-library-footer/);
        assert.doesNotMatch(index,/libraryBookCovers:\s*null/);
    }finally{f.dom.window.close();}
});
