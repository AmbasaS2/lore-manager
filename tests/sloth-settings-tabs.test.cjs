const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const source = readFileSync(join(__dirname, '../index.js'), 'utf8');
const fn = source.match(/^function initializeSettingsTabs\([^]*?^}/m)[0];

function fixture() {
    const node = () => ({
        attrs: {}, events: {}, children: [], open: false, hidden: false,
        classList: { values: new Set(), contains(x) { return this.values.has(x); }, add(x) { this.values.add(x); } },
        setAttribute(k, v) { this.attrs[k] = v; },
        append(el) { this.children.push(el); }, prepend(el) { this.children.unshift(el); },
        addEventListener(k, cb) { this.events[k] = cb; },
        closest() { return this; }, focus() { this.focused = true; },
        querySelector() { return null; },
    });
    const panels = Array.from({ length: 4 }, node);
    const content = node();
    const keys = ['.slb-translation-settings', '.slb-advanced-settings', '.slb-backup-settings', '.slb-data-settings'];
    content.querySelector = key => panels[keys.indexOf(key)];
    const bar = { querySelector: () => content };
    const state = { backupRenderRunId: 0 };
    let reads = 0;
    const init = new Function('createElement', 'uiText', 'state', 'renderBackupList', fn + '\nreturn initializeSettingsTabs;')(node, x => x, state, () => { reads++; });
    assert.equal(init(bar), true);
    const list = content.children[0], tabs = list.children;
    return { panels, content, bar, state, init, tabs, list, reads: () => reads,
        click: index => list.events.click({ target: tabs[index] }),
        key: (index, key) => list.events.keydown({ target: tabs[index], key, preventDefault() {} }),
    };
}

test('four settings tabs reuse panels and preserve input values', () => {
    const f = fixture(), input = { value: 'draft' };
    f.panels[0].input = input;
    for (let i = 0; i < 4; i++) {
        f.click(i);
        assert.deepEqual(f.panels.map(p => p.open), f.panels.map((_, j) => j === i));
        assert.deepEqual(f.panels.map(p => p.hidden), f.panels.map((_, j) => j !== i));
        assert.deepEqual(f.tabs.map(t => t.attrs['aria-selected']), f.tabs.map((_, j) => String(j === i)));
    }
    f.click(0);
    assert.equal(f.panels[0].input, input);
    assert.equal(input.value, 'draft');
    assert.equal(f.init(f.bar), true);
    assert.equal(f.content.children.length, 1);
});

test('backup work runs only on tab entry and stale reads are invalidated on departure', () => {
    const f = fixture();
    assert.equal(f.reads(), 0);
    f.click(2);
    f.click(2);
    assert.equal(f.reads(), 1);
    f.click(3);
    assert.equal(f.state.backupRenderRunId, 1);
    f.click(2);
    assert.equal(f.reads(), 2);
});

test('keyboard tab navigation wraps and moves focus', () => {
    const f = fixture();
    f.key(0, 'ArrowLeft');
    assert.equal(f.panels[3].open, true);
    assert.equal(f.tabs[3].focused, true);
    f.key(3, 'Home');
    assert.equal(f.panels[0].open, true);
    assert.deepEqual(f.tabs.map(t => t.tabIndex), [0, -1, -1, -1]);
});
