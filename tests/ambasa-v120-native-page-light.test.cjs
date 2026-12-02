const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {JSDOM}=require('jsdom');
const src=readFileSync(join(__dirname,'../index.js'),'utf8');
function production(name) {
    const fn=src.match(new RegExp('^function '+name+'\\([^]*?^}','m'));
    assert.ok(fn,name);return fn[0];
}
test('25/240 closed translated rows require no computed styles, keyword hydration, or editor layout reads',()=>{
    for (const n of [25,240]) {
        const dom=new JSDOM('<body>'+Array.from({length:n},(_,uid)=>
            '<div class="world_entry" data-uid="'+uid+'" data-slb-drawer-open="false"><div class="slb-title-field"><textarea name="comment">title</textarea></div><div class="world_entry_edit"><div class="slb-keyword-core-field"><textarea name="key">key</textarea></div></div></div>').join('')+'</body>');
        const document=dom.window.document;
        let settingsReads=0, sourcesReads=0, styleReads=0, pairReads=0;
        const translations=Object.fromEntries(Array.from({length:n},(_,uid)=>['B:'+uid,{language:'Korean',fields:{comment:{source:'title',text:'제목'},key:{source:'key',text:'키워드'}}}]));
        const settings={translations,hideOriginalWhenTranslated:true};
        const ctx={document,
            getUid:r=>r.dataset.uid,currentBookName:()=>'B',translationKey:(b,u)=>b+':'+u,
            getSettings:()=>{settingsReads++;return settings;},
            getEntryLanguagePair:(b,u,s)=>{assert.equal(s,settings);pairReads++;return {translationLanguage:'Korean'};},
            entryData:()=>({comment:'title'}),getEntryTranslationSources:()=>{sourcesReads++;return {comment:'title',key:'key'};},
            currentMetadataTranslation:(r,name,source)=>r?.fields?.[name]?.source===source?r.fields[name].text:'',
            createElement:(tag,cls)=>{const e=document.createElement(tag);e.className=cls;return e;},
            uiText:s=>s,jQuery:()=>({on(){}}),updateNavigatorEntry(){},
            unobserveMetadataAppearance(){},
            getComputedStyle(){styleReads++;throw Error('closed title must never read computed style');},
        };
        const run=new Function(...Object.keys(ctx),production('syncMetadataFieldAppearance')+'\n'+production('syncMetadataTranslations')+'\nreturn syncMetadataTranslations;')(...Object.values(ctx));
        try {
            document.querySelectorAll('.world_entry').forEach(row=>run(row));
            assert.equal(document.querySelectorAll('.slb-title-field .slb-field-translation').length,n);
            assert.equal(document.querySelectorAll('.slb-keyword-core-field .slb-field-translation').length,0);
            assert.equal(styleReads,0);
            assert.equal(sourcesReads,0);
            assert.equal(settingsReads,n);
            assert.equal(pairReads,n);
            assert.equal(Object.keys(translations).length,n);
            console.log('closed page '+n+' rows: '+styleReads+' style reads, '+sourcesReads+' full source scans, '+settingsReads+' settings reads');
        } finally {dom.window.close();}
    }
});
test('unrelated settings events do not request token recomputation',()=>{
    assert.match(production('bindEvents'),/isNativeLorebookMode\(\) \|\| !syncTokenCacheScope\(\)\) return;[\s\S]*?if \(state\.editorUiSuspended\) state\.deferredTokenSummary = true;/);
});
