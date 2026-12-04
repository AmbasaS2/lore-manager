const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium, webkit, devices } = require('playwright');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const lib = readFileSync(join(__dirname,'../linked-books.js'),'utf8').replace(/^export /gm,'');
const runtime = readFileSync(join(__dirname,'../index.js'),'utf8');
const css = readFileSync(join(__dirname,'../style.css'),'utf8');
function prod(name) {
    const match = runtime.match(new RegExp('^function '+name+'\\([^]*?^}','m'));
    assert.ok(match,name);
    return match[0];
}
for (const [label, engine, device] of [
    ['iPhone WebKit', webkit, devices['iPhone 13']],
    ['Galaxy Chromium', chromium, devices['Galaxy S9+']],
]) {
    test(label + ': native filtered world picker preserves host selection, changes character and restores full list', async () => {
        const browser = await engine.launch({ headless: true });
        try {
            const page = await browser.newPage(device || { viewport:{width:390,height:844},isMobile:true,hasTouch:true });
            await page.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><div id="world_popup"><div style="display:flex;gap:6px"><button>Create</button><select id="world_editor_select"><option value="">Pick</option><option value="0" selected>Chatcity</option><option value="1">Core</option><option value="2">Memory</option><option value="3">Other character</option></select><button>Delete</button></div></div>');
            await page.addStyleTag({ content: css });
            await page.addScriptTag({ content: lib + '\n' + prod('connectedWorldFilter') + '\n' + prod('syncConnectedWorldOptions') + '\n' + [
                'const state={linkedNativePicker:null,extensionStopping:false};',
                'const settings={managerMode:"standard",showOnlyLinkedLorebooks:true};',
                'const world_names=["Chatcity","Core","Memory","Other character"];',
                'let linked=new Set(world_names.slice(0,3)); let changes=[]; let captures=0;',
                'const getSettings=()=>settings; const currentCharacterLinkedBooks=()=>linked;',
                'const renderConnectedWorldResults=()=>{}; const captureBookSwitchBoundary=()=>{captures++;return {captured:true}};',
                'const source=document.getElementById("world_editor_select");',
                'source.addEventListener("change",()=>changes.push(source.value));',
                'window.fixture={state,settings,setLinked:(v)=>{linked=v===null?null:new Set(v)},sync:syncConnectedWorldOptions,stats:()=>({value:source.value,changes,captures,canonical:[...source.options].map(o=>o.textContent)})};',
                'syncConnectedWorldOptions();',
            ].join('\n') });
            const source = page.locator('#world_editor_select');
            const picker = page.locator('.slb-native-world-picker');
            const options = async () => picker.locator('option').allTextContents();
            assert.equal(await picker.isVisible(),true);
            assert.equal(await source.isVisible(),false);
            assert.deepEqual(await options(),['Pick','Chatcity','Core','Memory']);
            assert.equal(await picker.inputValue(),'0');
            assert.equal(await picker.locator('option[hidden]').count(),0);
            assert.deepEqual(await source.locator('option').allTextContents(),['Pick','Chatcity','Core','Memory','Other character']);
            const dimensions = await picker.evaluate(el=>({left:el.getBoundingClientRect().left,right:el.getBoundingClientRect().right,viewport:innerWidth}));
            assert.ok(dimensions.left>=0 && dimensions.right<=dimensions.viewport,JSON.stringify(dimensions));
            await picker.selectOption('1');
            assert.deepEqual(await page.evaluate(()=>fixture.stats()),{value:'1',changes:['1'],captures:1,canonical:['Pick','Chatcity','Core','Memory','Other character']});
            await page.evaluate(()=>{ fixture.setLinked(['Other character']); fixture.sync(); });
            assert.deepEqual(await options(),['Pick','Other character']);
            assert.equal(await picker.inputValue(),'');
            assert.equal(await source.inputValue(),'1');
            await picker.selectOption('3');
            assert.deepEqual((await page.evaluate(()=>fixture.stats())).changes,['1','3']);
            await page.evaluate(()=>{ fixture.settings.showOnlyLinkedLorebooks=false; fixture.sync(); });
            assert.equal(await picker.count(),0);
            assert.equal(await source.isVisible(),true);
            assert.equal(await source.locator('option').count(),5);
            assert.equal(await source.inputValue(),'3');
            await page.evaluate(()=>{ fixture.settings.showOnlyLinkedLorebooks=true; fixture.setLinked(null); fixture.sync(); });
            assert.equal(await picker.count(),0);
            await page.evaluate(()=>{fixture.setLinked(['Chatcity']);fixture.sync();});
            assert.deepEqual(await options(),['Pick','Chatcity']);
            await page.evaluate(()=>{fixture.settings.managerMode='native';fixture.sync();});
            assert.equal(await picker.count(),0);
            assert.equal(await source.isVisible(),true);
        } finally { await browser.close(); }
    });
}
