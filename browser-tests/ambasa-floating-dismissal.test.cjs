const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const css=readFileSync(join(__dirname,'../library-shelf.css'),'utf8');
const lib=require('./library-fixture-script.cjs').libraryFixtureScript();
async function setup(p,theme){
 await p.setContent('<!doctype html><body><button id="host" style="position:fixed;left:1px;top:1px;z-index:1">Host</button></body>');
 await p.addStyleTag({content:css});await p.addScriptTag({content:lib});
 await p.evaluate(theme=>{
  let pos=null;
  window.calls={reads:0,translations:0,saves:0,positions:0,host:0};
  document.getElementById('host').onclick=()=>window.calls.host++;
  window.lib=window.createStandaloneLibrary({
   document,listBooks:()=>['Book','Other'],linkedBooks:()=>new Set(['Book','Other']),getTheme:()=>theme,
   getWindowSize:()=>({width:390,height:650}),getWindowPosition:()=>pos,
   setWindowPosition:p=>{pos=p;window.calls.positions++},
   getType:()=> 'world',getLinkedOnly:()=>false,getTags:()=>['Alpha'],getTagMap:()=>({Book:['Alpha'],Other:['Beta']}),
   setTags:async()=>window.calls.saves++,setTagOrder:async()=>window.calls.saves++,deleteGlobalTag:async()=>window.calls.saves++,
   loadBook:async()=>{window.calls.reads++;return {entries:Object.fromEntries(Array.from({length:theme==='antique'?240:25},(_,i)=>[i,{uid:i,comment:'Entry '+i,content:'Body for '+i}]))}},
   loadTranslations:async()=>{window.calls.translations++},translationFor:()=>({}),notify:()=>{}
  });window.lib.open();
 },theme);
}
async function drag(p,locator,dx,dy){
 const b=await locator.boundingBox();
 await p.mouse.move(b.x+b.width/2,b.y+b.height/2);
 await p.mouse.down();await p.mouse.move(b.x+b.width/2+dx,b.y+b.height/2+dy,{steps:8});await p.mouse.up();
}
test('BlackBerry bezel and titlebar drag on desktop and narrow viewports, persisting only on release',async()=>{
 const b=await chromium.launch({headless:true});
 try{for(const width of [1000,445]){
  const p=await b.newPage({viewport:{width,height:820}});
  try{
   await setup(p,'blackberry');
   const shell=p.locator('.slb-library-shell'),bezel=p.locator('.slb-library-device-wordmark');
   const before=await shell.boundingBox(),dx=width===1000?110:25;
   await drag(p,bezel,dx,30);
   const after=await shell.boundingBox();
   assert.ok(Math.abs(after.x-before.x-dx)<2,'bezel moved '+JSON.stringify({before,after,dx,width}));
   assert.ok(Math.abs(after.y-before.y-30)<2);
   assert.equal(await p.evaluate(()=>window.calls.positions),1);
   await drag(p,p.locator('#slb-library-title').first(),-dx,-30);
   const restored=await shell.boundingBox();
   assert.ok(Math.abs(restored.x-before.x)<2);
   assert.equal(await p.evaluate(()=>window.calls.positions),2);
   await p.evaluate(()=>{window.lib.close();window.lib.open()});
   assert.ok(Math.abs((await shell.boundingBox()).x-restored.x)<2);
   assert.equal(await p.evaluate(()=>window.calls.reads),0);
  }finally{await p.close()}
 }}finally{await b.close()}
});
test('outside host clicks close nonmodal library settings, tags and reader tools on every skin without loading or saving',async()=>{
 const b=await chromium.launch({headless:true});
 try{for(const theme of ['mac','blackberry','ebook','antique']){
  const p=await b.newPage({viewport:{width:1000,height:820}});
  try{
   await setup(p,theme);
   const gear=p.locator('[data-action="settings"]'),settings=p.locator('#slb-library-settings-panel'),host=p.locator('#host');
   await gear.click();assert.equal(await settings.isVisible(),true);
   await settings.locator('.slb-library-settings-title').click();assert.equal(await settings.isVisible(),true);
   await host.click();assert.equal(await settings.isVisible(),false,theme);
   assert.equal(await gear.getAttribute('aria-expanded'),'false');
   assert.deepEqual(await p.evaluate(()=>window.calls),{reads:0,translations:0,saves:0,positions:0,host:1});
   await p.locator('[data-action="select-book"][data-book="Book"]').click();
   await p.waitForSelector('.slb-library-reader-frame');
   const frame=await p.locator('.slb-library-reader-frame').elementHandle();
   const baseline=await p.evaluate(()=>({...window.calls}));
   await gear.click();await host.click();assert.equal(await settings.isVisible(),false);
   const tags=p.locator('.slb-library-book-meta');
   await tags.locator('summary').click();assert.equal(await tags.getAttribute('open'),'');
   await tags.locator('input').fill('Alpha, New');
   await tags.locator('[data-action="manage-tags"]').click();
   await host.click();assert.equal(await tags.getAttribute('open'),null);
   await tags.locator('summary').click();
   assert.equal(await tags.locator('input').inputValue(),'Alpha, New','uncommitted tag draft retained');
   await gear.click();assert.equal(await tags.getAttribute('open'),null);
   assert.equal(await settings.isVisible(),true);
   await gear.click();
   await p.locator('[data-action="world-toc-toggle"]').click();
   await p.locator('.slb-library-index-item').first().click();
   // Menu open/close should touch just its own nodes, not rescan the whole library.
   await p.evaluate(()=>{
    window.menuScans=0;
    const orig=Element.prototype.querySelectorAll;
    Element.prototype.querySelectorAll=function(selector){
     if(this.id==='slb-library-overlay'&&/slb-library-detail|slb-library-tools-popover|more-tools/.test(selector))window.menuScans++;
     return orig.call(this,selector);
    };
   });
   const trigger=p.locator('[data-action="more-tools"]').first();
   await trigger.click();
   assert.equal(await trigger.getAttribute('aria-expanded'),'true');
   await host.click();
   assert.equal(await trigger.getAttribute('aria-expanded'),'false');
   assert.equal(await p.locator('.slb-library-tools-popover:not([hidden])').count(),0);
   assert.equal(await p.evaluate(()=>window.menuScans),0);
   const after=await p.evaluate(()=>({...window.calls}));
   assert.equal(after.host,baseline.host+3);
   for(const key of ['reads','translations','saves','positions'])assert.equal(after[key],baseline[key],theme+' '+key);
   assert.ok(await frame.evaluate(n=>n.isConnected),theme+' reader frame stays mounted');
  }finally{await p.close()}
 }}finally{await b.close()}
});
