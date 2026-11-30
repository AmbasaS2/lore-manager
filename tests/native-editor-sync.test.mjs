import test from 'node:test';
import assert from 'node:assert/strict';
import { selectedNativeWorld, rebindNativeWorldAfterWrite } from '../native-editor-sync.js';
import { createVerifiedWorldSaver, sameLorebook } from '../verified-world-save.js';

test('native selection uses exact indexed name; placeholder never selects book zero', () => {
    const document = { getElementById: () => ({value:''}) };
    assert.equal(selectedNativeWorld(document,['Book']),null);
    document.getElementById = () => ({value:'0'});
    assert.equal(selectedNativeWorld(document,['Book']), 'Book');
});
test('fresh native closure survives deletion, shelf edit, ordering and subsequent native save', async () => {
    for (const mode of ['delete','content','order']) {
        let disk = {entries:{1:{uid:1,content:'old',displayIndex:0},2:{uid:2,content:'other',displayIndex:1}},stlo:{budget:700}};
        const cache = new Map([['Book',structuredClone(disk)]]);
        let nativeEditor = structuredClone(disk), rebinds = 0, selected = 'Book';
        const save = async (name,data) => { cache.set(name,structuredClone(data));disk=structuredClone(data); };
        const rebind = (book,persisted) => rebindNativeWorldAfterWrite(book,persisted,{
            cache, selectedBook:()=>selected,equal:sameLorebook,
            showEditor:async name=>{nativeEditor=structuredClone(cache.get(name));rebinds++;}
        });
        const saver=createVerifiedWorldSaver({read:async()=>structuredClone(disk),list:async()=>['Book'],load:async name=>structuredClone(cache.get(name)),cache,save,onCommitted:rebind});
        const baseline=await saver.prepare('Book'), next=structuredClone(baseline);
        if(mode==='delete')delete next.entries[1];
        if(mode==='content')next.entries[1].content='new';
        if(mode==='order')next.entries[1].displayIndex=7;
        await saver.commit('Book',next,baseline);
        assert.equal(rebinds,1);
        // A later native handler saves the entire closure, just like ST 1.19.1.
        nativeEditor.entries[2].content='native edit';
        await save('Book',nativeEditor);
        assert.deepEqual(disk,{...next,entries:{...next.entries,2:{...next.entries[2],content:'native edit'}}});
        assert.equal(disk.stlo.budget,700);
    }
});
test('unselected book and newer native cache are never rebound or overwritten', async () => {
    let selected='Other',calls=0;
    const persisted={entries:{0:{content:'saved'}}},cache=new Map([['Book',structuredClone(persisted)]]);
    const opts={cache,selectedBook:()=>selected,showEditor:async()=>{calls++},equal:sameLorebook};
    assert.equal(await rebindNativeWorldAfterWrite('Book',persisted,opts),false);
    selected='Book';cache.get('Book').entries[0].content='newer native';
    await assert.rejects(rebindNativeWorldAfterWrite('Book',persisted,opts),/changed while saving/);
    assert.equal(calls,0);
    assert.equal(cache.get('Book').entries[0].content,'newer native');
});
