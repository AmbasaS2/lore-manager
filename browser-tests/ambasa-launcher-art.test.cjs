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

test('Chromium: actual advanced settings renders a usable native size slider at both widths', async()=>{
 const index=readFileSync(join(root,'index.js'),'utf8');
 const source=index.match(/^function createAIBar\([^]*?^}/m)?.[0];
 assert.ok(source,'actual settings function');
 const unit=readFileSync(join(root,'tests/ambasa-settings-panel.test.cjs'),'utf8');
 const stubs=unit.match(/const stubs = `([^]*?)`;/)?.[1];
 assert.ok(stubs,'same isolated settings stubs as the unit test');
 const language=readFileSync(join(root,'lore-language.js'),'utf8').replace(/^export /gm,'');
 const settingsCSS=readFileSync(join(root,'style.css'),'utf8');
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--no-sandbox']}: {})});
 try{
  for(const width of [320,900]){
   const page=await browser.newPage({viewport:{width,height:900}});
   try{
    await page.setContent('<!doctype html><html><body><div id="extensions_settings2"></div></body></html>');
    await page.addStyleTag({content:'body{margin:8px;font:16px sans-serif}#extensions_settings2{width:100%;box-sizing:border-box}button,input,textarea,select{box-sizing:border-box;max-width:100%}'+settingsCSS});
    await page.addScriptTag({content:library+'\n'+language+'\n'+stubs+'\n'+source+'\ncreateAIBar();document.querySelector("#slb-ai-tools .inline-drawer-content").style.display="block";window.getSizeState=()=>({saved:settings.libraryLauncherSize,saves,launcherPreview});'});
    await page.locator('.slb-advanced-settings > summary').click();
    const slider=page.locator('#slb-library-launcher-size');
    const output=page.locator('#slb-library-launcher-size-value');
    assert.ok(await slider.isVisible(),'slider visible in actual expanded advanced settings');
    assert.ok(await output.isVisible(),'numeric value visible');
    assert.equal(await slider.getAttribute('type'),'range');
    assert.equal(await slider.inputValue(),'44');
    const bounds=await slider.boundingBox();
    assert.ok(bounds.width>=75&&bounds.height>0&&bounds.x>=0&&bounds.x+bounds.width<=width+1,JSON.stringify(bounds));
    await slider.focus();
    await slider.press('ArrowRight');
    assert.equal(await slider.inputValue(),'45');
    assert.equal(await output.textContent(),'45 px');
    const state=await page.evaluate(()=>window.getSizeState());
    assert.equal(state.saved,45);
    assert.equal(state.saves,1);
   }finally{await page.close();}
  }
 }finally{await browser.close();}
});
