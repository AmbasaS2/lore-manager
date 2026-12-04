const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const source = readFileSync(join(__dirname, '../index.js'), 'utf8');
function bind(name, context) {
    const match = source.match(new RegExp('^function ' + name + '\\([^]*?^}', 'm'));
    assert.ok(match, name);
    return new Function(...Object.keys(context), match[0] + '\nreturn ' + name)(...Object.values(context));
}
test('visible editor uses one slower compatibility tick; empty and closed editor do not scan', () => {
    const state={liveSyncTimer:null};
    let callback, created=0, cleared=0, scans=0, integrity=0, tokens=0, opened=true, book='A';
    const rows=[{dataset:{slbDrawerOpen:'false'}},{dataset:{slbDrawerOpen:'true'}}];
    const delay=Number(source.match(/const LIVE_SYNC_FALLBACK_INTERVAL_MS = (\d+);/)[1]);
    assert.equal(delay,12000);
    const run=bind('syncLiveEditorTimer',{
        state,document:{visibilityState:'visible'},isNativeLorebookMode:()=>false,isWorldInfoDrawerOpen:()=>opened,
        currentBookName:()=>book,renderedEntries:()=>{scans++;return rows;},
        enforceActivationOverviewIntegrity:values=>{integrity++;assert.deepEqual(values,[rows[1]]);},
        syncLiveEditorTokens:values=>{tokens++;assert.equal(values,rows);},resumeDeferredTokenSummary(){},
        LIVE_SYNC_FALLBACK_INTERVAL_MS:delay,setInterval:(fn,ms)=>{assert.equal(ms,delay);callback=fn;return ++created;},
        clearInterval:id=>{if(id!=null)cleared++;}
    });
    run();run();assert.equal(created,1);
    callback();assert.deepEqual([scans,integrity,tokens],[1,1,1]);
    book='';callback();assert.equal(scans,1);
    opened=false;run();callback();assert.equal(cleared,1);assert.equal(scans,1);assert.equal(state.liveSyncTimer,null);
});
test('hide disconnects visual observers, reopens only valid targets and open filter rows', () => {
    let disconnects=0, observed=[], paused=[], resumed=[], unobserved=[];
    const ro=()=>({disconnect(){disconnects++;},observe(node){observed.push(node);}});
    const target={isConnected:true};
    const makeSelect=open=>({closest:()=>({dataset:{slbDrawerOpen:String(open)}})});
    const open=makeSelect(true), closed=makeSelect(false);
    const nativeConnectionFilterLists=new Map([open,closed].map(select=>[select,{pause(){paused.push(select);},resume(){resumed.push(select);}}]));
    const node={isConnected:true}, detached={isConnected:false};
    const item=node=>({view:{isConnected:node.isConnected},field:{closest:()=>({dataset:{slbDrawerOpen:'true'}})}});
    const metadataAppearanceTargets=new Map([[node,item(node)],[detached,item(detached)]]);
    const results={isConnected:true,closest:()=>true};
    let resultSyncs=0;
    const state={responsiveObserver:ro(),responsiveObserverTarget:target,linkedBookResultObserver:ro(),
        linkedBookResultContainer:results,workspace:{entries:{querySelectorAll:()=>[open,closed]}}};
    let nativeSelect = null;
    const context={state,document:{getElementById:id=>id==='world_editor_select'?nativeSelect:null},metadataAppearanceObserver:ro(),metadataAppearanceTargets,nativeConnectionFilterLists,
        unobserveMetadataAppearance:view=>unobserved.push(view),syncConnectedWorldOptions:()=>resultSyncs++};
    const resultObserver=state.linkedBookResultObserver;
    bind('pauseEditorVisualObservers',context)();
    assert.equal(disconnects,3);assert.deepEqual(paused,[open,closed]);assert.equal(state.linkedBookResultObserver,resultObserver);
    bind('resumeEditorVisualObservers',context)();
    assert.equal(resultSyncs,1);assert.deepEqual(observed,[results,target,node]);assert.deepEqual(resumed,[open]);assert.deepEqual(unobserved,[metadataAppearanceTargets.get(detached).view]);
    results.isConnected=false;bind('pauseEditorVisualObservers',context)();bind('resumeEditorVisualObservers',context)();
    assert.equal(state.linkedBookResultObserver,null);assert.equal(resultSyncs,1);
    nativeSelect={classList:{contains:()=>true}};
    bind('resumeEditorVisualObservers',context)();
    assert.equal(resultSyncs,1,'closed Select2 is not refreshed');
    nativeSelect={classList:{contains:()=>false}};
    bind('resumeEditorVisualObservers',context)();
    assert.equal(resultSyncs,2,'native picker refreshes once on resume');
});
test('reopening same book preserves completed rows; opening watchdog never unlocks a real book switch',()=>{
    const state={managerMode:'standard',currentBook:'A'};
    let masks=[], enhancements=0, timeout, rows=[{ready:true},{ready:false}];
    const delay=Number(source.match(/const WORLD_DRAWER_REVEAL_FALLBACK_MS = (\d+);/)[1]);
    assert.equal(delay,1200);
    const run=bind('beginWorldDrawerOpenLoading',{
        state,currentBookName:()=>'A',renderedEntries:()=>rows,isEntryHeaderReadyForReveal:row=>row.ready,
        setBookSwitchLoading:value=>masks.push(value),scheduleEnhance:()=>enhancements++,
        setTimeout:(fn,ms)=>{assert.equal(ms,delay);timeout=fn;return 1;},clearTimeout(){},
        WORLD_DRAWER_REVEAL_FALLBACK_MS:delay,resumeDeferredTokenSummary(){}
    });
    run();assert.deepEqual(masks,[false]);assert.equal(enhancements,1);assert.equal(timeout,undefined);
    rows=[{ready:false}];run();assert.equal(masks.at(-1),true);timeout();assert.equal(masks.at(-1),false);
    state.bookSwitch={book:'A',ready:false};run();assert.equal(masks.at(-1),true);const before=masks.length;timeout();assert.equal(masks.length,before);
});
