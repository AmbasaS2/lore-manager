const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.js'),'utf8');
function prod(name){const m=src.match(new RegExp('^(?:async )?function '+name+'\\([^]*?^}','m'));assert.ok(m,name);return m[0];}
function make(){
 const entry={uid:1,comment:'Original',content:'body',key:['keyword'],custom:{keep:true}};
 const other={uid:2,comment:'Other',content:'other body'};
 let book={entries:{1:entry,2:other}}, settings={translations:{'A:1':{book:'A',uid:'1',sourceLanguage:'en',language:'ko',text:'body translation',syncedText:'baseline',sourceHash:'body hash',fields:{comment:{source:'Original',text:'번역 제목'},key:{source:'keyword',text:'키워드'}}}},entryLanguagePairs:{'A:1':{sourceLanguage:'en',translationLanguage:'ko'}},libraryEntryImages:{},libraryBookTags:{A:['one','two'],B:['one','three']},libraryTagOrder:['one','two','three']};
 const calls=[],warnings=[],state={translationEpoch:0,translationBlocked:false,sourceTimers:new Map(),translationTimers:new Map()};
 const ctx=vm.createContext({structuredClone,clearTimeout,state,libraryEditSyncs:new Set(),getSettings:()=>settings,translationKey:(b,u)=>b+':'+u,getEntryLanguagePair:()=>({sourceLanguage:'en',translationLanguage:'ko'}),translationFiles:{ensureBook:async()=>{},assertBookReady(){},flushBook:async()=>calls.push('flush')},translationFallbackLookup:{invalidate(){}},saveBookTranslations:()=>calls.push('translation write'),scheduleAutomaticLorebookBackup(){},loadWorldInfo:async()=>structuredClone(book),readServerLorebookForSave:async()=>structuredClone(book),withSlothLorebookWriteLane:async(b,fn)=>fn(),verifiedWorldSaver:{prepare:async()=>structuredClone(book),commit:async(b,next)=>{calls.push('original write');book=structuredClone(next);return structuredClone(book)}},setWIOriginalDataValue(){},deleteWIOriginalDataValue(){},currentBookName:()=>'',renderedEntries:()=>[],matchesInjectionCache:()=>true,matchesInjectionEntry:(a,b)=>JSON.stringify(a)===JSON.stringify(b),translateText:async(t,l,_p,o)=>{calls.push(['translate',t,l,o.field]);return l==='en'?'Revised original':'수정된 번역'},uiText:s=>s,notify:(s,t)=>warnings.push([s,t]),libraryImagePath:()=>'',saveSettings:async()=>calls.push('settings write')});
 vm.runInContext(['findLibraryEntry','withLibraryEditSync','prepareLibraryTranslation','assertLibraryTranslationCurrent','warnLibrarySync','saveMetadataTranslations','writeLibraryTitle','saveLibraryTitle','deleteLibraryEntry','saveLibraryTagOrder','deleteLibraryTag','renameLibraryTag'].map(prod).join('\n'),ctx);
 return {ctx,settings,calls,warnings,book:()=>book};
}
test('translation title-only save preserves body and keywords; reverse linkage updates only comment',async()=>{
 const f=make(),r=f.settings.translations['A:1'];
 await f.ctx.saveLibraryTitle('A',f.book().entries[1],'translated','새 제목','번역 제목');
 assert.equal(f.book().entries[1].comment,'Original');assert.equal(f.settings.translations['A:1'].fields.comment.text,'새 제목');
 assert.equal(f.settings.translations['A:1'].text,r.text);assert.equal(f.settings.translations['A:1'].syncedText,r.syncedText);assert.equal(f.settings.translations['A:1'].fields.key.text,'키워드');
 f.settings.autoSyncToSource=true;
 const next=await f.ctx.saveLibraryTitle('A',f.book().entries[1],'translated','재수정','새 제목');
 assert.equal(next.entries[1].comment,'Revised original');assert.equal(next.entries[1].content,'body');
 assert.equal(f.settings.translations['A:1'].fields.comment.source,'Revised original');assert.equal(f.settings.translations['A:1'].fields.comment.text,'재수정');
 assert.equal(f.calls.filter(c=>Array.isArray(c)).length,1);
 assert.equal(f.ctx.libraryEditSyncs.size,0);
});
test('original title edits obey forward linkage, without body regeneration',async()=>{
 const f=make();
 f.settings.autoTranslateSource=true;
 const saved=await f.ctx.saveLibraryTitle('A',f.book().entries[1],'source','Changed','Original');
 assert.equal(saved.entries[1].comment,'Changed');assert.equal(saved.entries[1].content,'body');
 assert.equal(f.settings.translations['A:1'].fields.comment.text,'수정된 번역');
 assert.equal(f.settings.translations['A:1'].text,'body translation');
 assert.deepEqual(f.calls.filter(Array.isArray),[['translate','Changed','ko','comment']]);
 await assert.rejects(f.ctx.saveLibraryTitle('A',f.book().entries[1],'source','Conflicting','Original'),/변경/);
});
test('entry deletion uses verified write, removes only the targeted entry and translations, rejects stale input',async()=>{
 const f=make(); const stale={...f.book().entries[1],comment:'stale'};
 await assert.rejects(f.ctx.deleteLibraryEntry('A',stale),/변경/);assert.equal(f.calls.includes('original write'),false);
 const saved=await f.ctx.deleteLibraryEntry('A',f.book().entries[1]);
 assert.equal(saved.entries[1],undefined);assert.equal(saved.entries[2].comment,'Other');
 assert.equal(f.settings.translations['A:1'],undefined);assert.equal(f.settings.entryLanguagePairs['A:1'],undefined);
});
test('common tag order and deletion apply only to settings, preserve other tags and roll back failures',async()=>{
 const f=make();await f.ctx.saveLibraryTagOrder(['three','one','two']);assert.equal(Array.from(f.settings.libraryTagOrder).join(','),'three,one,two');
 await f.ctx.deleteLibraryTag('one');assert.equal(Array.from(f.settings.libraryBookTags.A).join(','),'two');assert.equal(Array.from(f.settings.libraryBookTags.B).join(','),'three');
 assert.equal(Array.from(f.settings.libraryTagOrder).join(','),'three,two');
 f.ctx.saveSettings=async()=>{throw Error('fail')};await assert.rejects(f.ctx.deleteLibraryTag('two'),/fail/);
 assert.equal(Array.from(f.settings.libraryBookTags.A).join(','),'two');assert.equal(f.calls.includes('original write'),false);
});
test('entry image replacement commits new path before removing owned old file; shared paths and failed save are safe',async()=>{
 const initial='/user/images/slb-lore-123-abc.png',next='/user/images/slb-lore-456-def.png';
 const settings={libraryEntryImages:{A:{1:initial}},libraryBookCovers:{}};
 const calls=[];
 const ctx=vm.createContext({getSettings:()=>settings,saveSettings:async()=>calls.push(['save',settings.libraryEntryImages.A[1]]),uploadLibraryImageFile:async()=>next,getRequestHeaders:()=>({}),fetch:async(url,opts)=>{calls.push([url,JSON.parse(opts.body).path]);return {ok:true}},uiText:s=>s,notify(){}});
 vm.runInContext(['libraryImagePath','saveLibraryEntryImagePath','safeLibraryUploadedPath','isOwnedLibraryEntryImage','entryImageStillReferenced','deleteOwnedLibraryEntryImage','uploadLibraryEntryImage','removeLibraryEntryImage'].map(prod).join('\n'),ctx);
 await ctx.uploadLibraryEntryImage('A',{uid:1},{});
 assert.deepEqual(calls,[['save',next],['/api/images/delete',initial.slice(1)]]);
 settings.libraryEntryImages.B={2:next};calls.length=0;
 await ctx.removeLibraryEntryImage('A',{uid:1});assert.deepEqual(calls,[['save',undefined]]);
 assert.equal(settings.libraryEntryImages.B[2],next);
 assert.equal(await ctx.deleteOwnedLibraryEntryImage('/user/images/unrelated.png'),false);
 settings.libraryEntryImages.A={1:initial};delete settings.libraryEntryImages.B;
 ctx.fetch=async()=>({ok:false,status:500});
 await assert.rejects(ctx.removeLibraryEntryImage('A',{uid:1}),/삭제/);
 assert.equal(settings.libraryEntryImages.A[1],initial);
});

test('renaming a shared tag updates every book and order; collision or failed save preserves previous values',async()=>{
 const f=make();await f.ctx.renameLibraryTag('one','renamed');
 assert.deepEqual(Array.from(f.settings.libraryBookTags.A),['renamed','two']);
 assert.deepEqual(Array.from(f.settings.libraryBookTags.B),['renamed','three']);
 assert.deepEqual(Array.from(f.settings.libraryTagOrder),['renamed','two','three']);
 await assert.rejects(f.ctx.renameLibraryTag('renamed','two'),/이미 사용/);
 f.ctx.saveSettings=async()=>{throw Error('offline')};
 await assert.rejects(f.ctx.renameLibraryTag('renamed','different'),/offline/);
 assert.deepEqual(Array.from(f.settings.libraryBookTags.A),['renamed','two']);
 assert.equal(f.calls.includes('original write'),false);
});
