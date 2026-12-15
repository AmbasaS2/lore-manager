import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prepareLoreTranslation, finalizeLoreTranslation, translateLoreWithValidation } from '../lore-translation.js';
import { translateLoreFieldsBatch, parseLoreFieldBatchResponse } from '../lore-translation-batch.js';
import { translateLoreEntryGroup } from '../lore-entry-batch.js';

test('a normal long character sheet keeps its newlines and literal macros in one request', async () => {
    const source = Array.from({length:125}, (_,i)=>'## Profile '+i+'\n- {{char}} knows {{user}}. They share a long history.\n').join('\n');
    assert.ok(source.length>7372 && source.length<9216);
    const plan = prepareLoreTranslation(source);
    assert.equal(plan.anchors.length,250);
    assert.ok(plan.anchors.every(a=>a.token.length<=10&&!/[\r\n]/.test(a.raw)));
    assert.equal(plan.promptSource.split('\n').length,source.trim().split('\n').length);
    assert.ok(plan.promptSource.length<source.length*1.1);
    let calls=0;
    const result=await translateLoreWithValidation({source,maxChars:9216,request:async()=>{
        calls++;return plan.promptSource.replaceAll('Profile','프로필').replaceAll('knows','알고 있다');
    }});
    assert.equal(calls,1);assert.ok(result.includes('{{char}} 알고 있다 {{user}}'));
    assert.equal((result.match(/\{\{char\}\}/g)||[]).length,125);
});

test('nested macros and mutated compact anchors are restored exactly',()=>{
    const source='{{char}} / {{user}} / {{if::{{getvar::key}}::yes}}\n- **Profile**';
    const plan=prepareLoreTranslation(source);
    assert.equal(plan.anchors.filter(a=>a.type==='literal').length,3);
    const mutated=plan.promptSource.replace(/⟦([^⟧]+)⟧/g,(_,id)=>'【 '+id.toLowerCase().replace(':c','： u')+' 】').replace('Profile','프로필');
    const result=finalizeLoreTranslation(source,mutated,'content',plan);
    assert.equal(result.text,source.replace('Profile','프로필'));
    assert.deepEqual(result.verification.issues,[]);
});

test('keep complete fields of truncated JSON; request only the interrupted field',async()=>{
    const sources={content:'Profile',comment:'Title',key:'First, Second'};
    const calls=[];
    const result=await translateLoreFieldsBatch({sources,fields:Object.keys(sources),
        request:async()=>{calls.push('batch');return '{"content":"프로필","comment":"제목","key":"첫째';},
        fallback:async field=>{calls.push(field);return '첫째, 둘째';}});
    assert.deepEqual(calls,['batch','key']);
    assert.deepEqual(result,{content:'프로필',comment:'제목',key:'첫째, 둘째'});
    const closedValues=parseLoreFieldBatchResponse('{"content":"프로필","comment":"제목"',sources,['content','comment']);
    assert.deepEqual(closedValues.results,{content:'프로필',comment:'제목'});
    assert.deepEqual(closedValues.invalid,[]);
    const duplicate=parseLoreFieldBatchResponse('{"content":"프로필","CONTENT":"잘',sources,['content']);
    assert.deepEqual(duplicate.invalid,['content']);
});

test('never re-request ordinary display formatting differences',async()=>{
    const sources={content:'## History\n\n- Calm...',comment:'01 | Title'};
    let calls=0;
    const result=await translateLoreFieldsBatch({sources,fields:Object.keys(sources),
        request:async()=>{calls++;return JSON.stringify({content:'역사\n조용함…',comment:'01 제목'});},
        fallback:async()=>{calls++;throw Error('unexpected re-request');}});
    assert.equal(calls,1);
    assert.deepEqual(result,{content:'## 역사\n\n- 조용함...',comment:'01 제목'});
});

test('truncated grouped response keeps completed fields and verifies their entry tags',async()=>{
    const items=[{id:'1',targetLanguage:'ko',fields:['content','comment'],sources:{content:'Alpha',comment:'Title'}},
        {id:'2',targetLanguage:'ko',fields:['content','comment'],sources:{content:'Beta',comment:'Second'}}];
    const recovered=[];
    const values=await translateLoreEntryGroup({items,request:async prompt=>{
        const {entries}=JSON.parse(prompt.split('=== SOURCE ENTRY JSON ===\n')[1]);
        return '{"entries":{"1":{"sourceTag":'+JSON.stringify(entries['1'].sourceTag)+',"content":"알파","comment":"제목"},"2":{"sourceTag":'+JSON.stringify(entries['2'].sourceTag)+',"content":"베타","comment":"미';
    },fallback:async(item,fields)=>{recovered.push([item.id,fields]);return {comment:'둘째'};}});
    assert.deepEqual(recovered,[['2',['comment']]]);
    assert.deepEqual(values['1'].results,{content:'알파',comment:'제목'});
    assert.deepEqual(values['2'].results,{content:'베타',comment:'둘째'});
});

test('a rejected grouped transport does not fan out to more paid requests',async()=>{
    const items=['1','2'].map(id=>({id,targetLanguage:'ko',fields:['content'],sources:{content:'Alpha'}}));
    let calls=0;
    await assert.rejects(translateLoreEntryGroup({items,request:async()=>{calls++;throw Error('offline');},
        fallback:async()=>{calls++;return {content:'never'};}}),/offline/);
    assert.equal(calls,1);
});


test('raw line breaks and a trailing comma in JSON are repaired without another AI call',async()=>{
    const sources={content:'First\nSecond',comment:'Title'};
    let calls=0;
    const result=await translateLoreFieldsBatch({sources,fields:Object.keys(sources),
        request:async()=>{calls++;return '{"content":"첫째\n둘째","comment":"제목",}';},
        fallback:async()=>{calls++;throw Error('unexpected fallback');}});
    assert.deepEqual(result,{content:'첫째\n둘째',comment:'제목'});
    assert.equal(calls,1);
});
