const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { libraryFixtureScript } = require('./library-fixture-script.cjs');

test('Mac general cards expand with long titles on portrait/landscape resize', async () => {
    for (const engine of [chromium, webkit]) {
        const browser = await engine.launch({ headless: true });
        try {
            const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
            await page.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><body></body>');
            // Reproduce a host theme assigning a fixed height to generic buttons.
            await page.addStyleTag({ content: 'button { height: 102px !important; max-height: 102px !important; }' });
            await page.addStyleTag({ content: readFileSync(join(__dirname, '../library-shelf.css'), 'utf8') });
            await page.addScriptTag({ content: libraryFixtureScript() });
            await page.evaluate(() => {
                const entries = {
                    0: { uid: 0, order: 0, constant: true, comment: "002 - The walk to the cafe: names, Elio Mare, and Byeol-hee's read on Jiwoo", content: "**Timeline**: 2025/11/13 **Scene** Locking up the shop, Byeol-hee fell into step beside Jiwoo and identified the dog." },
                    1: { uid: 1, order: 1, constant: true, comment: "001 - Jiwoo is adopted by Uisimi and buys a Christmas cactus from Byeol-hee", content: "**Timeline**: 2025/11/13 **Scene** A tiny tan dog barely larger than a slipper had been following Jiwoo since the post office." },
                };
                window.bookReads = 0;
                window.fixture = window.createStandaloneLibrary({
                    document, listBooks: () => ['Journal'], linkedBooks: () => new Set(['Journal']),
                    loadBook: async () => { window.bookReads++; return { entries }; },
                    loadTranslations: async () => {}, translationFor: () => null, notify: () => {},
                    getTheme: () => 'mac', getType: () => 'general',
                    getWindowSize: () => ({ width: 820, height: 680 }),
                });
                window.fixture.open();
            });
            assert.equal(await page.evaluate(() => window.fixture.openEntry('Journal', '0')), true);
            await page.locator('.slb-library-catalog-toc summary').click();
            const cards = page.locator('.slb-library-clean-list-row');
            await cards.first().waitFor();
            const reads = await page.evaluate(() => window.bookReads);
            for (const { viewport, columns, widen } of [
                { viewport: {width:390,height:844}, columns: 1 },
                { viewport: {width:480,height:390}, columns: 1 },
                { viewport: {width:844,height:390}, columns: 1 },
                { viewport: {width:844,height:390}, columns: 2, widen: true },
                { viewport: {width:390,height:844}, columns: 1 },
            ]) {
                const shell = page.locator('.slb-library-shell');
                const previousWidth = (await shell.boundingBox()).width;
                await page.setViewportSize(viewport);
                // The floating reader preserves its current size on rotation.
                // A wide viewport alone does not guarantee a wide card grid.
                await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
                if (widen) {
                    // Exercise the actual resize control, rather than changing
                    // CSS or weakening the two-column assertion.
                    const grip = page.locator('.slb-library-resize-grip');
                    for (let i = 0; i < 10; i++) await grip.press('Shift+ArrowRight');
                    assert.ok((await shell.boundingBox()).width >= 760, 'reader explicitly widened');
                } else if (viewport.width === 844) {
                    assert.ok(Math.abs((await shell.boundingBox()).width - previousWidth) < 2, 'rotation preserves reader width');
                }
                // Check actual rendered rectangles rather than inferred CSS size.
                const boxes = await cards.evaluateAll(rows => rows.map(row => {
                    const r = row.getBoundingClientRect();
                    const title = row.querySelector('.slb-library-entry-title');
                    const t = title.getBoundingClientRect();
                    const text = title.querySelector('.slb-library-title-text').getBoundingClientRect();
                    const p = row.querySelector('.slb-library-card-excerpt').getBoundingClientRect();
                    return { x:r.x,y:r.y,right:r.right,bottom:r.bottom,titleBottom:Math.max(t.bottom,text.bottom),previewTop:p.top,previewBottom:p.bottom,previewHeight:p.height, titleHeight:text.height, width:r.width };
                }));
                assert.equal(boxes.length, 2);
                for (const box of boxes) {
                    assert.ok(box.previewTop >= box.titleBottom - 1 && box.previewBottom <= box.bottom - 1 && box.previewHeight > 0, JSON.stringify({engine:engine.name(),viewport,box}));
                }
                if (columns === 1) assert.ok(boxes[1].y >= boxes[0].bottom - 1, JSON.stringify({viewport,boxes}));
                if (columns === 2) assert.ok(Math.abs(boxes[0].y - boxes[1].y) < 2 && boxes[1].x >= boxes[0].right, JSON.stringify({viewport,boxes}));
                assert.equal(await page.evaluate(() => window.bookReads), reads, 'viewport changes do not reread the lorebook');
            }
        } finally { await browser.close(); }
    }
});
