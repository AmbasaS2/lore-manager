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
    await page.addScriptTag({content:library});
    for(const theme of ['mac','blackberry','ebook','antique']){
     await page.evaluate(theme=>{
      window.libraryFixture?.close();
      window.iconSize=44;window.reads=0;window.bookReads=0;
      window.libraryFixture=window.createStandaloneLibrary({
       document,listBooks:()=>['Book'],linkedBooks:()=>new Set(['Book']),loadBook:async()=>{window.bookReads++;return {entries:{1:{uid:1,order:1,comment:'Record',content:'Saved content'}}};},
       loadTranslations:async()=>{},translationFor:()=>({}),saveContent:async()=>{},saveTranslation:async()=>{},translateOne:async()=>{},openAdvanced:()=>{},
       getType:()=> 'general',getTheme:()=>theme,getLauncherSize:()=>{window.reads++;return window.iconSize;},getLinkedOnly:()=>true,notify:()=>{}
      });
      window.libraryFixture.open();
      document.querySelector('[data-action="select-book"]').click();
     },theme);
     await page.waitForSelector('.slb-library-body[data-type="general"]');
     const result=await page.evaluate(async theme=>{
      const q=s=>document.querySelector(s),body=q('.slb-library-body'),launcher=q('[data-action="restore"]');
      q('[data-action="minimize"]').click();
      const style=getComputedStyle(launcher),url=style.backgroundImage;
      const first=launcher.getBoundingClientRect();
      const image=new Image();image.src=url.match(/url\(["']?(.*?)["']?\)$/)[1];await image.decode();
      const before=window.reads;
      window.iconSize=80;window.libraryFixture.updateLauncherSize();
      const big=launcher.getBoundingClientRect();
      window.iconSize=28;window.libraryFixture.updateLauncherSize();
      const small=launcher.getBoundingClientRect();
      const same=q('[data-action="restore"]')===launcher&&q('.slb-library-body')===body;
      const transparent=style.backgroundColor==='rgba(0, 0, 0, 0)'&&style.borderTopWidth==='0px';
      q('[data-action="restore"]').click();
      return {url,first:first.width,big:big.width,small:small.width,right:big.right,bottom:big.bottom,same,transparent,reads:window.reads-before,bookReads:window.bookReads,restored:q('.slb-library-body')===body&&!q('.slb-library-shell').hidden};
     },theme);
     assert.ok(result.url.includes('/assets/launcher/'+theme+'.svg'),theme);
     assert.equal(result.first,44);assert.equal(result.big,80);assert.equal(result.small,28);
     assert.ok(result.right<=width-8+1);assert.ok(result.bottom<=740-8+1);
     assert.ok(result.same&&result.transparent&&result.restored,JSON.stringify(result));
     assert.equal(result.reads,2);assert.equal(result.bookReads,1);
    }
   }finally{await page.close();}
  }
 }finally{await browser.close();}
});
