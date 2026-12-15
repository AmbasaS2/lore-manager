const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {JSDOM}=require('jsdom');
const body=fs.readFileSync(require('node:path').join(__dirname,'../index.js'),'utf8');
const extract=name=>body.match(new RegExp('^function '+name+'\\([^]*?^}$', 'm'))[0];

test('quick guide opens on the relevant page, switches demos and links to the localized manual',()=>{
 for(const locale of ['ko','en'])for(const topic of ['settings','shelf']){
  const {window:w}=new JSDOM('<!doctype html><body></body>',{runScripts:'outside-only'});
  try {
   w.getCurrentLocale=()=>locale;
   w.POPUP_TYPE={TEXT:'text'};
   w.Popup=class {constructor(panel){this.panel=panel}show(){w.document.body.append(this.panel);return this.panel}};
   w.eval(extract('openQuickGuide')+'\n'+extract('buildAmbasaGuide')+'\nwindow.showGuide=openQuickGuide;');
   const panel=w.showGuide(topic);
   assert.equal(panel.dataset.guideActive,topic==='settings'?'start':'shelf');
   assert.equal(panel.querySelector('.ag-manual').href,'https://ambasas2.github.io/'+locale+'/lore-manager.html');
   panel.querySelector('[data-guide-page="shelf"]').click();
   assert.match(panel.textContent,locale==='ko'?/태그 선택/:/tag or the star/);
   assert.match(panel.textContent,locale==='ko'?/글씨 크기/:/text size/);
   assert.match(panel.textContent,locale==='ko'?/연결된 로어북이 없으면 모든 책이 표시/:/no linked lorebooks/);
   const sample=panel.querySelector('.ag-example').textContent;
   panel.querySelector('[data-guide-demo-choice="1"]').click();
   assert.notEqual(panel.querySelector('.ag-example').textContent,sample);
   panel.querySelector('[data-guide-page="translate"]').click();
   assert.match(panel.textContent,locale==='ko'?/원문 자동 반영이 꺼져/:/original sync off/);
   const next=panel.querySelector('[aria-label="'+(locale==='ko'?'다음 페이지':'Next page')+'"]');
   next.click();
   assert.equal(panel.dataset.guideActive,'manage');
   assert.equal(next.disabled,true);
  }finally{w.close()}
 }
});
