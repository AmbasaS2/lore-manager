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
 const o=await filter.evaluate(e=>{const r=e.getBoundingClientRect(),c=[...e.querySelectorAll('button,select')].map(n=>{const b=n.getBoundingClientRect();return {x:b.x,right:b.right,y:b.y,h:b.height,sw:n.scrollWidth,cw:n.clientWidth}});return{r:{left:r.left,right:r.right},c};});
 assert.ok(o.c.every(c=>c.x>=o.r.left-1&&c.right<=o.r.right+1&&Math.abs(c.h-o.c[0].h)<1&&Math.abs(c.y-o.c[0].y)<1),JSON.stringify({theme,width,o}));
 };
 const font=locator=>locator.evaluate(e=>parseFloat(getComputedStyle(e).fontSize));
 const body=p.locator('#host'),hostFont=await font(body);
 const label=p.locator('[data-action="shelf-scope"][data-filter="all"]');
 assert.equal(await font(label),12);await checkFilter();
 await p.locator('[data-action="settings"]').click();
 assert.equal(await ctrl.getAttribute('min'),'90');assert.equal(await ctrl.getAttribute('max'),'125');
 assert.equal(await ctrl.evaluate(e=>e.closest('.slb-library-font-scale-setting').previousElementSibling.className),'slb-library-launcher-level-setting');
 const handle=await filter.elementHandle();
 for(const n of [105,110,115,120,125]){
  await ctrl.evaluate((e,n)=>{e.value=n;e.dispatchEvent(new Event('input',{bubbles:true}));},n);
 }
 assert.equal(await font(label),15);
 assert.equal(await p.locator('#slb-library-font-scale-value').textContent(),'125%');
 assert.deepEqual(await p.evaluate(()=>[window.reads,window.saves]),[0,0]);
 assert.ok(await handle.evaluate(n=>n.isConnected));await checkFilter();
 await ctrl.dispatchEvent('change');await p.waitForFunction(()=>window.saves===1);
 await p.locator('[data-action="settings"]').click();
 await p.locator('[data-action="select-book"][data-book="Book"]').click();await p.waitForSelector('.slb-library-reader-frame');
 // The real reader and original content survive changing the setting.
 const frame=await p.locator('.slb-library-reader-frame').elementHandle();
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
  assert.equal(await p.locator('#slb-library-font-scale-value').textContent(),'90%');
  assert.ok(Math.abs(await font(label)-10.8)<.1);
 }
 }finally{await p.close()}
 }
 }finally{await b.close()}
});
