const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const css=readFileSync(join(__dirname,'../library-shelf.css'),'utf8');
const library=require('./library-fixture-script.cjs').libraryFixtureScript();
async function setup(page,theme,type='general',memoryView='page'){
 page.setDefaultTimeout(6000);
 await page.setContent('<!doctype html><html><body></body></html>');
 await page.addStyleTag({content:css});await page.addScriptTag({content:library});
 await page.evaluate(async({theme,type,memoryView})=>{
  const books=['Book','Other Book'];
  const entries={1:{uid:1,comment:'Original title',content:'The source body',key:['test']},2:{uid:2,comment:'Another title',content:'The second source body'}};
  const records={1:{title:'번역 제목',text:'번역 본문',pair:{sourceLanguage:'en',translationLanguage:'ko'}}};
  let tags={'Book':['first','second'],'Other Book':['third','first']}, order=['first','second','third'];
  window.calls=[];
  window.libraryFixture=window.createStandaloneLibrary({
    document,listBooks:()=>books,linkedBooks:()=>new Set(books),loadBook:async()=>structuredClone({entries}),loadTranslations:async()=>{},
    translationFor:(_b,e)=>records[e.uid]||{},saveContent:async()=>{},saveTranslation:async()=>{},reviseDraft:async()=>{},
    saveTitle:async(b,e,kind,next,old)=>{
      window.calls.push({kind,next,old});
      if(kind==='source'){entries[e.uid].comment=next;return structuredClone({entries});}
      records[e.uid]={...records[e.uid],title:next};
    },
    deleteEntry:async(b,e)=>{window.calls.push({deleted:e.uid});delete entries[e.uid];delete records[e.uid];return structuredClone({entries});},
    translateOne:async()=>{},openAdvanced:()=>{},
    getTheme:()=>theme,getType:()=>type,getTypeMap:()=>({Book:type}),getMemoryView:()=>memoryView,
    getTags:b=>tags[b]||[],getTagMap:()=>tags,getTagOrder:()=>order,setTagOrder:async next=>{order=[...next];window.calls.push({order});},
    deleteGlobalTag:async tag=>{tags=Object.fromEntries(Object.entries(tags).map(([b,ts])=>[b,ts.filter(t=>t!==tag)]));order=order.filter(t=>t!==tag);window.calls.push({tags:structuredClone(tags)});},
    getWindowSize:narrow=>narrow?null:{width:800,height:760},getListPageSize:()=>5,getLinkedOnly:()=>true,notify:()=>{},
  });
  window.libraryFixture.open();document.querySelector('[data-action="select-book"]').click();
 },{theme,type,memoryView});
 await page.waitForSelector('.slb-library-reader-frame');
 if(type==='people'||(type==='general'&&['antique','ebook'].includes(theme))) await page.locator('[data-action="entry"]').first().click();
 if(type==='memory'&&memoryView==='timeline') await page.locator('[data-action="memory-toggle-full"]').first().click();
}
async function openTools(page,detail){
 const trigger=detail.locator('[data-action="more-tools"]');
 await trigger.scrollIntoViewIfNeeded();
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 await trigger.click();
 await detail.locator('.slb-library-tools-popover:not([hidden])').waitFor({state:'visible'});
}
test('four reader skins: compact edit buttons, legible save, title and body edit without redundant hints on desktop/mobile',async()=>{
 const browser=await chromium.launch({headless:true});
 try {
  for(const width of [390,820]) for(const theme of ['mac','blackberry','ebook','antique']){
   const page=await browser.newPage({viewport:{width,height:860}});
   try{
    await setup(page,theme,'general');
    const detail=page.locator('.slb-library-detail').first();
    await openTools(page,detail);
    await detail.locator('[data-action="edit"]').click();
    const editor=detail.locator('.slb-library-edit-panel');
    assert.deepEqual(await editor.evaluate(node=>[...node.children].map(el=>el.tagName)),['TEXTAREA','DIV']);
    assert.equal(await editor.locator('textarea').getAttribute('aria-label'),'번역 수정');
    const result=await detail.evaluate(node=>{
      const buttons=[...node.querySelectorAll('.slb-library-edit-actions > button')];
      const base=node.querySelector('.slb-library-more-tools');
      const rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number);
      const light=c=>rgb(c).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
      const ratio=(a,b)=>(Math.max(light(a),light(b))+.05)/(Math.min(light(a),light(b))+.05);
      const hint=node.querySelector('.slb-library-editor-text');
      let paper=hint, bg=getComputedStyle(paper).backgroundColor;
      while(paper.parentElement && (bg==='rgba(0, 0, 0, 0)' || bg==='transparent')){
        paper=paper.parentElement;bg=getComputedStyle(paper).backgroundColor;
      }
      return {inputContrast:ratio(getComputedStyle(hint).color,bg),base:base.getBoundingClientRect().height,buttons:buttons.map(b=>{const s=getComputedStyle(b);return {height:b.getBoundingClientRect().height,contrast:ratio(s.color,s.backgroundColor),color:s.color,bg:s.backgroundColor}})};
    });
    const msg=theme+'/'+width+' '+JSON.stringify(result);
    assert.equal(result.base,24,msg);assert.ok(result.inputContrast>=4.5,msg);
    for(const b of result.buttons){assert.equal(b.height,24,msg);assert.ok(b.contrast>=4.5,msg);}
    await detail.locator('[data-action="cancel-edit"]').click();
    await page.locator('h3 [data-action="edit-title"]').first().click();
    const input=page.locator('.slb-library-editor-title');
    await input.fill('수정 제목');
    assert.equal(await input.getAttribute('aria-label'),'번역 제목 수정');
    assert.deepEqual(await page.locator('.slb-library-title-edit').evaluate(node=>[...node.children].map(el=>el.tagName)),['INPUT','SPAN']);
    assert.equal(await page.locator('.slb-library-title-edit').textContent(),'저장취소');
    await page.locator('.slb-library-title-edit [data-action="save-edit"]').click();
    await page.waitForFunction(()=>window.calls.length===1);
    await page.waitForSelector('h3 [data-action="edit-title"]');
    assert.equal(await page.locator('h3 [data-action="edit-title"]').first().textContent(),'수정 제목');
    await page.locator('[data-action="book-language"]').click();
    await page.locator('h3 [data-action="edit-title"]').first().click();
    assert.equal(await input.getAttribute('aria-label'),'원문 제목 수정');
    assert.deepEqual(await page.locator('.slb-library-title-edit').evaluate(node=>[...node.children].map(el=>el.tagName)),['INPUT','SPAN']);
    assert.equal(await page.locator('.slb-library-title-edit').textContent(),'저장취소');
    await input.fill('Revised title');
    await input.press('Enter');
    await page.waitForFunction(()=>window.calls.length===2);
    await page.waitForFunction(()=>document.querySelector('h3 [data-action="edit-title"]')?.textContent==='Revised title');
    assert.deepEqual(await page.evaluate(()=>window.calls),[{kind:'translated',next:'수정 제목',old:'번역 제목'},{kind:'source',next:'Revised title',old:'Original title'}]);
   }finally{await page.close();}
  }
 }finally{await browser.close();}
});
test('memory headings are editable in page, continuous and timeline views; entry deletion confirms before write',async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 for(const view of ['page','continuous','timeline']){
  const page=await browser.newPage({viewport:{width:390,height:860}});
  try{
   await setup(page,'mac','memory',view);
   await page.locator('h3 [data-action="edit-title"]').first().click();
   await page.locator('.slb-library-editor-title').fill('기억 제목');
   await page.locator('.slb-library-title-edit [data-action="save-edit"]').click();
   await page.waitForFunction(()=>window.calls.length===1);
   await page.waitForSelector('h3 [data-action="edit-title"]');
   assert.equal(await page.locator('h3 [data-action="edit-title"]').first().textContent(),'기억 제목');
   if(view==='timeline'&&await page.locator('.slb-library-detail').count()===0) await page.locator('[data-action="memory-toggle-full"]').first().click();
   let detail=page.locator('.slb-library-memory-record,.slb-library-diary-page').first();
   await openTools(page,detail);
   await detail.locator('[data-action="delete-entry"]').click();
   await page.locator('[data-action="confirm-cancel"]').click();
   assert.equal(await page.evaluate(()=>window.calls.length),1);
   await openTools(page,detail);
   await detail.locator('[data-action="delete-entry"]').click();
   await page.locator('[data-action="confirm-accept"]').click();
   await page.waitForFunction(()=>window.calls.length===2);
   await page.waitForFunction(()=>!document.querySelector('[data-title-uid="1"]'));
  }finally{await page.close();}
 }
 }finally{await browser.close();}
});
test('tag popup closes on outside click without losing draft, common tags reorder and delete via confirmation',async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:820,height:860}});
  await setup(page,'mac');
  const meta=page.locator('.slb-library-book-meta');
  await meta.locator('summary').click();
  await meta.locator('input').fill('first, draft');
  await page.locator('.slb-library-reader-book-title').click();
  assert.equal(await meta.getAttribute('open'),null);
  await meta.locator('summary').click();
  assert.equal(await meta.locator('input').inputValue(),'first, draft');
  await meta.locator('[data-action="manage-tags"]').click();
  const rows=meta.locator('.slb-library-tag-manage-row');
  const oldFirst=await rows.first().locator('.slb-library-tag-grip').boundingBox();
  const last=await rows.last().boundingBox();
  await page.mouse.move(oldFirst.x+oldFirst.width/2,oldFirst.y+oldFirst.height/2);
  await page.mouse.down();
  await page.mouse.move(last.x+last.width/2,last.y+last.height-3,{steps:6});
  await page.mouse.up();
  await page.waitForFunction(()=>window.calls.some(call=>call.order));
  assert.deepEqual(await rows.evaluateAll(nodes=>nodes.map(n=>n.dataset.tag)),['second','third','first']);
  await meta.locator('[data-action="delete-global-tag"][data-tag="first"]').click();
  await page.locator('[data-action="confirm-accept"]').click();
  await page.waitForFunction(()=>window.calls.some(call=>call.tags));
  assert.deepEqual(await page.evaluate(()=>window.calls.find(call=>call.tags).tags),{Book:['second'],'Other Book':['third']});
  await meta.locator('[data-action="manage-tags"]').click();
  assert.equal(await meta.locator('input').inputValue(),'draft');
  await page.close();
 }finally{await browser.close();}
});
