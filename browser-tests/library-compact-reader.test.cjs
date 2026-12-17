const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const css=readFileSync(join(__dirname,'..','library-shelf.css'),'utf8');
const script=require('./library-fixture-script.cjs').libraryFixtureScript();

test('compact reader keeps search in-flow, preserves live detail, and moves between entries across TOC pages',async()=>{
    const browser=await chromium.launch({headless:true});
    try{
        for(const width of [360,490,820]){
            const page=await browser.newPage({viewport:{width,height:820}});
            await page.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><body></body>');
            await page.addStyleTag({content:css});
            await page.addScriptTag({content:script});
            for(const theme of ['mac','blackberry','ebook','antique']){
                await page.evaluate(async(theme)=>{
                    window.fixture?.close();
                    window.reads=0;
                    const entries=Object.fromEntries(Array.from({length:12},(_,i)=>[i,{uid:i,order:i,comment:'Entry '+i,content:'Content '+i,constant:true}]));
                    window.fixture=window.createStandaloneLibrary({
                        document,listBooks:()=>['Book'],linkedBooks:()=>new Set(['Book']),
                        loadBook:async()=>{window.reads++;return{entries}},loadTranslations:async()=>{},
                        translationFor:()=>null,notify:()=>{},getType:()=> 'world',getTheme:()=>theme,
                        getListPageSize:()=>5,getListOrder:()=> 'normal',getWindowSize:narrow=>narrow?null:{width:490,height:700},
                    });
                    window.fixture.open();
                    document.querySelector('[data-action="select-book"]').click();
                },theme);
                const msg=theme+'/'+width;
                const detail=page.locator('.slb-library-detail-world');
                await detail.waitFor();
                const search=page.locator('#slb-library-search');
                const toggle=page.locator('[data-action="world-toc-toggle"]');
                const prev=page.locator('[data-action="reader-entry-prev"]');
                const next=page.locator('[data-action="reader-entry-next"]');
                assert.equal(await toggle.getAttribute('aria-expanded'),'false',msg);
                assert.equal(await prev.isDisabled(),true,msg);
                const back=page.locator('.slb-library-reader-bookline [data-action="books"]');
                assert.equal(await back.isVisible(),true,msg);
                assert.equal(await search.isVisible(),true,msg);
                const before=await search.boundingBox();
                await search.focus();
                await search.fill('Entry');
                const after=await search.boundingBox();
                assert.ok(Math.abs(before.x-after.x)<=1&&Math.abs(before.y-after.y)<=1&&Math.abs(before.width-after.width)<=1,msg);
                await search.fill('');
                const live=await detail.elementHandle();
                await toggle.click();
                assert.equal(await page.locator('.slb-library-order-select').isVisible(),true,msg);
                assert.equal(await page.locator('.slb-library-page-size-select').isVisible(),true,msg);
                await toggle.click();
                assert.equal(await live.evaluate(node=>node.isConnected),true,msg);
                for(let i=0;i<5;i++) await next.click();
                assert.equal(await detail.getAttribute('data-uid'),'5',msg);
                assert.equal(await toggle.getAttribute('aria-expanded'),'false',msg);
                await toggle.click();
                assert.equal(await page.locator('.slb-library-index-item.is-selected').getAttribute('data-uid'),'5',msg);
                await toggle.click();
                await prev.click();
                assert.equal(await detail.getAttribute('data-uid'),'4',msg);
                assert.equal(await page.evaluate(()=>window.reads),1,msg);
                await search.fill('Entry 10');
                await search.press('Enter');
                assert.equal(await detail.getAttribute('data-uid'),'10',msg);
                assert.equal(await next.isDisabled(),true,msg);
                await back.click();
                await page.locator('[data-action="select-book"]').first().waitFor();
            }
            await page.close();
        }
    }finally{await browser.close()}
});

test('one-line header at minimum width, book settings in the disclosure, and encyclopedia shows only the selected entry',async()=>{
    const browser=await chromium.launch({headless:true});
    try{
        for(const width of [280,320,490]){
            const page=await browser.newPage({viewport:{width,height:760}});
            await page.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><body></body>');
            await page.addStyleTag({content:css+'\n.fa-ellipsis::before { content: "•••"; display: inline-block; width:12px; }'}); await page.addScriptTag({content:script});
            for(const theme of ['mac','blackberry','ebook','antique']){
                await page.evaluate(theme=>{
                    window.fixture?.close();
                    const name='A very long lorebook title that must never wrap';
                    window.stats={reads:0,tagWrites:0,viewWrites:0,favorites:0};
                    window.type='memory'; window.view='page';window.tags=['Original'];window.fav=[];
                    const entries=Object.fromEntries(Array.from({length:12},(_,i)=>[i,{uid:i,order:i,comment:'Entry '+i,content:'Unique prose '+i,constant:i<4,vectorized:i>=4&&i<7,disable:i>=10}]));
                    window.fixture=window.createStandaloneLibrary({
                        document,listBooks:()=>[name],linkedBooks:()=>new Set([name]),
                        loadBook:async()=>{window.stats.reads++;return{entries}},loadTranslations:async()=>{},translationFor:()=>null,notify:()=>{},
                        getType:()=>window.type,setType:(_b,v)=>{window.type=v},
                        getTheme:()=>theme,getMemoryView:()=>window.view,setMemoryView:async v=>{window.view=v;window.stats.viewWrites++},
                        getTags:()=>window.tags,getTagMap:()=>({[name]:window.tags}),setTags:async(_b,t)=>{window.tags=t;window.stats.tagWrites++},
                        getFavorites:()=>window.fav,setFavorites:async f=>{window.fav=f;window.stats.favorites++},
                        getListPageSize:()=>5,getListOrder:()=> 'normal',getFontScale:()=>125,getWindowSize:()=>({width:innerWidth,height:700})
                    });
                    fixture.open(); document.querySelector('[data-action="select-book"]').click();
                },theme);
                const msg=theme+'/'+width;
                const header=page.locator('.slb-library-reader-bookline');
                await header.waitFor();
                const search=page.locator('#slb-library-search');
                const menu=page.locator('.slb-library-book-meta summary');
                const panel=page.locator('.slb-library-book-tag-picker');
                const type=page.locator('#slb-library-book-type');
                const view=page.locator('#slb-library-reader-memory-view');
                assert.equal(await panel.isVisible(),false,msg);
                assert.equal(await type.isVisible(),false,msg);
                assert.equal(await view.isVisible(),false,msg);
                assert.equal(await page.locator('.slb-library-entry-stepper > span').textContent(),'1 / 12',msg);
                assert.equal(await page.locator('.slb-library-diary-page-number,.slb-library-diary-pager > span').count(),0,msg);
                const geo=await header.evaluate(el=>{
                    const h=el.getBoundingClientRect();
                    const nodes=[...el.querySelectorAll(':scope > button, :scope > strong, :scope > .slb-library-reader-book-tags summary, :scope > .slb-library-nav-tools > button, :scope > .slb-library-nav-tools > .slb-library-reader-search-anchor')];
                    return {height:h.height,rects:nodes.map(n=>{const r=n.getBoundingClientRect();return {l:r.left-h.left,r:r.right-h.left,y:r.top+r.height/2-h.top,w:r.width,tag:n.className}}),width:h.width,whiteSpace:getComputedStyle(el.querySelector('strong')).whiteSpace};
                });
                assert.equal(geo.rects.length,5,msg+JSON.stringify(geo));
                assert.ok(geo.rects.every(r=>r.l>=-1&&r.r<=geo.width+1&&r.w>0&&Math.abs(r.y-geo.height/2)<=2),msg+JSON.stringify(geo));
                assert.equal(geo.whiteSpace,'nowrap',msg);
                const lang=page.locator('.slb-library-header-actions [data-action="book-language"]');
                assert.ok(await lang.evaluate(e=>e.nextElementSibling.dataset.action==='minimize'),msg);
                assert.ok(await header.locator('.slb-library-heading-star').evaluate(e=>e.nextElementSibling.classList.contains('slb-library-reader-book-title')),msg);
                const readIconStyle=loc=>loc.evaluate(el=>{
                    const st=getComputedStyle(el),b=el.getBoundingClientRect(),i=el.querySelector('i').getBoundingClientRect();
                    return {background:st.backgroundColor,border:st.borderTopWidth,shadow:st.boxShadow,color:st.color,
                        x:b.x,y:b.y,w:b.width,h:b.height,iconMid:i.top+i.height/2,iconMidX:i.left+i.width/2};
                });
                const plain=st=>st.background==='rgba(0, 0, 0, 0)'&&st.border==='0px'&&st.shadow==='none';
                const closedMenu=await readIconStyle(menu);
                assert.ok(plain(closedMenu)&&closedMenu.w>=24&&closedMenu.h>=24,msg+JSON.stringify(closedMenu));
                assert.ok(Math.abs(closedMenu.iconMidX-(closedMenu.x+closedMenu.w/2))<=.5,msg+JSON.stringify(closedMenu));
                assert.equal(await lang.getAttribute('aria-pressed'),'true',msg);
                const translated=await readIconStyle(lang);
                assert.ok(plain(translated)&&translated.w===27&&translated.h>=24,msg+JSON.stringify(translated));
                await lang.click();
                const original=await readIconStyle(lang);
                assert.equal(await lang.getAttribute('aria-pressed'),'false',msg);
                assert.ok(plain(original)&&original.color!==translated.color,msg);
                assert.deepEqual([original.x,original.y,original.w,original.h],[translated.x,translated.y,translated.w,translated.h],msg);
                await lang.click();
                assert.equal(await lang.getAttribute('aria-pressed'),'true',msg);
                assert.equal((await readIconStyle(lang)).color,translated.color,msg);
                const before=await search.boundingBox();
                await search.fill('Entry');await search.fill('');
                const after=await search.boundingBox();
                assert.ok(Math.abs(before.x-after.x)<=1&&Math.abs(before.y-after.y)<=1,msg);
                const inner=await page.locator('.slb-library-reader-inner').elementHandle();
                await menu.click();
                await panel.waitFor();
                const openMenu=await readIconStyle(menu);
                assert.ok(plain(openMenu)&&openMenu.color!==closedMenu.color,msg);
                assert.ok(Math.abs(openMenu.iconMidX-(openMenu.x+openMenu.w/2))<=.5,msg+JSON.stringify(openMenu));
                assert.deepEqual([openMenu.x,openMenu.y,openMenu.w,openMenu.h],[closedMenu.x,closedMenu.y,closedMenu.w,closedMenu.h],msg);
                const titleBox=await header.locator('.slb-library-reader-book-title').boundingBox();
                assert.ok(Math.abs(openMenu.iconMid-(titleBox.y+titleBox.height/2))<=1,msg);
                assert.equal(await type.inputValue(),'memory',msg);
                assert.ok(await panel.locator('label[for="slb-library-book-type"]').evaluate(el=>{const r=el.getBoundingClientRect();return r.width>20&&r.height>5&&getComputedStyle(el).clipPath==='none'}),msg);

                assert.equal(await view.inputValue(),'page',msg);
                assert.ok(await view.isVisible(),msg);
                assert.match(await panel.locator('.slb-library-book-counts').textContent(),/12개 항목.*상시 4.*키워드 3.*벡터 3.*주입 안 함 2/,msg);
                assert.equal(await panel.getByText('A very long lorebook title that must never wrap',{exact:true}).count(),0,msg);
                assert.equal(await inner.evaluate(el=>el.isConnected),true,msg);
                const panelBox=await panel.boundingBox(), headerBox=await header.boundingBox();
                assert.ok(panelBox.x>=headerBox.x-1&&panelBox.x+panelBox.width<=headerBox.x+headerBox.width+1,msg+JSON.stringify({panelBox,headerBox}));
                await view.selectOption('timeline');
                await page.waitForFunction(()=>window.view==='timeline');
                if(!await panel.isVisible())await menu.click();
                await type.selectOption('world');
                await page.locator('.slb-library-detail-world').waitFor();
                if(!await panel.isVisible())await menu.click();
                assert.equal(await type.inputValue(),'world',msg);
                assert.equal(await view.isVisible(),false,msg);
                await page.locator('#slb-library-book-tag-input').fill('New tag');
                await page.locator('[data-action="book-tag-save"]').click();
                await page.waitForFunction(()=>window.stats.tagWrites===1&&window.tags[0]==='New tag');
                if(await panel.isVisible())await menu.click();
                await page.locator('[data-action="heading-favorite"]').click();
                await page.waitForFunction(()=>window.stats.favorites===1);
                const toggle=page.locator('[data-action="world-toc-toggle"]');
                await toggle.click();
                for(const uid of ['4','1','3']){
                    await page.locator('.slb-library-index-item[data-uid="'+uid+'"]').click();
                    const paper=page.locator('.slb-library-index-paper');
                    assert.equal(await paper.locator('.slb-library-detail').count(),1,msg);
                    assert.equal(await paper.locator('.slb-library-detail').getAttribute('data-uid'),uid,msg);
                    assert.equal(await paper.locator(':scope > *').count(),1,msg);
                    assert.equal(await toggle.getAttribute('aria-expanded'),'true',msg);
                }
                assert.deepEqual(await page.evaluate(()=>window.stats),{reads:1,tagWrites:1,viewWrites:1,favorites:1},msg);
            }
            await page.close();
        }
    }finally{await browser.close()}
});

test('reader position uses the heading font scale and borderless arrows without shrinking hit targets',async()=>{
    const browser=await chromium.launch({headless:true});
    try{
        for(const width of [280,820]){
            const page=await browser.newPage({viewport:{width,height:820}});
            try{
                await page.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><body></body>');
                await page.addStyleTag({content:css+'\n.fa-chevron-left::before {content:"‹"} .fa-chevron-right::before {content:"›"}'});
                await page.addScriptTag({content:script});
                for(const theme of ['mac','blackberry','ebook','antique'])for(const type of ['people','world','memory','general']){
                    await page.evaluate(({theme,type})=>{
                        window.fixture?.close();
                        window.reads=0;
                        const entries=Object.fromEntries(Array.from({length:141},(_,i)=>[i,{uid:i,order:i,comment:'Entry '+i,content:'Content '+i}]));
                        window.fixture=window.createStandaloneLibrary({
                            document,listBooks:()=>['Book'],linkedBooks:()=>new Set(['Book']),
                            loadBook:async()=>{reads++;return{entries}},loadTranslations:async()=>{},
                            translationFor:()=>null,notify:()=>{},getType:()=>type,getTheme:()=>theme,
                            getMemoryView:()=> 'page',getListPageSize:()=>5,getFontScale:()=>90,
                            getWindowSize:narrow=>narrow?null:{width:760,height:700},
                        });
                        window.fixture.open();
                        document.querySelector('[data-action="select-book"]').click();
                    },{theme,type});
                    if(type==='people'||type==='general')await page.locator('[data-action="entry"]').first().click();
                    const stepper=page.locator('.slb-library-entry-stepper');
                    await stepper.waitFor();
                    const counter=stepper.locator('span');
                    const first=await counter.textContent();
                    if(type==='people'){
                        assert.equal(await page.locator('.slb-library-person-back,[data-action="people-back"]').count(),0);
                        const detail=await page.locator('.slb-library-detail-people').elementHandle();
                        const toc=page.locator('[data-action="people-toc-toggle"]');
                        await toc.click();
                        assert.equal(await page.locator('#slb-library-people-contents').isVisible(),true);
                        await toc.click();
                        assert.ok(await detail.evaluate(el=>el.isConnected));
                    }
                    if(theme==='ebook'){
                        const area=await page.locator('.slb-library-reader-frame').evaluate(el=>{
                            const inner=el.querySelector('.slb-library-reader-inner');
                            const paper=el.querySelector('.slb-library-ebook-paper');
                            const header=el.querySelector('.slb-library-reader-bookline');
                            const screen=el.closest('.slb-library-screen-scroll');
                            const r=n=>n.getBoundingClientRect();
                            return {outerPadding:getComputedStyle(el).padding,paperPadding:getComputedStyle(paper).padding,
                                innerPadding:getComputedStyle(inner).padding,innerW:r(inner).width,paperW:r(paper).width,
                                headerTop:r(header).top-r(screen).top,headerLeft:r(header).left-r(screen).left,
                                detailTop:el.querySelector('.slb-library-detail-people')?r(el.querySelector('.slb-library-detail-people')).top-r(screen).top:null,
                                overflow:screen.scrollWidth-screen.clientWidth};
                        });
                        assert.equal(area.outerPadding,'0px');
                        assert.equal(area.paperPadding,'0px');
                        assert.equal(area.innerPadding,'4px 6px');
                        assert.ok(Math.abs(area.innerW-area.paperW)<1,JSON.stringify(area));
                        assert.ok(area.headerTop<=24&&area.headerLeft<=26&&area.overflow<=2,JSON.stringify(area));
                        if(area.detailTop!==null)assert.ok(area.detailTop<=130,JSON.stringify(area));
                    }
                    const same=await stepper.elementHandle();
                    for(const scale of [.9,1,1.25]){
                        await page.locator('#slb-library-overlay').evaluate((el,v)=>el.style.setProperty('--slb-font-scale',String(v)),scale);
                        const result=await stepper.evaluate(el=>{
                            const font=n=>parseFloat(getComputedStyle(n).fontSize);
                            const label=el.parentElement.querySelector('.slb-library-toc-label,.slb-library-catalog-toc summary');
                            const rect=el.getBoundingClientRect(),parent=el.parentElement.getBoundingClientRect();
                            return {counter:font(el.querySelector('span')),label:label?font(label):null,
                                arrows:[...el.querySelectorAll('button')].map(b=>({
                                    font:font(b.querySelector('i')),border:getComputedStyle(b).borderTopWidth,
                                    width:b.getBoundingClientRect().width,height:b.getBoundingClientRect().height,
                                    bg:getComputedStyle(b).backgroundColor,
                                })),contained:rect.left>=parent.left-1&&rect.right<=parent.right+1};
                        });
                        const msg=JSON.stringify({width,theme,type,scale,result});
                        assert.ok(Math.abs(result.counter-11*scale)<.05,msg);
                        if(result.label!==null)assert.ok(Math.abs(result.label-result.counter)<.05,msg);
                        assert.ok(result.contained,msg);
                        for(const a of result.arrows){
                            assert.ok(Math.abs(a.font-11*scale*.85)<.05,msg);
                            assert.equal(a.border,'0px',msg);
                            assert.equal(a.bg,'rgba(0, 0, 0, 0)',msg);
                            assert.ok(a.width>=23&&a.height>=24,msg);
                        }
                        assert.ok(await same.evaluate(el=>el.isConnected),msg);
                    }
                    await stepper.locator('[data-action="reader-entry-next"]').click();
                    assert.notEqual(await counter.textContent(),first);
                    await stepper.locator('[data-action="reader-entry-prev"]').click();
                    assert.equal(await counter.textContent(),first);
                    assert.equal(await page.evaluate(()=>reads),1);
                }
            }finally{await page.close()}
        }
    }finally{await browser.close()}
});

test('flat reader surfaces, compact heading gaps and a single card directory at all supported widths',async()=>{
    const browser=await chromium.launch({headless:true});
    try{
        for(const width of [280,460,820]){
            const page=await browser.newPage({viewport:{width,height:820}});
            try{
                await page.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><body></body>');
                await page.addStyleTag({content:css});
                await page.addScriptTag({content:script});
                for(const theme of ['mac','blackberry','ebook','antique'])for(const [type,view] of [
                    ['general','page'],['memory','timeline'],['memory','continuous'],['memory','page'],['world','page'],['people','page']
                ]){
                    const msg=[width,theme,type,view].join('/');
                    await page.evaluate(({theme,type,view,width})=>{
                        window.fixture?.close();window.reads=0;
                        const entries=Object.fromEntries(Array.from({length:17},(_,i)=>[i,{uid:i,order:i,comment:'Entry '+i,content:'Unique prose '+i,constant:true}]));
                        window.fixture=window.createStandaloneLibrary({
                            document,listBooks:()=>['Book'],linkedBooks:()=>new Set(['Book']),
                            loadBook:async()=>{reads++;return{entries}},loadTranslations:async()=>{},translationFor:()=>null,notify:()=>{},
                            getType:()=>type,getTheme:()=>theme,getMemoryView:()=>view,getListPageSize:()=>5,
                            getWindowSize:narrow=>narrow?null:{width:Math.min(790,width),height:760}
                        });
                        fixture.open();document.querySelector('[data-action="select-book"]').click();
                    },{theme,type,view,width});
                    await page.locator('.slb-library-reader-inner').waitFor();
                    const checkFlat=async()=>{
                        const surfaces=await page.locator('.slb-library-reader-frame :is(.slb-library-diary-toc,.slb-library-person-directory,.slb-library-index,.slb-library-index-layout,.slb-library-catalog-toc,.slb-library-catalog-frame,.slb-library-clean-list,.slb-library-paged-contents)').evaluateAll(els=>els.map(el=>{
                            const s=getComputedStyle(el);return {cls:el.className,borders:[s.borderTopWidth,s.borderRightWidth,s.borderBottomWidth,s.borderLeftWidth],radius:s.borderRadius};
                        }));
                        for(const surface of surfaces)assert.ok(surface.borders.every(w=>w==='0px')&&surface.radius==='0px',msg+JSON.stringify(surface));
                        assert.ok(await page.locator('.slb-library-screen-scroll').evaluate(e=>e.scrollWidth-e.clientWidth<=2),msg+' horizontal overflow');
                    };
                    await checkFlat();
                    if(type==='general'){
                        const cards=page.locator('#slb-library-catalog-contents [data-action="entry"]');
                        const detail=page.locator('.slb-library-detail');
                        assert.equal(await page.locator('.slb-library-catalog-toc,[data-action="catalog-jump"]').count(),0,msg);
                        assert.equal(await cards.count(),5,msg);
                        assert.equal(await cards.first().isVisible(),true,msg);
                        assert.equal(await detail.count(),0,msg);
                        await page.locator('[data-action="catalog-list-next"]').click();
                        assert.equal(await cards.first().getAttribute('data-uid'),'5',msg);
                        assert.equal(await detail.count(),0,msg);
                        await cards.nth(1).click();
                        assert.equal(await detail.count(),1,msg);
                        assert.equal(await detail.getAttribute('data-uid'),'6',msg);
                        assert.equal(await cards.count(),5,msg);
                        assert.equal(await cards.first().isVisible(),true,msg);
                        assert.equal(await cards.nth(1).getAttribute('aria-current'),'true',msg);
                        assert.ok(await detail.evaluate(e=>e.getBoundingClientRect().top>document.querySelector('#slb-library-catalog-contents').getBoundingClientRect().bottom),msg);
                        assert.equal(await page.locator('.slb-library-catalog-pager > small,.slb-library-catalog-pager > span').count(),0,msg);
                        assert.equal(await page.locator('.slb-library-catalog-pager > button').count(),4,msg);
                        assert.equal(await page.locator('.slb-library-entry-stepper > span').count(),1,msg);
                        await page.locator('[data-action="reader-entry-next"]').click();
                        assert.equal(await detail.getAttribute('data-uid'),'7',msg);
                        await page.locator('[data-action="catalog-back"]').click();
                        assert.equal(await detail.count(),0,msg);
                        assert.equal(await cards.count(),5,msg);
                        assert.equal(await cards.first().getAttribute('data-uid'),'5',msg);
                        assert.equal(await cards.first().isVisible(),true,msg);
                    }else if(type==='world'){
                        const gap=await page.locator('.slb-library-reader-inner').evaluate(e=>e.querySelector('.slb-library-detail-head h3').getBoundingClientRect().top-e.querySelector('#slb-library-world-contents').getBoundingClientRect().bottom);
                        assert.ok(gap>=0&&gap<=18,msg+' heading gap '+gap);
                        await page.locator('[data-action="world-toc-toggle"]').click();await checkFlat();
                        await page.locator('[data-action="world-toc-toggle"]').click();
                    }else if(type==='people'){
                        await page.locator('[data-action="entry"]').first().click();
                        assert.equal(await page.locator('[data-action="people-back"],.slb-library-person-back').count(),0,msg);
                        await checkFlat();
                        await page.locator('[data-action="people-toc-toggle"]').click();await checkFlat();
                    }else{
                        const toc=page.locator('[data-action="memory-toc-toggle"]');
                        await toc.click();await checkFlat();await toc.click();
                        if(view==='page'){
                            assert.equal(await page.locator('.slb-library-entry-stepper > span').count(),1,msg);
                            assert.equal(await page.locator('.slb-library-diary-page-number,.slb-library-diary-pager > span').count(),0,msg);
                        }else if(view==='timeline'){
                            const open=page.locator('[data-action="memory-toggle-full"]').first();
                            await open.click();await checkFlat();await open.click();
                        }
                    }
                    assert.equal(await page.evaluate(()=>reads),1,msg);
                }
            }finally{await page.close()}
        }
    }finally{await browser.close()}
});
