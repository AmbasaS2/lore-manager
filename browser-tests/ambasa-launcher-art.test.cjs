const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const root=join(__dirname,'..');
const css=readFileSync(join(root,'library-shelf.css'),'utf8');
const library=require('./library-fixture-script.cjs').libraryFixtureScript();
test('Chromium: all four actual SVG launchers at phone and desktop widths, with stable nodes',async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--no-sandbox']}: {})});
 try{
  for(const width of [320,900]){
   const page=await browser.newPage({viewport:{width,height:740}});
   try{
    await page.route('http://library.test/**',async route=>{
     const path=new URL(route.request().url()).pathname;
     if(path==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><html><body></body></html>'});
     if(/^\/assets\/launcher\/(mac|blackberry|ebook|antique)\.svg$/.test(path))
      return route.fulfill({contentType:'image/svg+xml',body:readFileSync(join(root,path.slice(1)),'utf8')});
     return route.fulfill({status:404,body:''});
    });
    await page.goto('http://library.test/');
    await page.addStyleTag({content:css});
    // Simulate a host theme loaded after the extension, including !important.
    await page.addStyleTag({content:`
      body[data-host-theme="dark"] select,body[data-host-theme="dark"] select option {
        background:#18212b !important;color:#fff !important;border-color:#a07142 !important;color-scheme:dark !important;
      }
      body[data-host-theme="light"] select,body[data-host-theme="light"] select option {
        background:#ffefd5 !important;color:#881122 !important;border-color:#ab1234 !important;color-scheme:light !important;
      }`});
    await page.addScriptTag({content:library});
    const palettes={
      mac:['rgb(245, 247, 250)','rgb(48, 61, 76)','rgb(203, 213, 225)','light'],
      blackberry:['rgb(37, 61, 74)','rgb(225, 234, 240)','rgb(69, 99, 113)','dark'],
      ebook:['rgb(244, 245, 239)','rgb(48, 53, 51)','rgb(199, 204, 196)','light'],
      antique:['rgb(255, 253, 250)','rgb(56, 50, 43)','rgb(215, 207, 197)','light']
    };
    for(const theme of ['mac','blackberry','ebook','antique']){
     const tags=await page.evaluate(theme=>{
      window.libraryFixture?.close();
      window.iconSize=44;window.reads=0;window.bookReads=0;
      window.libraryFixture=window.createStandaloneLibrary({
       document,listBooks:()=>['Book'],linkedBooks:()=>new Set(['Book']),loadBook:async()=>{window.bookReads++;return {entries:{1:{uid:1,order:1,comment:'Record',content:'Saved content'}}};},
       loadTranslations:async()=>{},translationFor:()=>({}),saveContent:async()=>{},saveTranslation:async()=>{},translateOne:async()=>{},openAdvanced:()=>{},
       getType:()=> 'general',getTheme:()=>theme,getTagMap:()=>({Book:['Tag']}),getLauncherSize:()=>{window.reads++;return window.iconSize;},getLinkedOnly:()=>true,notify:()=>{}
      });
      window.libraryFixture.open();
      const picker=document.getElementById('slb-library-shelf-tag-select');
      const option=picker.options[1];
      const samples=['dark','light'].map(host=>{
        document.body.dataset.hostTheme=host;
        const style=getComputedStyle(picker),entry=getComputedStyle(option);
        return [style.backgroundColor,style.color,style.borderTopColor,style.colorScheme,entry.backgroundColor,entry.color];
      });
      const tag=option.value;
      document.querySelector('[data-action="select-book"]').click();
      return {samples,tag};
     },theme);
     assert.equal(tags.tag,'tag:Tag');
     const palette=palettes[theme];
     for(const sample of tags.samples) assert.deepEqual(sample,[...palette,palette[0],palette[1]],theme);
     await page.waitForSelector('.slb-library-body[data-type="general"]');
     const result=await page.evaluate(async theme=>{
      const q=s=>document.querySelector(s),body=q('.slb-library-body'),launcher=q('[data-action="restore"]');
      q('[data-action="minimize"]').click();
      const style=getComputedStyle(launcher),url=style.backgroundImage;
      const first=launcher.getBoundingClientRect();
      const image=new Image();image.src=url.match(/url\(["']?(.*?)["']?\)$/)[1];await image.decode();
      const before=window.reads;
      window.libraryFixture.updateLauncherSize(62);
      const preview=launcher.getBoundingClientRect().width;
      const previewReads=window.reads-before;
      window.iconSize=80;window.libraryFixture.updateLauncherSize();
      const big=launcher.getBoundingClientRect();
      window.iconSize=28;window.libraryFixture.updateLauncherSize();
      const small=launcher.getBoundingClientRect();
      const same=q('[data-action="restore"]')===launcher&&q('.slb-library-body')===body;
      const transparent=style.backgroundColor==='rgba(0, 0, 0, 0)'&&style.borderTopWidth==='0px';
      q('[data-action="restore"]').click();
      return {url,first:first.width,preview,previewReads,big:big.width,small:small.width,right:big.right,bottom:big.bottom,same,transparent,reads:window.reads-before,bookReads:window.bookReads,restored:q('.slb-library-body')===body&&!q('.slb-library-shell').hidden};
     },theme);
     assert.ok(result.url.includes('/assets/launcher/'+theme+'.svg'),theme);
     assert.equal(result.first,44);assert.equal(result.preview,62);assert.equal(result.previewReads,0);assert.equal(result.big,80);assert.equal(result.small,28);
     assert.ok(result.right<=width-8+1);assert.ok(result.bottom<=740-8+1);
     assert.ok(result.same&&result.transparent&&result.restored,JSON.stringify(result));
     assert.equal(result.reads,2);assert.equal(result.bookReads,1);
    }
   }finally{await page.close();}
  }
 }finally{await browser.close();}
});

test('Chromium: actual library gear panel exposes levels 1–7, saves on change, and restores the chosen size', async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--no-sandbox']}: {})});
 try{
  for(const width of [320,900]){
   const page=await browser.newPage({viewport:{width,height:740}});
   try{
    await page.setContent('<!doctype html><html><body></body></html>');
    await page.addStyleTag({content:css});
    await page.addScriptTag({content:library});
    for(const theme of ['mac','blackberry','ebook','antique']){
     await page.evaluate(theme=>{
      window.libraryFixture?.close();
      window.iconSize=44;window.saves=0;window.bookReads=0;
      window.libraryFixture=window.createStandaloneLibrary({
       document,listBooks:()=>['Book'],linkedBooks:()=>new Set(['Book']),loadBook:async()=>{window.bookReads++;return {entries:{1:{uid:1,order:1,comment:'Record',content:'Saved content'}}};},
       loadTranslations:async()=>{},translationFor:()=>({}),saveContent:async()=>{},saveTranslation:async()=>{},translateOne:async()=>{},openAdvanced:()=>{},
       getType:()=> 'general',getTheme:()=>theme,getLauncherSize:()=>window.iconSize,setLauncherSize:async size=>{window.saves++;window.iconSize=size;},getLinkedOnly:()=>true,notify:()=>{}
      });
      window.libraryFixture.open();
     },theme);
     await page.locator('[data-action="settings"]').click();
     const panel=page.locator('#slb-library-settings-panel');
     const slider=panel.locator('#slb-library-launcher-level');
     const output=panel.locator('output');
     assert.ok(await panel.isVisible()&&await slider.isVisible()&&await output.isVisible(),theme);
     assert.equal(await slider.getAttribute('type'),'range');
     assert.equal(await slider.getAttribute('min'),'1');
     assert.equal(await slider.getAttribute('max'),'7');
     assert.equal(await slider.inputValue(),'3');
     assert.equal(await output.textContent(),'3');
     assert.deepEqual(await panel.locator('.slb-library-launcher-level-ticks span').allTextContents(),['1','2','3','4','5','6','7']);
     const bounds=await slider.boundingBox(),pb=await panel.boundingBox();
     assert.ok(bounds.width>=50&&bounds.height>0&&bounds.x>=pb.x&&bounds.x+bounds.width<=pb.x+pb.width&&bounds.y+bounds.height<=pb.y+pb.height,JSON.stringify({bounds,pb,theme,width}));
     await slider.focus();
     await slider.press('End');
     await page.waitForFunction(()=>window.iconSize===80&&window.saves===1);
     assert.equal(await output.textContent(),'7');
     await page.locator('[data-action="settings"]').click();
     await page.locator('[data-action="minimize"]').click();
     assert.equal(Math.round((await page.locator('[data-action="restore"]').boundingBox()).width),80);
     await page.locator('[data-action="restore"]').click();
     await page.locator('[data-action="settings"]').click();
     assert.equal(await slider.inputValue(),'7');
     await slider.focus();await slider.press('Home');
     await page.waitForFunction(()=>window.iconSize===28&&window.saves===2);
     assert.equal(await output.textContent(),'1');
     assert.equal(await page.evaluate(()=>window.bookReads),0);
     await page.locator('[data-action="settings"]').click();
     await page.locator('[data-action="minimize"]').click();
     assert.equal(Math.round((await page.locator('[data-action="restore"]').boundingBox()).width),28);
     await page.locator('[data-action="restore"]').click();
    }
   }finally{await page.close();}
  }
 }finally{await browser.close();}
});
