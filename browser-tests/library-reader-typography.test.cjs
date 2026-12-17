const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const script=require('./library-fixture-script.cjs').libraryFixtureScript();
const css=readFileSync(join(__dirname,'../library-shelf.css'),'utf8');
test('four independent palettes highlight dialogue, style italics and show compact source-token metadata',async()=>{
 const browser=await chromium.launch({headless:true});
 try {
  const colors=new Set(), italics=new Set();
  for(const theme of ['mac','blackberry','ebook','antique']){
   const page=await browser.newPage({viewport:{width:390,height:760}});
   try {
    await page.setContent('<body style="--SmartThemeQuoteColor:red;--SmartThemeEmColor:yellow"></body>');
    await page.addStyleTag({content:css});await page.addScriptTag({content:script});
    await page.evaluate(async theme=>{
      const original='“Stay here,” she said. *Quietly.*';
      const data={entries:{0:{uid:0,comment:'Entry',content:original}}};
      window.tokens=[];
      window.lib=createStandaloneLibrary({document,listBooks:()=>['Book'],linkedBooks:()=>new Set(['Book']),
        loadBook:async()=>data,loadTranslations:async()=>{},translationFor:()=>({}),
        getType:()=> 'general',getTheme:()=>theme,getEntryTokenCount:async(book,entry)=>{tokens.push(entry.content);return 168},
        renderReadMarkdown:(el)=>{el.innerHTML='<p>“Stay here,” she said. <em>Quietly.</em></p>'},
        getWindowSize:()=>({width:360,height:640}),notify:()=>{}});
      lib.open();await lib.openEntry('Book','0');
    },theme);
    await page.waitForFunction(()=>document.querySelector('.slb-library-entry-meta')?.textContent==='토큰 168 · UID 0');
    const markup=await page.locator('.slb-library-detail').evaluate(el=>{
      const mark=el.querySelector('.slb-library-dialogue'),em=el.querySelector('em'),meta=el.querySelector('.slb-library-entry-meta');
      return {highlight:getComputedStyle(mark).backgroundColor,italic:getComputedStyle(em).color,meta:getComputedStyle(meta).whiteSpace,
        exact:mark.textContent,body:el.querySelector('.slb-library-prose').textContent,last:meta===el.lastElementChild};
    });
    assert.equal(markup.exact,'“Stay here,”');assert.equal(markup.body,'“Stay here,” she said. Quietly.');
    assert.equal(markup.meta,'nowrap');assert.ok(markup.last);assert.notEqual(markup.highlight,'rgba(0, 0, 0, 0)');
    colors.add(markup.highlight);italics.add(markup.italic);
    assert.deepEqual(await page.evaluate(()=>tokens),['“Stay here,” she said. *Quietly.*']);
    // Timing only the read-time transformation, not a full book render.
    if(theme==='mac')console.log('dialogue highlight 100 synthetic 2K-character bodies (ms)',await page.evaluate(()=>{
      const fixture='Some narration. “Quoted words with emphasis.” '.repeat(45);
      const start=performance.now();for(let i=0;i<100;i++){const el=document.createElement('p');el.textContent=fixture;highlightLibraryDialogue(el);}return +(performance.now()-start).toFixed(2);
    }));
   }finally{await page.close()}
  }
  assert.equal(colors.size,4);assert.equal(italics.size,4);
 }finally{await browser.close()}
});
