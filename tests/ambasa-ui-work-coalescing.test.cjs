const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

function verify(source, assert, test) {
    function bind(name, context) {
        const match = source.match(new RegExp('^function ' + name + '\\([^]*?^}', 'm'));
        assert.ok(match, name);
        return new Function(...Object.keys(context), match[0] + '\nreturn ' + name)(...Object.values(context));
    }
    test('native filter click emits both save events but renders only once; external updates still sync', () => {
        class Element {
            constructor() { this.children = []; this.dataset = {}; this.listeners = {}; this.classList = {add(){},contains(){return false;}}; }
            setAttribute(){}
            append(...children){this.children.push(...children);}
            replaceChildren(){this.children=[];}
            addEventListener(name, fn){this.listeners[name]=fn;}
            querySelectorAll(){return this.children.flatMap(c => c instanceof Input ? [c] : c.querySelectorAll());}
        }
        class Input extends Element {}
        const select = new Element(), native = [{value:'a',text:'A',selected:false},{value:'b',text:'B',selected:false}];
        select.name = 'characterFilter';
        Object.defineProperty(select,'options',{get(){reads++;return native;}});
        let reads=0, list, observer, events=[];
        select.insertAdjacentElement=(_where,element)=>{list=element;};
        let eventHandler;
        function jq() {
            return {on(_names,fn){eventHandler=fn;},trigger(name){events.push(name); if(name==='change')native[1].selected=true; eventHandler();return this;}};
        }
        const state={editorUiSuspended:false};
        const nativeConnectionFilterLists=new WeakMap();
        let observations=0, disconnections=0;
        const fn=bind('useNativeConnectionFilterLists',{
            state, document:{createElement:tag=>tag==='input'?new Input():new Element()},
            jQuery:jq, uiText:x=>x, HTMLInputElement:Input, nativeConnectionFilterLists,
            MutationObserver:class {constructor(cb){observer=cb;}observe(){observations++;}disconnect(){disconnections++;}}
        });
        fn({querySelectorAll:selector=>selector.includes('select[multiple]')?[select]:[]});
        const inputs=list.querySelectorAll('input');
        reads=0;inputs[0].checked=true;list.listeners.change({target:inputs[0]});
        assert.deepEqual(events,['input','change']);
        assert.equal(reads,2); // one native option lookup, one full option snapshot
        assert.equal(native[0].selected,true);
        assert.equal(inputs[1].checked,true); // reflects native synchronous handlers
        native[0].selected=false;eventHandler();assert.equal(inputs[0].checked,false);
        native[1].selected=false;observer([{type:'childList'}]);assert.equal(inputs[1].checked,false);
        const record=nativeConnectionFilterLists.get(select);
        state.editorUiSuspended=true;record.pause();record.pause();
        assert.equal(disconnections,1);
        reads=0;native[1].selected=true;observer([{type:'childList'}]);eventHandler();
        assert.equal(reads,0);
        state.editorUiSuspended=false;record.resume();record.resume();
        assert.equal(observations,2);
        assert.equal(inputs[1].checked,true);
    });
    test('hidden row observer skips repeat inspection, except during a book switch', () => {
        const state={editorUiSuspended:true,deferredEditorEnhance:true,deferredEntryRecheck:true,navigatorDirty:true};
        let callback, inspections=0;
        class Element {addEventListener(){} matches(){return true;}}
        const entries=new Element();
        const fn=bind('bindWorkspaceEntries',{state,Element,unbindWorkspaceEntries(){},
            handleWorkspaceEntryInput(){},handleWorkspaceEntryClick(){},bindFoldyFolderDeleteDrawerGuards(){},
            isFoldyLinkedMode(){inspections++;return false;},
            MutationObserver:class{constructor(cb){callback=cb;}observe(){}},
            jQuery(){return {off(){return this;},on(){return this;}};}
        });
        fn(entries);
        const changes=[{target:entries,addedNodes:[new Element()],removedNodes:[]}];
        for(let i=0;i<100;i++)callback(changes);
        assert.equal(inspections,0);
        state.bookSwitch={ready:false,domMutationVersion:0,readyCandidate:{}};
        callback(changes);
        assert.equal(inspections,1);
        assert.equal(state.bookSwitch.domMutationObserved,true);
        assert.equal(state.bookSwitch.domMutationVersion,1);
        assert.equal(state.bookSwitch.readyCandidate,null);
        state.bookSwitch=null;state.deferredEditorEnhance=false;callback(changes);
        assert.equal(state.deferredEditorEnhance,true);
        assert.equal(inspections,2);
    });
    test('hidden popup observer skips repeated work after a repair is queued', () => {
        let callback;
        const state={editorUiSuspended:true,deferredEditorEnhance:true};
        const popup={parentElement:null};
        const fn=bind('bindWorkspacePopupObserver',{state,document:{getElementById:()=>null},
            MutationObserver:class{constructor(cb){callback=cb;}observe(){}}
        });
        fn(popup);
        callback({some(){throw Error('unexpected repeated inspection');}});
        state.deferredEditorEnhance=false;
        callback([{type:'childList',target:popup}]);
        assert.equal(state.deferredEditorEnhance,true);
    });
    test('connected book host event bursts and option mutations share one deferred sync', () => {
        const jobs=[],events={},select={dataset:{},addEventListener(){}};
        let syncs=0,observer,visibleShelf=false,shelfRefreshes=0;
        const state={editorUiSuspended:false};
        const standaloneLibrary={isShelfVisible:()=>visibleShelf,refreshShelfContext(){shelfRefreshes++;}};
        const fn=bind('bindConnectedWorldFilter',{state,standaloneLibrary,document:{getElementById:()=>select},
            syncConnectedWorldOptions(){syncs++;},jQuery(){return {on(){}};},
            MutationObserver:class{constructor(cb){observer=cb;}observe(){}},
            event_types:{CHAT_CHANGED:'chat',CHARACTER_SELECTED:'character',WORLDINFO_SETTINGS_UPDATED:'world'},
            eventSource:{on(name,cb){events[name]=cb;}},queueMicrotask:fn=>jobs.push(fn)
        });
        fn();assert.equal(syncs,1);
        events.chat();events.character();events.world();observer();
        assert.equal(jobs.length,1);assert.equal(syncs,1);
        jobs.shift()();assert.equal(syncs,2);
        events.chat();jobs.shift()();assert.equal(syncs,3);
        state.editorUiSuspended=true;
        events.chat();events.character();events.world();observer();
        assert.equal(jobs.length,0,'hidden shelf and editor schedule no scans');
        visibleShelf=true;
        events.chat();events.character();observer();
        assert.equal(jobs.length,1);
        jobs.shift()();
        assert.equal(syncs,3,'showing the shelf does not scan the hidden native select');
        assert.equal(shelfRefreshes,1);
    });
}

verify(readFileSync(join(__dirname, '../index.js'), 'utf8'), assert, test);

test('translation updates coalesce while minimized or editing, including concurrent native updates', () => {
    const source = readFileSync(join(__dirname, '../library-shelf.js'), 'utf8');
    const definitions = ['refreshTranslations', 'flushPendingExternalWorldUpdate', 'queuePendingExternalWorldUpdate', 'updateLibraryWindowTitle', 'renderBook'].map(name => {
        const match = source.match(new RegExp('^    function ' + name + '\\([^]*?^    }', 'm'));
        assert.ok(match, name);
        return match[0];
    });
    const api = new Function('stats', `
        let minimized=true, edit=null, saving=false, coverEditor=null, currentBook='A', currentData={},
            pendingExternalWorldUpdate=null, pendingExternalWorldFlush=false,
            pendingTranslationRefresh=null, readerSearchOpen=false, readingNodes=[];
        const jobs=[];
        const pauseReadingPosition=()=>{}, closeReaderTools=()=>{};
        const isOpen=()=>true, invalidateTranslationSearch=()=>stats.invalidations++,
            queueMicrotask=job=>jobs.push(job), onExternalWorldUpdate=()=>renderBook(),
            getType=()=> 'general', overlay={querySelector(sel){
                return sel==='.slb-library-body'?{dataset:{},replaceChildren(){stats.renders++},querySelector(){return null;}}:null;
            }}, filtered=()=>[], prepareReaderPage=body=>{body.replaceChildren();return {append(){}}}, updateBookHeader=()=>{}, element=()=>({}), doc={}, uiText=x=>x;
        ` + definitions.join('\n') + `
        return {
            refresh:refreshTranslations,
            restore(){minimized=false;flushPendingExternalWorldUpdate();},
            minimize(){minimized=true;},
            queue:queuePendingExternalWorldUpdate,
            world(){pendingExternalWorldUpdate={book:'A',data:{}};},
            edit(v){edit=v?{}:null;},
            saving(v){saving=v;},
            drain(){while(jobs.length)jobs.shift()();},
            get pending(){return pendingTranslationRefresh;},
            get queued(){return jobs.length;}
        };
    `);
    const stats={renders:0,invalidations:0};
    const reader=api(stats);
    for(let i=0;i<10;i++)reader.refresh('A');
    assert.equal(stats.renders,0);
    assert.equal(stats.invalidations,10);
    assert.equal(reader.queued,0);
    reader.restore();
    assert.equal(stats.renders,1);
    assert.equal(reader.pending,null);
    reader.minimize();
    reader.refresh('A');
    reader.world();
    reader.restore();
    assert.equal(stats.renders,2);
    reader.edit(true);
    reader.refresh('A');
    assert.equal(stats.renders,2);
    reader.edit(false);
    reader.queue();reader.queue();
    assert.equal(reader.queued,1);
    reader.drain();
    assert.equal(stats.renders,3);
    reader.saving(true);
    reader.refresh('A');
    reader.queue();reader.drain();
    assert.equal(stats.renders,3);
    reader.saving(false);
    reader.queue();reader.drain();
    assert.equal(stats.renders,4);
    reader.refresh('B');
    assert.equal(stats.renders,4);
    assert.equal(reader.pending,null);
    reader.refresh('A');
    assert.equal(stats.renders,5);
});
