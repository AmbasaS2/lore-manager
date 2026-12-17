const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync(require.resolve('../index.js'),'utf8');
const start=source.indexOf('const collectingTranslations =');
const code=source.slice(start,source.indexOf('\n}',source.indexOf('async function translateCollectedMemories',start))+2);
test('only current changed fields are committed once, even across concurrent notifications',async()=>{
    const book={entries:{1:{uid:1,content:'first'}}},settings={translations:{}};
    let pending,requests=0,flush=0,enabled=true;
    const ctx={
        slothDebug:{record(){},error(){}},uiText:x=>x,notify(){},
        state:{},STMBSlothBudget:{enabled:()=>enabled},worldInfoCache:new Map([['M',book]]),Map,
        EXTENSION_NAME:'lm',extension_settings:{lm:settings},getSettings:()=>settings,selectedTranslationFields:()=>['content'],
        canTranslate:()=>true,translationKey:(_,uid)=>uid,libraryEditSyncs:new Set(),getEntryTranslationSources:e=>({content:e.content}),
        translationFiles:{isBookReady:()=>true,assertBookReady(){},flushBook(){flush++}},
        currentBookName:()=>'',getEntryLanguagePair:()=>({translationLanguage:'ko'}),hashText:x=>x,
        planLoreEntryGroups:items=>items.map(x=>[x]),assertLibraryTranslationCurrent(){},
        translateLoreFieldsForEntry:()=>{requests++;return new Promise(r=>{pending=()=>r({content:'결과'})})},
        readServerLorebookForSave:()=>book,saveTranslationRecord:(_,id,sourceHash,text)=>settings.translations[id]={sourceHash,text,language:'ko'},
    };
    vm.runInNewContext(code,ctx);
    const send=()=>ctx.translateCollectedMemories([{name:'M',changes:[{uid:'1',fields:['content'],version:ctx.memorySourceVersion(book.entries[1])}]}]);
    let first=send();await send();assert.equal(requests,1);
    book.entries[1].content='changed';pending();await first;assert.equal(flush,0);
    let next=send();pending();await next;await send();assert.equal(flush,1);assert.equal(requests,2);
    book.entries[1].content='third';let last=send();enabled=false;pending();await last;
    assert.equal(flush,1);assert.equal(ctx.libraryEditSyncs.size,0);
});
