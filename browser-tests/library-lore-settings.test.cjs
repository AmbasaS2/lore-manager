const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const script = require('./library-fixture-script.cjs').libraryFixtureScript();
const css = readFileSync(join(__dirname, '..', 'library-shelf.css'), 'utf8');

test('compact activation settings edit only the selected entry, isolate Azure text shadows and keep draft across tabs', async () => {
    const browser = await chromium.launch({ headless: true });
    try {
        const scrollPalettes = new Map();
        for (const [width, theme, type] of [
            [360, 'mac', 'people'], [390, 'mac', 'world'], [360, 'blackberry', 'memory'],
            [390, 'ebook', 'general'], [800, 'antique', 'world'], [1280, 'mac', 'general'],
        ]) {
            const page = await browser.newPage({ viewport: { width, height: 800 } });
            page.setDefaultTimeout(5000);
            await page.setContent('<!doctype html><html><body><p id="host">Host</p></body></html>');
            // ST 1.19.1's universal rule and Azure's actual shadow values.
            await page.addStyleTag({ content: ':root{--shadowWidth:5;--SmartThemeShadowColor:rgba(0,0,0,1)} *{text-shadow:0px 0px calc(var(--shadowWidth)*1px) var(--SmartThemeShadowColor)} *{scrollbar-color:rgb(255,0,0) rgb(0,255,0)!important;scrollbar-width:auto!important} *::-webkit-scrollbar-thumb{background:red!important}' });
            await page.addStyleTag({ content: css });
            await page.addScriptTag({ content: script });
            await page.evaluate(async ({theme,type}) => {
                window.calls = [];
                window.data = { entries: {
                    0: { uid:0, comment:'First', content:'Original body', constant:false, key:['Alice', '/a{1,2}/'], keysecondary:['Bob'], position:1, order:100, group:'old', characterFilter:{ names:['missing'], tags:[], isExclude:false }, triggers:['normal'] },
                    1: { uid:1, comment:'Second', content:'Other', constant:true },
                }};
                window.reader = createStandaloneLibrary({
                    document, listBooks:()=>['Book'], linkedBooks:()=>new Set(['Book']),
                    loadBook:async()=>data, loadTranslations:async()=>{},
                    translationFor:()=>({key:'앨리스', keysecondary:'밥'}),
                    getType:()=>type, getTheme:()=>theme, getTags:()=>["Cody 🕷"], getTypeMap:()=>({Book:type}), getLinkedOnly:()=>true,
                    getLoreTargets:()=>({ names:[{value:'Jane',label:'Jane'}], tags:[{value:'tag1',label:'Tag 1'}] }),
                    saveLoreSettings:async(book,original,patch)=>{
                        calls.push({book,uid:original.uid,patch});
                        if(window.rejectSave) throw Error('Conflict');
                        data=structuredClone(data); Object.assign(data.entries[0],patch);
                        reader.onExternalWorldUpdate(book,data);
                        return data;
                    },
                });
                await reader.openEntry('Book',0);
            }, { theme,type });
            const menu = page.locator('[data-action="more-tools"][data-uid="0"]:visible').first();
            await menu.click();
            await page.locator('[data-action="lore-settings"][data-uid="0"]:visible').click();
            const dialog = page.locator('.slb-library-lore-dialog');
            await dialog.waitFor();
            const label = width+'/'+theme+'/'+type;
            const box = await dialog.boundingBox();
            assert.equal(await page.locator('.slb-library-nav-top .slb-library-breadcrumb').count(), 0);
            assert.equal(await page.locator('.slb-library-reader-book-tags .slb-library-book-meta').count(), 1);
            assert.ok(box.width <= 430 && box.x >= 0 && box.x + box.width <= width && box.y >= 0 && box.y + box.height <= 800,label+JSON.stringify(box));
            assert.equal(await page.locator('#host').evaluate(e=>getComputedStyle(e).textShadow),'rgb(0, 0, 0) 0px 0px 5px');
            for(const locator of [dialog.locator('h3'), page.locator('.slb-library-entry-title').first(), dialog.locator('[data-lore-field="key"]')])
                assert.equal(await locator.evaluate(e=>getComputedStyle(e).textShadow),'none',label);
            // A low-z-index modal can pass DOM geometry checks while the
            // sticky reader header actually paints over it. Test hit order.
            for (const selector of ['h3','[role="tab"]','[data-lore-field="position"]']) {
                const topmost = await dialog.locator(selector).first().evaluate(node => {
                    const rect = node.getBoundingClientRect();
                    return node.contains(document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2));
                });
                assert.equal(topmost,true,label+' '+selector+' is unobscured');
            }
            assert.equal(await dialog.locator('.slb-library-lore-translation').count(),2);
            assert.equal(await dialog.locator('[data-lore-field="key"]').inputValue(),'Alice\n/a{1,2}/');
            assert.equal(await dialog.locator('.slb-library-cover-save').isDisabled(),true);
            assert.equal(await dialog.locator('.slb-library-lore-tabs button').count(),3);
            const scrollbar = loc => loc.evaluate(e=>getComputedStyle(e).scrollbarColor);
            const outerColor = await scrollbar(page.locator('.slb-library-screen-scroll'));
            const editorColor = await scrollbar(dialog.locator('.slb-library-lore-scroll'));
            assert.equal(editorColor,outerColor,label+' outer and inner palettes match');
            assert.notEqual(outerColor,'rgb(255, 0, 0) rgb(0, 255, 0)',label);
            assert.equal(await scrollbar(page.locator('#host')),'rgb(255, 0, 0) rgb(0, 255, 0)',label+' host unchanged');
            scrollPalettes.set(theme,outerColor);
            assert.equal(await page.locator('.slb-library-reader-book-tags .slb-library-book-chips').count(),0);
            assert.equal(await page.locator('[data-action="book-tag-suggest"][aria-pressed="true"]').textContent(),'Cody 🕷');
            assert.equal(await page.locator('.slb-library-nav-top').textContent().then(s=>s.includes('Cody')),false,label);
            const guide = dialog.getByRole('button',{name:'사용 설명'});
            await guide.click();
            const help = page.getByRole('dialog',{name:'사용 설명'});
            assert.equal(await help.isVisible(),true);
            assert.equal(await help.locator('.slb-library-lore-help-section').count(),3);
            assert.equal(await help.locator('dt').count(),28,label);
            assert.equal(await help.locator('dt > i.fa-solid').count(),28,label);
            assert.equal(await help.locator('dd').first().evaluate(e=>getComputedStyle(e).whiteSpace),'pre-line',label);
            assert.match(await help.locator('dd').first().textContent(),/상시:.*\n키워드:/);
            assert.equal(await scrollbar(help.locator('.slb-library-lore-help-scroll')),outerColor,label);
            assert.equal(await help.getByRole('tab',{name:'발동 조건'}).getAttribute('aria-selected'),'true');
            assert.ok(await help.locator('.slb-library-lore-help-scroll').evaluate(el=>el.scrollHeight>el.clientHeight));
            await help.getByRole('tab',{name:'그룹·주기'}).click();
            assert.equal(await help.locator('.slb-library-lore-help-section:visible dt').count(),7);
            assert.match(await help.locator('.slb-library-lore-help-section:visible').textContent(),/200%/);
            await help.getByRole('tab',{name:'적용 대상'}).click();
            assert.equal(await help.locator('.slb-library-lore-help-section:visible dt').count(),4);
            assert.match(await help.locator('.slb-library-lore-help-section:visible').textContent(),/캐릭터 제한이 없습니다/);
            assert.equal(await help.locator('.slb-library-lore-help-scroll').evaluate(e=>e.scrollTop),0);
            assert.equal(await dialog.getAttribute('inert'),'');
            await help.getByRole('button',{name:'닫기'}).click();
            assert.equal(await help.count(),0);
            assert.equal(await dialog.getAttribute('inert'),null);
            assert.equal(await dialog.locator('.slb-library-cover-save').isDisabled(),true);
            await guide.click();
            await page.keyboard.press('Escape');
            assert.equal(await help.count(),0);
            assert.equal(await dialog.isVisible(),true);
            await dialog.locator('[data-lore-field="position"]').selectOption('4');
            await dialog.locator('[data-lore-field="depth"]').fill('7');
            await dialog.locator('[data-lore-field="key"]').fill('Alice\n/a{1,2}/\nNew');
            await dialog.getByRole('tab',{name:'그룹·주기'}).click();
            await dialog.locator('[data-lore-field="group"]').fill('new-group');
            await guide.click();
            assert.equal(await help.getByRole('tab',{name:'그룹·주기'}).getAttribute('aria-selected'),'true');
            await page.keyboard.press('Escape');
            assert.equal(await dialog.locator('[data-lore-field="group"]').inputValue(),'new-group');
            await dialog.getByRole('tab',{name:'적용 대상'}).click();
            await dialog.getByLabel('캐릭터',{exact:true}).selectOption('Jane');
            await dialog.getByLabel('태그',{exact:true}).selectOption('tag1');
            await dialog.locator('[data-lore-field="trigger-continue"]').check();
            await dialog.getByRole('tab',{name:'발동 조건'}).click();
            assert.equal(await dialog.locator('[data-lore-field="position"]').inputValue(),'4');
            await page.evaluate(()=>{window.rejectSave=true;});
            await dialog.locator('.slb-library-cover-save').click();
            assert.equal(await dialog.getByRole('alert').textContent(),'Conflict');
            assert.equal(await dialog.isVisible(),true);
            await page.evaluate(()=>{window.rejectSave=false;});
            await dialog.locator('.slb-library-cover-save').click();
            await dialog.waitFor({state:'detached'});
            const call = await page.evaluate(()=>calls.at(-1));
            assert.deepEqual(call,{book:'Book',uid:0,patch:{position:4,depth:7,key:['Alice','/a{1,2}/','New'],group:'new-group',characterFilter:{names:['missing','Jane'],tags:['tag1'],isExclude:false},triggers:['normal','continue']}},label);
            assert.equal(await page.evaluate(()=>data.entries[1].content),'Other');
            await page.locator('[data-action="more-tools"][data-uid="0"]:visible').first().click();
            await page.locator('[data-action="lore-settings"][data-uid="0"]:visible').click();
            await dialog.locator('[data-lore-field="order"]').fill('999');
            await dialog.locator('button[data-action="cover-cancel"]').last().click();
            await page.locator('[data-action="confirm-accept"]').click();
            await dialog.waitFor({state:'detached'});
            assert.equal(await page.evaluate(()=>calls.length),2,label);
            assert.equal(await page.locator('.slb-library-shell [inert]').count(),0,label);
            await page.close();
        }
        assert.equal(new Set(scrollPalettes.values()).size,4, 'four independent scrollbar palettes');
    } finally { await browser.close(); }
});
