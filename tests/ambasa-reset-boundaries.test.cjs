const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.js'),'utf8');
function prod(name){const m=src.match(new RegExp('^(?:export )?(?:async )?function '+name+'\\([^]*?^}','m'));assert.ok(m,name);return m[0].replace(/^export /,'');}
function deferred(){let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};}
function fixture(){
 const state={translationEpoch:0,translationBlocked:false};
 const settings={translations:{'A:1':{text:'old'}},entryLanguagePairs:{},translateMissingOnOpen:false,translateContent:true};
 const entry={uid:1,content:'source'};
 const pair={sourceLanguage:'en',translationLanguage:'ko'};
 const saves=[],calls=[],warnings=[];
 const ctx=vm.createContext({state,libraryEditSyncs:new Set(),canTranslate:()=>true,currentBookName:()=>'',renderedEntries:()=>[],selectedTranslationFields:()=>['content',...(settings.translateTitle?['comment']:[]),...(settings.translateKeywords?['key','keysecondary']:[])],translationFiles:{ensureBook:async()=>{},assertBookReady(){},flushBook:async()=>{}},
  getSettings:()=>settings,translationKey:(book,uid)=>book+':'+uid,getEntryLanguagePair:()=>({...pair}),
  loadWorldInfo:async()=>({entries:{1:entry}}),readServerLorebookForSave:async()=>({entries:{1:entry}}),
  translateText:async(text,lang)=>{calls.push(['full',text,lang]);return 'translated';},
  hashText:v=>'hash:'+v,structuredClone,withSlothLorebookWriteLane:async(book,task)=>task(),
  verifiedWorldSaver:{prepare:async()=>({entries:{1:entry}}),commit:async(book,data)=>{entry.content=data.entries[1].content;calls.push(['write',entry.content]);return data;}},
  setWIOriginalDataValue(){},splitReflectionDocument:s=>({segments:s.split('\n')}),
  assertProtectedStructurePreserved(){},
  translateChangedSourceLines:async(old,text,previous,lang)=>{calls.push(['partial',old,text,previous,lang]);return{text:'new translation'};},
  reflectTranslationChangesInSource:async(old,baseline,text,sl,tl)=>{calls.push(['reflect',old,baseline,text,sl,tl]);return{source:'revised source'};},
  createEntrySourceBackup:async()=>{calls.push(['backup']);return{status:'created'};},
  uiText:(s,...values)=>s.replace('{0}',values[0]??'{0}'),notify:(s,t)=>warnings.push([s,t]),
  saveTranslationRecord:(book,uid,source,text,options)=>{saves.push(text);settings.translations['A:1']={text,fields:options.metadataFields,language:options.translationLanguage,sourceHash:'hash:'+source,markSynced:Boolean(options.markSynced),...(options.markSynced?{syncedSourceText:source}:{syncedText:options.baseline?.text??'',syncedSourceHash:options.baseline?.sourceHash??'',syncedSourceText:options.baseline?.sourceText??''})};}});
 vm.runInContext(['findLibraryEntry','withLibraryEditSync','prepareLibraryTranslation','assertLibraryTranslationCurrent','warnLibrarySync','writeLibraryOriginal','saveLibraryOriginal','saveLibraryTranslation','autoTranslateLibraryOpen','translateLibraryEntry','getTranslationReflectionBaseline','getEntryTranslationSources','currentMetadataTranslation'].map(prod).join('\n'),ctx);
 ctx.translateLoreFieldsForEntry=async(sources,fields,lang)=>Object.fromEntries(await Promise.all(fields.map(async field=>[field,await ctx.translateText(sources[field],lang)])));
 return {ctx,state,settings,entry,pair,saves,calls,warnings};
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
 await assert.rejects(pending,/변경되어 이전 결과를 적용하지 않았습니다/);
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
 await assert.rejects(pending,/변경되어 이전 결과를 적용하지 않았습니다/);
 assert.deepEqual(f.saves,[]);
});
test('library explicit source save translates once only when the source setting is on',async()=>{
 const f=fixture();f.settings.translateContent=true;f.settings.autoTranslateSource=false;
 await f.ctx.saveLibraryOriginal('A',1,'source','edit');
 assert.deepEqual(f.calls,[['write','edit']]);assert.deepEqual(f.saves,[]);
 f.settings.autoTranslateSource=true;f.settings.autoSyncToSource=true;
 delete f.settings.translations['A:1'];
 await f.ctx.saveLibraryOriginal('A',1,'edit','edit again');
 assert.deepEqual(f.calls.slice(1),[['write','edit again'],['full','edit again','ko']]);
 assert.equal(f.settings.translations['A:1'].markSynced,true);
 assert.equal(f.ctx.libraryEditSyncs.size,0);
});
test('library forward updates existing translation by changed lines only',async()=>{
 const f=fixture();f.settings.translateContent=true;f.settings.autoTranslateSource=true;
 f.settings.translations['A:1']={text:'old',language:'ko',sourceHash:'hash:source'};
 await f.ctx.saveLibraryOriginal('A',1,'source','edit');
 assert.deepEqual(f.calls,[['write','edit'],['partial','source','edit','old','ko']]);
 assert.deepEqual(f.saves,['new translation']);
});
test('library reverse applies only when enabled and never retranslates the saved edit',async()=>{
 const f=fixture();f.settings.autoTranslateSource=true;f.settings.autoSyncToSource=false;
 f.settings.translations['A:1']={text:'old',language:'ko',sourceHash:'hash:source'};
 await f.ctx.saveLibraryTranslation('A',f.entry,'first','old');
 assert.equal(f.entry.content,'source');assert.deepEqual(f.calls,[]);
 f.settings.autoSyncToSource=true;
 const result=await f.ctx.saveLibraryTranslation('A',f.entry,'second','first');
 assert.equal(result.entries[1].content,'revised source');
 assert.deepEqual(f.calls,[['reflect','source','old','second','en','ko'],['write','revised source']]);
 assert.equal(f.settings.translations['A:1'].text,'second');
 assert.equal(f.settings.translations['A:1'].markSynced,true);
});
test('library full reverse translation requires a safety backup and preserves the edit on failure',async()=>{
 const f=fixture();f.settings.autoSyncToSource=true;
 f.ctx.createEntrySourceBackup=async(book,uid,source,replacement)=>{f.calls.push(['backup',book,uid,source,replacement]);return {status:'clearing'};};
 await f.ctx.saveLibraryTranslation('A',f.entry,'edit','old');
 assert.deepEqual(f.calls,[['full','edit','en'],['backup','A','1','source','translated']]);assert.equal(f.entry.content,'source');
 assert.equal(f.settings.translations['A:1'].text,'edit');assert.equal(f.warnings.length,1);
 assert.equal(f.ctx.libraryEditSyncs.size,0);
});
test('library source edit survives a failed automatic translation',async()=>{
 const f=fixture();f.settings.translateContent=true;f.settings.autoTranslateSource=true;
 f.ctx.translateText=async()=>{throw Error('provider failed');};
 await f.ctx.saveLibraryOriginal('A',1,'source','edit');
 assert.equal(f.entry.content,'edit');assert.equal(f.settings.translations['A:1'].text,'old');
 assert.equal(f.warnings.length,1);assert.equal(f.ctx.libraryEditSyncs.size,0);
});
test('library reverse result does not overwrite a source changed during translation',async()=>{
 const f=fixture();f.settings.autoSyncToSource=true;
 f.settings.translations['A:1']={text:'old',language:'ko',sourceHash:'hash:source'};
 f.ctx.reflectTranslationChangesInSource=async()=>{f.entry.content='other';return{source:'late'};};
 await f.ctx.saveLibraryTranslation('A',f.entry,'edit','old');
 assert.equal(f.entry.content,'other');assert.equal(f.settings.translations['A:1'].text,'edit');
 assert.deepEqual(f.calls,[]);assert.equal(f.warnings.length,1);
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
   deferredInitialShelf=false,minimized=true,currentBook='',bookManagementSaving=false,renders=0,scans=0,names=['A'],links=new Set(['A']);
   const isOpen=()=>true,listBooks=()=>{scans++;return names;},linkedBooks=()=>links;
   function bookList(){renders++;shelfContextDirty=false;}
   `+functions.join('\n')+`
   return {refresh:refreshShelfContext,update(n,l){names=n;links=new Set(l);},
     visible(v){minimized=!v;},reading(v){currentBook=v;},changing(v){bookManagementSaving=v;},stats(){return [bookNames,[...linkedNames],renders,scans]}};`)();
 api.update(['A','B'],['B']);api.refresh();assert.deepEqual(api.stats(),[['A'],['A'],0,0]);
 api.visible(true);api.refresh();api.refresh();assert.deepEqual(api.stats(),[['A','B'],['B'],1,2]);
 api.reading('B');api.update(['A','B','C'],['C']);api.refresh();
 assert.deepEqual(api.stats(),[['A','B'],['B'],1,2]);
  api.reading('');api.refresh();api.refresh();
  assert.deepEqual(api.stats(),[['A','B','C'],['C'],2,4]);
  api.changing(true);api.update(['A','C','D'],['C']);api.refresh();
  assert.deepEqual(api.stats(),[['A','B','C'],['C'],2,4]);
  api.changing(false);api.refresh();assert.deepEqual(api.stats(),[['A','C','D'],['C'],3,5]);
});
test('disable cancels work and flushes without invoking destructive reset',async()=>{
 const events=[],state={};
 const ctx=vm.createContext({state,blockTranslationWork:()=>events.push('block'),stopExtensionRuntime:()=>{events.push('stop');state.extensionStopping=true;},translationFiles:{flushAll:async()=>events.push('flush'),clearAll:async()=>assert.fail('disable must not delete data')}});
 vm.runInContext(prod('disableExtensionRuntime'),ctx);
 await ctx.disableExtensionRuntime();await ctx.disableExtensionRuntime();
 assert.deepEqual(events,['block','stop','flush']);
});

test('library explicit translation includes title, primary/secondary keys and body in the same saved record',async()=>{
 const f=fixture();
 Object.assign(f.entry,{comment:'Title',key:['alpha','beta'],keysecondary:['gamma']});
 let requested;
 f.ctx.translateLoreFieldsForEntry=async(sources,fields,lang)=>{
  requested={sources:{...sources},fields:[...fields],lang};
  return {content:'body translated',comment:'title translated',key:'alpha translated, beta translated',keysecondary:'gamma translated'};
 };
 await f.ctx.translateLibraryEntry('A',f.entry);
 assert.deepEqual(requested,{sources:{content:'source',comment:'Title',key:'alpha, beta',keysecondary:'gamma'},fields:['content','comment','key','keysecondary'],lang:'ko'});
 const stored=f.settings.translations['A:1'];
 assert.equal(stored.text,'body translated');
 assert.equal(stored.fields.comment.text,'title translated');
 assert.equal(stored.fields.key.text,'alpha translated, beta translated');
 assert.equal(stored.fields.keysecondary.text,'gamma translated');
 assert.deepEqual(f.entry.key,['alpha','beta']);
 assert.deepEqual(f.entry.keysecondary,['gamma']);
});
test('library explicit translation cannot save a half-completed record',async()=>{
 const f=fixture();
 Object.assign(f.entry,{comment:'Title',key:['alpha']});
 f.ctx.translateLoreFieldsForEntry=async()=>({content:'body only'});
 await assert.rejects(f.ctx.translateLibraryEntry('A',f.entry),/일부 번역/);
 assert.equal(f.settings.translations['A:1'].text,'old');
 assert.deepEqual(f.saves,[]);
});

test('independent reader fills missing enabled fields only, and respects the open toggle',async()=>{
 const f=fixture();delete f.settings.translations['A:1'];
 Object.assign(f.entry,{comment:'Title',key:['alpha']});
 assert.equal(await f.ctx.autoTranslateLibraryOpen('A',f.entry),false);
 assert.deepEqual(f.calls,[]);
 f.settings.translateMissingOnOpen=true;
 assert.equal(await f.ctx.autoTranslateLibraryOpen('A',f.entry),true);
 assert.deepEqual(f.calls,[['full','source','ko']]);
 assert.equal(f.settings.translations['A:1'].text,'translated');
 assert.equal(await f.ctx.autoTranslateLibraryOpen('A',f.entry),false);
 f.entry.content='changed elsewhere';
 assert.equal(await f.ctx.autoTranslateLibraryOpen('A',f.entry),false,'open toggle does not overwrite a stale or edited translation');
 assert.equal(f.calls.length,1);
});
test('opening an untranslated entry skips bulk/native work and never saves after setting or record changes',async()=>{
 const f=fixture();delete f.settings.translations['A:1'];f.settings.translateMissingOnOpen=true;
 f.state.bulkTranslation={book:'A'};
 assert.equal(await f.ctx.autoTranslateLibraryOpen('A',f.entry),false);
 f.state.bulkTranslation=null;
 f.ctx.libraryEditSyncs.add('A:1');
 assert.equal(await f.ctx.autoTranslateLibraryOpen('A',f.entry),false);
 f.ctx.libraryEditSyncs.clear();
 const gate=deferred(),entered=deferred();
 f.ctx.translateText=()=>{entered.resolve();return gate.promise;};
 const pending=f.ctx.autoTranslateLibraryOpen('A',f.entry);
 await entered.promise;
 assert.equal(await f.ctx.autoTranslateLibraryOpen('A',f.entry),false);
 f.settings.translateMissingOnOpen=false;
 gate.resolve('late');
 assert.equal(await pending,false);
 assert.deepEqual(f.saves,[]);
 assert.equal(f.ctx.libraryEditSyncs.size,0);
});
test('explicit navigation does not discard a valid paid result, but active draft blocks the save',async()=>{
 const f=fixture();delete f.settings.translations['A:1'];f.settings.translateMissingOnOpen=true;
 let current=true;
 const gate=deferred(),entered=deferred();f.ctx.translateText=()=>{entered.resolve();return gate.promise;};
 const pending=f.ctx.autoTranslateLibraryOpen('A',f.entry,{stillCurrent:()=>current});
 await entered.promise;current=false;gate.resolve('finished');
 assert.equal(await pending,true);
 assert.deepEqual(f.saves,['finished']);
 delete f.settings.translations['A:1'];current=true;
 f.ctx.translateText=async()=>'do not overwrite draft';
 assert.equal(await f.ctx.autoTranslateLibraryOpen('A',f.entry,{allowSave:()=>false}),false);
 assert.deepEqual(f.saves,['finished']);
});
