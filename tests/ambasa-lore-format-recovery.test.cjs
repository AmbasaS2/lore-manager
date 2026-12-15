const {test}=require('node:test');
const assert=require('node:assert/strict');
const {join}=require('node:path');
const {pathToFileURL}=require('node:url');
const mod=name=>import(pathToFileURL(join(__dirname,'../'+name+'.js')).href);

test('source anchors preserve literal macros, tags, numbers, bold and line structure in one request',async()=>{
 const {prepareLoreTranslation,translateLoreWithValidation}=await mod('lore-translation');
 const source='## Profile\n\n- **{{char}}** is 21 years old...\n- <b>Remus</b> is 180 cm tall.';
 const plan=prepareLoreTranslation(source,'content');
 const translated=plan.promptSource.replace('Profile','프로필').replaceAll(' is ','는 ').replace(' years old','세다').replace('Remus','리무스').replace(' cm tall','cm다');
 let calls=0, warnings=0;
 const result=await translateLoreWithValidation({source,request:async prompt=>{calls++;assert.ok(prompt.includes('Copy each ⟦L'));return translated;},onWarning:()=>warnings++});
 assert.equal(calls,1);
 assert.equal(warnings,0);
 assert.equal(result,'## 프로필\n\n- **{{char}}**는 21세다...\n- <b>리무스</b>는 180cm다.');
});

test('plain compatible output restores exact empty lines, source list markers and ellipsis notation locally',async()=>{
 const {finalizeLoreTranslation}=await mod('lore-translation');
 const source='## History\n\n- She stayed for 3 years and 2 months...\n- **Quiet**';
 const result=finalizeLoreTranslation(source,'역사\n그녀는 2개월과 3년간 머물렀다…\n조용함');
 assert.equal(result.text,'## 역사\n\n- 그녀는 2개월과 3년간 머물렀다...\n- **조용함**');
 assert.deepEqual(result.verification,{ok:true,issues:[]});
});

test('actual numeric mutations, cross-line moves and changed fenced code are still detected',async()=>{
 const {checkLoreTranslation,finalizeLoreTranslation}=await mod('lore-translation');
 assert.ok(checkLoreTranslation('Age: 21','나이: 22').issues.includes('numbers'));
 assert.ok(finalizeLoreTranslation('Age: 21\nHeight: 180','나이: 180\n키: 21').verification.issues.includes('numbers'));
 const fence=String.fromCharCode(96).repeat(3);
 const src=fence+'js\nlet value=1;\n'+fence+'\nName';
 const dst=fence+'js\nlet value=2;\n'+fence+'\n이름';
 assert.ok(finalizeLoreTranslation(src,dst).verification.issues.includes('protected-tokens'));
});

test('unknown internal markers are never saved even after the bounded corrective call',async()=>{
 const {translateLoreWithValidation}=await mod('lore-translation');
 let calls=0;
 await assert.rejects(translateLoreWithValidation({source:'{{char}} is 21.',request:async()=>{calls++;return '⟦SLB_wrong_0⟧는 21세다.';}}),/protected-anchors/);
 assert.equal(calls,2);
});

test('unverified reverse translation cannot be applied to original',async()=>{
 const {translateLoreWithValidation}=await mod('lore-translation');
 let calls=0;
 await assert.rejects(translateLoreWithValidation({source:'21세',targetLanguage:'en',requireVerified:true,request:async()=>{calls++;return '22 years old';}}),/numbers/);
 assert.equal(calls,2);
});

test('field batch normalizes compatible structure before fallback and restores protected mapping',async()=>{
 const {translateLoreFieldsBatch}=await mod('lore-translation-batch');
 const sources={content:'## Facts\n\n- Age: 21...',comment:'001 | Profile'};
 let calls=0,fallbacks=0;
 const result=await translateLoreFieldsBatch({sources,fields:['content','comment'],request:async prompt=>{
  calls++;
  const obj=JSON.parse(prompt.split('=== SOURCE JSON ===\n')[1]);
  assert.equal(obj.content,sources.content,'no artificial markers for ordinary formatting');
  return JSON.stringify({content:obj.content.replace('Facts','사실').replace('Age:','나이:'),comment:obj.comment.replace('Profile','프로필')});
 },fallback:async()=>{fallbacks++;throw Error('unexpected fallback')}});
 assert.deepEqual(result,{content:'## 사실\n\n- 나이: 21...',comment:'001 | 프로필'});
 assert.equal(calls,1);assert.equal(fallbacks,0);
});

test('multi-entry batch keeps exact IDs and restores each entry independently',async()=>{
 const {translateLoreEntryGroup}=await mod('lore-entry-batch');
 const items=[{id:1,fields:['content'],sources:{content:'{{char}} is 21.'},targetLanguage:'ko'},{id:2,fields:['content'],sources:{content:'{{user}} is 30.'},targetLanguage:'ko'}];
 let calls=0,fallbacks=0;
 const result=await translateLoreEntryGroup({items,request:async prompt=>{
  calls++;const {entries}=JSON.parse(prompt.split('=== SOURCE ENTRY JSON ===\n')[1]);
  return JSON.stringify({entries:Object.fromEntries(Object.entries(entries).map(([id,item])=>[id,{sourceTag:item.sourceTag,content:item.fields.content.replace(' is ','는 ')}]))});
 },fallback:async()=>{fallbacks++;throw Error('unexpected fallback')}});
 assert.equal(result['1'].results.content,'{{char}}는 21.');
 assert.equal(result['2'].results.content,'{{user}}는 30.');
 assert.equal(calls,1);assert.equal(fallbacks,0);
});

test('alternate bracket styles, spacing and case restore only known exact anchors',async()=>{
 const {prepareLoreTranslation,finalizeLoreTranslation}=await mod('lore-translation');
 const src='{{char}} is 21.';
 const plan=prepareLoreTranslation(src);
 const output=plan.promptSource.replace(' is ','는 ').replace(/⟦(L[BTKS][0-9A-Z_]*\.[0-9A-Z]+)(?::([^⟧]+))?⟧/g,(_,id,value)=>'【 '+id.toLowerCase()+(value===undefined?'':'： '+value)+' 】');
 const result=finalizeLoreTranslation(src,output,'content',plan);
 assert.equal(result.text,'{{char}}는 21.');
 assert.equal(result.verification.ok,true);
 const corrupt=output.replace('21','22');
 assert.ok(!finalizeLoreTranslation(src,corrupt,'content',plan).verification.ok);
});
test('localized unambiguous date and thousands formatting pass but changed values do not',async()=>{
 const {checkLoreTranslation,finalizeLoreTranslation}=await mod('lore-translation');
 const src='Date: 2025/07/15; Cost: 1,000.';
 assert.equal(checkLoreTranslation(src,'날짜: 2025년 7월 15일; 비용: 1000.').ok,true);
 assert.ok(checkLoreTranslation(src,'날짜: 2025년 7월 16일; 비용: 1000.').issues.includes('numbers'));
 assert.ok(checkLoreTranslation(src,'날짜: 2025년 7월 15일; 비용: 1001.').issues.includes('numbers'));
 assert.equal(finalizeLoreTranslation('- Alpha\n- Beta','• 알파\n* 베타').text,'- 알파\n- 베타');
 assert.equal(finalizeLoreTranslation('Alpha, Beta','알파， 베타','key').text,'알파, 베타');
});

test('English named dates match Korean and ISO dates without hiding actual number changes',async()=>{
 const {checkLoreTranslation,translateLoreWithValidation}=await mod('lore-translation');
 for(const source of ['December 20, 2001','Dec. 20th, 2001','20 December 2001','20th Dec. 2001','December 20 2001']){
  for(const target of ['2001년 12월 20일','2001-12-20','2001.12.20']){
   assert.ok(!checkLoreTranslation(source,target).issues.includes('numbers'));
  }
 }
 assert.ok(checkLoreTranslation('December 20, 2001','2001년 12월 21일').issues.includes('numbers'));
 assert.ok(checkLoreTranslation('February 29, 2001','2001년 2월 28일').issues.includes('numbers'));
 assert.ok(checkLoreTranslation('Age: 21','나이: 99').issues.includes('numbers'));
 let calls=0;
 const result=await translateLoreWithValidation({source:'Born: December 20, 2001',request:async()=>{calls++;return '출생: 2001년 12월 20일';}});
 assert.equal(result,'출생: 2001년 12월 20일');
 assert.equal(calls,1);
});
