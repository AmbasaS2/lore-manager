const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const script = require('./library-fixture-script.cjs').libraryFixtureScript();

test('reader activation picker changes only the chosen entry without reopening or translating', async () => {
    const browser = await chromium.launch({ headless: true });
    try {
        for (const width of [390, 1280]) {
            const page = await browser.newPage({ viewport: { width, height: 840 }, hasTouch: width === 390 });
            page.setDefaultTimeout(4000);
            await page.setContent('<!doctype html><html><body></body></html>');
            await page.addStyleTag({ content: readFileSync(join(__dirname, '..', 'library-shelf.css'), 'utf8') });
            await page.addScriptTag({ content: script });
            for (const type of ['general', 'people', 'world', 'memory']) {
                const ok = await page.evaluate(async type => {
                    window.reader?.close();
                    const books = ['Book'];
                    let data = { entries: {
                        0: { uid: 0, comment: 'First', content: 'Original', constant: true, key: ['test'] },
                        1: { uid: 1, comment: 'Second', content: 'Other', vectorized: true },
                    } };
                    window.counts = { loads: 0, saves: 0, ai: 0 };
                    window.failSave = false;
                    window.reader = window.createStandaloneLibrary({
                        document, listBooks: () => books, linkedBooks: () => new Set(books),
                        loadBook: async () => { counts.loads++; return data; },
                        loadTranslations: async () => {}, translationFor: () => null,
                        autoTranslateOne: () => { counts.ai++; }, translateOne: () => { counts.ai++; },
                        getType: () => type, getTheme: () => 'mac', getTags: () => [],
                        getTypeMap: () => ({ Book: type }), getLinkedOnly: () => true,
                        saveInjection: async (book, entry, mode) => {
                            counts.saves++;
                            if (book !== 'Book' || entry.uid !== 0) throw Error('Wrong target');
                            data = structuredClone(data);
                            Object.assign(data.entries[0], { constant: mode === 'constant', disable: mode === 'disabled', vectorized: mode === 'vectorized' });
                            reader.onExternalWorldUpdate(book, data);
                            if (failSave) throw Error('Readback failed');
                            return data;
                        },
                    });
                    return reader.openEntry('Book', 0);
                }, type);
                assert.equal(ok, true);
                const icon = page.locator('[data-action="injection"][data-uid="0"]:visible').first();
                await icon.waitFor();
                const initial = await icon.evaluate(el => {
                    window.firstTitle = el.parentElement;
                    return { ...counts };
                });
                for (const mode of ['normal', 'vectorized', 'disabled', 'constant']) {
                    if (width === 390) await icon.tap();
                    else await icon.click();
                    const choice = page.locator('[data-action="set-injection"][data-mode="' + mode + '"]');
                    const boxes = await page.locator('[data-action="set-injection"]').evaluateAll(items =>
                        items.map(item => item.getBoundingClientRect().toJSON()));
                    assert.equal(boxes.length, 4);
                    assert.ok(boxes.every(box => box.top === boxes[0].top && box.left >= 0 && box.right <= width));
                    assert.equal(boxes[0].width, width === 390 ? 30 : 24);
                    assert.equal(await choice.locator('i').evaluate(i => getComputedStyle(i).fontSize),
                        await icon.locator('i').evaluate(i => getComputedStyle(i).fontSize));
                    await choice.click();
                    assert.ok(await icon.evaluate((el, m) => firstTitle === el.parentElement &&
                        el.classList.contains('slb-library-activation-' + m), mode), type);
                }
                await icon.press('Enter');
                await page.keyboard.press('Escape');
                assert.equal(await page.locator('.slb-library-injection-picker').count(), 0);
                await icon.click();
                await page.locator('[data-action="set-injection"][aria-pressed="true"]').click();
                assert.deepEqual(await page.evaluate(() => counts), { ...initial, saves: 4 });
                await page.evaluate(() => { window.failSave = true; });
                await icon.click();
                await page.locator('[data-action="set-injection"][data-mode="disabled"]').click();
                assert.ok(await icon.evaluate(el => el.classList.contains('slb-library-activation-constant')));
            }
            await page.close();
        }
    } finally {
        await browser.close();
    }
});
