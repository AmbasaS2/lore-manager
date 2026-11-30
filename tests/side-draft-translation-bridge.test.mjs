import test from 'node:test';
import assert from 'node:assert/strict';
import { createSideDraftTranslationBridge } from '../side-draft-translation-bridge.js';

const pair = { sourceLanguage: 'English', translationLanguage: 'Korean' };
function fixture() {
    const state = { record: null, pair: null, content: 'draft', translations: 0, writes: 0, flushes: 0 };
    const bridge = createSideDraftTranslationBridge({
        canTranslate: () => true, ensureBook: async () => {},
        getPair: () => pair, getDefaultPair: () => pair,
        snapshot: () => ({ record: state.record, pair: state.pair }),
        translate: async (source, language) => { state.translations++; assert.equal(language, 'Korean'); return 'translated '+source; },
        withWriteLane: async (book, task) => { assert.equal(book, 'Nexus'); await task(); },
        readBook: async () => ({entries: {'7': {uid: 7, content: state.content}}}),
        writeRecord: (book, uid, source, text, languagePair) => {
            state.writes++; assert.equal(uid, '7'); assert.equal(source, 'draft'); assert.equal(text, 'translated draft'); assert.deepEqual(languagePair, pair);
        },
        flushBook: async () => { state.flushes++; },
    });
    return {state, bridge};
}
test('preview only translates; approved source is written once without retranslating', async () => {
    const {state, bridge} = fixture();
    const preview = await bridge.preview({book:'Nexus', uid:7, source:'draft'});
    assert.equal(preview.text, 'translated draft');
    assert.equal(state.writes, 0);
    await bridge.save({book:'Nexus', uid:7, source:'draft', preview});
    assert.deepEqual([state.translations, state.writes, state.flushes], [1,1,1]);
    await assert.rejects(bridge.save({book:'Nexus', uid:7, source:'draft', preview}));
});
test('new entries use the actual newly assigned UID; an old record is never overwritten', async () => {
    const {state, bridge} = fixture();
    const preview = await bridge.preview({book:'Nexus', source:'draft'});
    state.record = {text:'previous'};
    await assert.rejects(bridge.save({book:'Nexus', uid:7, created:true, source:'draft', preview}), /already exists/);
    assert.equal(state.writes, 0);
    state.record = null;
    await bridge.save({book:'Nexus', uid:7, created:true, source:'draft', preview});
    assert.equal(state.writes,1);
});
test('changed original, concurrent translation, wrong book or UID, and cancellation never write', async () => {
    const {state, bridge} = fixture();
    const preview = await bridge.preview({book:'Nexus', uid:7, source:'draft'});
    await assert.rejects(bridge.save({book:'Other', uid:7, source:'draft', preview}));
    await assert.rejects(bridge.save({book:'Nexus', uid:8, source:'draft', preview}));
    await assert.rejects(bridge.save({book:'Nexus', uid:7, source:'edited', preview}));
    state.content='edited';
    await assert.rejects(bridge.save({book:'Nexus', uid:7, source:'draft', preview}), /source changed/);
    state.content='draft'; state.record={text:'edited elsewhere'};
    await assert.rejects(bridge.save({book:'Nexus', uid:7, source:'draft', preview}), /during review/);
    const controller=new AbortController(); controller.abort();
    await assert.rejects(bridge.preview({book:'Nexus', uid:7, source:'draft', signal:controller.signal}));
    assert.equal(state.writes,0); assert.equal(state.translations,1);
});
