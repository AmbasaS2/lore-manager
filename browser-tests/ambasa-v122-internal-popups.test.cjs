const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { libraryFixtureScript } = require('./library-fixture-script.cjs');
const css=readFileSync(join(__dirname,'../library-shelf.css'),'utf8');
test('record menu stays within the visible reader; confirmation is inside the shell',async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--no-sandbox']}:{})});
 try {
   for(const width of [320,460,900]){
     const page=await browser.newPage({viewport:{width,height:720}});
     try {
       await page.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><body></body>');
       await page.addStyleTag({content:css});
       await page.addScriptTag({content:libraryFixtureScript()});
       for(const theme of ['mac','blackberry','ebook','antique']){
         for(const type of ['people','world','general','memory']){
           await page.evaluate(({width,theme,type})=>{
             window.fixture?.close({force:true});
             window.ai=0; window.confirm=()=>{throw Error('External browser confirmation')};
             window.fixture=window.createStandaloneLibrary({
               document,listBooks:()=>['Book'],linkedBooks:()=>new Set(['Book']),
               loadBook:async()=>({entries:{1:{uid:1,order:1,comment:'Long title',content:'A paragraph of sample lore. '.repeat(100)}}}),
               loadTranslations:async()=>{},translationFor:()=>({}),
               translateOne:async()=>{window.ai++;}, getTheme:()=>theme,
               getType:()=>type,getMemoryView:()=> 'continuous',
               getWindowSize:()=>({width:Math.min(width-20,760),height:560}),notify:()=>{}
             });
             window.fixture.open();
           },{width,theme,type});
           assert.equal(await page.evaluate(()=>window.fixture.openEntry('Book','1')),true);
           const trigger=page.locator('[data-action="more-tools"]').first();
           await trigger.scrollIntoViewIfNeeded();
           await page.evaluate(()=>{
               const screen=document.querySelector('.slb-library-screen-scroll');
               const t=document.querySelector('[data-action="more-tools"]');
               const a=t.getBoundingClientRect(), b=screen.getBoundingClientRect();
               screen.scrollTop+=a.bottom-b.bottom+12;
           });
           // Allow the deliberate scroll to settle before opening the menu.
           await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
           await trigger.click();
           const menu=page.locator('.slb-library-tools-popover:not([hidden])').first();
           await menu.waitFor({state:'visible'});
           const geometry=await menu.evaluate(el=>{
             const s=document.querySelector('.slb-library-screen-scroll').getBoundingClientRect();
             const r=el.getBoundingClientRect(), a=el.parentElement.querySelector('[data-action="more-tools"]').getBoundingClientRect();
             return {inside:r.top>=s.top-1&&r.bottom<=s.bottom+1&&r.left>=s.left-1&&r.right<=s.right+1,
                above:r.bottom<=a.top+1, spaceBelow:s.bottom-a.bottom, height:r.height, scroll:el.scrollHeight-el.clientHeight};
           });
           assert.ok(geometry.inside,JSON.stringify({theme,type,width,geometry}));
           if(geometry.spaceBelow<geometry.height+4)assert.ok(geometry.above,JSON.stringify({theme,type,width,geometry}));
           await menu.locator('[data-action="translate"]').click();
           await page.waitForFunction(()=>window.ai===1);
           assert.equal(await page.locator('.slb-library-confirm-dialog').count(),0);
           if(type==='people'){
               await trigger.click();
               await page.locator('.slb-library-tools-popover:not([hidden]) [data-action="edit"]').click();
               await page.locator('.slb-library-editor-text').fill('unsaved draft');
               await page.locator('[data-action="close"]').click();
               const dialog=page.locator('.slb-library-shell .slb-library-confirm-dialog');
               await dialog.waitFor();
               const fits=await dialog.evaluate(el=>{
                 const d=el.getBoundingClientRect(),s=el.closest('.slb-library-shell').getBoundingClientRect();
                 return d.top>=s.top&&d.bottom<=s.bottom&&d.left>=s.left&&d.right<=s.right;
               });
               assert.ok(fits);
               await dialog.locator('[data-action="confirm-cancel"]').click();
               assert.equal(await page.locator('.slb-library-editor-text').inputValue(),'unsaved draft');
               await page.locator('[data-action="close"]').click();
               await page.locator('[data-action="confirm-accept"]').click();
               await page.locator('#slb-library-overlay').waitFor({state:'detached'});
           }
           await page.evaluate(()=>window.fixture.close({force:true}));
         }
       }
     }finally{await page.close();}
   }
 }finally{await browser.close();}
});
