const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, webkit } = require('playwright');

const source = fs.readFileSync(path.join(__dirname, '../index.js'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '../style.css'), 'utf8');
const build = source.match(/^function useNativeConnectionFilterLists\([^]*?^}/m)[0];

// Real browser layout, scroll and focus; the event adapter supplies the
// synchronous native input/change contract without requiring a ST server.
for (const engine of [chromium, webkit]) test(engine.name() + ': large filter batches preserve row geometry, native selection, focus and external option changes', async () => {
    const browser = await engine.launch({ headless: true, ...(engine === chromium && process.env.SLB_CHROMIUM_PATH ? { executablePath: process.env.SLB_CHROMIUM_PATH, args: ['--no-sandbox'] } : {}) });
    try {
        for (const width of [390, 1200]) {
            const page = await browser.newPage({ viewport: { width, height: 844 }, isMobile: width===390, hasTouch: width===390 });
            const errors = [];
            page.on('pageerror', e => errors.push(e.message));
            await page.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><div id="WorldInfo" class="slb-active"><div class="world_entry"><div class="world_entry_edit"><div class="slb-panel is-active" data-panel="filter"><div class="slb-filter-grid" data-slb-filter-layout="slots-v1"><div class="slb-filter-title-slot slb-filter-title-slot-1">Characters</div><div class="slb-filter-title-slot slb-filter-title-slot-2">Generation</div><div class="slb-filter-control-slot slb-filter-control-slot-1"><div class="slb-filter-control"><select name="characterFilter" multiple></select></div></div><div class="slb-filter-control-slot slb-filter-control-slot-2"><div class="slb-filter-control"><select name="triggers" multiple><option value="normal">Normal</option><option value="continue">Continue</option></select></div></div></div></div></div></div></div>');
            await page.addStyleTag({ content: css });
            await page.addScriptTag({ content: `
                const state = {editorUiSuspended:false,extensionStopping:false};
                const nativeConnectionFilterLists = new WeakMap(), uiText = x => x;
                const jQuery = element => ({
                    on(names, handler) { for(const name of names.split(' ')) element.addEventListener(name.split('.')[0], handler); return this; },
                    trigger(name) { element.dispatchEvent(new Event(name,{bubbles:true})); return this; }
                });
                ${build}
                window.fixture = {build:useNativeConnectionFilterLists,state,records:nativeConnectionFilterLists};
            ` });
            await page.evaluate(() => {
                const select = document.querySelector('[name="characterFilter"]');
                select.add(new Option('Placeholder',''));
                for (let i = 0; i < 1000; i++) {
                    const option = new Option('Character / tag ' + i, String(i), i===2, i===2);
                    option.disabled = i===12;
                    select.add(option);
                }
                window.events = [];
                select.addEventListener('input', () => events.push('input'));
                select.addEventListener('change', () => events.push('change'));
                fixture.build(document.querySelector('[data-panel="filter"]'));
            });
            const list = page.locator('.slb-filter-control-slot-1 .slb-themed-filter-list');
            const rows = list.locator('.slb-themed-filter-row');
            assert.equal(await rows.count(), 999);
            assert.equal(await page.locator('.slb-filter-control-slot-2 .slb-themed-filter-chunk').count(), 0);
            const supports = await page.evaluate(() => CSS.supports('content-visibility','auto') && CSS.supports('contain-intrinsic-block-size','1lh'));
            assert.equal(await list.locator('.slb-themed-filter-chunk').count(), supports ? Math.ceil(999/32) : 0);
            // Check ordinary scrolling and clicks near the end, including a
            // skipped disabled option (the displayed row indices are not native indices).
            const end = rows.last();
            await end.scrollIntoViewIfNeeded();
            if (width===390) await end.tap(); else await end.click();
            assert.deepEqual(await page.evaluate(() => ({selected: [...document.querySelector('[name=characterFilter]').selectedOptions].map(o=>o.value),events})), {selected:['2','999'],events:['input','change']});
            // Keyboard navigation must cross a batch boundary, even if later
            // batches were offscreen; real inputs remain in document order.
            await rows.nth(31).locator('input').focus();
            if (engine === chromium) await page.keyboard.press('Tab');
            else await rows.nth(32).locator('input').focus();
            assert.equal(await rows.nth(32).locator('input').evaluate(el=>el===document.activeElement),true);
            // Scroll extent and line height should be unchanged by containment.
            const geometry = await list.evaluate(el => {
                const row=el.querySelector('.slb-themed-filter-row');
                const line=row.getBoundingClientRect().height;
                const actual=el.scrollHeight;
                const chunks=[...el.querySelectorAll('.slb-themed-filter-chunk')];
                for (const chunk of chunks) chunk.style.contentVisibility='visible';
                const expanded=el.scrollHeight;
                for (const chunk of chunks) chunk.style.removeProperty('content-visibility');
                return {line,actual,expanded};
            });
            assert.ok(geometry.line>0);
            // Fractional CSS line-height quantization can differ slightly for skipped
            // blocks. Across 999 options the estimated extent must stay within one row.
            assert.ok(Math.abs(geometry.actual-geometry.expanded)<=geometry.line, JSON.stringify(geometry));
            // Existing native changes, pause/resume, and replacement of options
            // must update exactly the corresponding real checkbox.
            await page.evaluate(() => {
                const select=document.querySelector('[name=characterFilter]');
                select.options[3].selected=false;
                select.options[501].selected=true;
                select.options[501].text='Renamed';
                select.dispatchEvent(new Event('change'));
            });
            await page.waitForFunction(()=>[...document.querySelectorAll('.slb-themed-filter-row')].some(r=>r.textContent==='Renamed'&&r.querySelector('input').checked));
            await page.evaluate(() => {
                const select=document.querySelector('[name=characterFilter]');
                fixture.records.get(select).pause();
                fixture.state.editorUiSuspended=true;
                select.replaceChildren(new Option('New one','new',true,true),new Option('New two','other'));
                fixture.state.editorUiSuspended=false;
                fixture.records.get(select).resume();
            });
            assert.equal(await rows.count(),2);
            assert.equal(await list.locator('.slb-themed-filter-chunk').count(),0);
            assert.equal(await rows.first().locator('input').isChecked(),true);
            // Older browser engines must keep the flat list with correct values.
            await page.evaluate(() => {
                const original = CSS.supports.bind(CSS);
                CSS.supports = (...args) => args[0] === 'content-visibility' ? false : original(...args);
                const select = document.querySelector('[name=characterFilter]');
                select.replaceChildren(...Array.from({length:300},(_,i)=>new Option('Fallback '+i,String(i),i===299,i===299)));
                fixture.records.get(select).sync();
            });
            assert.equal(await rows.count(),300);
            assert.equal(await list.locator('.slb-themed-filter-chunk').count(),0);
            assert.equal(await rows.last().locator('input').isChecked(),true);
            assert.deepEqual(errors,[]);
            await page.close();
        }
    } finally { await browser.close(); }
});
