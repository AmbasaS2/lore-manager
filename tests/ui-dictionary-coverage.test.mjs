import test from 'node:test';
import assert from 'node:assert/strict';
import { SETTINGS_UI } from '../ui-language-settings.js';
import { LIBRARY_UI } from '../ui-language-library.js';
import { EDITOR_UI } from '../ui-language-editor.js';
test('existing UI dictionaries contain five nonempty translations with preserved placeholders',()=>{
 for(const [key,values] of Object.entries({...SETTINGS_UI,...LIBRARY_UI,...EDITOR_UI})){
  assert.equal(values.length,5,key);
  const placeholders=value=>[...new Set(value.match(/\{\d+\}/g)||[])].sort();
  for(const value of values){assert.ok(value.trim(),key);assert.deepEqual(placeholders(value),placeholders(key),key);}
 }
});
