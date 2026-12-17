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
      blackberry:['rgb(32, 56, 67)','rgb(238, 242, 244)','rgb(69, 97, 109)','dark'],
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
      const option=picker.options[2];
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
     assert.equal(await page.locator('.slb-library-heading').locator('h2').textContent(),theme==='mac'?'Preview':'THE LORE LIBRARY');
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
 const lazySource=index.match(/^async function loadStandaloneLibrary\([^]*?^}/m)?.[0];
 assert.ok(restoreSource);
 assert.ok(lazySource);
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
       'const state={extensionStopping:false};',
       'window.listReads=0;window.bookReads=0;window.styleReads=0;',
       'const ensureLibraryStyles=async()=>{window.styleReads++;};',
       'function initStandaloneLibrary(){return standaloneLibrary??=createStandaloneLibrary({',
       'document,listBooks:()=>{window.listReads++;return ["Book"];},linkedBooks:()=>new Set(["Book"]),',
       'loadBook:async()=>{window.bookReads++;return {entries:{}};},',
       'loadTranslations:async()=>{},translationFor:()=>({}),saveContent:async()=>{},saveTranslation:async()=>{},translateOne:async()=>{},openAdvanced:()=>{},',
       'getType:()=> "general",getTheme:()=> "mac",getLauncherSize:()=>44,getLinkedOnly:()=>true,notify:()=>{}});}',
       'window.bootLibrary=restoreStandaloneLibraryAfterReload;',
       'window.openLibrary=async()=>(await loadStandaloneLibrary()).open();',
       'window.sessionAnchor=()=>readLibrarySessionPosition(document);'
     ].join('\n');
     const loadSource=lazySource.replace("import('./library-shelf.js')",'Promise.resolve({createStandaloneLibrary})');
     await page.addScriptTag({content:library+'\n'+loadSource+'\n'+restoreSource+'\n'+harness});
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
    // The full reader may reach the viewport edge; the minimized launcher
    // retains its existing anchor and separate edge spacing.
    assert.ok(expanded.x>=-1&&expanded.y>=-1);
    assert.ok(expanded.x+expanded.width<=width+1&&expanded.y+expanded.height<=741);
    assert.ok(Math.abs(expanded.x-Math.min(anchor.left,width-expanded.width))<2);
    assert.ok(Math.abs(expanded.y-Math.min(anchor.top,740-expanded.height))<2);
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

test('Chromium: shelf filter palettes, untagged/empty results, and reader classification controls', async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--no-sandbox']}: {})});
 const palettes={
  mac:['rgb(245, 247, 250)','rgb(48, 61, 76)','rgb(203, 213, 225)','rgb(220, 232, 245)','rgb(51, 91, 131)'],
  blackberry:['rgb(32, 56, 67)','rgb(238, 242, 244)','rgb(69, 97, 109)','rgb(22, 93, 118)','rgb(255, 255, 255)'],
  ebook:['rgb(244, 245, 239)','rgb(48, 53, 51)','rgb(199, 204, 196)','rgb(217, 223, 214)','rgb(48, 59, 50)'],
  antique:['rgb(255, 253, 250)','rgb(56, 50, 43)','rgb(215, 207, 197)','rgb(56, 50, 43)','rgb(255, 253, 250)']
 };
 try{
  for(const width of [300,900]){
   const page=await browser.newPage({viewport:{width,height:740}});
   try{
    await page.setContent('<!doctype html><html><body></body></html>');
    await page.addStyleTag({content:css});
    await page.addStyleTag({content:'body select,body select option,body button,body input {background:#2759bc !important;color:#fff !important;border-color:#ff0000 !important;color-scheme:dark !important;} body select{appearance:none !important}'});
    await page.addScriptTag({content:library});
    for(const theme of ['mac','blackberry','ebook','antique']){
     await page.evaluate(theme=>{
      window.libraryFixture?.close();
      window.tagMap={Tagged:['Tag'],Untagged:[]};window.currentType='general';window.bookReads=0;
      window.libraryFixture=window.createStandaloneLibrary({
       document,listBooks:()=>['Tagged','Untagged'],linkedBooks:()=>new Set(['Tagged','Untagged']),
       loadBook:async()=>{window.bookReads++;return {entries:{1:{uid:1,order:1,comment:'Record',content:'Saved content'}}};},
       loadTranslations:async()=>{},translationFor:()=>({}),saveContent:async()=>{},saveTranslation:async()=>{},translateOne:async()=>{},openAdvanced:()=>{},
       getType:()=>window.currentType,setType:(_book,type)=>{window.currentType=type;},getTheme:()=>theme,
       getTagMap:()=>window.tagMap,getTags:book=>window.tagMap[book],getLinkedOnly:()=>true,notify:()=>{}
      });
      window.libraryFixture.open();
      window.skinSample=el=>{const x=getComputedStyle(el);return [x.backgroundColor,x.color,x.borderTopColor,x.colorScheme];};
     },theme);
     const p=palettes[theme],pick=page.locator('#slb-library-shelf-tag-select');
     const scheme=theme==='blackberry'?'dark':'light';
     async function checkShelf(active,expectedCount){
      const result=await page.evaluate(()=>{
       const q=s=>document.querySelector(s),body=q('.slb-library-body'),toolbar=q('.slb-library-shelf-toolbar');
       const picker=q('#slb-library-shelf-tag-select');
       const bounds=toolbar.getBoundingClientRect(),children=[picker,q('[data-action="shelf-search-toggle"]')];
       return {samples:[picker,picker.options[1]].map(window.skinSample),active:picker.value,
        geometry:children.every(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&r.left>=bounds.left-1&&r.right<=bounds.right+1&&r.bottom<=bounds.bottom+1;}),
        appearance:getComputedStyle(picker).appearance,bodyWidth:[body.scrollWidth,body.clientWidth],count:body.querySelectorAll('[data-action="select-book"]').length,scroll:body.scrollTop,
        empty:body.querySelector('.slb-library-shelf-empty')?.textContent,emptyInk:body.querySelector('.slb-library-shelf-empty')&&getComputedStyle(body.querySelector('.slb-library-shelf-empty')).color,
        bookReads:window.bookReads};
      });
      assert.equal(result.active,active==='all'?'':active==='tags'?'tag:Tag':active,theme);
      assert.deepEqual(result.samples[0], [...p.slice(0,3),scheme]);
      assert.deepEqual(result.samples[1].slice(0,2),p.slice(0,2));
      assert.ok(result.geometry,JSON.stringify({theme,width,result}));
      assert.equal(result.appearance,'auto');assert.ok(result.bodyWidth[0]<=result.bodyWidth[1]+1,JSON.stringify(result));
      assert.equal(result.count,expectedCount);assert.equal(result.scroll,0);assert.equal(result.bookReads,0);
      if(expectedCount===0){assert.ok(result.empty?.length>5);if(theme!=='antique')assert.equal(result.emptyInk,p[1]);}
     }
     await checkShelf('all',2);
     await pick.selectOption('untagged');
     await checkShelf('untagged',1);
     await pick.selectOption('tag:Tag');
     await checkShelf('tags',1);
     assert.equal(await page.locator('[data-action="shelf-tag-chip"]').count(),0);
     await page.evaluate(()=>{window.tagMap.Untagged=['Tag'];});
     await pick.selectOption('untagged');
     await checkShelf('untagged',0);
     await pick.selectOption('');
     await checkShelf('all',2);
     await page.locator('[data-action="settings"]').click();
     const gearColors=await page.locator('#slb-library-settings-panel select').evaluateAll(els=>els.map(window.skinSample));
     assert.equal(gearColors.length,2);
     assert.ok(await page.locator("#slb-library-favorites-enabled").isChecked());
     assert.equal(await page.locator("#slb-library-memory-view").count(),0);
     for(const c of gearColors)assert.deepEqual(c,[...p.slice(0,3),scheme],theme);
     const themePicker=page.locator('#slb-library-settings-panel #slb-library-theme-mode');
     assert.ok(await themePicker.isVisible());
     assert.deepEqual(await themePicker.evaluate(windowPicker=>window.skinSample(windowPicker)),[...p.slice(0,3),scheme],theme);
     await page.locator('[data-action="settings"]').click();
     await page.locator('[data-action="select-book"][data-book="Tagged"]').click();
     await page.waitForSelector('.slb-library-reader-frame');
     for(const type of ['general','memory','world','people']){
      const bookMenu=page.locator('.slb-library-reader-book-tags summary');
      if(!await page.locator('#slb-library-book-type').isVisible())await bookMenu.click();
      await page.locator('#slb-library-book-type').selectOption(type);
      const result=await page.evaluate(()=>{
       const q=s=>document.querySelector(s),frame=q('.slb-library-reader-frame'),type=q('#slb-library-book-type');
       const details=frame.querySelector('.slb-library-book-meta');
       if(details)details.open=true;
       const selectors=[...frame.querySelectorAll('select.slb-library-page-size-select,select.slb-library-order-select,.slb-library-record-index select')];
       const suggestions=[...frame.querySelectorAll('.slb-library-book-tag-suggestion')];
       return {type:frame.dataset.bookType,nav:window.skinSample(type),options:window.skinSample(type.options[0]),controls:selectors.map(window.skinSample),selected:suggestions.filter(x=>x.classList.contains('is-selected')).map(window.skinSample),panel:details&&window.skinSample(details.querySelector('.slb-library-book-tag-picker'))};
      });
      assert.equal(result.type,type);
      const bindings={
       general:['rgb(61, 53, 45)','rgb(172, 159, 131)'],
       memory:['rgb(53, 41, 42)','rgb(168, 166, 163)'],
       world:['rgb(40, 59, 56)','rgb(141, 155, 141)'],
       people:['rgb(40, 50, 63)','rgb(156, 168, 174)'],
      };
      const nav=theme==='antique'
       ? [bindings[type][0],'rgb(237, 231, 220)',bindings[type][1],'dark']
       : [...p.slice(0,3),scheme];
      assert.deepEqual(result.nav,nav,theme+' '+type);
      assert.deepEqual(result.options.slice(0,2),nav.slice(0,2),theme+' '+type);
      const inner=theme==='blackberry'?['rgb(37, 61, 74)','rgb(225, 234, 240)','rgb(69, 99, 113)','dark']:nav;
      assert.ok(result.panel,theme+' '+type);
      assert.deepEqual(result.panel,inner,theme+' '+type);
      for(const c of result.controls)assert.deepEqual(c,inner,theme+' '+type);
      assert.ok(result.selected.length>0,theme+' '+type);
      for(const c of result.selected)assert.notEqual(c[0],inner[0],theme+' '+type);
     }
    }
   }finally{await page.close();}
  }
 }finally{await browser.close();}
});

test('Chromium: book tag disclosure fits the whole reader header and remains clickable in narrow windows', async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--no-sandbox']}: {})});
 try{
  // Include both phone widths and a narrow floating window on a wide desktop.
  for(const [width,windowWidth] of [[300,280],[390,370],[900,330],[900,650]]){
   const page=await browser.newPage({viewport:{width,height:740}});
   try{
    await page.setContent('<!doctype html><html><body></body></html>');
    await page.addStyleTag({content:css});
    await page.addScriptTag({content:library});
    for(const theme of ['mac','blackberry','ebook','antique']){
     await page.evaluate(({theme,windowWidth})=>{
      window.libraryFixture?.close();
      window.bookName='Core-Remus_Catherine_An_Extremely_Long_Book_Title';
      window.tagMap={[window.bookName]:[],Other:['Existing tag','다른 분류']};window.currentType='general';window.bookReads=0;window.tagWrites=0;window.favoriteWrites=0;window.favoriteBooks=[];
      window.libraryFixture=window.createStandaloneLibrary({
       document,listBooks:()=>[window.bookName,'Other'],linkedBooks:()=>new Set([window.bookName,'Other']),
       loadBook:async()=>{window.bookReads++;return {entries:Object.fromEntries(Array.from({length:6},(_,i)=>[i,{uid:i,order:i,comment:'Record '+i,content:'Saved content'}]))};},
       loadTranslations:async()=>{},translationFor:()=>({}),saveContent:async()=>{},saveTranslation:async()=>{},translateOne:async()=>{},openAdvanced:()=>{},
       getType:()=>window.currentType,setType:(_book,type)=>{window.currentType=type;},getTheme:()=>theme,getWindowSize:()=>({width:windowWidth,height:680}),
       getMemoryView:()=> 'timeline',getTagMap:()=>window.tagMap,getTags:book=>window.tagMap[book],setTags:async(book,tags)=>{window.tagWrites++;window.tagMap[book]=tags;},
       getFavorites:()=>window.favoriteBooks,setFavorites:async books=>{window.favoriteWrites++;window.favoriteBooks=books;},
       getLinkedOnly:()=>true,notify:()=>{}
      });
      window.libraryFixture.open();
     },{theme,windowWidth});
     await page.locator('[data-action="select-book"]').first().click();
     await page.waitForSelector('.slb-library-reader-frame');
     for(const type of ['general','memory','world','people']){
      const bookMenu=page.locator('.slb-library-reader-book-tags summary');
      if(!await page.locator('#slb-library-book-type').isVisible())await bookMenu.click();
      await page.locator('#slb-library-book-type').selectOption(type);
      const details=page.locator('.slb-library-reader-book-tags > details');
      const summary=details.locator('summary');
      const panel=details.locator('.slb-library-book-tag-picker');
      // Use real native disclosure clicks, not merely getComputedStyle on a
      // hidden node. Verify every interactive part can actually receive hits.
      if(await details.evaluate(el=>el.open))await summary.click();
      await page.evaluate(()=>{
       window.savedReader=document.querySelector('.slb-library-reader-inner');
       window.savedTitleRect=document.querySelector('.slb-library-reader-bookline').getBoundingClientRect().toJSON();
      });
      await summary.click();
      assert.ok(await panel.isVisible());
      await page.waitForFunction(()=>Boolean(document.querySelector(".slb-library-book-tag-picker")?.style.left));
      const geometry=await page.evaluate(()=>{
       const q=s=>document.querySelector(s),picker=q('.slb-library-reader-book-tags .slb-library-book-tag-picker'),line=q('.slb-library-reader-bookline'),body=q('.slb-library-body'),frame=q('.slb-library-reader-frame'),shell=q('.slb-library-shell');
       const r=picker.getBoundingClientRect(),lr=line.getBoundingClientRect(),br=body.getBoundingClientRect(),fr=frame.getBoundingClientRect(),sr=shell.getBoundingClientRect(),trigger=picker.parentElement.querySelector('summary').getBoundingClientRect();
       const buttons=[picker.querySelector('#slb-library-book-tag-input'),picker.querySelector('[data-action="book-tag-save"]'),...picker.querySelectorAll('[data-action="book-tag-suggest"]')];
       const controls=buttons.map(el=>{const b=el.getBoundingClientRect();const hit=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);return {action:el.dataset.action||el.id,fits:b.width>0&&b.left>=r.left-1&&b.right<=r.right+1&&b.top>=r.top-1&&b.bottom<=r.bottom+1,hit:hit===el||el.contains(hit)};});
       return {width:r.width,withinHeader:r.left>=lr.left-1&&r.right<=lr.right+1&&Math.abs(r.top-lr.bottom-3)<=2,withinFrame:r.left>=fr.left-1&&r.right<=fr.right+1,withinBody:r.left>=br.left-1&&r.right<=br.right+1&&r.bottom<=br.bottom+1,withinShell:r.left>=sr.left-1&&r.right<=sr.right+1&&r.bottom<=sr.bottom+1,controls,anchor:picker.offsetParent===line,stable:window.savedReader===q('.slb-library-reader-inner')&&window.savedTitleRect.height===lr.height,bookReads:window.bookReads};
      });
      assert.ok(geometry.anchor&&geometry.withinHeader&&geometry.withinFrame&&geometry.withinBody&&geometry.withinShell&&geometry.stable&&geometry.width>=100,JSON.stringify({theme,type,width,windowWidth,geometry}));
      assert.ok(geometry.controls.every(x=>x.fits&&x.hit),JSON.stringify({theme,type,width,windowWidth,geometry}));
      assert.equal(geometry.bookReads,1);
      await summary.click();
      assert.equal(await details.evaluate(el=>el.open),false);
     }
     // Saving a tag and toggling favorites must still use the original
     // metadata-only actions after opening the repaired panel.
     await page.locator('.slb-library-reader-book-tags summary').click();
     await page.locator('[data-action="book-tag-suggest"][data-tag="Existing tag"]').click();
     assert.equal(await page.locator('#slb-library-book-tag-input').inputValue(),'Existing tag');
     await page.locator('[data-action="book-tag-save"]').click();
     await page.waitForFunction(()=>window.tagWrites===1&&window.tagMap[window.bookName][0]==='Existing tag');
     const currentDetails=page.locator('.slb-library-reader-book-tags > details');
     if(!await currentDetails.evaluate(el=>el.open))await currentDetails.locator('summary').click();
     await page.locator('[data-action="heading-favorite"]').click();
     await page.waitForFunction(()=>window.favoriteWrites===1&&window.favoriteBooks.length===1);
     assert.equal(await page.evaluate(()=>window.bookReads),1);
    }
   }finally{await page.close();}
  }
 }finally{await browser.close();}
});
