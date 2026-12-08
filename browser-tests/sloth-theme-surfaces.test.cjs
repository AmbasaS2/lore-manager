const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { chromium, webkit } = require('playwright');

const css = readFileSync(join(__dirname, '../style.css'), 'utf8');
const surfaces = ['.slb-lore-tooltip', '.slb-filter-options', '#slb-strategy-picker'];
const themes = [
    { bg: 'rgb(21, 32, 52)', fg: 'rgb(218, 228, 239)', border: 'rgb(96, 100, 118)', shadow: 'rgba(0, 0, 0, 0.5)' },
    { bg: 'rgb(245, 239, 234)', fg: 'rgb(54, 47, 44)', border: 'rgb(170, 151, 147)', shadow: 'rgba(54, 47, 44, 0.2)' },
];

for (const [name, engine] of [['Chromium', chromium], ['WebKit', webkit]]) {
    test(name + ': floating help and menus follow native theme variables live', async () => {
        const browser = await engine.launch({headless: true, ...(name === 'Chromium' && process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH, args:['--no-sandbox']} : {})});
        try {
            const page = await browser.newPage({viewport:{width:390,height:844}});
            await page.setContent('<div id="slb-lore-tooltip" class="slb-lore-tooltip slb-settings-help-tooltip">Help</div><div id="WorldInfo" class="slb-active"><div class="slb-filter-options">Filter</div><div id="slb-strategy-picker">Strategy</div></div>');
            await page.addStyleTag({content:css});
            for (const theme of themes) {
                const actual = await page.evaluate(({theme,surfaces}) => {
                    const style = document.documentElement.style;
                    style.setProperty('--SmartThemeBlurTintColor',theme.bg);
                    style.setProperty('--SmartThemeBodyColor',theme.fg);
                    style.setProperty('--SmartThemeBorderColor',theme.border);
                    style.setProperty('--SmartThemeShadowColor',theme.shadow);
                    style.setProperty('--SmartThemeBackgroundColor','rgb(255, 0, 255)');
                    return surfaces.map(selector => {
                        const el = document.querySelector(selector);
                        const value = getComputedStyle(el);
                        return {bg:value.backgroundColor,fg:value.color,border:value.borderTopColor};
                    });
                },{theme,surfaces});
                assert.deepEqual(actual,surfaces.map(()=>({bg:theme.bg,fg:theme.fg,border:theme.border})));
            }
            await page.close();
        } finally {await browser.close();}
    });
}
