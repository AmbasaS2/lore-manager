const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {chromium}=require('playwright');
const source=readFileSync(join(__dirname,'../index.js'),'utf8');
const css=readFileSync(join(__dirname,'../style.css'),'utf8');
const baseline=process.env.SLB_BASELINE_SOURCE && readFileSync(process.env.SLB_BASELINE_SOURCE,'utf8');
const fn=(src,name)=>{const m=src.match(new RegExp('^function '+name+'\\([^]*?^}','m'));assert.ok(m,name);return m[0]};
const names=['bindWorkspaceEntries','bindEntryDrawerLifecycle','getEntryDrawer','queryCompatible','isEntryDrawerOpen','isEntryEditorRendered','hasCompleteEnhancedEditor','scheduleEnhance','enhanceAll','isEntryHeaderReadyForReveal','revealCompletedEntryList','enhanceChangedEditors'];
const launch=()=>chromium.launch({headless:true,...(process.env.SLB_CHROMIUM_PATH?{executablePath:process.env.SLB_CHROMIUM_PATH}:{}),args:['--no-sandbox','--disable-dev-shm-usage']});
function fixture(src){
 const functions=names.filter(n=>src.includes('function '+n+'(')).map(n=>fn(src,n).replace(/^function (enhanceAll|isEntryDrawerOpen|isEntryHeaderReadyForReveal)\(([^]*?)\) \{/,(m,n)=>m+'\n counts.'+n+'++;')).join('\n');
 return `
 const VERSION='test',MANAGER_MODE_STANDARD='standard';
 const counts={enhanceAll:0,isEntryHeaderReadyForReveal:0,isEntryDrawerOpen:0,enumerated:0,editorHydrations:0,otherEditorVisits:0,filterResumes:0,observerMs:0,frameMs:0};
 const state={managerMode:'standard',currentBook:'B',currentBookData:{entries:{}},workspace:null,bookSwitchRunId:0,closingEntryDrawers:new WeakSet(),enhanceRunId:0};
 const NativeObserver=window.MutationObserver;
 const MutationObserver=class {
  constructor(callback){this.inner=new NativeObserver(records=>{const start=performance.now();try{callback(records)}finally{counts.observerMs+=performance.now()-start}})}
  observe(...args){this.inner.observe(...args)} disconnect(){this.inner.disconnect()}
 };
 const requestAnimationFrame=cb=>window.requestAnimationFrame(t=>{const start=performance.now();try{cb(t)}finally{counts.frameMs+=performance.now()-start}});
 const currentBookName=()=> 'B',isFoldyLinkedMode=()=>false,isNarrowEntryLayout=()=>true;
 const renderedEntries=()=>{const rows=Array.from(document.querySelectorAll('#world_popup_entries_list > .world_entry'));counts.enumerated+=rows.length;return rows};
 const jQuery=el=>({off(){return this},on(type,handler){if(type.startsWith('inline-drawer-toggle'))el.addEventListener('inline-drawer-toggle',handler);return this}});
 const noop=()=>{}, unbindWorkspaceEntries=noop,handleWorkspaceEntryInput=noop,handleWorkspaceEntryClick=noop,bindFoldyFolderDeleteDrawerGuards=noop,
 syncMemoryBooksRegenerationButton=noop,pruneMetadataAppearanceObservers=noop,prepareFirstNativePageHeaders=noop,
 ensureCriticalLayoutStyles=noop,bindCombinedEntryToggle=noop,createAIBar=noop,createBulkLorebookExportControls=noop,
 createWorkspace=noop,hideNativeHeaderRows=noop,applyMobileDisplaySettings=noop,syncAutoControls=noop,syncNativePageCache=noop,
 finishWorldDrawerOpenLoading=noop,setBookSwitchLoading=noop,hydrateCurrentBookDataAfterReveal=noop,enhanceEntryHeader=noop,syncMetadataTranslations=noop,
 placeResponsiveHeaderFields=noop,getResponsiveHeaderFields=()=>[],getUid=row=>row.dataset.uid;
 const useNativeConnectionFilterLists=()=>{counts.filterResumes++};
 // The distinctive expensive path under test is the production observer,
 // scheduler, lifecycle and whole-page scan, not the native control builder.
 // The fixture substitutes just editor construction and unrelated host I/O.
 let activeRow;
 const enhanceEntry=row=>{if(row!==activeRow)counts.otherEditorVisits++;const edit=row.querySelector('.world_entry_edit');if(!edit||hasCompleteEnhancedEditor(edit))return;
  counts.editorHydrations++;edit.dataset.slbEnhanced=VERSION;
  edit.replaceChildren(...['tabbar','content','activation','group','filter'].map((name,i)=>{
   const node=document.createElement('div');node.className=i?'slb-panel':'slb-tabbar';if(i)node.dataset.panel=name;
   if(name==='content'){const input=document.createElement('textarea');input.name='content';input.value='Original text';node.append(input)}return node;
  }));
 };
 ${functions}
 function init(n){
  const list=document.getElementById('world_popup_entries_list');
  for(let i=0;i<n;i++){
   const row=document.createElement('div');row.className='world_entry';row.dataset.uid=i;row.dataset.slbDrawerOpen='false';row.dataset.slbDisplayReady='true';row.dataset.slbHeaderEnhanced=VERSION;
   row.innerHTML='<form><div class="inline-drawer"><div class="inline-drawer-header slb-entry-header"><span class="inline-drawer-icon down"></span><div class="slb-entry-header-shell"><div class="slb-header-grid"><div class="slb-title-field"><textarea name="comment">Entry '+i+'</textarea></div></div><div class="slb-header-actions"></div><select name="entryStateSelector"><option>Normal</option></select><span class="slb-deferred-header-fields"></span></div></div><div class="inline-drawer-content" style="display:none"><div class="inline-drawer-outlet"></div></div></div></form>';
   list.append(row);bindEntryDrawerLifecycle(row);
  }
  bindWorkspaceEntries(list);
 }
 const row=i=>document.querySelectorAll('.world_entry')[i];
 const reset=()=>{for(const k in counts)counts[k]=0};
 const editor=()=>{const el=document.createElement('div');el.className='world_entry_edit';el.innerHTML='<textarea name="content">Original text</textarea><div class="world_entry_thin_controls"></div>';return el};
 function open(i){activeRow=row(i);const drawer=getEntryDrawer(activeRow);
  drawer.querySelector('.inline-drawer-icon').classList.replace('down','up');
  const outlet=drawer.querySelector('.inline-drawer-outlet');if(!outlet.children.length)outlet.append(editor());
  drawer.dispatchEvent(new CustomEvent('inline-drawer-toggle',{bubbles:true}));drawer.querySelector('.inline-drawer-content').style.display='block';
 }
 function close(i){activeRow=row(i);const drawer=getEntryDrawer(activeRow);drawer.querySelector('.inline-drawer-icon').classList.replace('up','down');
  drawer.dispatchEvent(new CustomEvent('inline-drawer-toggle',{bubbles:true}));drawer.querySelector('.inline-drawer-content').style.display='none';drawer.querySelector('.inline-drawer-outlet').replaceChildren();
 }
 function replace(i){activeRow=row(i);activeRow.querySelector('.inline-drawer-outlet').replaceChildren(editor())}
 const result=()=>({...counts,editors:document.querySelectorAll('.world_entry_edit .slb-tabbar').length});
 window.fixture={init,reset,open,close,replace,result};
 `;
}
const median=a=>{const v=a.slice().sort((x,y)=>x-y);return v[Math.floor(v.length/2)]};
test('entry toggles and external editor replacement stay row-local, in a real Chromium DOM',async()=>{
 const browser=await launch();
 try{
  for(const n of [25,240]){
   for(const [label,src] of [...(baseline?[['before',baseline]]:[]),['after',source]]){
    const page=await browser.newPage({viewport:{width:390,height:844}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.setContent('<div id="WorldInfo" class="slb-active"><div id="world_popup_entries_list"></div></div>');
    await page.addStyleTag({content:css});await page.addScriptTag({content:fixture(src)});await page.evaluate(n=>fixture.init(n),n);
    await page.evaluate(()=>fixture.open(0));await page.waitForTimeout(200);
    const open=[],close=[];
    for(let i=0;i<11;i++){
     await page.evaluate(()=>{fixture.reset();fixture.open(1)});await page.waitForTimeout(100);
     open.push(await page.evaluate(()=>fixture.result()));
     await page.evaluate(()=>{fixture.reset();fixture.close(1)});await page.waitForTimeout(100);
     close.push(await page.evaluate(()=>fixture.result()));
    }
    const report=values=>({mainThreadMs:median(values.map(v=>v.observerMs+v.frameMs)),rowsEnumerated:median(values.map(v=>v.enumerated)),allPasses:median(values.map(v=>v.enhanceAll)),otherEditorVisits:median(values.map(v=>v.otherEditorVisits))});
    console.log(JSON.stringify({label,n,open:report(open),close:report(close)}));
    if(label==='after'){
     assert.equal(errors.length,0,errors.join('\n'));
     for(const result of [...open,...close]){assert.equal(result.enumerated,0);assert.equal(result.enhanceAll,0);assert.equal(result.otherEditorVisits,0)}
     assert.ok(open.every(x=>x.editorHydrations===1));assert.ok(close.every(x=>x.editorHydrations===0));
     await page.evaluate(()=>{fixture.reset();fixture.replace(0)});await page.waitForTimeout(100);
     const r=await page.evaluate(()=>fixture.result());assert.equal(r.editorHydrations,1);assert.equal(r.enumerated,0);assert.equal(r.editors,1);
    }
    await page.close();
   }
  }
 }finally{await browser.close()}
});
test('translated title and keyword colors follow live light/dark theme without reopening',async()=>{
 const browser=await launch();
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.setContent('<div id="WorldInfo" class="slb-active" style="--SmartThemeBodyColor:rgb(25,25,25);--SmartThemeBorderColor:rgb(70,70,70);--SmartThemeBlurTintColor:rgb(240,240,240)"><div class="world_entry" data-slb-drawer-open="true"><div class="slb-title-field"><textarea name="comment" style="color:var(--SmartThemeBodyColor)">Origin</textarea><textarea class="slb-field-translation" data-field="comment">번역 제목</textarea></div><div class="slb-keyword-core-field"><textarea name="key" style="color:var(--SmartThemeBodyColor)">Origin</textarea><textarea class="slb-field-translation" data-field="key">번역</textarea></div></div></div>');
  await page.addStyleTag({content:css});
  await page.addScriptTag({content:'const state={editorUiSuspended:false},metadataAppearanceTargets=new Map();let metadataAppearanceObserver=null;'+fn(source,'unobserveMetadataAppearance')+'\n'+fn(source,'syncMetadataFieldAppearance')+'\nwindow.sync=()=>document.querySelectorAll(".slb-field-translation").forEach(v=>syncMetadataFieldAppearance(v,v.parentElement,v.dataset.field))'});
  await page.evaluate(()=>{document.querySelectorAll('.slb-field-translation').forEach(v=>v.style.setProperty('color','rgb(25,25,25)','important'));sync()});
  const colors=()=>page.locator('.slb-field-translation').evaluateAll(nodes=>nodes.map(v=>[getComputedStyle(v).color,getComputedStyle(v).webkitTextFillColor]));
  assert.deepEqual(await colors(),Array(2).fill(['rgb(25, 25, 25)','rgb(25, 25, 25)']));
  await page.evaluate(()=>{document.querySelector('.world_entry').dataset.slbDrawerOpen='false';document.getElementById('WorldInfo').style.setProperty('--SmartThemeBodyColor','rgb(230,230,230)')});
  assert.deepEqual(await colors(),Array(2).fill(['rgb(230, 230, 230)','rgb(230, 230, 230)']));
  await page.close();
 }finally{await browser.close()}
});
