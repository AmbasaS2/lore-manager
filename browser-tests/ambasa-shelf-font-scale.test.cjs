const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const css=readFileSync(join(__dirname,'../library-shelf.css'),'utf8');
const lib=require('./library-fixture-script.cjs').libraryFixtureScript();
test('all skins scale shelf, title, controls and reader typography immediately; save once on change, preserve book nodes',async()=>{
 const b=await chromium.launch({headless:true});
 try{
 for(const width of [280,390,820]) for(const theme of ['mac','blackberry','ebook','antique']){
 const p=await b.newPage({viewport:{width,height:820}});
 try{
 await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><body><p id="host">Host</p></body>');
 await p.addStyleTag({content:css});await p.addScriptTag({content:lib});
 await p.evaluate(theme=>{
 let scale=100;
 window.reads=window.saves=0;
 window.lib=window.createStandaloneLibrary({
 document,listBooks:()=>['Book','Another Book'],linkedBooks:()=>new Set(['Book','Another Book']),
 getTheme:()=>theme,getType:()=> 'world',getFontScale:()=>scale,setFontScale:async n=>{window.saves++;if(window.rejectScale)throw Error('save failed');scale=n;},
 getLinkedOnly:()=>false,loadBook:async()=>{window.reads++;return {entries:{1:{uid:1,comment:'Title',content:'Body content for a readable paragraph.'}}}},
 loadTranslations:async()=>{},translationFor:()=>({}),notify:()=>{}
 });window.lib.open();
 },theme);
 const ctrl=p.locator('#slb-library-font-scale'),star=p.locator('[data-action="shelf-scope"][data-filter="favorites"]');
 const filter=p.locator('.slb-library-shelf-filter-row');
 const checkFilter=async()=>{
 const o=await filter.evaluate(e=>{
  const rect=n=>{const b=n.getBoundingClientRect();return {x:b.x,right:b.right,y:b.y,h:b.height,w:b.width}};
  const toolbar=e.parentElement, search=toolbar.querySelector('.slb-library-books-head');
  return {r:rect(e),toolbar:rect(toolbar),search:rect(search),gap:parseFloat(getComputedStyle(toolbar).columnGap),
   c:[...e.querySelectorAll('button,select')].map(n=>({...rect(n),client:n.clientWidth,scroll:n.scrollWidth})),icon:parseFloat(getComputedStyle(e.querySelector('.fa-star')).fontSize)};
 });
 const msg=JSON.stringify({theme,width,o});
 assert.ok(o.c.every(c=>c.x>=o.r.x-1&&c.right<=o.r.right+1&&Math.abs(c.h-o.c[0].h)<1&&Math.abs(c.y-o.c[0].y)<1),msg);
 assert.ok(Math.abs(o.c[1].x-o.c[0].right)<=1.1,'joined scope tabs '+msg);
 assert.ok(o.c[2].x>=o.c[1].right&&o.c[3].x>=o.c[2].right,'tag then star '+msg);
 assert.equal(o.icon,14);
 if(width>=390)assert.ok(o.c.slice(0,2).every(c=>c.scroll<=c.client),'scope labels must not be abbreviated '+msg);
 assert.ok(Math.abs(o.search.right-o.toolbar.right)<=1&&Math.abs(o.search.h-o.c[0].h)<1,msg);
 if(o.r.w+o.search.w+o.gap<=o.toolbar.w+.1){
  assert.ok(Math.abs(o.search.y-o.c[0].y)<1&&o.search.x>=o.r.right,msg);
 }else{
  assert.ok(o.search.y>=o.r.y+o.r.h,msg);
 }
 };
 const font=locator=>locator.evaluate(e=>parseFloat(getComputedStyle(e).fontSize));
 const body=p.locator('#host'),hostFont=await font(body);
 const label=p.locator('[data-action="shelf-scope"][data-filter="all"]');
 assert.equal(await font(label),12);await checkFilter();
 if(width===820){
  await p.addStyleTag({content:'body button:hover { background: red !important; color: red !important; box-shadow: 0 0 4px red !important; }'});
  const grip=p.locator('.slb-library-resize-grip');
  const appearance=()=>grip.evaluate(e=>{const c=getComputedStyle(e);return [c.backgroundColor,c.color,c.borderColor,c.borderTopWidth,c.boxShadow,c.cursor,c.opacity]});
  const resting=await appearance();
  await grip.hover();
  assert.deepEqual(await appearance(),resting,theme+' resize grip must not tint on hover');
  assert.equal(resting[0],'rgba(0, 0, 0, 0)');assert.equal(resting[5],'nwse-resize');
  await p.mouse.move(0,0);
 }

 await p.locator('[data-action="settings"]').click();
 assert.equal(await ctrl.getAttribute('min'),'90');assert.equal(await ctrl.getAttribute('max'),'125');
 assert.equal(await p.locator('#slb-library-font-scale-value').count(),0);
 const ranges=await p.locator('#slb-library-settings-panel input[type=range]').evaluateAll(es=>es.map(e=>e.getBoundingClientRect().width));
 assert.ok(Math.abs(ranges[0]-ranges[1])<1,'sliders align');
 assert.equal(await ctrl.evaluate(e=>e.closest('.slb-library-font-scale-setting').previousElementSibling.className),'slb-library-launcher-level-setting');
 const handle=await filter.elementHandle();
 for(const n of [105,110,115,120,125]){
  await ctrl.evaluate((e,n)=>{e.value=n;e.dispatchEvent(new Event('input',{bubbles:true}));},n);
 }
 assert.equal(await font(label),15);
 assert.equal(await ctrl.getAttribute('aria-valuetext'),'125%');
 assert.deepEqual(await p.evaluate(()=>[window.reads,window.saves]),[0,0]);
 assert.ok(await handle.evaluate(n=>n.isConnected));await checkFilter();
 await ctrl.dispatchEvent('change');await p.waitForFunction(()=>window.saves===1);
 await p.locator('[data-action="settings"]').click();
 await p.locator('[data-action="select-book"][data-book="Book"]').click();await p.waitForSelector('.slb-library-reader-frame');
 // The real reader and original content survive changing the setting.
 const frame=await p.locator('.slb-library-reader-frame').elementHandle();
 await p.locator('[data-action="world-toc-toggle"]').click();
 await p.locator('.slb-library-index-item').first().click();
 const prose=p.locator('.slb-library-prose').first();await prose.waitFor();
 assert.ok(Math.abs(await font(prose)-18.75)<.1,JSON.stringify({theme,width,font:await font(prose)}));
 assert.equal(await font(p.locator('.slb-library-reader-book-title')),20);
 assert.equal(await font(p.locator('.slb-library-book-language')),15);
 assert.equal(await font(p.locator('.slb-library-language-mark')),13.75);
 assert.ok(await p.locator('.slb-library-body').evaluate(e=>e.scrollWidth-e.clientWidth<=4));
 const search=p.locator('#slb-library-search');assert.equal(await search.isVisible(),true);
 await p.locator('[data-action="settings"]').click();
 await ctrl.evaluate(e=>{e.value=90;e.dispatchEvent(new Event('input',{bubbles:true}));});
 assert.ok(Math.abs(await font(prose)-13.5)<.1);assert.ok(await frame.evaluate(n=>n.isConnected));
 assert.deepEqual(await p.evaluate(()=>[window.reads,window.saves]),[1,1]);
 await ctrl.dispatchEvent('change');await p.waitForFunction(()=>window.saves===2);
 assert.equal(await font(body),hostFont);
 await p.locator('[data-action="settings"]').click();
 await p.evaluate(()=>{window.lib.close();window.lib.open();});
 assert.ok(Math.abs(await font(label)-10.8)<.1,'persisted setting reapplied');
 if(theme==='mac'&&width===280){
  await p.locator('[data-action="settings"]').click();
  await p.evaluate(()=>window.rejectScale=true);
  await ctrl.evaluate(e=>{e.value=100;e.dispatchEvent(new Event('input',{bubbles:true}));});
  await ctrl.dispatchEvent('change');
  await p.waitForFunction(()=>document.getElementById('slb-library-font-scale').value==='90');
  assert.equal(await ctrl.getAttribute('aria-valuetext'),'90%');
  assert.ok(Math.abs(await font(label)-10.8)<.1);
 }
 }finally{await p.close()}
 }
 }finally{await b.close()}
});
