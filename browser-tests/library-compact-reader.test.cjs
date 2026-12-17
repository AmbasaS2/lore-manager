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
