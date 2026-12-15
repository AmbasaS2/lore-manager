const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const css=readFileSync(join(__dirname,'../library-shelf.css'),'utf8');
const library=require('./library-fixture-script.cjs').libraryFixtureScript();
async function setup(page,theme,customBooks=null){
 await page.setContent('<!doctype html><html><body></body></html>');
 await page.addStyleTag({content:css});await page.addScriptTag({content:library});
 await page.evaluate(({theme,customBooks})=>{
  const books=customBooks||['First','Second','Untitled'];
  let tags={First:['Alpha'],Second:['Beta','Alpha']},order=['Beta','Alpha'],favorites=['First'];
  window.operations=[];
  window.lib=window.createStandaloneLibrary({
   document,listBooks:()=>books,linkedBooks:()=>new Set(books),getTheme:()=>theme,getType:()=> 'general',
   loadBook:async b=>{window.operations.push(['read',b]);return {entries:{1:{uid:1,comment:'Entry',content:'Body'}}}},
   loadTranslations:async()=>{},translationFor:()=>({}),saveTranslation:async()=>{},saveContent:async()=>{},translateOne:async()=>{},openAdvanced:()=>{},openGuide:()=>window.operations.push(["guide"]),
   getLinkedOnly:()=>false,getTags:b=>tags[b]||[],getTagMap:()=>tags,getTagOrder:()=>order,setTagOrder:async v=>order=v,deleteGlobalTag:async()=>{},
   getFavorites:()=>favorites,getRecent:()=>null,setFavorites:async f=>favorites=f,
   renameBook:async (old,next)=>{window.operations.push(['rename',old,next]);books[books.indexOf(old)]=next;tags[next]=tags[old];delete tags[old];favorites=favorites.map(b=>b===old?next:b);window.lib.refreshShelfContext();if(window.holdBookChange)await new Promise(resolve=>window.finishBookChange=resolve)},
   deleteBook:async b=>{window.operations.push(['delete',b]);books.splice(books.indexOf(b),1);delete tags[b];favorites=favorites.filter(x=>x!==b);window.lib.refreshShelfContext();if(window.holdBookChange)await new Promise(resolve=>window.finishBookChange=resolve)},
   renameGlobalTag:async (old,next)=>{order=order.map(t=>t===old?next:t);tags=Object.fromEntries(Object.entries(tags).map(([b,ts])=>[b,ts.map(t=>t===old?next:t)]));window.operations.push(['tag',old,next])},
   notify:()=>{}
  });window.lib.open();
 },{theme,customBooks})
}
test('each shelf theme supports context rename, confirmed delete, safe regular click and single dropdown',async()=>{
 const b=await chromium.launch({headless:true});
 try{
  for(const theme of ['mac','blackberry','antique','ebook']){
   const p=await b.newPage({viewport:{width:390,height:820}});
   try{
    await setup(p,theme);
    const first=p.locator('[data-action="select-book"][data-book="First"]');
    const picker=p.locator('#slb-library-shelf-tag-select');
    const row=await p.locator('.slb-library-shelf-filter-row').evaluate(el=>{const controls=[...el.querySelectorAll('button, select')],r=el.getBoundingClientRect();return {labels:controls.map(x=>x.dataset.filter||'tag'),heights:controls.map(x=>x.getBoundingClientRect().height),tops:controls.map(x=>x.getBoundingClientRect().top),fits:controls.every(x=>{const b=x.getBoundingClientRect();return b.left>=r.left-1&&b.right<=r.right+1&&b.top>=r.top-1&&b.bottom<=r.bottom+1;})}});
    const favorite=p.locator('[data-action="shelf-scope"][data-filter="favorites"]');
    assert.equal(await favorite.locator('.fa-solid.fa-star').count(),1);
    assert.equal(await favorite.locator('.fa-star').evaluate(e=>getComputedStyle(e).webkitTextStrokeWidth),'1px');
    assert.equal(await favorite.locator('.fa-star').evaluate(e=>getComputedStyle(e).webkitTextFillColor),'rgba(0, 0, 0, 0)');assert.equal(await favorite.getAttribute('aria-label'),'즐겨찾기');
    assert.equal(await favorite.evaluate(e=>getComputedStyle(e).borderTopWidth),'0px');
    const starInk=await favorite.evaluate(e=>getComputedStyle(e).color);
    await favorite.click();assert.equal(await favorite.locator('.fa-solid.fa-star').count(),1);
    assert.equal(await favorite.locator('.fa-star').evaluate(e=>getComputedStyle(e).webkitTextStrokeWidth),'0px');
    assert.equal(await favorite.evaluate(e=>getComputedStyle(e).color),starInk,'filled and empty stars retain the same readable ink');
    assert.equal(await favorite.evaluate(e=>getComputedStyle(e).backgroundColor),'rgba(0, 0, 0, 0)');
    assert.equal(await p.locator('[data-action="select-book"]').count(),1);
    await p.locator('[data-action="shelf-scope"][data-filter="all"]').click();
    assert.deepEqual(row.labels,['all','linked','tag','favorites']);assert.ok(row.fits);assert.equal(new Set(row.heights).size,1,'same height across buttons/select');assert.equal(new Set(row.tops).size,1,'same baseline across buttons/select');
    assert.deepEqual(await picker.locator('option').evaluateAll(o=>o.map(x=>[x.value,x.textContent])),[['','태그 선택'],['untagged','미분류'],['tag:Beta','Beta'],['tag:Alpha','Alpha']]);
    await picker.selectOption('untagged');assert.equal(await p.locator('[data-action="select-book"]').count(),1);
    await picker.selectOption('');assert.equal(await p.locator('[data-action="select-book"]').count(),3);
    assert.equal(await p.locator('.slb-library-shelf-name,.slb-library-finder-titlebar').count(),0);
    await p.evaluate(()=>window.addEventListener('contextmenu',e=>window.clickedPoint={x:e.clientX,y:e.clientY},{once:true,capture:true}));
    await first.click({button:'right',position:{x:8,y:12}});
    const menu=p.locator('.slb-library-cover-menu:not([hidden])');
    await menu.waitFor({state:'visible'});
    const menuBox=await menu.boundingBox();
    const point=await p.evaluate(()=>window.clickedPoint);
    assert.ok(Math.abs(menuBox.x-point.x)<=6&&Math.abs(menuBox.y-point.y)<=6,JSON.stringify({theme,point,menuBox}));
    assert.ok(await menu.evaluate(el=>{const r=el.getBoundingClientRect(),s=el.closest('.slb-library-shell').getBoundingClientRect();return r.left>=s.left&&r.right<=s.right&&r.top>=s.top&&r.bottom<=s.bottom}));
    await menu.locator('[data-action="book-rename"]').click();
    await p.locator('#slb-library-book-name').fill('Renamed');
    await p.evaluate(()=>window.holdBookChange=true);
    await p.locator('[data-action="book-rename-save"]').click();
    const renamed=p.locator('[data-action="select-book"][data-book="Renamed"]');
    await p.waitForFunction(()=>typeof window.finishBookChange==='function');
    assert.equal(await renamed.count(),0,'intermediate native copy must stay hidden');
    assert.equal(await first.count(),1);
    assert.equal(await p.locator('#slb-library-book-name').count(),0,'rename no longer blocks modal');
    await first.click();
    assert.equal(await p.locator('.slb-library-reader-frame').count(),0,'pending source cannot be opened');
    await p.locator('[data-action="select-book"][data-book="Second"]').click();
    await p.waitForSelector('.slb-library-reader-frame');
    const frame=await p.locator('.slb-library-reader-frame').elementHandle();
    await p.evaluate(()=>{window.finishBookChange();window.finishBookChange=null});
    await p.waitForTimeout(30);
    assert.equal(await frame.evaluate(node=>node.isConnected),true,'finishing rename must not replace another book');
    await p.locator('[data-action="books"]').click();
    await renamed.waitFor();
    assert.equal(await first.count(),0);assert.deepEqual(await p.evaluate(()=>window.operations),[['rename','First','Renamed'],['read','Second']]);
    await renamed.click({button:'right'});await menu.locator('[data-action="book-delete"]').click();
    const confirm=p.locator('.slb-library-confirm-message');
    assert.deepEqual(await confirm.locator('p').allTextContents(),['Renamed','로어북 전체와 연결된 번역 기록을 영구 삭제하시겠습니까?','공유 중인 이미지와 공용 태그는 유지됩니다.']);
    const shell=p.locator('.slb-library-shell'),heading=p.locator('.slb-library-heading');
    const before=await shell.boundingBox(),h=await heading.boundingBox();
    await p.mouse.move(h.x+5,h.y+h.height/2);await p.mouse.down();await p.mouse.move(h.x+15,h.y+h.height/2+7,{steps:3});await p.mouse.up();
    const after=await shell.boundingBox();
    assert.ok(Math.abs(after.x-before.x)+Math.abs(after.y-before.y)>=3,JSON.stringify({theme,before,after}));
    assert.equal(await confirm.isVisible(),true);
    await p.locator('[data-action="confirm-cancel"]').click();assert.equal(await renamed.count(),1);
    await renamed.click({button:'right'});await menu.locator('[data-action="book-delete"]').click();
    await p.locator('[data-action="confirm-accept"]').click();
    await p.waitForFunction(()=>typeof window.finishBookChange==='function');
    assert.equal(await renamed.count(),1,'keep shelf stable during delete cleanup');
    await renamed.click();assert.equal(await p.locator('.slb-library-reader-frame').count(),0);
    await p.locator('[data-action="select-book"][data-book="Second"]').click();
    await p.waitForSelector('.slb-library-reader-frame');
    const deleteFrame=await p.locator('.slb-library-reader-frame').elementHandle();
    await p.evaluate(()=>{window.finishBookChange();window.finishBookChange=null;window.holdBookChange=false});
    await p.waitForTimeout(30);
    assert.ok(await deleteFrame.evaluate(node=>node.isConnected));
    await p.locator('[data-action="books"]').click();
    await renamed.waitFor({state:'detached'});
    assert.deepEqual(await p.evaluate(()=>window.operations),[['rename','First','Renamed'],['read','Second'],['delete','Renamed'],['read','Second']]);
    await p.locator('[data-action="select-book"][data-book="Second"]').click();
    assert.equal(await p.locator('.slb-library-reader-frame').count(),1);
    await p.locator('.slb-library-reader-book-tags summary').click();
    await p.waitForFunction(()=>Boolean(document.querySelector('.slb-library-book-tag-picker')?.style.left));
    assert.ok(await p.locator('.slb-library-book-tag-picker').evaluate(el=>{const r=el.getBoundingClientRect(),a=el.parentElement.querySelector('summary').getBoundingClientRect();return Math.abs(r.top-a.bottom-3)<2;}));
    assert.equal(await p.locator('[data-action="favorite-book"]').count(),0);
    assert.equal(await p.locator('.slb-library-tag-picker-header').count(),0);
    const actions=await p.locator('.slb-library-book-tag-field button').evaluateAll(buttons=>buttons.map(button=>{const r=button.getBoundingClientRect();return {text:button.textContent,action:button.dataset.action,top:r.top,height:r.height,left:r.left,right:r.right};}));
    assert.deepEqual(actions.map(a=>[a.action,a.text]),[['book-tag-save','저장'],['manage-tags','관리']]);
    assert.equal(actions[0].height,actions[1].height);
    assert.equal(actions[0].top,actions[1].top);
    assert.ok(actions[1].left>=actions[0].right);
    await p.locator('[data-action="manage-tags"]').click();
    const icons=await p.locator('.slb-library-tag-manage-row[data-tag="Alpha"] button').evaluateAll(items=>items.map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {width:r.width,height:r.height,border:s.borderTopWidth,background:s.backgroundColor};}));
    assert.equal(icons.length,3);
    assert.ok(icons.every(i=>i.width===24&&i.height===24),JSON.stringify({theme,icons}));
    assert.equal(icons[0].border,'0px');assert.equal(icons[0].background,'rgba(0, 0, 0, 0)');
    await p.locator('.slb-library-tag-manage-row[data-tag="Alpha"] [data-action="tag-rename"]').click();
    await p.locator('.slb-library-tag-rename-input').fill('Gamma');
    await p.locator('[data-action="tag-rename-save"]').click();
    await p.locator('.slb-library-tag-manage-row[data-tag="Gamma"]').waitFor();
    assert.deepEqual((await p.evaluate(()=>window.operations)).at(-1),['tag','Alpha','Gamma']);
   }finally{await p.close()}
  }
 }finally{await b.close()}
});
test('touch hold opens the same context actions without reading the book',async()=>{
 const b=await chromium.launch({headless:true});
 try{const p=await b.newPage({viewport:{width:390,height:800},hasTouch:true,isMobile:true});
 try{
  await setup(p,'ebook');const cover=p.locator('[data-action="select-book"][data-book="First"]');
  const box=await cover.boundingBox();const client=await p.context().newCDPSession(p);
  const point={x:Math.round(box.x+box.width/2),y:Math.round(box.y+box.height/2)};
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
  await p.waitForTimeout(650);await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await p.locator('.slb-library-cover-menu:not([hidden]) [data-action="book-rename"]').waitFor();
  assert.deepEqual(await p.evaluate(()=>window.operations),[]);
 }finally{await p.close()}
 }finally{await b.close()}
});
test('floating header drag coalesces 100 samples into one frame without layout position writes or reader rebuild',async()=>{
 const b=await chromium.launch({headless:true});
 try{const p=await b.newPage({viewport:{width:1100,height:1000}});
 try{
  await setup(p,'mac');
  await p.locator('[data-action="select-book"][data-book="First"]').click();
  await p.waitForSelector('.slb-library-reader-frame');
  const result=await p.evaluate(async()=>{
   const s=document.querySelector('.slb-library-shell'), h=document.querySelector('.slb-library-top'),body=document.querySelector('.slb-library-reader-inner');
   const rect=s.getBoundingClientRect(), orig=s.style.setProperty.bind(s.style),writes=[];
   s.style.setProperty=(name,value,priority)=>{writes.push([name,value]);return orig(name,value,priority)};
   const point=(type,x,y)=>new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:73,pointerType:'mouse',button:0,clientX:x,clientY:y});
   const x=rect.left+80,y=rect.top+15;
   h.dispatchEvent(point('pointerdown',x,y));
   for(let i=1;i<=100;i++)window.dispatchEvent(point('pointermove',x+i/2,y+i/3));
   await new Promise(requestAnimationFrame);
   const before=window.structuredClone(writes),moved=s.getBoundingClientRect();
   window.dispatchEvent(point('pointerup',x+50,y+100/3));
   const final=s.getBoundingClientRect();
   return {before,after:writes,dx:moved.x-rect.x,dy:moved.y-rect.y,finalX:final.x-moved.x,finalY:final.y-moved.y,stable:body===document.querySelector('.slb-library-reader-inner'),transform:s.style.transform,operations:window.operations};
  });
  assert.equal(result.before.filter(([n])=>n==='left'||n==='top').length,0);
  assert.equal(result.before.filter(([n])=>n==='transform').length,1);
  assert.equal(result.after.filter(([n])=>n==='left'||n==='top').length,2);
  assert.ok(Math.abs(result.dx-50)<1&&Math.abs(result.dy-100/3)<1,JSON.stringify(result));
  assert.ok(Math.abs(result.finalX)<1&&Math.abs(result.finalY)<1&&result.stable);
  assert.equal(result.transform,'none');
  assert.deepEqual(result.operations,[['read','First']]);
 }finally{await p.close()}
 }finally{await b.close()}
});

test('ebook shelf captions are centered under the actual cover footprint at all widths',async()=>{
 const b=await chromium.launch({headless:true});
 try{
  for(const width of [280,390,820]){
   const p=await b.newPage({viewport:{width,height:820}});
   try{
    await setup(p,'ebook',['💰 About 나이트폴','Chatcity','Cody - Basketball and Northpoint Bears','ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789']);
    const layouts=await p.locator('.slb-library-cover-open').evaluateAll(items=>items.map(e=>{
     const art=e.querySelector('.slb-library-cover-art').getBoundingClientRect();
     const caption=e.querySelector('.slb-library-cover-caption'),r=caption.getBoundingClientRect();
     return {artWidth:art.width,captionWidth:r.width,artLeft:art.left,captionLeft:r.left,top:r.top,bottom:art.bottom,align:getComputedStyle(caption).textAlign,overflow:caption.scrollWidth-caption.clientWidth};
    }));
    assert.equal(layouts.length,4);
    for(const l of layouts){
     assert.ok(Math.abs(l.artWidth-l.captionWidth)<0.5&&Math.abs(l.artLeft-l.captionLeft)<0.5,JSON.stringify(l));
     assert.equal(l.align,'center');assert.ok(l.top>=l.bottom);assert.ok(l.overflow<=1,JSON.stringify(l));
    }
   }finally{await p.close()}
  }
 }finally{await b.close()}
});

test('the shelf settings guide stays an unframed inline icon and still opens on click',async()=>{
 const b=await chromium.launch({headless:true});
 try{
  for(const width of [320,820])for(const theme of ['mac','blackberry','ebook','antique']){
   const p=await b.newPage({viewport:{width,height:820}});
   try{
    await setup(p,theme);
    // Simulate a host skin that assigns the same border & minimum size to every button.
    await p.addStyleTag({content:'body button{border:2px solid red!important;background:#eee!important;min-height:34px!important;box-shadow:0 2px 4px red!important}'});
    const guide=p.locator('[data-action="quick-guide"]');
    assert.equal(await guide.isVisible(),false);
    await p.locator('[data-action="settings"]').click();
    const g=await guide.evaluate(e=>{
     const style=getComputedStyle(e),r=e.getBoundingClientRect(),h=e.parentElement.getBoundingClientRect(),i=e.querySelector('i');
     return {border:style.borderTopWidth,background:style.backgroundColor,shadow:style.boxShadow,width:r.width,height:r.height,offset:Math.abs((r.top+r.bottom-h.top-h.bottom)/2),inside:r.right<=h.right,iconSize:i?getComputedStyle(i).fontSize:null};
    });
    assert.equal(g.border,'0px');assert.equal(g.background,'rgba(0, 0, 0, 0)');assert.equal(g.shadow,'none');
    assert.equal(g.width,26);assert.equal(g.height,26);assert.ok(g.inside&&g.offset<=1,JSON.stringify(g));
    assert.ok(g.iconSize&&parseFloat(g.iconSize)<=14,JSON.stringify(g));
    await guide.click();assert.deepEqual(await p.evaluate(()=>window.operations),[['guide']]);
    await p.locator('[data-action="settings"]').click();assert.equal(await guide.isVisible(),false);
   }finally{await p.close()}
  }
 }finally{await b.close()}
});
test('first right click owns book menu even with a host context handler; rename stays compact',async()=>{
 const b=await chromium.launch({headless:true});
 try{for(const theme of ['ebook','mac','antique','blackberry']){
  const p=await b.newPage({viewport:{width:theme==='blackberry'?390:820,height:820}});
  try{
   await setup(p,theme);
   await p.evaluate(()=>{
    window.hostContexts=0;window.lastContext=null;
    const host=document.createElement('button');host.id='host-context';host.textContent='Host';
    host.style.cssText='position:fixed;top:2px;left:2px';document.body.append(host);
    // Imitate a host/global context menu handler that prevents bubbling but
    // does not cancel the browser default action.
    document.addEventListener('contextmenu',e=>{window.hostContexts++;e.stopPropagation()},{capture:true});
    window.addEventListener('contextmenu',e=>{window.lastContext=e},{capture:true});
   });
   const first=p.locator('[data-action="select-book"][data-book="First"]');
   await first.click({button:'right',position:{x:8,y:12}});
   assert.deepEqual(await p.evaluate(()=>[window.lastContext.defaultPrevented,window.hostContexts]),[true,0],theme+' first right click handled before host');
   const menu=p.locator('.slb-library-cover-menu:not([hidden])');
   assert.equal(await menu.isVisible(),true,theme+' own menu immediately visible');
   assert.deepEqual(await p.evaluate(()=>window.operations),[]);
   await menu.locator('[data-action="book-rename"]').click();
   const dialog=p.locator('.slb-library-book-rename-dialog');
   const geometry=await dialog.evaluate(el=>{
    const r=el.getBoundingClientRect(),h=el.querySelector('h3').getBoundingClientRect(),i=el.querySelector('input').getBoundingClientRect(),a=el.querySelector('.slb-library-cover-dialog-actions').getBoundingClientRect();
    return {w:r.width,h:r.height,headerGap:h.top-r.top,inputGap:i.top-h.bottom,hasLabel:!!el.querySelector('label'),aria:el.querySelector('input').getAttribute('aria-label'),actionsGap:a.top-i.bottom,emptyStatus:!!el.querySelector('.slb-library-cover-file-status')};
   });
   assert.ok(geometry.w<=320&&geometry.h<=150&&geometry.headerGap<=15&&!geometry.hasLabel&&geometry.aria==='새 이름'&&geometry.inputGap<=8&&geometry.actionsGap<=10&&!geometry.emptyStatus,JSON.stringify({theme,geometry}));
   await dialog.locator('[data-action="cover-cancel"]').click();
   await p.locator('#host-context').click({button:'right'});
   assert.deepEqual(await p.evaluate(()=>[window.lastContext.defaultPrevented,window.hostContexts]),[false,1],theme+' host context unaffected');
   await first.click({button:'right'});await menu.waitFor();
   await p.locator('[data-action="minimize"]').click();
   // Listener is scoped to the visible library and must not take over the host.
   await p.locator('#host-context').click({button:'right'});
   assert.deepEqual(await p.evaluate(()=>[window.lastContext.defaultPrevented,window.hostContexts]),[false,2]);
   assert.deepEqual(await p.evaluate(()=>window.operations),[]);
  }finally{await p.close()}
 }}finally{await b.close()}
});
