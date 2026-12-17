import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createVerifiedWorldSaver, sameLorebook } from '../verified-world-save.js';

const source = readFileSync(new URL('../index.js', import.meta.url), 'utf8');
const start = source.indexOf('function applyLibraryInjectionMode(');
const end = source.indexOf('// Titles are metadata', start);
const code = source.slice(start, end);
function harness() {
    const data = {
        entries: {0: {uid:0, comment:'Memory', content:'Body', stmemorybooks:true, STMB_sourceRanges:[[2,5]],
            STMB_slothSceneRecallApplied:'keyword', constant:false, vectorized:false, disable:false,
            key:['old'], keysecondary:['other'], position:1, role:0, probability:75, useProbability:true,
            characterFilter:{names:['Jane'],tags:[],isExclude:false}, group:'A', unknown:{keep:1}},
            1:{uid:1,comment:'Other',content:'other'}},
        originalData: {entries:[{uid:0, content:'Body', keys:['old'], secondary_keys:['other'],
            position:'after_char', extensions:{position:1, probability:75}, character_filter:{names:['Jane'],tags:[],isExclude:false}}]},
    };
    let disk = structuredClone(data), writes = 0;
    const cache = new Map([['B',structuredClone(data)]]);
    const verifiedWorldSaver = createVerifiedWorldSaver({
        read:async()=>structuredClone(disk), list:async()=>['B'], load:async()=>structuredClone(cache.get('B')),
        save:async(book,next)=>{writes++;disk=JSON.parse(JSON.stringify(next));cache.set(book,structuredClone(disk));}, cache,
    });
    function setWIOriginalDataValue(book,uid,path,value) {
        let item=book.originalData.entries.find(x=>x.uid===uid);
        if (!item) return;
        const keys=path.split('.');
        for (const key of keys.slice(0,-1)) item=item[key]??={};
        item[keys.at(-1)]=structuredClone(value);
    }
    const api = new Function('verifiedWorldSaver','setWIOriginalDataValue','sameLorebook',`
        const world_info_position={atDepth:4};
        const withLibraryEditSync=(_,__,task)=>task();
        const withSlothLorebookWriteLane=(_,task)=>task();
        const matchesInjectionEntry=sameLorebook, matchesInjectionCache=sameLorebook;
        const findLibraryEntry=(data,uid)=>data.entries[uid];
        ${code}
        return {saveLibraryLoreSettings};
    `)(verifiedWorldSaver,setWIOriginalDataValue,sameLorebook);
    return {data, api, disk:()=>disk, writes:()=>writes, cache, external:fn=>fn(disk)};
}
test('verified lore settings write exact native fields, preserve memory provenance, translations and other entries', async()=>{
    const h=harness();
    const next=await h.api.saveLibraryLoreSettings('B',h.data.entries[0],{
        mode:'vectorized', key:['new','/a{1,2}/'], position:4, depth:7, role:2,
        useProbability:false, group:'B', groupWeight:80, sticky:5, delay:1, cooldown:4,
        characterFilter:{names:[],tags:[],isExclude:false}, triggers:['normal','continue'],
    });
    assert.equal(h.writes(),1);
    const e=next.entries[0], original=next.originalData.entries[0];
    assert.deepEqual(e.STMB_sourceRanges,h.data.entries[0].STMB_sourceRanges);
    assert.equal(e.STMB_slothSceneRecallOverride,'vector');
    assert.equal(e.content,'Body');assert.deepEqual(e.keysecondary,['other']);
    assert.deepEqual(e.unknown,{keep:1});assert.deepEqual(next.entries[1],h.data.entries[1]);
    assert.equal(e.probability,null);assert.equal(e.useProbability,false);
    assert.equal(original.extensions.probability,null);assert.equal(original.extensions.useProbability,false);
    assert.equal(original.extensions.position,4);assert.equal(original.extensions.role,2);
    assert.equal(original.extensions.group,'B');assert.deepEqual(original.keys,['new','/a{1,2}/']);
    assert.equal('characterFilter' in e,false);assert.equal('character_filter' in original,false);
    assert.deepEqual(h.disk(),next);
});
test('external changes, archival and forbidden source changes never reach a save', async()=>{
    for (const type of ['external','archive','source']) {
        const h=harness();
        if(type==='external') h.external(disk=>{disk.entries[0].key=['external'];});
        if(type==='archive') {h.data.entries[0].STMB_slothSceneMergedInto=3;h.external(disk=>{disk.entries[0].STMB_slothSceneMergedInto=3;});h.cache.set('B',structuredClone(h.disk()));}
        const patch=type==='source'?{content:'bad'}:{group:'B'};
        await assert.rejects(h.api.saveLibraryLoreSettings('B',h.data.entries[0],patch));
        assert.equal(h.writes(),0);
    }
});

test('typed targets round trip into the native book and original data, including late edits', async()=>{
    const h=harness(), rules=[
        {type:'character',name:'Jane',state:'oneOf'},
        {type:'tag',name:'id1',state:'required'},
        {type:'persona',name:'Jane',state:'excluded'},
    ];
    await h.api.saveLibraryLoreSettings('B',h.data.entries[0],{characterFilter:rules});
    assert.deepEqual(h.disk().entries[0].characterFilter,rules);
    assert.deepEqual(h.disk().originalData.entries[0].character_filter,rules);
    const before=structuredClone(h.disk().entries[0]);
    h.external(d=>d.entries[0].characterFilter[1].state='excluded');
    await assert.rejects(h.api.saveLibraryLoreSettings('B',before,{characterFilter:[]}));
    assert.equal(h.writes(),1);
});
