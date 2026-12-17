const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { chromium } = require('playwright');
const { libraryFixtureScript } = require('./library-fixture-script.cjs');

test('gear-only theme selector, isolated slider and compact nonoverlapping headings in all themes', async () => {
    const browser = await chromium.launch({headless:true});
    try {
        for (const width of [320, 900]) {
            const page = await browser.newPage({viewport:{width,height:780}});
            try {
                await page.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><body style="font-size:22px"><input id="outside" type="range"></body>');
                await page.addStyleTag({content:readFileSync(join(__dirname,'../library-shelf.css'),'utf8')});
                // Hostile host theme simulates the oversized painted range in the report.
                await page.addStyleTag({content:`input[type=range] {appearance:auto!important;background:#252525!important;border:4px ridge #999!important;border-radius:20px!important;box-shadow:0 0 3px black!important;height:34px!important}
                input[type=range]::-webkit-slider-runnable-track {background:#111!important;height:14px!important;border:2px solid white!important}
                input[type=range]::-webkit-slider-thumb {background:#888!important;width:24px!important;height:24px!important}
                h1,h2,h3,h4,h5,h6,strong,b {font-size:32px!important;font-weight:900!important;line-height:1!important}`});
                await page.addScriptTag({content:libraryFixtureScript()});
                for (const theme of ['mac','blackberry','ebook','antique']) {
                    await page.evaluate(theme=>{
                        window.fixture?.close({force:true});
                        window.currentTheme=theme;window.size=44;window.saves=0;window.themeWrites=0;window.loads=0;
                        let mode='timeline',kind='memory';
                        const entries={1:{uid:1,order:1,comment:'A very long record heading that wraps naturally',content:'Timeline: 2025-10-18\n\n## Marchetti\n**Role**: A sample long story for the reader. ' + 'A sample long story. '.repeat(24),constant:true}};
                        window.fixture=window.createStandaloneLibrary({document,listBooks:()=>['Journal'],linkedBooks:()=>new Set(['Journal']),
                            loadBook:async()=>{window.loads++;return {entries}},loadTranslations:async()=>{},translationFor:()=>null,notify:()=>{},
                            getTheme:()=>window.currentTheme,setTheme:async value=>{window.themeWrites++;window.currentTheme=value},
                            getLauncherSize:()=>window.size,setLauncherSize:async value=>{window.saves++;window.size=value},
                            getWindowSize:()=>({width:Math.min(innerWidth-20,820),height:680}),
                            getType:()=>kind,setType:(_book,value)=>{kind=value},
                            getMemoryView:()=>mode,setMemoryView:async value=>{mode=value},
                            renderReadMarkdown:(target,text)=>{for(let i=1;i<=6;i++){const h=document.createElement('h'+i);h.textContent='Markdown heading '+i;target.append(h)}const p=document.createElement('p');const b=document.createElement('strong');b.textContent='Role';p.append(b, text);target.append(p)},
                        });window.fixture.open();
                    },theme);
                    const top=page.locator('.slb-library-top');
                    await top.locator('[data-action="settings"]').click();
                    const panel=top.locator('#slb-library-settings-panel');
                    const slider=panel.locator('#slb-library-launcher-level');
                    assert.ok(await slider.isVisible());
                    assert.equal(await top.locator('.slb-library-header-actions select').count(),0);
                    assert.equal(await panel.locator('select').count(),2);
                    assert.ok(await panel.locator('#slb-library-favorites-enabled').isChecked());
                    const checkboxGap=await panel.evaluate(el=>{
                        const first=el.querySelector('#slb-library-linked-only').parentElement.getBoundingClientRect();
                        const second=el.querySelector('#slb-library-favorites-enabled').parentElement.getBoundingClientRect();
                        return second.top-first.bottom;
                    });
                    assert.ok(checkboxGap>=4.9 && checkboxGap<=6,theme+' checkbox gap '+checkboxGap);
                    assert.equal(await panel.locator('#slb-library-memory-view').count(),0);
                    const geometry=await panel.evaluate(el=>{
                        const range=el.querySelector('#slb-library-launcher-level'),s=getComputedStyle(range);
                        const picker=el.querySelector('#slb-library-theme-mode');
                        const rows=[...el.querySelectorAll('.slb-library-launcher-level-setting,.slb-library-appearance,.slb-library-shelf-rows-setting,.slb-library-memory-view-setting')];
                        const bounds=el.getBoundingClientRect();
                        return {appearance:s.appearance,height:range.getBoundingClientRect().height,background:s.backgroundColor,border:s.borderTopWidth,shadow:s.boxShadow,
                            order:range.closest('.slb-library-launcher-level-setting').nextElementSibling===el.querySelector('.slb-library-font-scale-setting')&&el.querySelector('.slb-library-font-scale-setting').nextElementSibling===picker.parentElement,
                            fontRange:[getComputedStyle(el.querySelector('#slb-library-font-scale')).appearance,getComputedStyle(el.querySelector('#slb-library-font-scale')).borderTopWidth,el.querySelector('#slb-library-font-scale').getBoundingClientRect().height],
                            overflow:el.scrollWidth-el.clientWidth,controls:rows.map(r=>{const c=r.querySelector('select,input');const b=c.getBoundingClientRect();return [b.left,b.right,b.top,b.bottom]}),
                            bounds:[bounds.left,bounds.right,bounds.top,bounds.bottom]};
                    });
                    assert.equal(geometry.appearance,'none',JSON.stringify(geometry));
                    assert.equal(geometry.background,'rgba(0, 0, 0, 0)');
                    assert.equal(geometry.border,'0px');
                    assert.equal(geometry.shadow,'none');
                    assert.equal(geometry.height,24);
                    assert.equal(geometry.order,true);
                    assert.deepEqual(geometry.fontRange,['none','0px',24]);
                    assert.ok(geometry.overflow<=1);
                    for(const box of geometry.controls) assert.ok(box[0]>=geometry.bounds[0]&&box[1]<=geometry.bounds[1]+1,JSON.stringify(geometry));
                    assert.ok(geometry.controls.every(b=>Math.abs(b[0]-geometry.controls[0][0])<=1&&Math.abs(b[1]-geometry.controls[0][1])<=1),JSON.stringify(geometry));
                    await slider.focus();await slider.press('End');
                    await page.waitForFunction(()=>window.size===80&&window.saves===1);
                    await slider.press('Home');
                    await page.waitForFunction(()=>window.size===28&&window.saves===2);
                    // Theme switch remains a single explicit persisted action, without a book load.
                    await panel.locator('#slb-library-theme-mode').selectOption(theme==='mac'?'ebook':'mac');
                    await page.waitForFunction(()=>window.themeWrites===1);
                    assert.equal(await page.evaluate(()=>window.loads),0);
                    await panel.locator('#slb-library-theme-mode').selectOption(theme);
                    await page.waitForFunction(()=>window.themeWrites===2);
                    await top.locator('[data-action="settings"]').click();
                    assert.equal(await page.evaluate(()=>window.fixture.openEntry('Journal','1')),true);
                    const heading=page.locator('.slb-library-memory-record-heading').first();
                    const record=await heading.evaluate(el=>{
                        const date=el.querySelector('.slb-library-memory-date'),h=el.querySelector('h3');
                        const d=date.getBoundingClientRect(),t=h.getBoundingClientRect(),r=el.closest('.slb-library-memory-record');
                        const rb=r.getBoundingClientRect(),dot=getComputedStyle(r,'::before');
                        const body=r.querySelector('.slb-library-prose');
                        const proseSize=parseFloat(getComputedStyle(body).fontSize);
                        const markdownHeading=body.querySelector('h1');
                        return {title:parseFloat(getComputedStyle(h).fontSize),weight:getComputedStyle(h).fontWeight,proseSize,
                            markdownSize:parseFloat(getComputedStyle(markdownHeading).fontSize),
                            markdownHeadings:[...body.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(n=>({size:parseFloat(getComputedStyle(n).fontSize),weight:getComputedStyle(n).fontWeight})),
                            boldSize:parseFloat(getComputedStyle(body.querySelector('strong')).fontSize),
                            dateBottom:d.bottom,titleTop:t.top,dotRight:rb.left+parseFloat(dot.left)+parseFloat(dot.width),dateLeft:d.left};
                    });
                    assert.ok(record.title<=record.proseSize+2.1&&record.title>=record.proseSize,JSON.stringify(record));
                    assert.equal(record.weight,'700');
                    assert.ok(record.dateBottom<=record.titleTop+0.5,JSON.stringify(record));
                    assert.ok(record.dotRight<=record.dateLeft-4,JSON.stringify(record));
                    assert.ok(record.markdownHeadings.every(h=>Math.abs(h.size-record.proseSize*.95)<.1 && h.weight==='600'),JSON.stringify(record));
                    assert.ok(Math.abs(record.boldSize-record.proseSize)<.1,JSON.stringify(record));
                    const preview=await heading.evaluate(el=>{
                        const p=el.closest('.slb-library-memory-record').querySelector('.slb-library-memory-preview');
                        const h=p.querySelector('.slb-library-preview-heading'), b=p.querySelector('strong:not(.slb-library-preview-heading)');
                        return {body:parseFloat(getComputedStyle(p).fontSize),heading:parseFloat(getComputedStyle(h).fontSize),
                            weight:getComputedStyle(h).fontWeight,bold:parseFloat(getComputedStyle(b).fontSize)};
                    });
                    assert.ok(Math.abs(preview.heading-preview.body*.95)<.1 && preview.weight==='600' && Math.abs(preview.bold-preview.body)<.1,JSON.stringify(preview));
                    await page.locator('.slb-library-book-meta summary').click();
                    const chrome = await page.locator('.slb-library-reader-frame').evaluate(frame=>{
                        const nav=frame.querySelector('.slb-library-navigation');
                        const controls=[...nav.querySelectorAll('.slb-library-nav-tools button:not(.slb-library-reader-search-toggle),.slb-library-book-info select,.slb-library-reader-search-anchor')].filter(el=>el.getClientRects().length);
                        const count=frame.querySelector('.slb-library-mode-count');
                        const icon=count.querySelector('.slb-library-activation');
                        const range=document.createRange(); range.selectNodeContents(count.lastChild);
                        const a=icon.getBoundingClientRect(), b=range.getBoundingClientRect();
                        const date=frame.querySelector('.slb-library-memory-date');
                        const r=date.closest('.slb-library-memory-record');
                        const dot=getComputedStyle(r,'::before');
                        const d=date.getBoundingClientRect(), rb=r.getBoundingClientRect();
                        const center=box=>box.top+box.height/2;
                        return {padding:parseFloat(getComputedStyle(nav).paddingTop),
                            controls:controls.map(el=>({id:el.id||el.dataset.action,h:el.getBoundingClientRect().height,w:el.getBoundingClientRect().width})),
                            countDelta:Math.abs(center(a)-center(b)),
                            dotDelta:Math.abs(rb.top+parseFloat(getComputedStyle(r).borderTopWidth)+parseFloat(dot.top)+parseFloat(dot.height)/2-(d.top+parseFloat(getComputedStyle(date).lineHeight)/2))};
                    });
                    assert.ok(chrome.padding<=4,JSON.stringify(chrome));
                    assert.equal(chrome.controls.length,3,JSON.stringify(chrome));
                    assert.ok(await page.locator(".slb-library-header-actions [data-action=book-language]").isVisible());
                    for(const c of chrome.controls) assert.ok(Math.abs(c.h-26)<=1,JSON.stringify(chrome));
                    assert.ok(chrome.controls.find(c=>c.id==='slb-library-book-type').w>=60,JSON.stringify(chrome));
                    assert.ok(chrome.controls.find(c=>c.id==='slb-library-reader-memory-view').w>=60,JSON.stringify(chrome));
                    assert.ok(chrome.countDelta<=2,JSON.stringify(chrome));
                    assert.ok(chrome.dotDelta<=2,JSON.stringify(chrome));
                    await page.evaluate(()=>window.fixture.close({force:true}));
                }
            } finally { await page.close(); }
        }
    } finally { await browser.close(); }
});

test('activation marks stay immediately before left-aligned entry titles across four skins and all reader modes', async () => {
    const browser = await chromium.launch({headless:true});
    try {
        for (const width of [320,900]) {
            const page = await browser.newPage({viewport:{width,height:780}});
            try {
                await page.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><body style="font-size:18px"></body>');
                await page.addStyleTag({content:readFileSync(join(__dirname,'../library-shelf.css'),'utf8')});
                await page.addScriptTag({content:libraryFixtureScript()});
                for(const theme of ['mac','blackberry','ebook','antique']) {
                    for(const [kind,mode] of [['memory','timeline'],['memory','continuous'],['memory','page'],['general','timeline'],['people','timeline'],['world','timeline']]) {
                        await page.evaluate(({theme,kind,mode})=>{
                            window.fixture?.close({force:true});
                            const entries=Object.fromEntries([0,1,2].map(i=>[i,{uid:i,order:i,comment:'A long entry title that may wrap in a narrow window '+i,content:'A short scene.',constant:i===0,vectorized:i===1}]));
                            window.fixture=window.createStandaloneLibrary({document,listBooks:()=>['Journal'],linkedBooks:()=>new Set(['Journal']),
                                loadBook:async()=>({entries}),loadTranslations:async()=>{},translationFor:()=>null,notify:()=>{},
                                getTheme:()=>theme,getWindowSize:()=>({width:Math.min(innerWidth-20,820),height:680}),
                                getType:()=>kind,getMemoryView:()=>mode});
                            window.fixture.open();
                        },{theme,kind,mode});
                        if(kind==='people') {
                            await page.locator('[data-action="select-book"]').first().click();
                            await page.locator('.slb-library-person-row').first().waitFor();
                        } else {
                            assert.equal(await page.evaluate(()=>window.fixture.openEntry('Journal','0')),true);
                        }
                        const geometry=async()=>page.locator('.slb-library-reader-frame').evaluate(frame=>[...frame.querySelectorAll('.slb-library-entry-title')].filter(el=>el.getClientRects().length).map(el=>{
                            const mark=el.firstElementChild,txt=el.lastElementChild;
                            const a=mark.getBoundingClientRect(),b=txt.getBoundingClientRect();
                            const style=getComputedStyle(el),range=document.createRange();range.selectNodeContents(txt);
                            const heading=el.closest('.slb-library-detail-head,.slb-library-memory-record-heading,.slb-library-diary-heading');
                            const tint=heading?getComputedStyle(heading).backgroundColor:null;
                            const lines=[...range.getClientRects()].filter(rect=>rect.width>0);
                            return {mode:mark.className,first:mark.classList.contains('slb-library-activation'),position:getComputedStyle(mark).position,gap:b.left-a.right,
                                justify:style.justifyContent,align:getComputedStyle(txt).textAlign,tint,
                                lineOffset:Math.max(0,...lines.map(rect=>Math.abs(rect.left-b.left))),
                                vertical:Math.abs(a.top+a.height/2-(b.top+parseFloat(getComputedStyle(el).lineHeight)/2))};
                        }));
                        const check=async()=>{
                            const rows=await geometry();
                            assert.ok(rows.length>0,theme+'/'+kind+'/'+mode);
                            for(const r of rows) {
                                assert.ok(r.first && r.position==='static' && r.gap>=0 && r.gap<=6 && r.vertical<=3,JSON.stringify({theme,kind,mode,width,r}));
                                assert.ok(['start','flex-start','flow-start'].includes(r.justify),JSON.stringify({theme,kind,mode,width,r}));
                                assert.ok(['start','left'].includes(r.align)&&r.lineOffset<=1,JSON.stringify({theme,kind,mode,width,r}));
                                if(r.tint!==null)assert.match(r.tint,/^rgba\(\d+, \d+, \d+, 0\.0[89]\)$/,JSON.stringify({theme,kind,mode,width,r}));
                            }
                        };
                        await check();
                        if(kind!=='people') {
                            const tools=page.locator('.slb-library-detail .slb-library-reader-tools').first();
                            if(await tools.count()) {
                                const g=await tools.evaluate(el=>{
                                    const a=el.parentElement.querySelector('.slb-library-entry-title').getBoundingClientRect();
                                    const b=el.querySelector('.slb-library-more-tools').getBoundingClientRect();
                                    const row=el.getBoundingClientRect();
                                    return {b:b.height,dy:Math.abs(a.top-b.top),gap:b.left-a.right,right:Math.abs(el.parentElement.getBoundingClientRect().right-b.right),inside:b.left>=row.left-1};
                                });
                                assert.ok(g.b===24 && g.dy<=8 && g.gap>=0 && g.right<=2 && g.inside,JSON.stringify({theme,kind,mode,width,g}));
                            }
                        }
                        if(kind==='world') {
                            await page.locator('[data-action="world-toc-toggle"]').click();
                            await check();
                            const layout=await page.locator('.slb-library-detail-world').first().evaluate(el=>{
                                const head=el.querySelector('.slb-library-detail-head').getBoundingClientRect(), pages=el.querySelector('.slb-library-pages').getBoundingClientRect(), box=el.getBoundingClientRect();
                                return {headBottom:head.bottom,bodyTop:pages.top,ratio:pages.width/box.width,
                                    onlySelected:el.parentElement.children.length===1};
                            });
                            assert.ok(layout.headBottom<=layout.bodyTop+1 && layout.ratio>=.85 && layout.onlySelected,JSON.stringify({theme,width,layout}));
                        }
                        if(kind==='people') {await page.locator('.slb-library-person-row').first().click();await page.locator('.slb-library-detail-head').waitFor();await check();}
                        await page.evaluate(()=>window.fixture.close({force:true}));
                    }
                }
            } finally {await page.close();}
        }
    } finally {await browser.close();}
});
