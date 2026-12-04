const { test } = require('node:test');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { join } = require('node:path');
const importer = import(pathToFileURL(join(__dirname, '../linked-books.js')).href);

test('unselected character always exposes the complete lorebook list', async () => {
    const { linkedBooksForCharacter, isVisibleWorldOption } = await importer;
    assert.equal(linkedBooksForCharacter(null, {}, ''), null);
    assert.equal(isVisibleWorldOption('10', 'Unrelated', [], null), true);
});
test('primary and auxiliary character books are included, global and chat books are not', async () => {
    const { linkedBooksForCharacter, isVisibleWorldOption } = await importer;
    const character = { data: { extensions: { world: 'Remus' } } };
    const info = { globalSelect: ['Global'], charLore: [
        { name: 'remus', extraBooks: ['Sirius', 'Remus', '', null] },
        { name: 'other', extraBooks: ['Other'] },
    ] };
    const set = linkedBooksForCharacter(character, info, 'remus');
    assert.deepEqual([...set].sort(), ['Remus', 'Sirius']);
    assert.equal(isVisibleWorldOption('0', 'Wrong', ['Remus','Sirius','Global'], set), true);
    assert.equal(isVisibleWorldOption('1', 'Wrong', ['Remus','Sirius','Global'], set), true);
    assert.equal(isVisibleWorldOption('2', 'Wrong', ['Remus','Sirius','Global'], set), false);
    assert.equal(isVisibleWorldOption('', '--', [], set), true);
});
test('character without attached books yields an empty list, not all books', async () => {
    const { linkedBooksForCharacter, isVisibleWorldOption } = await importer;
    const books = linkedBooksForCharacter({ data: {extensions:{}} }, {}, 'none');
    assert.equal(books.size, 0);
    assert.equal(isVisibleWorldOption('1', 'Unrelated', [], books), false);
});
test('names rather than numeric option positions decide the filter', async () => {
    const { isVisibleWorldOption } = await importer;
    const linked = new Set(['Second']);
    assert.equal(isVisibleWorldOption('7','Second', [], linked), true);
    assert.equal(isVisibleWorldOption('0','Second', ['Other'], linked), false);
});

function nativePickerFixture(api) {
    const { JSDOM } = require('jsdom');
    const dom = new JSDOM('<div><select id="world_editor_select"><option value="">Pick</option><option value="0">Chatcity</option><option value="1">Core</option><option value="2">Memory</option><option value="3">Unrelated</option></select></div>');
    const source = dom.window.document.getElementById('world_editor_select');
    let names = ['Chatcity','Core','Memory','Unrelated'];
    let linked = new Set(names.slice(0, 3));
    const events = [];
    const picker = api.createNativeLinkedWorldPicker(source, {
        readLinked: () => linked, readWorldNames: () => names,
        onSelect(value) {
            source.value = value;
            source.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
        },
    });
    source.addEventListener('change', () => events.push(source.value));
    const select = picker.element;
    const values = el => Array.from(el.options).map(o => o.value);
    const change = value => { select.value = value; select.dispatchEvent(new dom.window.Event('change', {bubbles:true})); };
    return {dom,source,select,picker,events,values,change,setNames:v=>names=v,setLinked:v=>linked=v};
}
test('native OS picker has only physically present primary and auxiliary options; canonical host options stay intact', async () => {
    const f = nativePickerFixture(await importer);
    try {
        f.source.value = '0'; f.picker.sync();
        assert.deepEqual(f.values(f.select), ['', '0','1','2']);
        assert.deepEqual(f.values(f.source), ['', '0','1','2','3']);
        assert.equal(f.select.value,'0');
        assert.equal(f.select.querySelectorAll('option[hidden]').length,0);
        assert.equal(f.select.id,'');
        assert.equal(f.source.classList.contains('slb-native-world-source'),true);
        assert.deepEqual(f.events,[]);
    } finally { f.picker.dispose(); f.dom.window.close(); }
});
test('native picker forwards one selection, no event for cancel or unchanged value, and preserves host edits', async () => {
    const f = nativePickerFixture(await importer);
    try {
        f.picker.sync();
        const option=f.select.options[1];
        f.picker.sync();
        assert.equal(f.select.options[1],option,'identical state does not rebuild');
        f.select.dispatchEvent(new f.dom.window.Event('pointerdown'));
        assert.deepEqual(f.events,[]);
        f.change('1'); assert.deepEqual(f.events,['1']); assert.equal(f.source.value,'1');
        f.change('1'); assert.deepEqual(f.events,['1']);
        f.source.value='2'; f.picker.syncSelection(); assert.equal(f.select.value,'2');
        f.source.value='3'; f.picker.syncSelection();
        assert.equal(f.select.value,''); assert.equal(f.source.value,'3');
        f.picker.dispose(); assert.equal(f.source.classList.contains('slb-native-world-source'),false);
        assert.equal(f.select.isConnected,false); assert.deepEqual(f.values(f.source),['','0','1','2','3']);
    } finally { f.dom.window.close(); }
});
test('native picker refreshes changed character on interaction without leaking the previous character books', async () => {
    const f = nativePickerFixture(await importer);
    try {
        f.picker.sync(); f.source.value='0';
        f.setLinked(new Set(['Unrelated']));
        f.select.dispatchEvent(new f.dom.window.Event('pointerdown'));
        assert.deepEqual(f.values(f.select),['','3']);
        assert.equal(f.source.value,'0'); assert.equal(f.select.value,'');
        f.setLinked(new Set()); f.picker.sync();
        assert.deepEqual(f.values(f.select),['']);
        assert.deepEqual(f.events,[]);
    } finally { f.picker.dispose(); f.dom.window.close(); }
});
test('stale native picker resolves stable book names after host index changes', async () => {
    const f = nativePickerFixture(await importer);
    try {
        f.picker.sync();
        f.setNames(['Unrelated','Chatcity','Memory','Core']);
        for (const [i,name] of ['Unrelated','Chatcity','Memory','Core'].entries()) f.source.options[i+1].textContent=name;
        f.change('1');
        assert.equal(f.source.value,'3'); assert.deepEqual(f.events,['3']);
        assert.equal(f.select.selectedOptions[0].textContent,'Core');
    } finally { f.picker.dispose(); f.dom.window.close(); }
});
test('stale native picker rejects a removed character link and disabled host', async () => {
    const f = nativePickerFixture(await importer);
    try {
        f.picker.sync();
        f.setLinked(new Set(['Unrelated']));
        f.change('1'); assert.deepEqual(f.events,[]); assert.equal(f.source.value,'');
        f.source.disabled=true;
        f.picker.sync(); assert.equal(f.select.disabled,true);
        f.change('3'); assert.deepEqual(f.events,[]);
    } finally { f.picker.dispose(); f.dom.window.close(); }
});
test('native picker refuses obsolete popover selection if source list was rebuilt during interaction', async () => {
    const f = nativePickerFixture(await importer);
    try {
        f.picker.sync();
        f.select.dispatchEvent(new f.dom.window.Event('pointerdown'));
        f.setNames(['Unrelated','Chatcity','Memory','Core']);
        for (const [i,name] of ['Unrelated','Chatcity','Memory','Core'].entries()) f.source.options[i+1].textContent=name;
        f.picker.sync();
        f.change('1');
        assert.deepEqual(f.events,[]); assert.equal(f.source.value,'');
        f.select.dispatchEvent(new f.dom.window.Event('pointerdown'));
        f.change('3');
        assert.deepEqual(f.events,['3']); assert.equal(f.source.selectedOptions[0].textContent,'Core');
    } finally { f.picker.dispose(); f.dom.window.close(); }
});
