// Three Sloth extensions on a disposable real SillyTavern 1.19.1 host.
// Fixture adapted from STLO's existing standalone host regression. No user
// accounts, production files, or real model/embedding provider calls.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {translationBookPath,TRANSLATION_INDEX_PATH,TRANSLATION_STORE_FORMAT,TRANSLATION_INDEX_FORMAT} from '../translation-storage.js';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const host=path.resolve(process.env.STLO_HOST_DIR??'');
const stloRepo=path.resolve(process.env.STLO_REPO_DIR??'');
const wiiRepo=path.resolve(process.env.WII_REPO_DIR??'');
for(const root of [stloRepo,wiiRepo])if(!fs.existsSync(path.join(root,'manifest.json')))throw Error('Missing companion checkout');
const pw=process.env.STLO_PLAYWRIGHT_MODULE;
if(!pw||!fs.existsSync(path.join(host,'server.js')))throw Error('Set STLO_HOST_DIR and STLO_PLAYWRIGHT_MODULE to disposable dependencies.');
const {chromium}=await import(pathToFileURL(pw));
const root=fs.mkdtempSync(path.join(os.tmpdir(),'stlo-host-'));
const evidence=path.resolve(process.env.STLO_HOST_EVIDENCE??path.join(root,'evidence'));
fs.mkdirSync(evidence,{recursive:true});
const port=Number(process.env.STLO_HOST_PORT??18731);
const url='http://127.0.0.1:'+port;
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const write=(f,v)=>fs.writeFileSync(f,JSON.stringify(v,null,2));
const digest=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const model='gpt-4o-mini', avatar='Mara.png',other='Nora.png';
const baseChat='Harbor',altChat='Alternate',groupId='900000000001',groupChat='Synthetic group';
const aBook='Synthetic Harbor Archive',bBook='Synthetic Alternate Archive',memoryBook='Synthetic Harbor Memory';
const newCore='HARBOR_CORE: The brass seal now belongs to Ellis.';
const fakeId='00000000-0000-4000-8000-000000000001';
const profile={id:fakeId,name:'Offline fixture',api:'custom','api-url':'https://nano-gpt.com/api/subscription/v1','secret-id':'not-a-real-secret'};
const fixture=(uid,title,content,extra={})=>({uid,comment:title,content,key:[],keysecondary:[],constant:false,disable:false,vectorized:false,selective:false,selectiveLogic:0,addMemo:false,order:100,position:0,probability:100,useProbability:true,depth:4,group:'',groupWeight:100,groupOverride:false,outletName:'',cooldown:0,sticky:0,delay:0,delayUntilRecursion:0,excludeRecursion:false,preventRecursion:false,ignoreBudget:false,triggers:[],...extra});
const harbor=[fixture(1,'HARBOR_CORE','HARBOR_CORE: The brass seal belongs to Mara.',{constant:true,order:500}),fixture(2,'HARBOR_PROMISE','HARBOR_PROMISE: Ellis will wait for the eastern bell.',{order:300}),fixture(3,'HARBOR_DETAIL','HARBOR_DETAIL: The eastern lantern marks the gate. '+('A record of old dock repairs. ').repeat(25),{order:200})];
const alternate=[fixture(1,'AU_CORE','AU_CORE: The archive stands on a mountain.',{constant:true,order:500}),fixture(2,'AU_PROMISE','AU_PROMISE: Ellis will wait for the silver compass.',{order:300}),fixture(3,'AU_DETAIL','AU_DETAIL: The path crosses the observatory garden.',{order:200})];
const memory=[fixture(1,'MEMORY_SCENE_ONE','MEMORY_SCENE_ONE: The lantern was lit.',{constant:true,order:450}),fixture(2,'MEMORY_SCENE_TWO','MEMORY_SCENE_TWO: They shared a meal.',{constant:true,order:440}),fixture(3,'MEMORY_SCENE_THREE','MEMORY_SCENE_THREE: They found the map.',{constant:true,order:430}),fixture(4,'MEMORY_OLD','MEMORY_OLD: They used to sing at the eastern bell.',{vectorized:true,order:200})];
const seed=read(path.join(host,'default/content/settings.json'));
const parser=await import(pathToFileURL(path.join(host,'src/character-card-parser.js')));
const png=fs.readFileSync(path.join(host,'default/content/user-default.png'));
function makeCard(name){
 const data={name,description:name+' is a fictional archivist.',personality:'Careful.',scenario:'A fictional archive.',first_mes:'The archive is open.',mes_example:'',creator_notes:'',system_prompt:'',post_history_instructions:'',alternate_greetings:[],tags:[],creator:'',character_version:'',extensions:{talkativeness:.5,fav:false,world:''}};
 return parser.write(png,JSON.stringify({spec:'chara_card_v2',spec_version:'2.0',...data,data,chat:baseChat,talkativeness:.5}));
}
function configure(caseId,home){
 for(const dir of ['characters','chats/Mara','chats/Nora','worlds','extensions','groups','group chats','OpenAI Settings','themes','User Avatars'])fs.mkdirSync(path.join(home,dir),{recursive:true});
 fs.writeFileSync(path.join(home,'characters',avatar),makeCard('Mara'));
 fs.writeFileSync(path.join(home,'characters',other),makeCard('Nora'));
 fs.copyFileSync(path.join(host,'default/content/user-default.png'),path.join(home,'User Avatars','user-default.png'));
 fs.copyFileSync(path.join(host,'default/content/presets/openai/Default.json'),path.join(home,'OpenAI Settings','Default.json'));
 fs.copyFileSync(path.join(host,'default/content/themes/Dark Lite.json'),path.join(home,'themes','Dark Lite.json'));
 for(const [source,name] of [[stloRepo,'SillyTavern-LorebookOrdering'],[repo,'lore-manager'],[wiiRepo,'SillyTavern-WorldInfoInfo']]){
   const ext=path.join(home,'extensions',name);
   fs.mkdirSync(ext,{recursive:true});
   for(const item of fs.readdirSync(source,{withFileTypes:true})){
     if(item.name.startsWith('.')||['ci','node_modules','tests','browser-tests'].includes(item.name)||/\.test\./.test(item.name))continue;
     if(item.isFile()&&/\.(js|mjs|json|css|html)$/.test(item.name)||item.isDirectory()&&['locales','i18n','assets'].includes(item.name))fs.cpSync(path.join(source,item.name),path.join(ext,item.name),{recursive:true});
   }
 }
 const s=structuredClone(seed);
 s.firstRun=false;s.currentVersion='1.19.1';s.accountStorage={__migrated:'1'};s.active_character=avatar;s.active_group=null;s.main_api='openai';s.username='Ellis';s.user_avatar='user-default.png';s.max_context=8192;s.amount_gen=128;
 Object.assign(s.oai_settings,{chat_completion_source:'nanogpt',nanogpt_model:model,stream_openai:false,openai_max_context:8192,openai_max_tokens:128});
 Object.assign(s.power_user,{persona_description_lorebook:'',auto_continue:{enabled:false,allow_chat_completions:false,target_length:400}});
 s.extension_settings={...seed.extension_settings,autoConnect:false,disabledExtensions:[],regex:[],connectionManager:{selectedProfile:fakeId,profiles:[profile]},vectors:{enabled_world_info:false,enabled_chats:false,enabled_files:false},stlo:{jevBudget:2000,protectAlwaysOn:true,jevProfileId:fakeId,jevOptions:{inputVersion:2,mode:'all',recent:20,messageLength:0,loreLength:0,preset:'balanced',prompt:''},jevPromptLibrary:{presets:[],selectedId:'builtin'},jevByCharacter:{[avatar]:true,[other]:true}}};
 s.extension_settings.worldInfoInfo={linkLoreLibrary:true,showTokenTotal:false};
 s.extension_settings['simple-lorebook']={managerMode:'standard',showBulkEditToolbar:true,translateMissingOnOpen:false,autoTranslateSource:false,autoBackupEnabled:false};
 s.oai_settings.squash_system_messages=false;
 s.world_info_settings={...s.world_info_settings,world_info_budget:50,world_info_recursive:false,world_info:{globalSelect:caseId==='group'?[aBook,memoryBook]:[],charLore:['group','au'].includes(caseId)?[]:[{name:'Mara',extraBooks:[aBook,memoryBook]},{name:'Nora',extraBooks:[bBook]}]}};
 if(caseId==='vector'){
   Object.assign(s.extension_settings.vectors,{source:'transformers',enabled_world_info:true,enabled_for_all:false,max_entries:5,query:2});
   s.extension_settings.stlo.jevByCharacter={[avatar]:false,[other]:false};
 }
 const a={stlo:{jevRecall:caseId!=='vector',budgetMode:'fixed',budget:500},entries:Object.fromEntries(harbor.map(e=>[e.uid,e]))};
 if(caseId==='group')a.stlo.characterOverrides={Mara:{budgetMode:'fixed',budget:45},Nora:{budgetMode:'fixed',budget:500}};
 write(path.join(home,'worlds',aBook+'.json'),a);
 const memoryEntries=caseId==='vector'?[...memory,fixture(5,'MEMORY_IRRELEVANT','MEMORY_IRRELEVANT: A distant unrelated tower.',{vectorized:true})]:memory;
 write(path.join(home,'worlds',memoryBook+'.json'),{stlo:{jevRecall:caseId!=='vector',budgetMode:'fixed',budget:500},entries:Object.fromEntries(memoryEntries.map(e=>[e.uid,e]))});
 write(path.join(home,'worlds',bBook+'.json'),{stlo:{jevRecall:true,budgetMode:'fixed',budget:500},entries:Object.fromEntries(alternate.map(e=>[e.uid,e]))});
 const rows=[{name:'Mara',is_user:false,is_system:false,mes:'The archive is open.',send_date:1700000200000,extra:{}},{name:'Ellis',is_user:true,is_system:false,mes:'What should we remember?',send_date:1700000200001,extra:{}},{name:'Mara',is_user:false,is_system:false,mes:'I examine the seal.',send_date:1700000200002,extra:{}}];
 const chat=(world,group=false)=>[{user_name:'Ellis',character_name:group?'unused':'Mara',chat_metadata:world?{world_info:world}:{}},...rows.map(row=>group&&!row.is_user?{...row,original_avatar:avatar,force_avatar:'/characters/'+avatar}:row)].map(x=>JSON.stringify(x)).join('\n')+'\n';
 fs.writeFileSync(path.join(home,'chats/Mara',baseChat+'.jsonl'),chat(caseId==='au'?aBook:null));
 fs.writeFileSync(path.join(home,'chats/Mara',altChat+'.jsonl'),chat(bBook));
 fs.writeFileSync(path.join(home,'chats/Nora',baseChat+'.jsonl'),chat(null));
 if(caseId==='group'){
   s.active_character=null;s.active_group=groupId;
   write(path.join(home,'groups',groupId+'.json'),{id:groupId,name:'Synthetic group',members:[avatar,other],allow_self_responses:true,activation_strategy:1,generation_mode:0,disabled_members:[],chat_id:groupChat,chats:[groupChat],auto_mode_delay:5,fav:false,date_last_chat:Date.now()});
   fs.writeFileSync(path.join(home,'group chats',groupChat+'.jsonl'),chat(null,true));
 }
 write(path.join(home,'settings.json'),s);
}
const cases=process.argv.slice(2).length?process.argv.slice(2):['desktop','mobile','group','au','lifecycle','vector'];
assert.ok(cases.every(id=>['desktop','mobile','group','au','lifecycle','vector'].includes(id)),'Unknown test case');
const cfg=path.join(root,'config.yaml');
fs.copyFileSync(path.join(host,'default/config.yaml'),cfg);
let browser;
const failures=[];
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 for(const caseId of cases){
   const data=path.join(root,caseId),home=path.join(data,'default-user');
   configure(caseId,home);
   const sf=path.join(home,'settings.json');
   const stlo=()=>read(sf).extension_settings.stlo;
   const baseline=JSON.stringify(stlo());
   const before=[aBook,bBook,memoryBook].map(n=>digest(path.join(home,'worlds',n+'.json')));
   const log=fs.openSync(path.join(evidence,caseId+'-host.log'),'w');
   const server=spawn(process.execPath,['server.js','--configPath',cfg,'--dataRoot',data,'--port',String(port),'--browserLaunchEnabled','false'],{cwd:host,stdio:['ignore',log,log]});
   const result={caseId,decisions:[],rp:[],errors:[]};
   let phase='startup';
   const context=await browser.newContext({viewport:{width:caseId==='mobile'?390:1280,height:900},locale:'en-US',serviceWorkers:'block'});
   const page=await context.newPage();page.setDefaultTimeout(15000);
   let fail=false,delay=false,pending=false,skipOld=false;
   const vectorCollections=new Map();
   try{
     let ready=false;
     for(let n=0;n<180;n++){if(await fetch(url+'/version',{signal:AbortSignal.timeout(1500)}).then(r=>r.ok).catch(()=>false)){ready=true;break;}if(server.exitCode!==null)break;await pause(500);}
     assert.ok(ready,'host startup');
     page.on('pageerror',e=>{
       const error={phase,message:String(e.message??e),stack:String(e.stack??e)};
       result.errors.push(error);
       console.error('Uncaught browser error:',JSON.stringify(error));
     });
     await context.route('**/*',async route=>{
       const u=new URL(route.request().url());
       if(u.origin!==url)return route.abort();
       if(u.pathname.startsWith('/api/backends/')){
         if(u.pathname.endsWith('/status'))return route.fulfill({json:{data:[{id:model,object:'model',context_length:8192}]}});
         if(u.pathname!=='/api/backends/chat-completions/generate')return route.abort();
         const body=route.request().postDataJSON();
         if(String(body.model).includes('jev-')){
           const questions=JSON.parse(body.custom_include_body).response_format.questions;
           const state=JSON.parse(body.messages[0].content);
           const candidates=Object.entries(questions).filter(([key])=>key.startsWith('e')).map(([key,q])=>[key,state.excerptSources?.[key]??JSON.parse(q.instructions.slice(q.instructions.indexOf('{')))]);
           result.decisions.push({books:[...new Set(candidates.map(([,e])=>e.book))],titles:candidates.map(([,e])=>e.title),failed:fail});
           if(fail){fail=false;return route.fulfill({status:503,json:{error:{message:'Synthetic unavailable'}}});}
           if(delay){delay=false;pending=true;await pause(2500);}
           const answers=Object.fromEntries(candidates.map(([key,entry])=>[key,skipOld&&entry.title==='MEMORY_OLD'?{choice:'skip',probabilities:{include:.05,skip:.95}}:{choice:'include',probabilities:{include:.95,skip:.05}}]));
           try{return await route.fulfill({json:{choices:[{message:{content:JSON.stringify({answers})},finish_reason:'stop'}]}});}catch{return;}
         }
         const content=(body.messages??[]).map(m=>typeof m.content==='string'?m.content:JSON.stringify(m.content??'')).join('\n');
         result.rp.push({markers:[...new Set(content.match(/(?:HARBOR|MEMORY|AU)_[A-Z0-9_]+/g)||[])],editedCore:content.includes(newCore)});
         return route.fulfill({json:{choices:[{index:0,message:{role:'assistant',content:'Offline fixture reply '+result.rp.length+'.'},finish_reason:'stop'}]}});
       }
       if(u.pathname.startsWith('/api/vector/')){
         if(caseId!=='vector')return route.fulfill({json:{}});
         const data=route.request().postDataJSON(),name=data?.collectionId;
         if(u.pathname.endsWith('/list'))return route.fulfill({json:(vectorCollections.get(name)??[]).map(x=>x.hash)});
         if(u.pathname.endsWith('/insert')){
           vectorCollections.set(name,[...(vectorCollections.get(name)??[]),...data.items]);
           return route.fulfill({json:{}});
         }
         if(u.pathname.endsWith('/query-multi')){
           const hits=Object.fromEntries(data.collectionIds.map(id=>{
             const selected=(vectorCollections.get(id)??[]).filter(x=>x.text.startsWith('MEMORY_OLD:'));
             return [id,{hashes:selected.map(x=>x.hash),metadata:selected}];
           }));
           result.vectorQuery={collections:data.collectionIds.length,indexed:[...vectorCollections.values()].flat().map(x=>x.text.split(':')[0]),selected:Object.values(hits).flatMap(x=>x.metadata.map(m=>m.text.split(':')[0]))};
           return route.fulfill({json:hits});
         }
         throw Error('Unexpected vector endpoint: '+u.pathname);
       }
       return route.continue();
     });
     async function openPage(){
       await page.goto(url,{waitUntil:'domcontentloaded'});
       await page.waitForFunction(()=>typeof window.stlo_jevInterceptor==='function'&&typeof window.STWII?.loreTokenCountV1?.count==='function'&&window.__slbLoreLibraryBridge?.apiVersion===1&&SillyTavern.getContext().characters.some(c=>c.avatar==='Mara.png'),{},{timeout:90000});
       // Minimal test-only host for the optional top-bar button, no companion.
       await page.evaluate(async({caseId,groupId,baseChat,avatar})=>{
         const c=SillyTavern.getContext();
         if(!document.getElementById('extensionTopBar')){const bar=document.createElement('div');bar.id='extensionTopBar';document.body.append(bar);}
         if(caseId==='group'){const g=await import('/scripts/group-chats.js');if(c.groupId!==groupId)await g.openGroupById(groupId);}
         else{const i=c.characters.findIndex(x=>x.avatar===avatar);if(Number(c.characterId)!==i||c.groupId!=null)await c.selectCharacterById(i,{switchMenu:false});if(c.getCurrentChatId()!==baseChat)await c.openCharacterChat(baseChat);}
       },{caseId,groupId,baseChat,avatar});
       await pause(500);
       for(const close of await page.locator('dialog[open] .popup-button-cancel:visible').all())await close.evaluate(b=>b.click()).catch(()=>{});
     }
     phase="open host";
     await openPage();
     await page.evaluate(()=>{
       const c=SillyTavern.getContext();window.drafts=[];window.ends=[];
       c.eventSource.on(c.eventTypes.GROUP_MEMBER_DRAFTED,id=>window.drafts.push({avatar:c.characters[id]?.avatar,cleared:window.STLOMemoryMetrics.context()===null}));
       c.eventSource.on(c.eventTypes.GENERATION_ENDED,()=>window.ends.push(window.STLOMemoryMetrics.context()?.generation?.id??null));
     });
     const handle=()=>page.evaluate(()=>window.STLOMemoryMetrics.context()?.generation?.id??null);
     const send=()=>page.evaluate(async()=>{const h=await import('/script.js');h.setOnlineStatus('Connected');document.querySelector('#send_textarea').value='What should we remember before departure?';window.fixtureDone=false;window.fixtureError=null;h.Generate('normal').then(()=>window.fixtureDone=true,e=>{window.fixtureError=String(e?.message??e).slice(0,160);window.fixtureDone=true;});});
     const done=async()=>{await page.waitForFunction(()=>window.fixtureDone,{},{timeout:45000});await pause(400);};
     const bookPath=name=>path.join(home,'worlds',name+'.json');
     const readBook=name=>read(bookPath(name));
     const waitDisk=async (name,check,label)=>{
       for(let i=0;i<120;i++){if(check(readBook(name)))return;await pause(100);}
       throw Error('Disk check timed out: '+label+'; '+JSON.stringify(readBook(name)).slice(0,1000));
     };
     const row=uid=>page.locator('#world_popup_entries_list .world_entry[uid="'+uid+'"]');
     const titleEdit=async(uid,title)=>{
       await row(uid).locator('textarea[name="comment"]').evaluate((el,value)=>{
         el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));
       },title);
       await waitDisk(aBook,book=>book.entries[uid]?.comment===title,'native title '+uid);
     };
     // Compare verified WorldInfo Info rows to the actual RP request.
     const panelMarkers=()=>page.evaluate(()=>{
       const w=window.STWII;
       if(!w.panel.classList.contains('stwii--isActive'))w.trigger.click();
       return [...new Set([...w.panel.querySelectorAll('.stwii--actionable')].flatMap(el=>el.textContent.match(/(?:HARBOR|MEMORY|AU)_[A-Z0-9_]+/g)??[]))].sort();
     });
     const assertPanel=async(markers)=>{
       const expected=[...markers].sort();
       let actual;
       for(let n=0;n<40;n++){
         actual=await panelMarkers();
         if(JSON.stringify(actual)===JSON.stringify(expected))return actual;
         await pause(100);
       }
       assert.deepEqual(actual,expected,'WorldInfo Info verified rows must match intercepted RP prompt');
     };
     const successfulSend=async()=>{
       await send();await done();
       assert.equal(await page.evaluate(()=>window.fixtureError),null,'generation rejected');
     };
     const checkNoWrites=()=>assert.ok([aBook,bBook,memoryBook].every((name,i)=>digest(bookPath(name))===before[i]),'generation must not modify stored lorebooks');
     if(caseId==='group'){
       phase='group drafts and per-member budgets';
       await successfulSend();
       result.drafts=await page.evaluate(()=>window.drafts);
       result.ends=await page.evaluate(()=>window.ends);
       assert.equal(result.rp.length,2);
       assert.equal(result.decisions.length,2);
       assert.deepEqual(result.drafts,[{avatar,cleared:true},{avatar:other,cleared:true}]);
       assert.ok(result.rp[0].markers.includes('HARBOR_CORE'));
       assert.ok(!result.rp[0].markers.includes('HARBOR_DETAIL'),'first member budget must exclude long entry');
       assert.ok(result.rp[1].markers.includes('HARBOR_DETAIL'),'second member budget must admit long entry');
       for(const rp of result.rp)assert.ok(['MEMORY_SCENE_ONE','MEMORY_SCENE_TWO','MEMORY_SCENE_THREE'].every(x=>rp.markers.includes(x)));
       assert.ok(result.rp.every(rp=>rp.markers.every(x=>!x.startsWith('AU_'))));
       assert.equal(new Set(result.ends).size,2,'each member must have a different generation');
       result.panel=await assertPanel(result.rp[1].markers);
       checkNoWrites();
     }else if(caseId==='au'){
       phase='same-character alternate chat';
       await successfulSend();
       const a=await handle();
       await assertPanel(result.rp[0].markers);
       const switchChat=async(name,world)=>{
         await page.evaluate(async n=>{await SillyTavern.getContext().openCharacterChat(n);},name);
         await page.waitForFunction(({name,world})=>{const c=SillyTavern.getContext();return c.getCurrentChatId()===name&&c.chatMetadata.world_info===world;},{name,world});
         assert.equal(await handle(),null,'STLO prior run not cleared');
         await assertPanel([]);
       };
       await switchChat(altChat,bBook);
       await successfulSend();
       const b=await handle();
       await assertPanel(result.rp[1].markers);
       await switchChat(baseChat,aBook);
       await successfulSend();
       result.handles=[a,b,await handle()];
       assert.ok(result.handles.every(Boolean));
       assert.equal(new Set(result.handles).size,3);
       assert.equal(result.rp.length,3);
       for(let i=0;i<3;i++){
         const prefix=i===1?'AU_':'HARBOR_';
         assert.equal(result.rp[i].markers.length,3);
         assert.ok(result.rp[i].markers.every(x=>x.startsWith(prefix)),'alternate chat contamination');
         assert.deepEqual(result.decisions[i].books,[i===1?bBook:aBook]);
       }
       result.panel=await assertPanel(result.rp[2].markers);
       checkNoWrites();
     }else if(caseId==='lifecycle'){
       phase='baseline generation';
       await successfulSend();
       assert.equal(result.rp.length,1);
       await assertPanel(result.rp[0].markers);
       phase='Jev failure and user cancel';
       fail=true;
       await send();
       const failure=page.locator('dialog[open]').filter({hasText:'Jev memory recall failed'}).last();
       await failure.waitFor({state:'visible',timeout:20000});
       await failure.locator('.popup-button-cancel').click();
       await done();
       assert.equal(result.rp.length,1,'cancel must not start RP');
       assert.equal(await handle(),null);
       await assertPanel([]);
       phase='stop during pending Jev request';
       delay=true;pending=false;
       await send();
       for(let n=0;n<100&&!pending;n++)await pause(100);
       assert.ok(pending,'pending Jev request');
       await page.evaluate(async()=>{const h=await import('/script.js');h.stopGeneration();});
       await done();
       assert.equal(result.rp.length,1,'stopped recall must not start RP');
       assert.equal(await handle(),null);
       await assertPanel([]);
       phase='generation after cancellation';
       await successfulSend();
       assert.equal(result.rp.length,2);
       assert.ok(result.rp[1].markers.includes('MEMORY_OLD'));
       await assertPanel(result.rp[1].markers);
       const priorHandle=await handle();
       const priorDecisions=result.decisions.length;
       const priorMarkers=[...result.rp[1].markers].sort();
       const swipeState=()=>page.evaluate(()=>{const c=SillyTavern.getContext();return {length:c.chat.length,id:c.chat.at(-1).swipe_id??0,text:c.chat.at(-1).mes};});
       const swipeTo=async(reply)=>{
         const previous=await swipeState();
         await page.locator('#chat .last_mes .swipe_right').evaluate(e=>e.click());
         await page.waitForFunction(({id,text,reply})=>{const m=SillyTavern.getContext().chat.at(-1);return m.swipe_id>id&&m.mes!==text&&m.mes===reply;},{...previous,reply},{timeout:45000});
         await pause(400);
         return previous;
       };
       phase='new swipe with identical recall input';
       // The exact-match 60s decision cache is intentional. The host still
       // creates a new run and repeats activation/budget admission. The mock
       // provider's changed answer alone cannot invalidate an unchanged key.
       skipOld=true;
       await swipeTo('Offline fixture reply 3.');
       assert.equal(result.rp.length,3);
       assert.equal(result.decisions.length,priorDecisions,'unchanged swipe should reuse exact successful decisions');
       assert.deepEqual([...result.rp[2].markers].sort(),priorMarkers,'identical-input swipe changed admitted lore');
       const cachedHandle=await handle();
       assert.ok(cachedHandle&&cachedHandle!==priorHandle,'cached decisions must not reuse the old run');
       await assertPanel(result.rp[2].markers);

       phase='new swipe after editing actual recall input';
       // Change the preceding user dialogue in this disposable fixture only.
       // No lorebook/settings changes or production data writes are involved.
       const editedDialogue='What should we remember before departure? The old song is no longer relevant.';
       await page.evaluate(value=>{
         const messages=SillyTavern.getContext().chat;
         const user=messages.findLast(m=>m.is_user&&!m.is_system);
         if(!user)throw Error('Missing fixture user message');
         user.mes=value;
       },editedDialogue);
       const previous=await swipeTo('Offline fixture reply 4.');
       assert.equal(result.rp.length,4);
       assert.equal(result.decisions.length,priorDecisions+1,'changed dialogue must request fresh Jev decisions');
       assert.ok(!result.rp[3].markers.includes('MEMORY_OLD'),'changed-input swipe reused stale recall');
       assert.ok(['HARBOR_CORE','MEMORY_SCENE_ONE','MEMORY_SCENE_TWO','MEMORY_SCENE_THREE'].every(x=>result.rp[3].markers.includes(x)));
       const newHandle=await handle();
       assert.ok(newHandle&&newHandle!==cachedHandle&&newHandle!==priorHandle);
       await assertPanel(result.rp[3].markers);
       phase='select existing swipe (no generation)';
       await page.locator('#chat .last_mes .swipe_left').evaluate(e=>e.click());
       await page.waitForFunction(({length,id,text})=>{const c=SillyTavern.getContext();return c.chat.length===length&&c.chat.at(-1).swipe_id===id&&c.chat.at(-1).mes===text;},previous,{timeout:15000});
       assert.equal(result.rp.length,4);
       assert.equal(result.decisions.length,priorDecisions+1,'existing swipe navigation must not call Jev');
       result.swipe={previous:previous.id,newHandle,cachedHandle,priorHandle,exactReuse:true,changedDialogueRecalled:true,selectedExisting:true};
       checkNoWrites();
     }else if(caseId==='vector'){
       phase='native World Info vector indexing and recall (no Jev)';
       await successfulSend();
       assert.equal(result.rp.length,1);
       assert.equal(result.decisions.length,0,'native vector scenario must not call Jev');
       assert.ok(result.vectorQuery,'native vector query must be observed');
       assert.deepEqual(result.vectorQuery.indexed.sort(),['MEMORY_IRRELEVANT','MEMORY_OLD']);
       assert.deepEqual(result.vectorQuery.selected,['MEMORY_OLD']);
       assert.ok(['HARBOR_CORE','MEMORY_SCENE_ONE','MEMORY_SCENE_TWO','MEMORY_SCENE_THREE','MEMORY_OLD'].every(x=>result.rp[0].markers.includes(x)));
       assert.ok(!result.rp[0].markers.includes('MEMORY_IRRELEVANT'));
       result.panel=await assertPanel(result.rp[0].markers);
       checkNoWrites();
     }
     if(!['desktop','mobile'].includes(caseId)){
       assert.equal(result.errors.length,0,'Uncaught browser errors: '+JSON.stringify(result.errors));
       result.pass=true;
       continue;
     }
     phase="normalize fixture schema";
     // Match the real host's full entry schema before exercising native handlers.
     // All files and writes in this test are synthetic and disposable.
     await page.evaluate(async({aBook,bBook,memoryBook})=>{
       const w=await import('/scripts/world-info.js');
       for(const name of [aBook,bBook,memoryBook]){
         const data=await w.loadWorldInfo(name);
         for(const [uid,entry] of Object.entries(data.entries))data.entries[uid]={...structuredClone(w.newWorldInfoEntryTemplate),...entry,displayIndex:Number(uid)};
         await w.saveWorldInfo(name,data,true);
       }
       w.openWorldInfoEditor(aBook);
     },{aBook,bBook,memoryBook});
     await row(1).waitFor({state:'attached'});
     await row(3).waitFor({state:'attached'});
     phase='native entry toggle and lazy filter tab';
     const toggleDigest=digest(bookPath(aBook));
     const openEntry=async uid=>page.evaluate(async uid=>{
       const el=document.querySelector('#world_popup_entries_list .world_entry[uid="'+uid+'"]');
       const toggle=el.querySelector('.slb-header-toggles .inline-drawer-toggle');
       const start=performance.now();
       toggle.click();
       while(performance.now()-start<10000){
         if(el.querySelector('.slb-tabbar')&&!el.dataset.slbEditorPending)return performance.now()-start;
         await new Promise(requestAnimationFrame);
       }
       throw Error('Native entry did not open');
     },uid);
     const closeEntry=async uid=>{
       await row(uid).locator('.slb-header-toggles .inline-drawer-toggle').evaluate(el=>el.click());
       await row(uid).locator('.world_entry_edit').waitFor({state:'detached',timeout:10000});
     };
     await row(1).locator('.slb-header-toggles .inline-drawer-toggle').waitFor({state:'attached'});
     const readyMs=[];
     readyMs.push(await openEntry(1));
     assert.equal(await row(1).locator('.slb-themed-filter-list').count(),0,'hidden filter must not construct custom option rows');
     await row(1).locator('.slb-tabbar [data-tab="filter"]').evaluate(el=>el.click());
     const nativeFilters=row(1).locator('.slb-filter-control-slot select[multiple]');
     if(await nativeFilters.count())assert.equal(await row(1).locator('.slb-themed-filter-list').count(),await nativeFilters.count(),'filter tab lazily hydrates all native options');
     await row(1).locator('.slb-tabbar [data-tab="content"]').evaluate(el=>el.click());
     readyMs.push(await openEntry(2));
     await row(2).locator('.world_entry_edit').evaluate(el=>el.dataset.fixtureIdentity='retained');
     await closeEntry(1);
     assert.equal(await row(2).locator('.world_entry_edit').getAttribute('data-fixture-identity'),'retained','other open editor stays mounted');
     readyMs.push(await openEntry(1));
     assert.equal(await row(1).locator('textarea[name="content"]').inputValue(),readBook(aBook).entries[1].content);
     await closeEntry(1);
     await closeEntry(2);
     assert.equal(digest(bookPath(aBook)),toggleDigest,'opening, switching tabs and closing must not write lore data');
     result.nativeToggle={readyMs,otherEditorRetained:true,lazyFilter:true};
     const memoryDigest=digest(bookPath(memoryBook)),alternateDigest=digest(bookPath(bBook));
     // Exercise the actual native sort dialog as well as startup. Cancel must
     // preserve the file, and the host's translation observer must not throw.
     phase='native sorting dialog translation';
     const sortDigest=digest(bookPath(aBook));
     await page.locator('#world_apply_current_sorting').evaluate(e=>e.click());
     const sortDialog=page.locator('dialog[open]').filter({has:page.locator('#wi_sort_start')});
     await sortDialog.waitFor({state:'attached'});
     await sortDialog.locator('.popup-button-cancel').evaluate(e=>e.click());
     await sortDialog.waitFor({state:'detached'}).catch(async()=>{await sortDialog.waitFor({state:'hidden'});});
     assert.equal(digest(bookPath(aBook)),sortDigest,'canceling native sorting must not modify the book');
     assert.equal(result.errors.length,0,'browser errors while opening native sorting: '+JSON.stringify(result.errors));
     phase="STLO settings then native save";
     // STLO settings UI -> actual native input handler -> full disk file.
     await page.locator('#stlo_budget_menu_item').evaluate(e=>e.click());
     const manager = page.locator('dialog[open] .stlo-book-manager');
     await manager.waitFor({state:'visible'});
     const card = manager.locator('.stlo-book-card').filter({has: page.getByText(aBook,{exact:true})});
     if (!await card.count()) {
       const all = manager.locator('#stlo-manager-all');
       if (!await all.isChecked()) await all.check();
       await manager.locator('.stlo-manager-add-select').selectOption(aBook);
       await manager.locator('.stlo-manager-add').click();
     }
     // Current STLO uses an inline unit selector and an explicit Save Settings button.
     const mode=card.locator('.stlo-budget-mode-select');
     await mode.waitFor({state:'visible'});
     await mode.selectOption('fixed');
     const budget=card.locator('.stlo-budget-number');
     await budget.waitFor({state:'visible'});
     await budget.fill('650');
     const managerDialog=page.locator('dialog[open]').filter({has:page.locator('.stlo-book-manager')});
     await managerDialog.locator('.stlo-footer-save').click();
     await waitDisk(aBook,book=>book.stlo.budget===650&&book.stlo.budgetMode==='fixed','STLO fixed budget');
     await page.waitForFunction(()=>document.querySelector('dialog[open] .stlo-footer-save')?.disabled===true);
     await page.locator('dialog[open]').last().locator('.popup-button-ok').evaluate(e=>e.click());
     await page.waitForFunction(()=>!document.querySelector('dialog[open] .stlo-book-manager'));
     await row(2).waitFor({state:'attached'});
     await titleEdit(2,'HARBOR_PROMISE_NATIVE');
     assert.equal(readBook(aBook).stlo.budget,650,'native editor must retain saved STLO budget');
     result.stloThenNative=true;

     phase="initial generation and WorldInfo Info link";
     // Core + three constant Scenes + past vector-marked Scene selected by Jev.
     // Intercepted model requests are deterministic; no embedding or provider traffic.
     await send();await done();
     assert.equal(result.rp.length,1);
     const mandatory=['HARBOR_CORE','MEMORY_SCENE_ONE','MEMORY_SCENE_TWO','MEMORY_SCENE_THREE','MEMORY_OLD'];
     assert.ok(mandatory.every(x=>result.rp[0].markers.includes(x)),'Core/Memory prompt markers: '+JSON.stringify(result.rp[0]));
     assert.ok(result.decisions.some(x=>x.books.includes(memoryBook)),'Jev saw Memory');
     await page.evaluate(()=>{if(!window.STWII.panel.classList.contains('stwii--isActive'))window.STWII.trigger.click();});
     const core=page.locator('.stwii--actionable').filter({hasText:'HARBOR_CORE'}).first();
     await core.waitFor({state:'attached'});
     await core.evaluate(e=>e.click());
     const detail=page.locator('.slb-library-detail[data-uid="1"]');
     await detail.waitFor({state:'attached'});
     assert.equal((await page.locator('.slb-library-current').textContent()).trim(),aBook,'same UID in another book must not be opened');
     result.worldInfoToLibrary=true;
     phase="Manager shelf edit then native save";
     await detail.locator('[data-action="more-tools"]').evaluate(e=>e.click());
     await detail.locator('[data-action="edit"]').evaluate(e=>e.click());
     await detail.locator('.slb-library-editor-text').fill(newCore);
     await detail.locator('[data-action="save-edit"]').evaluate(e=>e.click());
     await waitDisk(aBook,book=>book.entries[1].content===newCore,'shelf source');
     await page.locator('.slb-library-editor-text').waitFor({state:'detached'});
     await page.locator('.slb-library-close').evaluate(e=>e.click());
     await row(2).waitFor({state:'attached'});
     await titleEdit(2,'HARBOR_PROMISE_AFTER_SHELF');
     assert.equal(readBook(aBook).entries[1].content,newCore,'native write must retain shelf edit');
     assert.equal(readBook(aBook).stlo.budget,650);
     result.shelfThenNative=true;

     phase="Manager bulk delete then native save";
     // Manager's actual selection/delete path, then the native save handler.
     await page.locator('#slb-entry-selection-toolbar .slb-bulk-mode').evaluate(e=>{if(!e.checked)e.click()});
     for(const uid of [2,3]){
       const checkbox=row(uid).locator('.slb-entry-selection-checkbox');
       await checkbox.waitFor({state:'attached'});
       await checkbox.evaluate(e=>{if(!e.checked)e.click()});
     }
     await row(2).locator('.delete_entry_button').evaluate(e=>e.click());
     await page.locator('dialog[open]').last().locator('.popup-button-ok').evaluate(e=>e.click());
     await waitDisk(aBook,book=>!book.entries[2]&&!book.entries[3],'bulk delete');
     await row(2).waitFor({state:'detached'});
     await row(1).waitFor({state:'attached'});
     await page.locator('#slb-entry-selection-toolbar .slb-bulk-mode').evaluate(e=>{if(e.checked)e.click()});
     await titleEdit(1,'HARBOR_CORE_RENAMED');
     const finalBook=readBook(aBook);
     assert.deepEqual(Object.keys(finalBook.entries),['1'],'deleted entries must not resurrect');
     assert.equal(finalBook.entries[1].content,newCore);
     assert.equal(finalBook.stlo.budget,650);
     result.deleteThenNative=true;
     phase="generation after edit and deletion";
     await send();await done();
     assert.equal(result.rp.length,2);
     assert.ok(mandatory.every(x=>result.rp[1].markers.includes(x)),'post-edit Core/Memory prompt');
     assert.equal(result.rp[1].editedCore,true);
     assert.ok(!result.rp[1].markers.includes('HARBOR_PROMISE')&&!result.rp[1].markers.includes('HARBOR_DETAIL'),'deleted memory not injected');

     phase="character switch and generation";
     // Distinct character and linked book. Same numeric UIDs, different source.
     await page.evaluate(async()=>{
       const c=SillyTavern.getContext();const i=c.characters.findIndex(x=>x.avatar==='Nora.png');
       await c.selectCharacterById(i,{switchMenu:false});
       if(c.getCurrentChatId()!=='Harbor')await c.openCharacterChat('Harbor');
     });
     await page.waitForFunction(()=>SillyTavern.getContext().characters[SillyTavern.getContext().characterId]?.avatar==='Nora.png');
     assert.equal(await handle(),null,'previous generation metric handle cleared');
     await send();await done();
     assert.equal(result.rp.length,3);
     assert.ok(result.rp[2].markers.includes('AU_CORE'));
     assert.ok(result.rp[2].markers.every(x=>x.startsWith('AU_')),'no earlier character memory in new prompt');
     assert.equal(digest(bookPath(memoryBook)),memoryDigest,'read-only Memory preserved');
     assert.equal(digest(bookPath(bBook)),alternateDigest,'unrelated book preserved');
     result.characterIsolation=true;
     phase='standalone shelf book management and verified translation file migration';
     const shelfBook='Synthetic Shelf Book', renamedBook='Synthetic Shelf Renamed';
     // ST maps /user/files to its actual per-user user/files directory.
     const filesDir=path.join(home,'user','files');
     const diskTranslation=name=>path.join(filesDir,path.basename(translationBookPath(name)));
     fs.mkdirSync(filesDir,{recursive:true});
     const translated={book:shelfBook,uid:'1',language:'Korean',sourceLanguage:'English',text:'Synthetic translation',sourceHash:'test-hash',fields:{comment:{source:'Shelf entry',text:'Translated title'}}};
     const sourceKey=shelfBook+'␟1';
     write(diskTranslation(shelfBook),{format:TRANSLATION_STORE_FORMAT,book:shelfBook,revision:1,records:{[sourceKey]:translated},pairs:{[sourceKey]:{sourceLanguage:'English',translationLanguage:'Korean'}}});
     const translationIndex=path.join(filesDir,path.basename(TRANSLATION_INDEX_PATH));
     const oldIndex=fs.existsSync(translationIndex)?read(translationIndex):{format:TRANSLATION_INDEX_FORMAT,books:[],hints:{}};
     write(translationIndex,{...oldIndex,books:[...oldIndex.books,shelfBook],hints:{...oldIndex.hints,'1␟test-hash␟Korean':shelfBook}});
     await page.evaluate(async({shelfBook})=>{
       const w=await import('/scripts/world-info.js'),ext=await import('/scripts/extensions.js'),script=await import('/script.js');
       const data={entries:{1:{...structuredClone(w.newWorldInfoEntryTemplate),uid:1,displayIndex:1,comment:'Shelf entry',content:'Shelf body'}},stlo:{jevRecall:false}};
       await w.saveWorldInfo(shelfBook,data,true);await w.updateWorldInfoList();
       const settings=ext.extension_settings['simple-lorebook'];
       settings.libraryBookTags[shelfBook]=['Shelf tag'];settings.libraryFavorites=[shelfBook];settings.libraryBookTypes[shelfBook]='general';
       settings.libraryLinkedOnly=false;
       await script.saveSettings();
       await window.__slbLoreLibraryBridge.openEntry({book:shelfBook,uid:'1'});
     },{shelfBook});
     const originalShelf=readBook(shelfBook);
     assert.ok(await page.evaluate(async file=>{const r=await fetch(file,{cache:'no-store'});return r.ok&&(await r.json()).book==='Synthetic Shelf Book';},translationBookPath(shelfBook)),'seeded translation is visible to actual ST file API');
     await page.locator('.slb-library-navigation [data-action="books"]').click();
     const allShelf=page.locator('[data-action="shelf-scope"][data-filter="all"]');
     if(await allShelf.count())await allShelf.click();
     const cover=page.locator('[data-action="select-book"][data-book="'+shelfBook+'"]');
     await cover.waitFor();await cover.click({button:'right'});
     await page.locator('.slb-library-cover-menu:not([hidden]) [data-action="book-rename"]').click();
     await page.locator('#slb-library-book-name').fill(renamedBook);
     const newCover=page.locator('[data-action="select-book"][data-book="'+renamedBook+'"]');
     const renameDialog=page.locator('.slb-library-book-rename-dialog');
     let unblockRename;
     const renameGate=new Promise(resolve=>unblockRename=resolve);
     const holdRename=async route=>{
       if(route.request().postDataJSON()?.name===renamedBook) await renameGate;
       await route.continue();
     };
     await page.route('**/api/worldinfo/edit',holdRename);
     try {
       await page.locator('[data-action="book-rename-save"]').click();
       await renameDialog.waitFor({state:'detached',timeout:2000});
       assert.equal(await newCover.count(),0,'do not present an unverified rename as complete');
       assert.equal(await cover.count(),1);
     } finally {
       unblockRename();
     }
     await newCover.waitFor({state:'visible',timeout:20000});
     await page.unroute('**/api/worldinfo/edit',holdRename);
     assert.deepEqual(readBook(renamedBook),originalShelf);
     assert.equal(fs.existsSync(bookPath(shelfBook)),false);
     assert.equal(fs.existsSync(diskTranslation(shelfBook)),false);
     const savedTranslation=read(diskTranslation(renamedBook));
     assert.deepEqual(savedTranslation.records[renamedBook+'␟1'],{...translated,book:renamedBook});
     assert.deepEqual(savedTranslation.pairs[renamedBook+'␟1'],{sourceLanguage:'English',translationLanguage:'Korean'});
     const shelfSettings=read(sf).extension_settings['simple-lorebook'];
     assert.deepEqual(shelfSettings.libraryBookTags[renamedBook],['Shelf tag']);
     assert.ok(shelfSettings.libraryFavorites.includes(renamedBook));
     await newCover.click({button:'right'});
     await page.locator('.slb-library-cover-menu:not([hidden]) [data-action="book-delete"]').click();
     await page.locator('[data-action="confirm-cancel"]').click();
     assert.ok(fs.existsSync(bookPath(renamedBook)));
     await newCover.click({button:'right'});
     await page.locator('.slb-library-cover-menu:not([hidden]) [data-action="book-delete"]').click();
     await page.locator('[data-action="confirm-accept"]').click();
     await newCover.waitFor({state:'detached',timeout:20000});
     assert.equal(fs.existsSync(bookPath(renamedBook)),false);
     assert.equal(fs.existsSync(diskTranslation(renamedBook)),false);
     const deletedSettings=read(sf).extension_settings['simple-lorebook'];
     assert.equal(deletedSettings.libraryBookTags[renamedBook],undefined);
     assert.ok(deletedSettings.libraryTagOrder.includes('Shelf tag'));
     assert.equal(digest(bookPath(memoryBook)),memoryDigest);
     assert.equal(digest(bookPath(bBook)),alternateDigest);
     result.shelfBookManagement=true;
     assert.equal(result.errors.length,0,'Uncaught browser errors: '+JSON.stringify(result.errors));
     result.pass=true;
   }catch(error){result.pass=false;result.failure=String(error?.stack??error?.message??error);failures.push(caseId);}
   finally{
     write(path.join(evidence,caseId+'.json'),result);
     console.log(JSON.stringify(result));
     await context.close();
     if(server.exitCode===null){server.kill();await Promise.race([new Promise(r=>server.once('exit',r)),pause(3500)]);}
     fs.closeSync(log);
   }
 }
}finally{await browser?.close();}
if(failures.length)throw Error('Host regression failed: '+failures.join(', '));
