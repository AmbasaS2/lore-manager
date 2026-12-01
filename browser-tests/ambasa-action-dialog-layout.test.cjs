const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const root=join(__dirname,'..'),source=readFileSync(join(root,'index.js'),'utf8'),css=readFileSync(join(root,'style.css'),'utf8');
const extract=name=>source.match(new RegExp('^(?:async )?function '+name+'\\([^]*?^}', 'm'))[0];
test('Chromium: native-style action dialogs and export controls fit desktop and narrow viewports',async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--no-sandbox']}: {})});
 try{
  for(const width of [280,320,390,1440]){
   const page=await browser.newPage({viewport:{width,height:720}});
   try{
    await page.setContent('<style>body{font:14px sans-serif}.popup{padding:20px;border:1px solid #aaa}.popup-controls{display:flex}.menu_button{min-width:max-content;min-height:24px}textarea{font:inherit}</style>');
    await page.addStyleTag({content:css});
    await page.addScriptTag({content:[
     'let slbActionDialogOpen=false;const uiText=(s,...v)=>s.replace(/\\{(\\d+)\\}/g,(_,i)=>v[i]??"");const notify=()=>{};const POPUP_TYPE={CONFIRM:1};const POPUP_RESULT={AFFIRMATIVE:1,CANCELLED:0};',
     'class Popup{constructor(form,type,v,opts){this.dlg=document.createElement("dialog");this.dlg.className="popup";const footer=document.createElement("div");footer.className="popup-controls";this.okButton=document.createElement("button");this.okButton.className="menu_button";this.okButton.textContent=opts.okButton;const cancel=document.createElement("button");cancel.className="menu_button";cancel.textContent=opts.cancelButton;footer.append(this.okButton,cancel);this.dlg.append(form,footer);}show(){document.body.append(this.dlg);this.dlg.showModal();return new Promise(()=>{});}}',
     extract('createElement'),extract('showSlbActionDialog'),
     'window.show=showSlbActionDialog;',
    ].join('\n')});
    await page.evaluate(()=>{void window.show({title:'원문 수정',message:'선택한 원문을 어떻게 수정할까요?',action:'수정',input:'instruction'});});
    const popup=page.locator('.slb-action-popup');await popup.waitFor();
    const b=await popup.boundingBox();assert.ok(b.width<=Math.min(421,width-23),'action width '+width);
    assert.ok(b.x>=0&&b.x+b.width<=width+1);
    assert.equal(await popup.evaluate(e=>e.scrollWidth>e.clientWidth+1),false);
    await page.evaluate(()=>{document.querySelector('dialog').remove();document.body.innerHTML='<div class="slb-export-modal-overlay"><div class="slb-export-modal"><div class="slb-export-modal-header">Export</div><div class="slb-export-modal-controls"><button class="menu_button">전체 선택</button><button class="menu_button">전체 해제</button><small class="slb-export-selected-count">0 / 10</small></div><div class="slb-export-book-list">Book</div><small class="slb-export-modal-status">Select books</small><div class="slb-export-modal-footer"><button class="menu_button">취소</button><button class="menu_button">선택한 모든 로어북 내보내기</button></div></div></div>';});
    const over=await page.locator('.slb-export-modal').evaluate(e=>{const bounds=e.getBoundingClientRect();return [...e.querySelectorAll('button')].some(b=>{const r=b.getBoundingClientRect();return r.right>bounds.right+1||r.left<bounds.left-1;});});
    assert.equal(over,false,'export buttons inside '+width);
   }finally{await page.close();}
  }
 }finally{await browser.close();}
});
