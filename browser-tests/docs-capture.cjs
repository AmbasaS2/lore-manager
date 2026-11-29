const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
const css=fs.readFileSync(path.join(root,'library-shelf.css'),'utf8');
const settingsCSS=fs.readFileSync(path.join(root,'style.css'),'utf8');
const library=require('./library-fixture-script.cjs').libraryFixtureScript();
const index=fs.readFileSync(path.join(root,'index.js'),'utf8');
const markdownSource=index.match(/^function renderLibraryReadingMarkdown\([^]*?^}/m)?.[0];assert(markdownSource);
const output=path.join(root,'docs-ui-captures');
fs.mkdirSync(output,{recursive:true});
const faRoot=path.join(root,'node_modules/@fortawesome/fontawesome-free');
let font=fs.readFileSync(path.join(faRoot,'css/all.min.css'),'utf8');
font=font.replace(/url\(\.\.\/webfonts\/([^)]+)\)/g,(_,f)=>{
    const file=path.join(faRoot,'webfonts',f);
    return fs.existsSync(file)?'url(data:font/'+(f.endsWith('.woff2')?'woff2':'ttf')+';base64,'+fs.readFileSync(file).toString('base64')+')':'url(about:blank)';
});
const baseStyle=':root{--SmartThemeBodyColor:#303b45;--SmartThemeBorderColor:rgba(80,95,105,.25);--SmartThemeBlurTintColor:#f8f9fa;--SmartThemeQuoteColor:#47698d;--SmartThemeEmColor:#50697f;--SmartThemeShadowColor:#0000;--mainFontSize:16px}body{margin:0;background:#e7ebee;color:#303b45;font-family:"Noto Sans CJK KR",sans-serif;font-size:16px}button,input,textarea,select{font-family:inherit;font-size:inherit;color:inherit;box-sizing:border-box}';
const hostSettingsStyle='body{padding:12px}#extensions_settings2{width:100%;box-sizing:border-box}.inline-drawer-header{display:flex;justify-content:space-between;align-items:center;border:1px solid #c7d0d8;border-radius:5px;padding:8px;background:#f8f9fa}.inline-drawer-content{padding:6px 0}.text_pole{background:#fff;border:1px solid #bdc8d1;border-radius:4px;padding:6px;max-width:100%}.menu_button{background:#f5f6f7;border:1px solid #bdc8d1;border-radius:5px;padding:5px 8px;cursor:pointer}';
const cases=[];
(async()=>{
 const browser=await chromium.launch({headless:true});
 let count=0;
 try{
 const p=await browser.newPage({viewport:{width:480,height:880},deviceScaleFactor:1.4,locale:'ko-KR'});
 await p.setContent('<!doctype html><html lang="ko"><body></body></html>');
 await p.addStyleTag({content:baseStyle+font+css});
 await p.addScriptTag({path:require.resolve('showdown/dist/showdown.min.js')});
 await p.addScriptTag({path:require.resolve('dompurify/dist/purify.min.js')});
 await p.addScriptTag({content:library+'\nlet loreLibraryMarkdown=null;\n'+markdownSource+'\nwindow.renderLibraryReadingMarkdown=renderLibraryReadingMarkdown;'});
 await p.evaluate(()=>document.fonts.ready);
 p.on('pageerror',e=>console.log('PAGE ERROR '+e.message));
 async function setup(theme,kind='memory',view='page',shelf=false,more=false){
  await p.evaluate(({theme,kind,view,shelf,more})=>{
    window.fixture?.close();
    const names=more?['Nexus','Memory','세계관','인물록','캐릭터 설정','장소 기록','여행 일지','조직 설정','과거 사건']:['Nexus','Memory','세계관','인물록'];
    const types=Object.fromEntries(names.map((n,i)=>[n,['general','memory','world','people'][i%4]]));
    const book=kind==='general'?'Nexus':kind==='world'?'세계관':kind==='people'?'인물록':'Memory';
    const titles=kind==='memory'?['첫 번째 약속','비 오는 저녁','숨겨진 편지','기차역에서','조용한 화해']:kind==='world'?['별빛 도서관','왕립 천문대','북부 항구','수도 아르카디아','겨울 축제']:kind==='people'?['세라피나','루카스','엘리나','노아','아리아']:['첫 번째 약속','관계와 규칙','공유하는 비밀','현재 상황','오래된 기록'];
    const entries=Object.fromEntries(titles.map((title,i)=>[i,{uid:i,order:100-i,displayIndex:i,comment:title,content:kind==='memory'?'**Timeline**: 2025년 9월 '+(i+1)+'일\n\n**Scene**\n두 사람은 늦은 저녁 도서관에서 만나 서로의 이야기를 나눴다. 중요한 결정은 함께 의논하기로 약속했다.\n\n**Result**\n서로에게 솔직하기로 약속했다.':kind==='world'?'도시의 중심에 위치한 오래된 장소. 여행자와 학자들이 이곳을 방문한다.':kind==='people'?'조용하지만 호기심이 많다. 가까운 사람들과의 약속을 소중하게 여긴다.':'We promised to tell each other the truth. Important decisions are made together.',key:['약속','관계']}]));
    window.fixture=window.createStandaloneLibrary({
     document,listBooks:()=>names,linkedBooks:()=>new Set(names),loadBook:async()=>({entries}),loadTranslations:async()=>{},
     translationFor:(_book,e)=>kind==='general'?{text:'두 사람은 서로에게 솔직하기로 약속했다. 중요한 결정은 함께 의논한다.',title:e.comment,stale:false,pair:{sourceLanguage:'English',translationLanguage:'Korean'}}:{pair:{sourceLanguage:'Korean',translationLanguage:'English'}},
     renderReadMarkdown:window.renderLibraryReadingMarkdown,
     saveContent:async()=>{},saveTranslation:async()=>{},translateOne:async()=>{throw Error('API must not be called')},openAdvanced:()=>{},
     getTheme:()=>theme,getType:n=>types[n]||kind,getTypeMap:()=>types,setType:()=>{},getTags:()=>[],getTagMap:()=>({}),setTags:async()=>{},
     getListPageSize:()=>5,getListOrder:()=> 'normal',getShelfRows:()=>3,getLinkedOnly:()=>true,
     getMemoryView:()=>view,getWindowSize:()=>({width:464,height:shelf?(theme==='blackberry'?500:theme==='ebook'?460:theme==='antique'?380:410):kind==='general'?740:850}),notify:()=>{},
    });
    window.fixture.open();
    if(!shelf)document.querySelector('[data-action="select-book"][data-book="'+book+'"]').click();
  },{theme,kind,view,shelf,more});
  await p.waitForSelector(shelf?'.slb-library-bookshelf':'.slb-library-reader-frame',{timeout:5000});
  await p.waitForTimeout(120);
 }
 async function shot(name,sel='.slb-library-shell'){
   await p.evaluate(()=>document.fonts.ready);
   const loc=p.locator(sel).first();
   assert(await loc.isVisible(),name+' missing '+sel);
   const geometry=await loc.evaluate(n=>({width:n.clientWidth,scrollWidth:n.scrollWidth,height:n.clientHeight,scrollHeight:n.scrollHeight}));
   if(geometry.scrollWidth>geometry.width+3)throw Error(name+' horizontal overflow '+JSON.stringify(geometry));
   await loc.screenshot({path:path.join(output,name+'.png'),animations:'disabled'});
   cases.push({name,geometry});count++;console.log('CAPTURE '+name+' '+JSON.stringify(geometry));
 }
 await setup('mac','general','page',true);
 await shot('library');
 await p.locator('[data-action="settings"]').click();
 await p.waitForSelector('#slb-library-settings-panel',{state:'visible'});
 await shot('library-settings');
 for(const kind of ['general','memory','world','people']){
   await setup('mac',kind,kind==='memory'?'timeline':'page');
   if(kind==='people'&&!await p.locator('.slb-library-detail').count()){await p.locator('[data-action="entry"]').first().click();}
   await shot('reading-'+kind);
 }
 for(const view of ['timeline','continuous','page']){
   await setup('mac','memory',view);
   await p.waitForSelector(view==='page'?'.slb-library-diary-page':'.slb-library-memory-'+view);
   await shot('memory-'+view);
 }
 await setup('mac','general','page');
 if(!await p.locator('.slb-library-detail').count())await p.locator('[data-action="entry"]').first().click();
 await p.waitForSelector('.slb-library-detail');
 await p.locator('[data-action="entry"]').last().click();
 await shot('library-reader');
 await p.locator('[data-action="more-tools"]').first().click();
 await p.waitForSelector('.slb-library-tools-popover',{state:'visible'});
 await shot('library-reader-menu');
 for(const theme of ['mac','blackberry','ebook','antique']){
   await setup(theme,'memory','page',true,theme==='antique');
   await shot('shelf-'+theme);
   await setup(theme,'memory','page');
   await p.waitForSelector('.slb-library-diary-page');
   await shot('theme-'+theme);
 }
 await p.close();
 const q=await browser.newPage({viewport:{width:480,height:1200},deviceScaleFactor:1.4,locale:'ko-KR'});
 await q.setContent('<!doctype html><html lang="ko"><body><div id="extensions_settings2"></div></body></html>');
 await q.addStyleTag({content:baseStyle+hostSettingsStyle+font+settingsCSS});
 await q.addScriptTag({content:library});
 const fn=name=>{const m=index.match(new RegExp('^function '+name+'\\([^]*?^}','m'));assert(m,name);return m[0];};
 await q.addScriptTag({content:
 'const VERSION="1.4.85-ambasa.93";const settings={translationPrompt:"",profileId:"example-profile",translationProvider:"profile",translateContent:true,translateTitle:false,translateKeywords:false,hideOriginalWhenTranslated:true,aiOutputTokens:2048,autoBackupEnabled:false,managerMode:"standard",showMobileEntryState:true,showMobileTokenSummary:true,showMobileEntryFilters:true,showBulkEditToolbar:false,showOnlyLinkedLorebooks:true,translateMissingOnOpen:false,autoTranslateSource:false,autoSyncToSource:false}; const state={};const MANAGER_MODE_FOLDY="foldy";const getSettings=()=>settings;const createElement=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};const fillProfileSelect=()=>{const select=document.getElementById("slb-profile");select.append(new Option("번역 전용 프로필",settings.profileId));select.value=settings.profileId};const updateBulkTranslationStatus=()=>{};const applyMobileDisplaySettings=()=>{};const isFoldyLoreAvailable=()=>false;const saveSettingsDebounced=()=>{};const saveSettings=async()=>{};'+fn('createQuickTranslationOptions')+'\n'+fn('createAIBar')+'\ncreateAIBar();document.querySelector("#slb-ai-tools .inline-drawer-content").style.display="block";'});
 await q.waitForSelector('.slb-translation-settings');
 await q.evaluate(()=>document.fonts.ready);
 for(const [name,sel]of [['translation-settings','.slb-translation-settings'],['integrated-display','.slb-advanced-settings']]){
   await q.evaluate(s=>{document.querySelectorAll('#slb-ai-tools details').forEach(d=>d.open=false);document.querySelector(s).open=true;},sel);
   const loc=q.locator(sel);
   const box=await loc.evaluate(n=>({width:n.clientWidth,scrollWidth:n.scrollWidth,height:n.clientHeight}));
   if(box.scrollWidth>box.width+3)throw Error(name+' overflow '+JSON.stringify(box));
   await loc.screenshot({path:path.join(output,name+'.png'),animations:'disabled'});
   count++;cases.push({name,geometry:box});console.log('CAPTURE '+name+' '+JSON.stringify(box));
 }
 await q.close();
 fs.writeFileSync(path.join(output,'evidence.json'),JSON.stringify({source:'6855fc3e9a49d97076d11d57d78b4f37110ed395',version:'1.4.85-ambasa.93',syntheticRecords:true,actualExtensionUI:true,cases},null,2));
 console.log('TOTAL '+count);
 assert.equal(count,21);
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
