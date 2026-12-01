const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {JSDOM}=require('./fixture-ui-language.cjs');
const source=readFileSync(join(__dirname,'../index.js'),'utf8');
const extract=name=>{const found=source.match(new RegExp('^(?:async )?function '+name+'\\([^]*?^}', 'm'));assert.ok(found,name);return found[0];};
function fixture(){
 const dom=new JSDOM('<main></main>',{runScripts:'outside-only'});
 const w=dom.window;
 w.eval([
  'let slbActionDialogOpen=false, last, resolve, calls=0, notifications=[];',
  'const POPUP_TYPE={CONFIRM:1}, POPUP_RESULT={AFFIRMATIVE:1,CANCELLED:0};',
  'const notify=(...a)=>notifications.push(a);',
  extract('createElement'),
  'class Popup { constructor(form,type,value,opts){calls++;this.opts=opts;this.dlg=document.createElement("dialog");this.dlg.className="popup";this.okButton=document.createElement("button");this.dlg.append(form,this.okButton);last=this;} show(){document.body.append(this.dlg);return new Promise(r=>resolve=r);} close(result){this.result=result;if(this.opts.onClosing(this)===false)return false;this.dlg.remove();resolve(result);return true;} }',
  extract('showSlbActionDialog'),
  'window.api={show:showSlbActionDialog,last:()=>last,calls:()=>calls,notifications:()=>notifications};',
 ].join('\n'));
 return {w,api:w.api,close:()=>dom.window.close()};
}
test('native action dialog is lazy, scoped and keeps text safe; confirmation is explicit',async()=>{
 const f=fixture();
 try{
  assert.equal(f.api.calls(),0);
  const task=f.api.show({title:'<img src=x>',message:'first\nsecond',action:'Delete',destructive:true});
  const p=f.api.last();
  assert.equal(f.api.calls(),1);
  assert.ok(p.dlg.classList.contains('slb-action-popup'));
  assert.ok(p.dlg.classList.contains('slb-action-danger'));
  assert.equal(p.dlg.querySelector('img'),null);
  assert.deepEqual([...p.dlg.querySelectorAll('p')].map(x=>x.textContent),['first','second']);
  assert.equal(await f.api.show({title:'duplicate',action:'No'}),null);
  assert.equal(f.api.calls(),1);
  assert.equal(p.close(0),true);assert.equal(await task,null);
  const next=f.api.show({title:'Confirm',message:'Keep',action:'OK'});
  f.api.last().close(1);assert.equal(await next,true);
 }finally{f.close();}
});
test('blank instructions cannot submit; multiline text and new-book name retain their own values',async()=>{
 const f=fixture();
 try{
  const task=f.api.show({title:'Revision',message:'Instruction',action:'Apply',input:'instruction'});
  const p=f.api.last(), field=p.dlg.querySelector('textarea');
  assert.equal(p.okButton.disabled,true);assert.equal(p.close(1),false);
  field.value='  first\nsecond  ';field.dispatchEvent(new f.w.Event('input'));
  assert.equal(p.okButton.disabled,false);p.close(1);assert.equal(await task,'first\nsecond');
  const next=f.api.show({title:'Restore',message:'Name',action:'Restore',input:'name',value:'New book'});
  assert.equal(f.api.last().dlg.querySelector('input').value,'New book');
  f.api.last().close(1);assert.equal(await next,'New book');
 }finally{f.close();}
});
test('revision cancels before any request when selection target changes during the dialog',async()=>{
 const dom=new JSDOM('<main></main>',{runScripts:'outside-only'}),w=dom.window;
 try{
  w.eval([
   'let activeBook="A",completeInstruction,requests=0;',
   'const state={translationEpoch:0};const currentBookName=()=>activeBook;',
   'const notify=()=>{};const setEntryBusy=()=>{};const reviseSelectedText=async()=>{requests++;throw Error("unexpected request")};',
   'const showSlbActionDialog=()=>new Promise(r=>completeInstruction=r);',
   'const ui={book:"A",root:document.createElement("div"),source:document.createElement("textarea"),translation:document.createElement("textarea"),flags:{},sourceLanguage:"en",translationLanguage:"ko",status:{}};',
   'ui.root.slbTranslationUI=ui;document.body.append(ui.root);ui.source.value="original";',
   extract('runSourceRevision'),
   'window.revision={ui,run:()=>runSourceRevision(ui,{start:0,end:8}),switch:()=>activeBook="B",requests:()=>requests,release:()=>completeInstruction("revise")};',
  ].join('\n'));
  const task=w.revision.run();w.revision.switch();w.revision.release();await task;
  assert.equal(w.revision.requests(),0);
  assert.equal(w.revision.ui.source.value,'original');
 }finally{dom.window.close();}
});
