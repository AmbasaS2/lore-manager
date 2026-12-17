const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { chromium } = require('playwright');
const { libraryFixtureScript } = require('./library-fixture-script.cjs');

test('V10 book artwork, identity, language and navigation stay usable in a resized desktop window', async () => {
    const browser = await chromium.launch({ headless: true });
    try {
        const page = await browser.newPage({ viewport: { width: 1170, height: 850 } });
        await page.setContent('<!doctype html><html><body></body></html>');
        await page.addStyleTag({ content: readFileSync(join(__dirname, '../library-shelf.css'), 'utf8') });
        await page.addScriptTag({ content: libraryFixtureScript() });
        for (const width of [305, 390, 820]) {
            for (const theme of ['mac', 'blackberry', 'ebook', 'antique']) {
                await page.evaluate(({ theme, width }) => {
                    window.shelf?.close();
                    let recent = null;
                    window.shelf = window.createStandaloneLibrary({
                        document, listBooks: () => ['Atlas'], linkedBooks: () => new Set(['Atlas']),
                        getCharacterName: () => 'Rowan', getTheme: () => theme, getType: () => 'general',
                        getWindowSize: () => ({ width, height: 655 }), getRecent: () => recent,
                        setRecent: value => { recent = value; }, notify: () => {},
                        loadBook: async () => ({ entries: {
                            8: { uid: 8, comment: 'Harbor', key: ['sea'], content: 'Original harbor '.repeat(350).trim() },
                            9: { uid: 9, comment: 'Bridge', constant: true, content: 'Original bridge' },
                        } }),
                        loadTranslations: async () => {}, translationFor: (_book, entry) =>
                            entry.uid === 8 ? { title: '항구', text: '저장된 항구' } : null,
                    });
                    window.shelf.open();
                }, { theme, width });
                const screen = page.locator('.slb-library-screen-scroll');
                const top = page.locator('.slb-library-shell > .slb-library-top');
                assert.equal(await screen.locator('.slb-library-top').count(), 0);
                assert.equal(await page.locator('.slb-library-window-views,[data-action="window-shelf"],[data-action="window-reader"]').count(), 0);
                assert.ok(await top.isVisible());
                assert.match(await screen.locator('.slb-library-character').textContent(), /Rowan/);
                assert.ok(await screen.evaluate(el => el.scrollWidth <= el.clientWidth + 2), theme + '/' + width);
                if (theme === 'mac') {
                    const folder = await page.locator('.slb-library-folder-icon').evaluate(el => ({
                        w: el.getBoundingClientRect().width, h: el.getBoundingClientRect().height,
                    }));
                    assert.ok(folder.w <= 58.1 && folder.w / folder.h <= 1.27, JSON.stringify(folder));
                }
                if (theme === 'blackberry') {
                    const glyph=page.locator('.slb-library-app-type-general svg.slb-library-app-symbol');
                    assert.equal(await glyph.count(),1);
                    assert.equal(await glyph.getAttribute('aria-hidden'),'true');
                    assert.match(await glyph.locator('path').getAttribute('d'),/^M/);
                    assert.ok(await glyph.isVisible());
                    assert.equal(await page.locator('.slb-library-device-keyboard [data-action]').count(), 0);
                }
                if (theme === 'ebook') {
                    const art = page.locator('.slb-library-cover-art');
                    assert.ok(await art.evaluate(el => {
                        const title = el.querySelector('.slb-library-cover-title').getBoundingClientRect();
                        const imprint = el.querySelector('.slb-library-cover-type-label').getBoundingClientRect();
                        return title.top >= imprint.bottom && title.bottom < el.getBoundingClientRect().bottom;
                    }), 'cover title fits between the imprint and edition');
                }
                await screen.locator('[data-action="select-book"]').click();
                const nav = screen.locator('.slb-library-navigation');
                await nav.locator('.slb-library-reader-book-title').waitFor();
                assert.equal(await nav.locator('.slb-library-reader-book-title').textContent(), 'Atlas');
                assert.equal(await nav.locator('.slb-library-mode-count').count(), 2);
                const choice = page.locator('.slb-library-header-actions [data-action="book-language"]');
                assert.equal(await choice.getAttribute('aria-pressed'), 'true');
                assert.equal(await choice.locator('.fa-language').count(), 1);
                await choice.click();
                assert.equal(await choice.getAttribute('aria-pressed'), 'false');
                assert.equal(await screen.locator('.slb-library-catalog-toc,[data-action="catalog-jump"]').count(),0);
                assert.equal(await screen.locator('#slb-library-catalog-contents').isVisible(),true);
                if (theme === 'ebook') {
                    const cards = await screen.locator('.slb-library-catalog-card').evaluateAll(rows => rows.map(row => {
                        const s = getComputedStyle(row);
                        return {background:s.backgroundColor,borders:[s.borderTopWidth,s.borderRightWidth,s.borderBottomWidth,s.borderLeftWidth]};
                    }));
                    assert.deepEqual(cards,[0,1].map(()=>({background:'rgb(238, 240, 231)',borders:['0px','0px','0px','0px']})));
                }
                const jump = screen.locator('[data-action="entry"][data-uid="8"]');
                assert.match(await jump.textContent(), /Harbor/);
                await jump.click();
                if (theme === 'ebook') {
                    assert.equal(await screen.locator('.slb-library-catalog-card.is-active').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(220, 228, 212)');
                }
                assert.equal(await screen.locator('.slb-library-detail[data-uid="8"] .slb-library-prose').textContent(), 'Original harbor '.repeat(350).trim());
                const geometry = await screen.evaluate(el => {
                    const top = el.previousElementSibling;
                    const nav = el.querySelector('.slb-library-navigation');
                    const fixedTop = top.getBoundingClientRect().top;
                    const beforeNav = nav.getBoundingClientRect().top;
                    el.scrollTop = 0;
                    const startNav = nav.getBoundingClientRect().top;
                    el.scrollTop = 250;
                    return {topDelta: top.getBoundingClientRect().top - fixedTop,
                        navDelta: nav.getBoundingClientRect().top - startNav,
                        scrollTop: el.scrollTop, beforeNav};
                });
                assert.ok(Math.abs(geometry.topDelta) < 1 && geometry.scrollTop >= 200 && Math.abs(geometry.navDelta + geometry.scrollTop) < 1, JSON.stringify(geometry));
                await top.locator('[data-action="settings"]').click();
                assert.ok(await top.locator('#slb-library-settings-panel').isVisible());
                await top.locator('[data-action="settings"]').click();
                await screen.locator('[data-action="books"]').click();
                assert.match(await screen.locator('[data-action="resume-reading"]').textContent(), /Atlas/);
                await screen.locator('[data-action="resume-reading"]').click();
                await screen.locator('.slb-library-detail[data-uid="8"]').waitFor();
            }
        }
    } finally {
        await browser.close();
    }
});
