const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.js'),'utf8');
function prod(name){const m=src.match(new RegExp('^(?:export )?(?:async )?function '+name+'\\([^]*?^}','m'));assert.ok(m,name);return m[0].replace(/^export /,'');}
function deferred(){let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};}
function fixture(){
 const state={translationEpoch:0,translationBlocked:false};
 const settings={translations:{'A:1':{text:'old'}},entryLanguagePairs:{}};
 const entry={uid:1,content:'source'};
 const pair={sourceLanguage:'en',translationLanguage:'ko'};
 const saves=[];
 const ctx=vm.createContext({state,canTranslate:()=>true,translationFiles:{ensureBook:async()=>{},assertBookReady(){},flushBook:async()=>{}},
  getSettings:()=>settings,translationKey:(book,uid)=>book+':'+uid,getEntryLanguagePair:()=>({...pair}),
  loadWorldInfo:async()=>({entries:{1:entry}}),translateText:async()=> 'translated',
  getTranslationReflectionBaseline:()=>({}),saveTranslationRecord:(book,uid,source,text)=>{saves.push(text);settings.translations['A:1']={text};}});
 vm.runInContext(['saveLibraryTranslation','translateLibraryEntry'].map(prod).join('\n'),ctx);
 return {ctx,state,settings,entry,pair,saves};
}
test('library save succeeds normally and refuses a changed record during the original read',async()=>{
 const f=fixture();
 await f.ctx.saveLibraryTranslation('A',f.entry,'normal','old');
 assert.deepEqual(f.saves,['normal']);
 const gate=deferred(),entered=deferred();f.ctx.loadWorldInfo=()=>{entered.resolve();return gate.promise;};
 const pending=f.ctx.saveLibraryTranslation('A',f.entry,'stale','normal');
 await entered.promise;
 f.settings.translations['A:1']={text:'newer'};
 gate.resolve({entries:{1:f.entry}});
 await assert.rejects(pending,/덮어쓰지 않았습니다/);
 assert.equal(f.settings.translations['A:1'].text,'newer');
 assert.deepEqual(f.saves,['normal']);
});
test('late library translation cannot recreate a previously missing record after reset',async()=>{
 const f=fixture();delete f.settings.translations['A:1'];
 const gate=deferred(),entered=deferred();f.ctx.translateText=()=>{entered.resolve();return gate.promise;};
 const pending=f.ctx.translateLibraryEntry('A',f.entry);
 await entered.promise;
 f.state.translationBlocked=true;f.state.translationEpoch++;f.state.translationBlocked=false;
 gate.resolve('late');
 await assert.rejects(pending,/변경/);
 assert.equal(f.settings.translations['A:1'],undefined);
 assert.deepEqual(f.saves,[]);
});
test('library save rejects language-pair changes while awaiting source',async()=>{
 const f=fixture();const gate=deferred(),entered=deferred();f.ctx.loadWorldInfo=()=>{entered.resolve();return gate.promise;};
 const pending=f.ctx.saveLibraryTranslation('A',f.entry,'stale','old');
 await entered.promise;f.pair.translationLanguage='ja';
 gate.resolve({entries:{1:f.entry}});
 await assert.rejects(pending,/덮어쓰지 않았습니다/);
 assert.deepEqual(f.saves,[]);
});
test('reset boundary increments epoch, cancels existing bulk and clears both existing timer maps',()=>{
 const cleared=[];let cancelled=0,released=0;
 const state={translationBlocked:false,translationEpoch:4,sourceTimers:new Map([['a',1]]),translationTimers:new Map([['b',2]])};
 const ctx=vm.createContext({state,cancelBulkTranslation(){cancelled++;},clearTimeout:id=>cleared.push(id),releaseNativePageCache(){released++;}});
 vm.runInContext(['blockTranslationWork','beginTranslationReset'].map(prod).join('\n'),ctx);
 ctx.beginTranslationReset();
 assert.equal(state.translationEpoch,5);assert.equal(state.translationBlocked,true);
 assert.equal(cancelled,1);assert.equal(released,1);assert.deepEqual(cleared,[1,2]);
 assert.equal(state.sourceTimers.size+state.translationTimers.size,0);
 assert.throws(()=>ctx.beginTranslationReset(),/진행 중/);
});

test('hidden shelf and reader skip context scans; reappearing shelf refreshes changed context once',()=>{
 const shelf=require('node:fs').readFileSync(require('node:path').join(__dirname,'../library-shelf.js'),'utf8');
 const functions=['isShelfVisible','updateShelfContext','refreshShelfContext'].map(n=>shelf.match(new RegExp('^    function '+n+'\\([^]*?^    }','m'))[0]);
 const api=new Function(`let characterName='',getCharacterName=()=>'',bookNames=['A'],linkedNames=new Set(['A']),shelfContextDirty=false,bookToneByName=new Map(),
   deferredInitialShelf=false,minimized=true,currentBook='',renders=0,scans=0,names=['A'],links=new Set(['A']);
   const isOpen=()=>true,listBooks=()=>{scans++;return names;},linkedBooks=()=>links;
   function bookList(){renders++;shelfContextDirty=false;}
   `+functions.join('\n')+`
   return {refresh:refreshShelfContext,update(n,l){names=n;links=new Set(l);},
     visible(v){minimized=!v;},reading(v){currentBook=v;},stats(){return [bookNames,[...linkedNames],renders,scans]}};`)();
 api.update(['A','B'],['B']);api.refresh();assert.deepEqual(api.stats(),[['A'],['A'],0,0]);
 api.visible(true);api.refresh();api.refresh();assert.deepEqual(api.stats(),[['A','B'],['B'],1,2]);
 api.reading('B');api.update(['A','B','C'],['C']);api.refresh();
 assert.deepEqual(api.stats(),[['A','B'],['B'],1,2]);
  api.reading('');api.refresh();api.refresh();
  assert.deepEqual(api.stats(),[['A','B','C'],['C'],2,4]);
});
test('disable cancels work and flushes without invoking destructive reset',async()=>{
 const events=[],state={};
 const ctx=vm.createContext({state,blockTranslationWork:()=>events.push('block'),stopExtensionRuntime:()=>{events.push('stop');state.extensionStopping=true;},translationFiles:{flushAll:async()=>events.push('flush'),clearAll:async()=>assert.fail('disable must not delete data')}});
 vm.runInContext(prod('disableExtensionRuntime'),ctx);
 await ctx.disableExtensionRuntime();await ctx.disableExtensionRuntime();
 assert.deepEqual(events,['block','stop','flush']);
});
