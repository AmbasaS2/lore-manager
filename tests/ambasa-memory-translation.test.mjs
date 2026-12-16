import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {planLoreEntryGroups,translateLoreEntryGroup} from '../lore-entry-batch.js';
import {translateLoreFieldsBatch} from '../lore-translation-batch.js';
import {normalizeLoreLanguage} from '../lore-language.js';
import {needsLoreBatchRecovery,loreReadingIssues,finalizeLoreTranslation,translateLoreWithValidation} from '../lore-translation.js';
import {uiText,configureUiLocale} from '../ui-language.js';
configureUiLocale(()=> 'ko');
const src=readFileSync(new URL('../index.js',import.meta.url),'utf8');
const code=['translationKey','hashText','selectedTranslationFields','getEntryTranslationSources','currentMetadataTranslation',
    'getTranslationReflectionBaseline','hasSamePersistedTranslationPayload','saveTranslationRecord','saveMetadataTranslations',
    'throwIfTranslationCancelled','translateText','translateLoreFieldsForEntry','memorySourceVersion','collectedEntry',
    'assertLibraryTranslationCurrent','reuseMemoryPreview','translateCollectedMemories'].map(name=>{
    const start=src.indexOf('function '+name+'(');
    if(start<0)throw Error(name);
    return src.slice(src.lastIndexOf('\n',start)+1,src.indexOf('\n}',start)+2);
}).join('\n');
function run(count=3){
    const settings={translations:{},entryLanguagePairs:{},translateContent:true,translateTitle:true,translateKeywords:true,
        profileId:'test',translationProvider:'profile'};
    const entries=Object.fromEntries(Array.from({length:count},(_,i)=>[i,{uid:i,content:'Body '+i,comment:'Title '+i,key:['key','name'],keysecondary:['blue']}]));
    const state={translationEpoch:1},events=[],notes=[],calls=[],storage=[],refreshed=[];
    const original=JSON.stringify(entries);
    const noop=()=>{};
    const env={Map,normalizeLoreLanguage,needsLoreBatchRecovery,loreReadingIssues,finalizeLoreTranslation,settings,state,translateLoreFieldsBatch,planLoreEntryGroups,translateLoreEntryGroup,translateLoreWithValidation,
        STMBSlothBudget:{enabled:()=>true},EXTENSION_NAME:'manager',extension_settings:{manager:settings},getSettings:()=>settings,
        canTranslate:()=>true,collectingTranslations:new Map(),libraryEditSyncs:new Set(),worldInfoCache:new Map([['M',{entries}]]),
        getEntryLanguagePair:()=>({sourceLanguage:'en',translationLanguage:'ko'}),normalizeEntryLanguage:v=>v,
        translationFiles:{isBookReady:()=>true,assertBookReady:noop,flushBook:async name=>storage.push(name)},
        readServerLorebookForSave:async()=>({entries}),currentBookName:()=> 'M',getUid:row=>row.id,
        renderedEntries:()=>Object.keys(entries).map(id=>({id,isConnected:true,querySelector:()=>null})),
        syncMetadataTranslations:row=>refreshed.push(row.id),updateNavigatorEntry:noop,
        translationFallbackLookup:{invalidate:noop},saveBookTranslations:noop,scheduleAutomaticLorebookBackup:noop,
        uiText,slothToastTitle:()=>'',toastr:{info:m=>{notes.push(m);return {};},clear:noop},notify:m=>notes.push(m),
        slothDebug:{record:(k,d)=>events.push([k,d]),error:(k,e)=>events.push([k,String(e)])},
        requestWithProfile:async prompt=>{
            calls.push(prompt);
            if(env.reject)throw Error('offline');
            if(env.onCall)env.onCall();
            if(prompt.includes('=== SOURCE TEXT ==='))return '번역 '+prompt.split('=== SOURCE TEXT ===\n').at(-1);
            const obj=JSON.parse(prompt.split('\n').at(-1));
            const translate=fields=>Object.fromEntries(Object.entries(fields).map(([key,v])=>[key,'번역 '+v]));
            if(!obj.entries){
                const result=translate(obj);
                if(env.partial)delete result.key;
                return JSON.stringify(result);
            }
            const result={entries:{}};
            for(const [id,{sourceTag,fields}] of Object.entries(obj.entries)){
                result.entries[id]={sourceTag,...translate(fields)};
                if(id==='0'&&env.omit){delete result.entries[id].comment;delete result.entries[id].key;}
            }
            return JSON.stringify(result);
        }};
    vm.runInNewContext(code,env);
    const start=(ids=Object.keys(entries))=>env.translateCollectedMemories([{name:'M',changes:ids.map(id=>({uid:id,
        version:env.memorySourceVersion(env.getEntryTranslationSources(entries[id])),fields:['content']}))}]);
    return {env,start,settings,state,calls,notes,events,storage,refreshed,entries,original,record:id=>settings.translations[env.translationKey('M',id)]};
}
test('body changes also fill selected missing title and both keywords without writing source',async()=>{
    const a=run(4);await a.start();
    assert.equal(a.calls.length,2);
    assert.deepEqual(a.notes,['기억 번역 중 · 4개 남음','기억 번역 중 · 1개 남음','기억 4개 중 4개 번역 완료']);
    assert.equal(a.record(0).fields.comment.text,'번역 Title 0');
    assert.equal(a.record(0).fields.key.text,'번역 key, name');
    assert.equal(a.record(0).fields.keysecondary.text,'번역 blue');
    assert.equal(a.original,JSON.stringify(a.entries));
    await a.start();assert.equal(a.calls.length,2);assert.equal(a.storage.length,1);
});
test('only missing fields retried, completed content and previous successes retained',async()=>{
    const a=run();a.env.omit=true;await a.start();
    assert.equal(a.calls.length,2);
    assert.deepEqual(Object.keys(JSON.parse(a.calls[1].split('\n').at(-1))),['comment','key']);
    assert.equal(a.record(0).fields.comment.text,'번역 Title 0');
    assert.equal(a.record(0).text,'번역 Body 0');
    assert.equal(a.notes[1],'기억 번역 중 · 1개 남음');assert.ok(a.events.some(([k,d])=>k==='memory.translation.missing-field'&&d.field==='comment'));
    assert.match(a.notes.at(-1),/3개 중 3개/);
});
test('partially missing results are saved once and counted separately',async()=>{
    const a=run();a.env.omit=a.env.partial=true;await a.start();
    assert.equal(a.calls.length,2);
    assert.match(a.notes.at(-1),/3개 중 2개.*일부만 저장 1개/);
    assert.ok(a.record(0).text);assert.ok(a.record(0).fields.comment);assert.equal(a.record(0).fields.key,undefined);
    assert.ok(a.events.some(([k,d])=>k==='memory.translation.field.failed'&&d.field==='key'));
    a.env.partial=false;await a.start();assert.equal(a.calls.length,3);assert.ok(a.record(0).fields.key);
});
test('transport failure does not fan out, write failure is never a success',async()=>{
    const a=run();a.env.reject=true;await a.start();assert.equal(a.calls.length,1);assert.match(a.notes.at(-1),/실패 3개/);
    const b=run();b.env.translationFiles.flushBook=async()=>{throw Error('disk')};await b.start();
    assert.match(b.notes.at(-1),/0개 번역 완료.*실패 3개/);
});
test('disabled fields, foreign book, late edits and cancellation respect current ownership',async()=>{
    const a=run(1);a.settings.translateTitle=a.settings.translateKeywords=false;await a.start();
    assert.deepEqual(Object.keys(a.record(0).fields),[]);
    const b=run();b.env.onCall=()=>{b.env.currentBookName=()=> 'N';};await b.start();
    assert.equal(b.refreshed.length,0);assert.deepEqual(b.storage,['M']);
    const c=run();c.env.onCall=()=>{c.entries[0].content='changed';};await c.start();
    assert.equal(c.record(0),undefined);assert.ok(c.record(1));
    const d=run(4);d.env.onCall=()=>d.state.translationEpoch++;await d.start();
    assert.equal(d.calls.length,1);assert.equal(d.storage.length,0);assert.equal(d.env.collectingTranslations.size,0);
});
for(const size of [25,240])test('refresh only the changed row in '+size+' entries',async()=>{
    const a=run(size);await a.start(['1']);assert.deepEqual(a.refreshed,['1']);assert.equal(a.calls.length,1);
});
test('restore stable numeric identifiers, keep macros and ambiguous prose intact',()=>{
    assert.equal(finalizeLoreTranslation('004 - Night','4 - 밤','comment').text,'004 - 밤');
    assert.equal(finalizeLoreTranslation('004 - Night','밤','comment').text,'004 - 밤');
    assert.equal(finalizeLoreTranslation('**Timeline**: 2024/10/17','**시간**: 2024/10/18').text,'**시간**: 2024/10/17');
    assert.equal(finalizeLoreTranslation('3 people','세 명').verification.ok,true);
    assert.equal(finalizeLoreTranslation('2 cats 3 dogs','고양이 4마리 개 3마리').text,'고양이 4마리 개 3마리');
    assert.equal(finalizeLoreTranslation('Look at #007','참조 #7').text,'참조 #007');
    assert.equal(finalizeLoreTranslation('{{x #77}}','{{x #71}}').text,'{{x #71}}');
});
test('metadata only, including previously untranslated fields, preserves the body',async()=>{
    const a=run(1);
    a.settings.translateTitle=a.settings.translateKeywords=false;
    await a.start();
    const body=a.record(0).text;
    a.settings.translateTitle=a.settings.translateKeywords=true;
    a.settings.translateContent=false;
    await a.start();
    assert.equal(a.record(0).text,body);
    assert.equal(a.record(0).fields.comment.text,'번역 Title 0');
    assert.deepEqual(Object.keys(JSON.parse(a.calls[1].split('\n').at(-1))),['comment','key','keysecondary']);
});
test('a draft typed while the request is pending stays untouched',async()=>{
    const a=run(1);
    const ui={flags:{},source:{value:'Body 0'},translation:{value:''}};
    a.env.renderedEntries=()=>[{id:'0',isConnected:true,querySelector:selector=>selector==='.world_entry_edit'?{slbTranslationUI:ui}:null}];
    a.env.onCall=()=>{ui.translation.value='draft';};
    await a.start();
    assert.equal(ui.translation.value,'draft');assert.equal(a.storage.length,0);assert.equal(a.record(0),undefined);
});
test('an open editor receives the saved body, title and keyword refresh',async()=>{
    const a=run(1);
    const ui={book:'M',translationLanguage:'ko',flags:{},source:{value:'Body 0'},translation:{value:''}};
    a.env.syncSourceVisibility=()=>{};
    a.env.renderedEntries=()=>[{id:'0',isConnected:true,querySelector:selector=>selector==='.world_entry_edit'?{slbTranslationUI:ui}:null}];
    await a.start();
    assert.equal(ui.translation.value,'번역 Body 0');assert.deepEqual(a.refreshed,['0']);
});
test('metadata-only group retries never replace a correct stored body',async()=>{
    const a=run(3);
    a.settings.translateTitle=a.settings.translateKeywords=false;
    await a.start();
    const first=a.record(0).text;
    a.settings.translateTitle=a.settings.translateKeywords=true;
    a.env.omit=true;
    await a.start();
    assert.equal(a.record(0).text,first);
    assert.ok(a.record(0).fields.key);assert.ok(a.record(0).fields.comment);
});
test('one run counts both books and excludes cached fields',async()=>{
    const a=run(2);
    a.env.worldInfoCache.set('N',{entries:a.entries});
    const changes=Object.values(a.entries).map(item=>({uid:item.uid,fields:['content'],
        version:a.env.memorySourceVersion(a.env.getEntryTranslationSources(item))}));
    await a.env.translateCollectedMemories([{name:'M',changes},{name:'N',changes}]);
    assert.deepEqual(a.storage,['M','N']);
    assert.deepEqual(a.notes,['기억 번역 중 · 4개 남음','기억 번역 중 · 2개 남음','기억 4개 중 4개 번역 완료']);
    assert.deepEqual(a.refreshed,['0','1']);
});

function fromReview(a,locale='ko-KR',adjust=()=>{}){
    const changes=Object.values(a.entries).map(entry=>{
        const fields={comment:{source:entry.comment,text:'제목 '+entry.uid},content:{source:entry.content,text:'본문 '+entry.uid}};
        adjust(fields,entry);
        return {uid:entry.uid,fields:['content','comment','key','keysecondary'],preview:{locale,fields},
            version:a.env.memorySourceVersion(a.env.getEntryTranslationSources(entry))};
    });
    return a.env.translateCollectedMemories([{name:'M',changes}]);
}
test('preview-only saves issue zero requests even without a provider',async()=>{
    const a=run();a.settings.translateKeywords=false;a.env.canTranslate=()=>false;
    await fromReview(a);
    assert.equal(a.calls.length,0);assert.equal(a.record(1).text,'본문 1');
    assert.equal(a.record(2).fields.comment.text,'제목 2');
    assert.deepEqual(a.notes,['기억 3개 중 3개 번역 완료']);
    assert.equal(a.original,JSON.stringify(a.entries));
});
test('only selected missing keywords go into grouped requests',async()=>{
    const a=run();await fromReview(a,'ko_kr');
    assert.equal(a.calls.length,1);
    const {entries}=JSON.parse(a.calls[0].split('\n').at(-1));
    for(const entry of Object.values(entries))assert.deepEqual(Object.keys(entry.fields),['key','keysecondary']);
    assert.equal(a.record(0).text,'본문 0');
    assert.equal(a.record(0).fields.comment.text,'제목 0');
    assert.equal(a.record(0).fields.key.text,'번역 key, name');
    await fromReview(a);assert.equal(a.calls.length,1);
});
test('changed body and incomplete previews request only the missing fields',async()=>{
    const a=run();a.settings.translateKeywords=false;
    await fromReview(a,'ko',(fields,entry)=>{
        if(entry.uid===0)fields.content.source='outdated';
        if(entry.uid===1)delete fields.comment;
    });
    const {entries}=JSON.parse(a.calls[0].split('\n').at(-1));
    assert.deepEqual(Object.keys(entries[0].fields),['content']);
    assert.deepEqual(Object.keys(entries[1].fields),['comment']);
    assert.equal(entries[2],undefined);
    assert.equal(a.record(0).fields.comment.text,'제목 0');assert.equal(a.record(1).text,'본문 1');
    assert.match(a.notes[0],/2개 남음/);
});
test('other languages and disabled fields cannot leak into records',async()=>{
    const a=run(1);a.settings.translateContent=false;a.settings.translateKeywords=false;
    await fromReview(a,'ja-JP');
    assert.equal(a.calls.length,1);assert.equal(a.record(0).fields.comment.text,'번역 Title 0');
    assert.equal(a.record(0).text,'');
    const b=run(1);b.settings.translateTitle=false;b.settings.translateKeywords=false;
    await fromReview(b);assert.equal(b.calls.length,0);assert.deepEqual(Object.keys(b.record(0).fields),[]);
});
test('failed keyword request retains previews and does not replace a manual title',async()=>{
    const a=run();a.env.reject=true;
    await fromReview(a);
    assert.match(a.notes.at(-1),/일부만 저장 3개/);
    assert.equal(a.record(0).text,'본문 0');
    a.record(0).fields.comment.text='직접 수정';
    a.env.reject=false;await fromReview(a);
    assert.equal(a.record(0).fields.comment.text,'직접 수정');
    assert.equal(a.record(0).fields.keysecondary.text,'번역 blue');
});
test('disabled integration ignores all preview fields',async()=>{
    const a=run();a.env.STMBSlothBudget.enabled=()=>false;
    await fromReview(a);assert.equal(a.calls.length,0);assert.equal(a.storage.length,0);
});
