import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeLoreLanguage,resolveConfiguredLorePair } from '../lore-language.js';
const src=readFileSync(new URL('../index.js',import.meta.url),'utf8');
const fn=name=>src.match(new RegExp('^(?:async )?function '+name+'\\([^]*?^}','m'))[0];
test('saved records win over global translation settings, without moving or rewriting data',()=>{
 const settings={defaultSourceLanguage:'English',defaultTranslationLanguage:'Chinese (Traditional)',entryLanguagePairs:{},translations:{}};
 const translationKey=(book,uid)=>book+'\\u241f'+uid;
 const key=translationKey('Book',1);
 settings.translations[key]={book:'Book',uid:'1',sourceLanguage:'English',language:'Korean',text:'기존 번역'};
 const before=JSON.stringify(settings.translations);
 const getPair=new Function('getSettings','translationKey','normalizeEntryLanguage','oppositeEntryLanguage','resolveConfiguredLorePair','getCurrentLocale',fn('getEntryLanguagePair')+';return getEntryLanguagePair;')(()=>settings,translationKey,normalizeLoreLanguage,x=>x==='Korean'?'English':'Korean',resolveConfiguredLorePair,()=> 'en');
 assert.deepEqual(getPair('Book',1),{sourceLanguage:'English',translationLanguage:'Korean'});
 assert.deepEqual(getPair('Book',2),{sourceLanguage:'English',translationLanguage:'Chinese (Traditional)'});
 settings.defaultTranslationLanguage='Japanese';
 assert.deepEqual(getPair('Book',1),{sourceLanguage:'English',translationLanguage:'Korean'});
 assert.deepEqual(getPair('Book',2),{sourceLanguage:'English',translationLanguage:'Japanese'});
 assert.equal(JSON.stringify(settings.translations),before);
});
test('language module and explicit setting refresh do not add observers or periodic tasks',()=>{
 const lang=readFileSync(new URL('../lore-language.js',import.meta.url),'utf8');
 assert.doesNotMatch(lang,/new (?:MutationObserver|ResizeObserver)|setInterval\(/);
 const refresh=fn('refreshUnassignedEntryLanguages');
 assert.doesNotMatch(refresh,/saveBookTranslations\(|saveTranslationRecord\(|scheduleEnhance\(|translateEntrySource\(|setInterval\(|new (?:MutationObserver|ResizeObserver)/);
});
