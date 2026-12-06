const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const source = readFileSync(join(__dirname, '../index.js'), 'utf8');
const extract = name => {
    const match = source.match(new RegExp('^(?:async )?function ' + name + '\\([^]*?^}', 'm'));
    assert.ok(match, name);
    return match[0];
};
const bind = (names, context) => new Function(...Object.keys(context), names.map(extract).join('\n') +
    '\nreturn {' + names.join(',') + '};')(...Object.values(context));
const json = edits => JSON.stringify({edits});
function revisionFixture(response) {
    const calls = [];
    const api = bind(['validateRevisionEdits','assertNoRevisionContextEcho','reviseSelectedText','reviseTextByInstruction'], {
        assertProtectedStructurePreserved(before, after) {
            assert.deepEqual(after.match(/{{[^{}]*}}/g), before.match(/{{[^{}]*}}/g));
        },
        protectedTextRules: () => '',
        requestWithProfile: async prompt => { calls.push(prompt); return response; },
    });
    return {api, calls};
}
test('instruction-driven edits change only exact unique spans with a single request', async () => {
    const f = revisionFixture(json([{before:'26',after:'28'},{before:'tea',after:'coffee'}]));
    const result = await f.api.reviseTextByInstruction('{{char}} is 26.\r\nLikes tea.','Edit age and drink','source');
    assert.equal(result.text,'{{char}} is 28.\r\nLikes coffee.');
    assert.equal(f.calls.length,1);
    assert.equal(result.changes.length,2);
});
test('malformed, ambiguous, missing and overlapping edit ranges are rejected without writes', () => {
    const {api} = revisionFixture('');
    for (const edits of [[{before:'absent',after:'x'}],[{before:'same',after:'x'}],
        [{before:'A: same',after:'X'},{before:'A:',after:'B:'}],[{before:'',after:'x'}]]) {
        assert.throws(()=>api.validateRevisionEdits('A: same\nB: same',json(edits)));
    }
    assert.throws(()=>api.validateRevisionEdits('one','bad json'));
});
test('selection context duplication is advisory, not automatically retried', async () => {
    const f = revisionFixture('green eyes');
    const r = await f.api.reviseSelectedText('blue eyes',0,4,'green','source');
    assert.equal(r.contextEchoSuspected,true);
    assert.equal(r.text,'green eyes eyes');
    assert.equal(f.calls.length,1);
    const clean = revisionFixture('green');
    assert.equal((await clean.api.reviseSelectedText('blue eyes',0,4,'green','source')).contextEchoSuspected,false);
});
test('unselected edit applies only after preview and preserves cancellation and auto-sync', async () => {
    let approve = false, writes = 0, sync = 0, requests = 0;
    const state={translationEpoch:1,bookSwitchRunId:1};
    const field = value => ({value,selectionStart:0,selectionEnd:0,setSelectionRange(){},dispatchEvent(){writes++;}});
    const ui={source:field('Age 26'),translation:field('Age 26'),flags:{},book:'A',
        sourceLanguage:'en',translationLanguage:'ko',status:{},
        root:{isConnected:true,classList:{contains:()=>false}}};
    ui.root.slbTranslationUI=ui;
    const {runSourceRevision}=bind(['runSourceRevision'],{
        state,currentBookName:()=> 'A',uiText:s=>s,notify(){},setEntryBusy(){},
        showSlbActionDialog:async()=> 'change age',reviseTextByInstruction:async()=>{requests++;return {text:'Age 28',start:4,end:6,changes:[{before:'26',after:'28'}]};},
        confirmRevisionResult:async()=>approve,getSettings:()=>({autoTranslateSource:true}),
        scheduleSourceTranslation:()=>sync++,Event:class {},
    });
    await runSourceRevision(ui);
    assert.equal(ui.source.value,'Age 26');assert.equal(writes,0);assert.equal(sync,0);
    approve=true;
    await runSourceRevision(ui);
    assert.equal(ui.source.value,'Age 28');assert.equal(writes,1);assert.equal(sync,1);assert.equal(requests,2);
});
test('A-B-A switch rejects stale hydration and queued token-summary work', async () => {
    let finish, timer, renders=0;
    const state={currentBook:'',currentBookData:null,bookSwitchRunId:1};
    const {loadCurrentBookDataOnce,queueTokenSummaryRender}=bind(['loadCurrentBookDataOnce','queueTokenSummaryRender'],{
        state,currentBookName:()=> 'A',loadWorldInfo:()=>new Promise(r=>finish=r),
        clearTimeout(){},setTimeout:fn=>{timer=fn;return 1;},renderTokenSummary:()=>renders++,
    });
    const old=loadCurrentBookDataOnce('A');
    queueTokenSummaryRender('A',{});
    state.bookSwitchRunId=3;
    finish({entries:{old:true}});
    assert.equal(await old,null);
    assert.equal(state.currentBookData,null);
    timer();assert.equal(renders,0);
});
