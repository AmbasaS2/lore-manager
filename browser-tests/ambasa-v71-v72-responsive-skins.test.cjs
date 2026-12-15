const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const root = join(__dirname, '..');
const css = readFileSync(join(root, 'library-shelf.css'), 'utf8');
const library = require('./library-fixture-script.cjs').libraryFixtureScript();

test('real Chromium: V10 renders all 16 themes/modes at 360/460/820px with one reading scrollport', async () => {
    const browser = await chromium.launch({ headless:true });
    const themes = ['mac','blackberry','ebook','antique'];
    const kinds = ['general','memory','world','people'];
    let checked=0;
    try {
        for (const width of [360,460,820]) {
            const page=await browser.newPage({viewport:{width,height:900}});
            try {
                await page.setContent('<!doctype html><html><body></body></html>');
                await page.addStyleTag({ content: css });
                await page.addScriptTag({ content: library });
                for (const theme of themes) for (const type of kinds) {
                    await page.evaluate(async({theme,type})=>{
                        window.libraryFixture?.close();
                        const books=['Test World'];
                        const entries=Object.fromEntries(Array.from({length:240},(_,i)=>[i,{
                            uid:i,displayIndex:i,comment:'Lore entry '+i,
                            content:'The stored original lore '+i+' is read-only until editing.', key:['lore-'+i,'book'],
                        }]));
                        window.libraryFixture=window.createStandaloneLibrary({
                            document,listBooks:()=>books,linkedBooks:()=>new Set(books),
                            loadBook:async()=>({entries}),loadTranslations:async()=>{},
                            translationFor:(_book,entry)=>({
                                text:'저장된 번역 '+entry.uid,stale:false,
                                pair:{sourceLanguage:'English',translationLanguage:'Korean'},
                            }),
                            saveContent:async()=>{},saveTranslation:async()=>{},
                            translateOne:async()=>{},openAdvanced:()=>{},
                            getTheme:()=>theme,getType:()=>type,
                            getTypeMap:()=>({'Test World':type}),
                            getTags:()=>[],getTagMap:()=>({}),setTags:async()=>{},
                            getListPageSize:()=>5,getListOrder:()=> 'normal',
                            getLinkedOnly:()=>true,
                            getWindowSize:narrow=>narrow?null:{width:800,height:760},
                            notify:()=>{},
                        });
                        window.libraryFixture.open();
                        document.querySelector('[data-action="select-book"]').click();
                    },{theme,type});
                    await page.waitForSelector('.slb-library-reader-frame',{timeout:5000});
                    const headerButtons = await page.locator('.slb-library-top .slb-library-header-actions > button').evaluateAll(buttons => buttons.map(button => {
                        const style = getComputedStyle(button);
                        const color = document.createElement('canvas').getContext('2d');
                        color.fillStyle = style.borderTopColor;
                        color.fillRect(0,0,1,1);
                        const alpha = color.getImageData(0,0,1,1).data[3];
                        return { action: button.dataset.action, alpha, color: style.color, opacity: style.opacity,
                            width: style.width, height: style.height, border: style.borderTopWidth };
                    }));
                    assert.deepEqual(headerButtons.map(button => button.action), ['minimize','settings','close']);
                    for (const button of headerButtons) {
                        assert.ok(Math.abs(button.alpha - 61) <= 1, JSON.stringify(button));
                        assert.equal(button.opacity, '1');
                        assert.equal(button.width, '27px');
                        assert.equal(button.height, '27px');
                        assert.equal(button.border, '1px');
                        assert.equal(button.color, headerButtons[0].color);
                    }
                    if (type==='people' || (type==='general' && ['ebook','antique'].includes(theme))) {
                        await page.locator('[data-action="entry"]').first().click();
                    }
                    await page.waitForSelector('.slb-library-detail',{timeout:5000});
                    const result=await page.evaluate(({theme,type})=>{
                        const q=selector=>document.querySelector(selector);
                        const frame=q('.slb-library-reader-frame');
                        const body=q('.slb-library-body');
                        const shell=q('.slb-library-shell');
                        const screen=q('.slb-library-screen-scroll');
                        const doc=q('.slb-library-detail');
                        const toc=q(type==='memory'?'#slb-library-memory-contents':type==='world'?'#slb-library-world-contents':'#slb-library-people-contents');
                        const styles=getComputedStyle(frame);
                        const reader=getComputedStyle(q('.slb-library-reader-inner'));
                        const chips=doc?.querySelectorAll('.slb-library-keyword-chip').length;
                        const pageCount=type==='memory'?q('#slb-library-memory-contents').querySelectorAll('.slb-library-index-item').length:0;
                        const frameBox=frame.getBoundingClientRect();
                        const shellBox=shell.getBoundingClientRect();
                        const paperBox=doc.getBoundingClientRect();
                        const overflow=screen.scrollWidth-screen.clientWidth;
                        const scrollContainers=[...screen.querySelectorAll('.slb-library-body, .slb-library-app-reading-screen, .slb-library-index, .slb-library-diary-page, .slb-library-paged-list, .slb-library-people-list')]
                            .filter(node=>/^(auto|scroll)$/.test(getComputedStyle(node).overflowY));
                        const keyboard=q('.slb-library-device-keyboard');
                        const modeMark=doc.querySelector('.slb-library-activation');
                        let preserved=null;
                        if(type!=='general'){
                            const toggle=q('[data-action="'+type+'-toc-toggle"]');
                            const node=doc;
                            toggle.click();
                            preserved=q('.slb-library-detail')===node;
                            toggle.click();
                        }
                        return {theme:frame.dataset.libraryMode,type:frame.dataset.bookType,
                            frameBg:styles.backgroundColor,readerBg:reader.backgroundColor,
                            frameImage:styles.backgroundImage,scrollBg:getComputedStyle(screen).backgroundColor,
                            overflow,chips,pageCount,preserved,innerScrollers:scrollContainers.length,
                            navInScreen:screen.contains(q('.slb-library-navigation')),
                            bodyInScreen:screen.contains(body),
                            outsideKeyboard:!!keyboard&&!screen.contains(keyboard),
                            keys:keyboard?.querySelectorAll('.slb-library-device-key').length??0,
                            deviceWidth:shellBox.width,
                            marker:type==='memory'
                                ? frame.querySelector('.slb-library-diary-page .slb-library-activation')?.firstElementChild.className
                                : modeMark?.firstElementChild.className,
                            memoryOptions:q('#slb-library-reader-memory-view').hidden?0:q('#slb-library-reader-memory-view').options.length,
                            bounds:frameBox.left>=shellBox.left-3&&frameBox.right<=shellBox.right+3
                                &&paperBox.right<=shellBox.right+4,
                            liveEntry:doc.dataset.uid,
                        };
                    },{theme,type});
                    const msg=width+'px '+theme+'/'+type+' '+JSON.stringify(result);
                    assert.equal(result.theme,theme,msg);
                    assert.equal(result.type,type,msg);
                    assert.ok(result.overflow<=4,msg);
                    assert.ok(result.bounds,msg);
                    assert.equal(result.innerScrollers,0,msg);
                    assert.equal(result.navInScreen,true,msg);
                    assert.equal(result.bodyInScreen,true,msg);
                    assert.match(result.marker,/\bfa-circle\b/,msg);
                    assert.equal(result.memoryOptions,type==='memory'?3:0,msg);
                    assert.equal(result.chips,2,msg);
                    if (type==='memory') assert.equal(result.pageCount,5,msg);
                    if (type!=='general') assert.equal(result.preserved,true,msg);
                    if (theme==='blackberry') {
                        assert.equal(result.frameBg,'rgb(23, 38, 47)',msg);
                        assert.equal(result.outsideKeyboard,true,msg);
                        assert.equal(result.keys,37,msg);
                        assert.ok(result.deviceWidth<=350,msg);
                    }
                    if (theme==='ebook') assert.equal(result.frameBg,'rgb(248, 248, 244)',msg);
                    if (theme==='antique') {
                        assert.match(result.frameImage,/linear-gradient/);
                        assert.equal(result.scrollBg,{
                            general:'rgb(61, 53, 45)', memory:'rgb(53, 41, 42)',
                            world:'rgb(40, 59, 56)', people:'rgb(40, 50, 63)',
                        }[type],msg);
                    }
                    checked++;
                }
            } finally { await page.close(); }
        }
    } finally { await browser.close(); }
    assert.equal(checked,48);
});

test('Chromium: current, all and favorite shelf tabs read metadata only and preserve the linked-only preference', async () => {
    const browser = await chromium.launch({ headless:true });
    try {
        const page = await browser.newPage({ viewport:{width:390,height:800} });
        await page.setContent('<!doctype html><html><body></body></html>');
        await page.addStyleTag({ content:css });
        await page.addScriptTag({ content:library });
        await page.evaluate(() => {
            window.shelfCalls = { loads:0, translations:0, saves:0 };
            window.libraryFixture = window.createStandaloneLibrary({
                document, listBooks:()=>['Linked','Only favorite','Other'],
                linkedBooks:()=>new Set(['Linked']), getFavorites:()=>['Only favorite'],
                getTagMap:()=>({Linked:['Shared'],'Only favorite':['Shared'],Other:['Other tag']}),
                loadBook:async()=>{window.shelfCalls.loads++;}, loadTranslations:async()=>{window.shelfCalls.translations++;},
                getTheme:()=> 'blackberry', getType:()=> 'general', getLinkedOnly:()=>true,
                setLinkedOnly:async()=>{window.shelfCalls.saves++;}, notify:()=>{},
            });
            window.libraryFixture.open();
        });
        const listed = () => page.locator('[data-action="select-book"]').evaluateAll(nodes => nodes.map(node => node.dataset.book));
        assert.deepEqual(await listed(),['Linked']);
        for (const [scope, books, active] of [
            ['favorites',['Only favorite'],'favorites'],
            ['favorites',['Linked'],'linked'],
            ['all',['Only favorite','Linked','Other'],'all'],
            ['favorites',['Only favorite'],'favorites'],
            ['favorites',['Only favorite','Linked','Other'],'all'],
            ['favorites',['Only favorite'],'favorites'],
            ['linked',['Linked'],'linked'],
        ]) {
            const tab = page.locator('[data-action="shelf-scope"][data-filter="'+scope+'"]');
            await tab.click();
            assert.deepEqual(await listed(),books);
            const activeTab = page.locator('[data-action="shelf-scope"][aria-pressed="true"]');
            assert.equal(await activeTab.getAttribute('data-filter'),active);
            assert.equal(await page.locator('[data-filter="favorites"] .fa-solid.fa-star').evaluate(e=>getComputedStyle(e).webkitTextStrokeWidth),active==='favorites'?'0px':'1px');
        }
        const tagSelect = page.locator('#slb-library-shelf-tag-select');
        await tagSelect.selectOption('tag:Shared');
        await page.locator('[data-filter="all"]').click();
        assert.deepEqual(await listed(),['Only favorite','Linked']);
        const star = page.locator('[data-action="shelf-scope"][data-filter="favorites"]');
        await star.click();
        assert.deepEqual(await listed(),['Only favorite']);
        assert.equal(await tagSelect.inputValue(),'tag:Shared');
        await star.click();
        assert.deepEqual(await listed(),['Only favorite','Linked']);
        assert.equal(await tagSelect.inputValue(),'tag:Shared');
        assert.deepEqual(await page.evaluate(()=>window.shelfCalls),{loads:0,translations:0,saves:0});
    } finally { await browser.close(); }
});
