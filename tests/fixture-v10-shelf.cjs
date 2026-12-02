const assert = require('node:assert/strict');

function assertScopedShelfFonts(css) {
    assert.doesNotMatch(css, /@import|@font-face|url\([^)]*\.(?:woff2?|ttf|otf)(?:[?#][^)]*)?\)/i);
    const styles = css.replace(/\/\*[^]*?\*\//g, '');
    for (const [, selectors, body] of styles.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        for (const [, value] of body.matchAll(/(?:^|;)\s*font(?:-family)?\s*:\s*([^;]+)/gi)) {
            if (value.trim() !== 'inherit')
                assert.match(value.trim(), /(?:Arial\s*,\s*sans-serif|Georgia\s*,\s*serif)(?:\s*!important)?$/i);
            // Remove function argument lists before splitting a selector group.
            const group = selectors.replace(/\([^()]*(?:\([^()]*\)[^()]*)*\)/g, '');
            for (const selector of group.split(',')) assert.match(selector.trim(), /^#slb-library-overlay\b/);
        }
    }
}

function shelfColumns(grid) {
    assert.ok(grid, 'the theme supplies its own shelf grid');
    const columns = Number(grid.style.getPropertyValue('--slb-shelf-columns'));
    assert.ok(Number.isInteger(columns) && columns > 0, 'the shelf declares a positive whole column count');
    return columns;
}

function assertShelfRows(grid, selector, rows, available) {
    const count = grid.querySelectorAll(selector).length;
    assert.equal(count, Math.min(shelfColumns(grid) * rows, available));
    return count;
}

module.exports = { assertScopedShelfFonts, shelfColumns, assertShelfRows };
