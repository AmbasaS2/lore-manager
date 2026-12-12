import test from 'node:test';
import assert from 'node:assert/strict';
import { libraryExcerpt, memoryTimelinePreview } from '../library-shelf.js';

test('list excerpts hide XML and nested macros, not ordinary comparisons', () => {
    const source = '<character_profile name="A > B" perspective="NPC">One {{random: a,{{user}}}} two</character_profile>';
    assert.equal(libraryExcerpt(source), 'One two');
    assert.equal(libraryExcerpt('<School_Event_Winter_Ball>개최 <!-- notes --> 장소 {{random:...'), '개최 장소');
    assert.equal(libraryExcerpt('1 < 2 > 0'), '1 < 2 > 0');
    assert.equal(libraryExcerpt('Before {{random:' + 'x'.repeat(20000)), 'Before');
    assert.equal(libraryExcerpt('🦥'.repeat(400)), '🦥'.repeat(240));
    const timeline = memoryTimelinePreview(source);
    assert.equal(timeline.body, source);
    assert.doesNotMatch(timeline.text, /random|NPC|profile/);
});
