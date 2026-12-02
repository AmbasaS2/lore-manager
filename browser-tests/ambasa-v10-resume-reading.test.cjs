const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { chromium } = require('playwright');
const { libraryFixtureScript } = require('./library-fixture-script.cjs');

test('Chromium: timeline resume reopens a long entry at its prior scroll offset', async () => {
    const executablePath = process.env.CHROME_PATH;
    const browser = await chromium.launch({ headless: true,
        ...(executablePath ? { executablePath, args: ['--no-sandbox'] } : {}) });
    try {
        const page = await browser.newPage({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
        await page.route('http://resume.test/', route => route.fulfill({
            contentType: 'text/html',
            body: '<!doctype html><html><meta name="viewport" content="width=device-width,initial-scale=1"><body></body></html>',
        }));
        await page.goto('http://resume.test/');
        async function openFixture() {
            await page.addStyleTag({ content: readFileSync(join(__dirname, '..', 'library-shelf.css'), 'utf8') });
            await page.addScriptTag({ content: libraryFixtureScript() });
            await page.evaluate(() => {
                const entries = Object.fromEntries(Array.from({ length: 32 }, (_, uid) => [uid, {
                    uid, order: uid, comment: 'Journal record ' + uid,
                    content: Array.from({ length: 70 }, (_, n) => 'Paragraph ' + n + ' of the long record.').join('\n\n'),
                }]));
                window.fixture = window.createStandaloneLibrary({
                    document, listBooks: () => ['Journal'], linkedBooks: () => new Set(['Journal']),
                    loadBook: async () => ({ entries }), loadTranslations: async () => {},
                    translationFor: () => ({}), getTheme: () => 'blackberry', getType: () => 'memory',
                    getMemoryView: () => 'timeline', renderReadMarkdown: (target, text) => {
                        for (const paragraph of text.split('\n\n')) {
                            const p = document.createElement('p');
                            p.textContent = paragraph;
                            target.append(p);
                        }
                    },
                });
                window.fixture.open();
            });
        }
        await openFixture();
        assert.equal(await page.evaluate(() => window.fixture.openEntry('Journal', '21')), true);
        const offset = await page.evaluate(() => {
            const scroller = document.querySelector('.slb-library-screen-scroll');
            const target = document.querySelector('.slb-library-memory-record[data-uid="21"]');
            scroller.scrollTop += 512;
            return scroller.getBoundingClientRect().top - target.getBoundingClientRect().top;
        });
        assert.ok(offset >= 500, offset);
        await page.reload();
        await openFixture();
        const resume = page.locator('[data-action="resume-reading"]');
        assert.match(await resume.textContent(), /Journal · Journal record 21/);
        const bookmark = await resume.evaluate(el=>{
            const copy=el.querySelector('.slb-library-resume-copy'), label=copy.firstElementChild, title=copy.lastElementChild;
            const a=label.getBoundingClientRect(), b=title.getBoundingClientRect();
            return {display:getComputedStyle(copy).display, labelBottom:a.bottom,titleTop:b.top,
                fontWeight:getComputedStyle(title).fontWeight,overflow:el.scrollWidth-el.clientWidth};
        });
        assert.equal(bookmark.display,'grid');
        assert.ok(bookmark.labelBottom<=bookmark.titleTop+1,JSON.stringify(bookmark));
        assert.ok(Number(bookmark.fontWeight)<=500,JSON.stringify(bookmark));
        assert.ok(bookmark.overflow<=1,JSON.stringify(bookmark));
        await resume.click();
        await page.waitForSelector('.slb-library-detail[data-uid="21"]');
        const restored = await page.evaluate(() => {
            const scroller = document.querySelector('.slb-library-screen-scroll');
            const target = document.querySelector('.slb-library-memory-record[data-uid="21"]');
            return scroller.getBoundingClientRect().top - target.getBoundingClientRect().top;
        });
        assert.ok(Math.abs(restored - offset) <= 16, { offset, restored });
    } finally {
        await browser.close();
    }
});
