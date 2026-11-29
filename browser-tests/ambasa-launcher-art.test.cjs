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
      blackberry:['rgb(240, 245, 245)','rgb(52, 71, 78)','rgb(188, 205, 209)','light'],
      ebook:['rgb(244, 245, 239)','rgb(48, 53, 51)','rgb(199, 204, 196)','light'],
      antique:['rgb(255, 253, 250)','rgb(56, 50, 43)','rgb(215, 207, 197)','light']
    };
    for(const theme of ['mac','blackberry','ebook','antique']){
     // Fetch the asset before first minimize, while the existing button is hidden.
     const prepared=page.waitForResponse(res=>res.url().endsWith('/assets/launcher/'+theme+'.svg')&&res.ok());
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
     await prepared;
     assert.equal(await page.locator('.slb-library-heading').locator('h2').textContent(),'THE LORE LIBRARY');
     assert.equal(await page.locator('.slb-library-heading').locator('.slb-library-crest').count(),0);
     assert.equal(await page.locator('.slb-library-heading > :first-child').evaluate(el=>el.tagName),'H2');
     assert.equal(await page.locator('[data-action="restore"]').isVisible(),false);
     assert.equal(tags.tag,'tag:Tag');
     const palette=palettes[theme];
     for(const sample of tags.samples) assert.deepEqual(sample,[...palette,palette[0],palette[1]],theme);
     await page.waitForSelector('.slb-library-body[data-type="general"]');
     const result=await page.evaluate(async theme=>{
      const q=s=>document.querySelector(s),body=q('.slb-library-body'),launcher=q('[data-action="restore"]');
      q('[data-action="minimize"]').click();
      const style=getComputedStyle(launcher),url=style.backgroundImage;
      const immediate=!launcher.hidden&&style.visibility==='visible'&&style.display!=='none'&&style.transitionDuration==='0s';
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
      return {url,immediate,first:first.width,preview,previewReads,big:big.width,small:small.width,right:big.right,bottom:big.bottom,same,transparent,reads:window.reads-before,bookReads:window.bookReads,restored:q('.slb-library-body')===body&&!q('.slb-library-shell').hidden};
     },theme);
     assert.ok(result.url.includes('/assets/launcher/'+theme+'.svg')&&result.immediate,theme);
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
     assert.ok(await panel.isVisible()&&await slider.isVisible(),theme);
     assert.equal(await panel.locator('.slb-library-launcher-level-setting label').textContent(),'최소화 버튼 크기');
     assert.equal(await panel.locator('.slb-library-launcher-level-value,.slb-library-launcher-level-ticks').count(),0);
     assert.equal(await slider.getAttribute('type'),'range');
     assert.equal(await slider.getAttribute('min'),'1');
     assert.equal(await slider.getAttribute('max'),'7');
     assert.equal(await slider.inputValue(),'3');
     assert.equal(await slider.getAttribute('step'),'1');
     const bounds=await slider.boundingBox(),pb=await panel.boundingBox();
     assert.ok(bounds.width>=50&&bounds.height>0&&bounds.x>=pb.x&&bounds.x+bounds.width<=pb.x+pb.width&&bounds.y+bounds.height<=pb.y+pb.height,JSON.stringify({bounds,pb,theme,width}));
     await slider.focus();
     await slider.press('End');
     await page.waitForFunction(()=>window.iconSize===80&&window.saves===1);
     assert.equal(await slider.inputValue(),'7');
     await page.locator('[data-action="settings"]').click();
     await page.locator('[data-action="minimize"]').click();
     assert.equal(Math.round((await page.locator('[data-action="restore"]').boundingBox()).width),80);
     await page.locator('[data-action="restore"]').click();
     await page.locator('[data-action="settings"]').click();
     assert.equal(await slider.inputValue(),'7');
     await slider.focus();await slider.press('Home');
     await page.waitForFunction(()=>window.iconSize===28&&window.saves===2);
     assert.equal(await slider.inputValue(),'1');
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

test('Chromium: shared anchor survives drag, reload, and explicit close without eager shelf reads', async()=>{
 const index=readFileSync(join(root,'index.js'),'utf8');
 const restoreSource=index.match(/^async function restoreStandaloneLibraryAfterReload\([^]*?^}/m)?.[0];
 assert.ok(restoreSource);
 assert.match(index,/void restoreStandaloneLibraryAfterReload\(\);/);
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--no-sandbox']}: {})});
 try{
  for(const width of [320,900]){
   const page=await browser.newPage({viewport:{width,height:740}});
   try{
    await page.route('http://library.test/**',async route=>{
     const path=new URL(route.request().url()).pathname;
     if(path==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><html><body><button id="chat">Chat</button></body></html>'});
     if(/^\/assets\/launcher\/(mac|blackberry|ebook|antique)\.svg$/.test(path))
      return route.fulfill({contentType:'image/svg+xml',body:readFileSync(join(root,path.slice(1)),'utf8')});
     return route.fulfill({status:404,body:''});
    });
    async function boot(){
     await page.addStyleTag({content:css});
     const harness=[
       'let standaloneLibrary=null;',
       'window.listReads=0;window.bookReads=0;window.styleReads=0;',
       'const ensureLibraryStyles=async()=>{window.styleReads++;};',
       'function initStandaloneLibrary(){return standaloneLibrary??=createStandaloneLibrary({',
       'document,listBooks:()=>{window.listReads++;return ["Book"];},linkedBooks:()=>new Set(["Book"]),',
       'loadBook:async()=>{window.bookReads++;return {entries:{}};},',
       'loadTranslations:async()=>{},translationFor:()=>({}),saveContent:async()=>{},saveTranslation:async()=>{},translateOne:async()=>{},openAdvanced:()=>{},',
       'getType:()=> "general",getTheme:()=> "mac",getLauncherSize:()=>44,getLinkedOnly:()=>true,notify:()=>{}});}',
       'window.bootLibrary=restoreStandaloneLibraryAfterReload;',
       'window.openLibrary=()=>initStandaloneLibrary().open();',
       'window.sessionAnchor=()=>readLibrarySessionPosition(document);'
     ].join('\n');
     await page.addScriptTag({content:library+'\n'+restoreSource+'\n'+harness});
     await page.evaluate(()=>window.bootLibrary());
    }
    await page.goto('http://library.test/');
    await boot();
    assert.equal(await page.locator('#slb-library-overlay').count(),0);
    assert.equal(await page.evaluate(()=>window.styleReads),0);
    await page.evaluate(()=>window.openLibrary());
    const shell=page.locator('.slb-library-shell'),launcher=page.locator('[data-action="restore"]');
    const first=await shell.boundingBox();
    await page.locator('[data-action="minimize"]').click();
    const initial=await launcher.boundingBox();
    assert.ok(Math.abs(first.x-initial.x)<2&&Math.abs(first.y-initial.y)<2,JSON.stringify({first,initial}));
    await page.mouse.move(initial.x+22,initial.y+22);
    await page.mouse.down();
    await page.mouse.move(width-30,710,{steps:4});
    await page.mouse.up();
    const dragged=await launcher.boundingBox();
    assert.ok(dragged.x>initial.x&&dragged.y>initial.y);
    const anchor=await page.evaluate(()=>window.sessionAnchor());
    assert.ok(Math.abs(anchor.left-dragged.x)<2&&Math.abs(anchor.top-dragged.y)<2);
    await launcher.click();
    const expanded=await shell.boundingBox();
    const margin=width<=760?10:16;
    assert.ok(expanded.x>=margin-1&&expanded.y>=margin-1);
    assert.ok(expanded.x+expanded.width<=width-margin+1&&expanded.y+expanded.height<=740-margin+1);
    assert.ok(Math.abs(expanded.x-Math.min(anchor.left,width-margin-expanded.width))<2);
    assert.ok(Math.abs(expanded.y-Math.min(anchor.top,740-margin-expanded.height))<2);
    await page.locator('[data-action="minimize"]').click();
    let again=await launcher.boundingBox();
    assert.ok(Math.abs(again.x-dragged.x)<2&&Math.abs(again.y-dragged.y)<2);
    // Same-tab navigation discards the old DOM and JS instance.
    await page.reload();
    await boot();
    assert.ok(await launcher.isVisible());
    assert.equal(await shell.isVisible(),false);
    assert.deepEqual(await page.evaluate(()=>[window.listReads,window.bookReads,window.styleReads]),[0,0,1]);
    again=await launcher.boundingBox();
    assert.ok(Math.abs(again.x-dragged.x)<2&&Math.abs(again.y-dragged.y)<2);
    await launcher.click();
    assert.ok(await shell.isVisible());
    assert.equal(await page.locator('[data-action="select-book"]').count(),1);
    assert.deepEqual(await page.evaluate(()=>[window.listReads,window.bookReads]),[1,0]);
    await page.locator('[data-action="close"]').click();
    assert.equal(await page.evaluate(()=>window.sessionAnchor()),null);
    await page.reload();
    await boot();
    assert.equal(await page.locator('#slb-library-overlay').count(),0);
    assert.equal(await page.evaluate(()=>window.styleReads),0);
   }finally{await page.close();}
  }
 }finally{await browser.close();}
});
