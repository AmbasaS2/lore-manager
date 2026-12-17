const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const css=readFileSync(join(__dirname,'../library-shelf.css'),'utf8');
const library=require('./library-fixture-script.cjs').libraryFixtureScript();

async function contrast(locator){
    return locator.evaluate(el=>{
        const rgb=s=>(s.match(/[\d.]+/g)||[]).map(Number);
        const blend=(front,back,alpha=front[3]??1)=>front.slice(0,3).map((v,i)=>v*alpha+back[i]*(1-alpha));
        const lum=c=>c.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
        let layers=[],opacity=1,bg=[255,255,255];
        for(let n=el;n;n=n.parentElement){
            const s=getComputedStyle(n),c=rgb(s.backgroundColor);
            opacity*=Number(s.opacity);
            if((c[3]??1)>0){layers.push(c);if((c[3]??1)===1)break;}
        }
        for(const c of layers.reverse())bg=blend(c,bg);
        const fg=blend(rgb(getComputedStyle(el).color),bg,opacity),x=lum(fg),y=lum(bg);
        return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
    });
}

test('four shelf themes and every reader use legible theme colors and the same small favorite glyph',async()=>{
    const browser=await chromium.launch({headless:true});
    try {
        for(const width of [360,820])for(const theme of ['mac','blackberry','ebook','antique']){
            const page=await browser.newPage({viewport:{width,height:900}});
            try {
                await page.setContent('<!doctype html><html><body></body></html>');
                await page.addStyleTag({content:css});
                await page.addScriptTag({content:library});
                await page.evaluate(theme=>{
                    const types=['general','memory','world','people'];
                    const books=Array.from({length:32},(_,i)=>types[i%4]+' Lore '+String(i).padStart(2,'0'));
                    const typeMap=Object.fromEntries(books.map((b,i)=>[b,types[i%4]]));
                    const entries=Object.fromEntries(Array.from({length:24},(_,i)=>[i,{uid:i,displayIndex:i,comment:'Entry '+i,content:'Original text '+i,key:['tag','book']}]));
                    let favorites=[];
                    window.favoriteSaves=0;
                    window.lib=window.createStandaloneLibrary({
                        document,listBooks:()=>books,linkedBooks:()=>new Set(books),getType:b=>typeMap[b],getTypeMap:()=>typeMap,
                        getTheme:()=>theme,getLinkedOnly:()=>false,getListPageSize:()=>5,getShelfRows:()=>2,
                        getFavorites:()=>favorites,setFavorites:async next=>{favorites=next;window.favoriteSaves++;},
                        loadBook:async()=>({entries}),loadTranslations:async()=>{},
                        translationFor:(_book,e)=>({text:'Translated '+e.uid,stale:false,pair:{sourceLanguage:'English',translationLanguage:'Korean'}}),
                        getTags:()=>[],getTagMap:()=>({}),setTags:async()=>{},notify:()=>{},
                    });
                    window.lib.open();
                },theme);
                const msg=width+' '+theme;
                assert.equal(await page.locator('.slb-library-shelf-name,.slb-library-finder-titlebar').count(),0,msg);
                const more=page.locator('.slb-library-shelf-more');
                const palette=loc=>loc.evaluate(e=>{const c=getComputedStyle(e);return [c.color,c.backgroundColor,c.borderColor]});
                assert.deepEqual(await palette(more),await palette(page.locator('#slb-library-shelf-tag-select')),msg+' More uses shelf palette');
                assert.ok(await contrast(more)>=4.5,msg+' More contrast');
                assert.ok(await contrast(page.locator('.slb-library-shelf-summary > span'))>=4.5,msg+' shelf count');
                await more.hover();
                assert.ok(await contrast(more)>=4.5,msg+' hover contrast');
                await page.mouse.move(0,0);
                if(theme==='antique'){
                    const spines=page.locator('.slb-library-book-spine.slb-library-spine-type-general');
                    assert.ok(await spines.count()>0);
                    const colors=await spines.evaluateAll(nodes=>nodes.map(e=>[getComputedStyle(e).getPropertyValue('--ll-spine-color').trim(),getComputedStyle(e).getPropertyValue('--ll-spine-ink').trim()]));
                    assert.ok(colors.every(([bg,fg])=>['#63473c','#4b5458','#655339'].includes(bg)&&['#f3e5cf','#f3e9d8','#f6e8d1'].includes(fg)),JSON.stringify(colors));
                }
                const size=await page.locator('.slb-library-scope-favorite .fa-star').evaluate(e=>getComputedStyle(e).fontSize);
                assert.equal(size,'14px');
                for(const type of ['general','memory','world','people']){
                    const label=msg+'/'+type;
                    await page.locator('[data-action="select-book"][data-book^="'+type+'"]').first().click();
                    await page.waitForSelector('.slb-library-reader-frame');
                    const star=page.locator('.slb-library-heading-star');
                    const icon=star.locator('.fa-solid.fa-star');
                    assert.equal(await icon.evaluate(e=>getComputedStyle(e).fontSize),size,label);
                    assert.equal(await icon.evaluate(e=>getComputedStyle(e).webkitTextStrokeWidth),'1px',label);
                    const glyph=await icon.elementHandle();
                    await star.click();
                    await page.waitForFunction(()=>document.querySelector('.slb-library-heading-star')?.getAttribute('aria-pressed')==='true');
                    assert.equal(await icon.evaluate(e=>getComputedStyle(e).webkitTextStrokeWidth),'0px',label);
                    assert.ok(await glyph.evaluate(e=>e.isConnected),label+' same icon node');
                    await star.click();
                    await page.waitForFunction(()=>document.querySelector('.slb-library-heading-star')?.getAttribute('aria-pressed')==='false');
                    if(type==='people'||type==='general') await page.locator('[data-action="entry"]').first().click();
                    await page.waitForSelector('.slb-library-detail');
                    for(const selector of ['.slb-library-language-mark','.slb-library-keyword-chip','.slb-library-entry-stepper > span','[data-action="catalog-back"]']){
                        const target=page.locator(selector).first();
                        if(await target.isVisible())assert.ok(await contrast(target)>=4.5,label+' '+selector+' '+await contrast(target));
                    }
                    const jump=page.locator('.slb-library-page-jump').first();
                    if(await jump.isVisible()){
                        // A host skin may set small-text color globally; the pager owns its own ink.
                        const rule=await page.addStyleTag({content:'small {color:rgb(16,16,16)!important}'});
                        const number=jump.locator('small');
                        assert.ok(await contrast(number)>=4.5,label+' pager '+await contrast(number));
                        await jump.hover();
                        assert.ok(await contrast(number)>=4.5,label+' pager hover '+await contrast(number));
                        await jump.click();
                        const editor=page.locator('.slb-library-page-jump-editor:not([hidden])').first();
                        assert.ok(await contrast(editor.locator('small'))>=4.5,label+' page editor count');
                        const input=editor.locator('input');
                        await input.fill('2');await input.press('Enter');
                        await page.waitForFunction(()=>[...document.querySelectorAll('.slb-library-page-jump')].some(e=>e.dataset.page==='2'));
                        await rule.evaluate(e=>e.remove());
                    }
                    await page.locator('[data-action="books"]').first().click();
                    await page.waitForSelector('.slb-library-shelf-toolbar');
                }
                assert.equal(await page.evaluate(()=>window.favoriteSaves),8,msg);
            }finally{await page.close();}
        }
    }finally{await browser.close();}
});

test('entry tools use readable ink in all six reader formats; favorites can be hidden and restored without erasing them',async()=>{
    const browser=await chromium.launch({headless:true});
    try {
        for(const theme of ['mac','blackberry','ebook','antique']){
            const page=await browser.newPage({viewport:{width:360,height:780}});
            try{
                await page.setContent('<!doctype html><html><body></body></html>');
                await page.addStyleTag({content:css});
                await page.addScriptTag({content:library});
                await page.evaluate(theme=>{
                    const books=['general','memory','world','people'];
                    const entries=Object.fromEntries(Array.from({length:7},(_,i)=>[i,{uid:i,displayIndex:i,comment:'Record '+i,content:'**Scene**\nExample entry '+i,key:['tag']}]));
                    const prefs=window.prefs={mode:'page',favorites:['world'],enabled:true};
                    window.lib=window.createStandaloneLibrary({document,listBooks:()=>books,linkedBooks:()=>new Set(books),
                        getType:b=>b,getTheme:()=>theme,getLinkedOnly:()=>false,getListPageSize:()=>5,
                        getMemoryView:()=>prefs.mode,setMemoryView:async mode=>prefs.mode=mode,
                        getFavoritesEnabled:()=>prefs.enabled,setFavoritesEnabled:async enabled=>{prefs.enabled=enabled;},
                        getFavorites:()=>prefs.favorites,setFavorites:async next=>prefs.favorites=next,
                        loadBook:async()=>({entries}),loadTranslations:async()=>{},translationFor:()=>({}),notify:()=>{}});
                    lib.open();
                },theme);
                const lang=page.locator('.slb-library-header-actions [data-action="book-language"]');
                assert.equal(await lang.isVisible(),false,theme);
                for(const [type,mode] of [['general','page'],['memory','page'],['memory','continuous'],['memory','timeline'],['world','page'],['people','page']]){
                    await page.evaluate(mode=>window.prefs.mode=mode,mode);
                    await page.locator('[data-action="select-book"][data-book="'+type+'"]').click();
                    await page.waitForSelector('.slb-library-reader-frame');
                    assert.ok(await lang.isVisible(),theme);
                    assert.ok(await lang.evaluate(e=>e.nextElementSibling.dataset.action==='minimize'),theme);
                    const star=page.locator('.slb-library-heading-star');
                    assert.ok(await star.evaluate(e=>e.nextElementSibling.classList.contains('slb-library-reader-book-title')),theme);
                    if(type==='general'||type==='people')await page.locator('[data-action="entry"]').first().click();
                    const more=page.locator('[data-action="more-tools"]').first();
                    await more.waitFor();
                    const glyph=more.locator('i');
                    assert.ok(await contrast(glyph)>=4.5,theme+'/'+type+'/'+mode+' ellipsis '+await contrast(glyph));
                    await more.hover();
                    assert.ok(await contrast(glyph)>=4.5,theme+'/'+type+'/'+mode+' hover');
                    await more.click();
                    const menu=page.locator('.slb-library-tools-popover:not([hidden])');
                    await menu.waitFor();
                    assert.ok(await contrast(menu.locator('button').first())>=4.5,theme+'/'+type+'/'+mode+' menu');
                    await more.click();
                    if(type==='world'){
                        await page.locator('[data-action="settings"]').click();
                        const check=page.locator('#slb-library-favorites-enabled');
                        assert.equal(await check.isChecked(),true,theme);
                        assert.equal(await page.locator('#slb-library-memory-view').count(),0,theme);
                        await check.uncheck();
                        await page.waitForFunction(()=>!prefs.enabled);
                        assert.equal(await star.isVisible(),false,theme);
                        assert.deepEqual(await page.evaluate(()=>prefs.favorites),['world'],theme);
                        await page.locator('[data-action="settings"]').click();
                    }
                    await page.locator('[data-action="books"]').first().click();
                    await page.waitForSelector('.slb-library-shelf-toolbar');
                    assert.equal(await lang.isVisible(),false,theme);
                    if(type==='world'){
                        assert.equal(await page.locator('.slb-library-scope-favorite').count(),0,theme);
                        await page.locator('[data-action="settings"]').click();
                        await page.locator('#slb-library-favorites-enabled').check();
                        await page.waitForSelector('.slb-library-scope-favorite');
                        await page.locator('[data-action="settings"]').click();
                        await page.locator('[data-action="select-book"][data-book="world"]').click();
                        await page.waitForSelector('.slb-library-reader-frame');
                        assert.equal(await page.locator('.slb-library-heading-star').getAttribute('aria-pressed'),'true',theme);
                        await page.locator('[data-action="books"]').first().click();
                        await page.waitForSelector('.slb-library-shelf-toolbar');
                    }
                }
            }finally{await page.close();}
        }
    }finally{await browser.close();}
});
