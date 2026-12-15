const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const css=readFileSync(join(__dirname,'../library-shelf.css'),'utf8');
const lib=require('./library-fixture-script.cjs').libraryFixtureScript();

test('grabbing and releasing the floating shelf preserves its compositor layer and pixels',async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  for(const theme of ['ebook','mac','antique','blackberry'])for(const width of [1001,445]){
   const page=await browser.newPage({viewport:{width,height:821},deviceScaleFactor:1});
   try{
    await page.setContent('<!doctype html><body><div>Host</div></body>');
    await page.addStyleTag({content:css});await page.addScriptTag({content:lib});
    await page.evaluate(theme=>{
     let saves=0;
     window.calls=()=>saves;
     window.lib=window.createStandaloneLibrary({
      document,listBooks:()=>Array.from({length:12},(_,i)=>'About Book '+i),linkedBooks:()=>new Set(),
      getTheme:()=>theme,getType:()=> 'world',getLinkedOnly:()=>false,
      getWindowSize:()=>({width:401,height:610}),
      getWindowPosition:()=>({centerX:innerWidth/2,centerY:innerHeight/2}),
      setWindowPosition:()=>saves++,
      loadBook:async()=>({entries:{}}),loadTranslations:async()=>{}
     });window.lib.open();
    },theme);
    const client=await page.context().newCDPSession(page);
    let layers=[];
    client.on('LayerTree.layerTreeDidChange',event=>{layers=event.layers||[]});
    await client.send('DOM.enable');
    const {root}=await client.send('DOM.getDocument');
    const {nodeId}=await client.send('DOM.querySelector',{nodeId:root.nodeId,selector:'.slb-library-shell'});
    const {node}=await client.send('DOM.describeNode',{nodeId});
    await client.send('LayerTree.enable');
    const settle=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const capture=async()=>{
     await settle();
     const png=await page.screenshot();
     const layer=layers.find(x=>x.backendNodeId===node.backendNodeId&&x.drawsContent);
     const state=await page.locator('.slb-library-shell').evaluate(s=>{
      const r=s.getBoundingClientRect(),c=getComputedStyle(s);
      return {x:r.x,y:r.y,w:r.width,h:r.height,willChange:c.willChange};
     });
     return {png,layer:layer?.layerId,state};
    };
    const title=page.locator('#slb-library-title'),box=await title.boundingBox();
    const x=box.x+5,y=box.y+5;
    await page.mouse.move(x,y);
    const idle=await capture();
    const msg=theme+' '+width;
    assert.ok(idle.layer,msg+' compositor layer exists');
    assert.equal(idle.state.willChange,'transform',msg);
    await page.mouse.down();
    const held=await capture();
    assert.equal(held.layer,idle.layer,msg+' layer survives pointerdown');
    assert.deepEqual(held.state,idle.state,msg+' geometry remains stable while held');
    assert.ok(held.png.equals(idle.png),msg+' no pixel changes while held');
    assert.equal(await page.evaluate(()=>window.calls()),0);
    await page.mouse.move(x+14,y+26);
    const moved=await capture();
    assert.equal(moved.layer,idle.layer,msg+' layer survives move');
    assert.ok(Math.abs(moved.state.x-idle.state.x-14)<1&&Math.abs(moved.state.y-idle.state.y-26)<1,msg+' moves smoothly');
    await page.mouse.up();
    const released=await capture();
    assert.equal(released.layer,idle.layer,msg+' layer survives release');
    assert.deepEqual(released.state,moved.state,msg+' release leaves position and size unchanged');
    assert.ok(released.png.equals(moved.png),msg+' no pixel changes on release');
    assert.equal(await page.evaluate(()=>window.calls()),1);
    await page.locator('[data-action="minimize"]').click();
    assert.equal(await page.locator('.slb-library-shell').evaluate(s=>getComputedStyle(s).willChange),'auto',msg+' hidden shell does not request a layer');
   }finally{await page.close()}
  }
 }finally{await browser.close()}
});
