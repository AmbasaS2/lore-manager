const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { JSDOM } = require('./fixture-ui-language.cjs');
const source = readFileSync(join(__dirname, '../index.js'), 'utf8');

function productionFunction(name) {
    const match = source.match(new RegExp('^(?:async )?function ' + name + '\\([^]*?^}', 'm'));
    assert.ok(match, 'missing production function ' + name);
    return match[0];
}
const makeDOM = html => new JSDOM(html, { runScripts: 'outside-only' });

test('settings tabs preserve controls and user data; connected filter is managed here', async () => {
    const dom = makeDOM('<div id="extensions_settings2"></div>');
    const w = dom.window;
    const stubs = `
        const getCurrentLocale = () => 'ko-kr';
        const settings = {
            translationPrompt:'Existing custom translation instructions',
            profileId:'stored-profile',translationProvider:'profile',
            translateContent:true,translateTitle:false,translateKeywords:false,
            hideOriginalWhenTranslated:true,aiOutputTokens:2048,
            quickOptionsLocation:'lorebook',autoBackupEnabled:true,managerMode:'standard',
            showMobileEntryState:false,showMobileTokenSummary:true,
            showMobileEntryFilters:true,showBulkEditToolbar:false,showOnlyLinkedLorebooks:true
        };
        const state = {backupRenderRunId:0};
        const MANAGER_MODE_FOLDY = 'foldy';
        const getSettings = () => settings;
        const fillProfileSelect = () => document.getElementById('slb-profile')
            .append(new Option('Stored',settings.profileId));
        const createElement = (tag,cls,text) => {
            const el=document.createElement(tag);
            if(cls) el.className=cls;
            if(text) el.textContent=text;
            return el;
        };
        const isFoldyLoreAvailable=()=>false;
        const saveSettingsDebounced=()=>{};
        let saves=0,filterSync=0,backupReads=0,bulkResets=0;
        const entryBulkEditor={reset:()=>{bulkResets++}};
        const currentBookName=()=> 'Example';
        const saveSettings=()=>{saves++};
        const syncConnectedWorldOptions=()=>{filterSync++};
        const createQuickTranslationOptions=()=>{
            const node=document.createElement('div');
            node.id='slb-quick-options';
            node.innerHTML='<button id="slb-translate-book">로어북 일괄 번역</button>';
            return node;
        };
        const updateBulkTranslationStatus=()=>{};
        const applyMobileDisplaySettings=()=>{};
        const renderBackupList=()=>{backupReads++};
    `;
    w.eval(stubs + '\nlet activeLoreHelpIcon=null,activeLoreHelpTooltip=null;\n' +
        ['closeLoreInfoTooltip','dismissLoreHelpOnOutside','showLoreInfoTooltip','initializeSettingsTabs','createAIBar'].map(productionFunction).join('\n') + '\n'
        + 'window.makePanel=createAIBar; window.getCounters=()=>({settings,saves,filterSync,backupReads,bulkResets});');
    try {
        w.makePanel();
        w.makePanel();
        const root = w.document.getElementById('slb-ai-tools');
        assert.ok(root);
        const guide = root.querySelector('.inline-drawer-content .slb-settings-tab-toolbar > #slb-settings-guide');
        assert.equal(guide.getAttribute('aria-label'), '사용 안내');
        assert.ok(guide.previousElementSibling.matches('[role=tablist]'));
        assert.equal(root.querySelector('.inline-drawer-header #slb-settings-guide'), null);
        assert.ok(root.querySelector('.inline-drawer-header .inline-drawer-icon'));
        assert.equal(root.querySelectorAll('#slb-settings-guide').length, 1);
        assert.equal(w.document.querySelectorAll('#slb-ai-tools').length,1);
        assert.equal(root.querySelectorAll('.slb-settings-card').length,3);
        const group=id=>root.querySelector('[data-settings-group="'+id+'"]');
        for (const id of ['translation-basic','translation-options','editor-display','standalone-library','backup','export','data']) {
            assert.ok(group(id),'missing callout '+id);
        }
        assert.equal(group('translation-basic').querySelector('#slb-source-language'),root.querySelector('#slb-source-language'));
        assert.ok(group('translation-basic').querySelector('#slb-test-profile'));
        assert.ok(group('translation-options').querySelector('#slb-translate-keywords'));
        assert.ok(group('translation-options').querySelector('#slb-translate-prompt'));
        assert.ok(group('editor-display').querySelector('#slb-filter-linked-lorebooks'));
        assert.ok(group('editor-display').querySelector('#slb-show-bulk-edit-toolbar'));
        assert.ok(group('standalone-library').querySelector('#slb-open-library'));
        assert.ok(group('backup').querySelector('#slb-backup-count'));
        assert.ok(group('backup').querySelector('#slb-backup-list'));
        assert.ok(group('export').querySelector('#slb-export-all-lorebooks'));
        assert.ok(group('data').querySelector('#slb-reset-extension'));
        for (const info of root.querySelectorAll('.slb-settings-info')) {
            assert.equal(info.tagName,'BUTTON');
            assert.equal(info.type,'button');
            assert.ok(info.getAttribute('aria-label'));
            assert.ok(info.dataset.slbHelp);
            assert.equal(info.textContent.trim(),'','help is not inline content');
        }
        assert.equal(root.querySelector('.slb-settings-info-text'),null);
        assert.equal(w.document.querySelector('.slb-lore-tooltip'),null);
        assert.equal(root.querySelector('#slb-ai-status').textContent,'');
        const help=group('translation-basic').querySelector('.slb-settings-info');
        help.click();
        assert.ok(w.document.body.querySelector(':scope > .slb-lore-tooltip.slb-settings-help-tooltip'));
        assert.equal(help.getAttribute('aria-describedby'),'slb-lore-tooltip');
        assert.match(w.document.getElementById('slb-lore-tooltip').textContent,/기존 번역/);
        help.click();
        assert.equal(w.document.getElementById('slb-lore-tooltip'),null);
        help.click();
        help.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
        assert.equal(w.document.getElementById('slb-lore-tooltip'),null);
        help.click();
        w.document.body.dispatchEvent(new w.Event('pointerdown',{bubbles:true}));
        assert.equal(w.document.getElementById('slb-lore-tooltip'),null);
        assert.equal(root.querySelector('.slb-language-help'),null);
        assert.equal(root.querySelector('.slb-ai-note'),null);
        assert.match(group('translation-options').querySelector('.slb-settings-info').dataset.slbHelp,/읽기용/);
        const tabs=[...root.querySelectorAll('[role="tab"]')];
        const panels=[...root.querySelectorAll('[role="tabpanel"]')];
        assert.equal(tabs.length,3);
        assert.equal(panels.length,3);
        assert.deepEqual(tabs.map(tab=>tab.textContent),['번역','화면','데이터']);
        assert.deepEqual(panels.map(panel=>panel.hidden),[false,true,true]);
        const dataPanel=panels[2];
        assert.equal(dataPanel,root.querySelector('.slb-backup-settings'));
        assert.deepEqual([...dataPanel.querySelectorAll('[data-settings-group]')].map(el=>el.dataset.settingsGroup),['backup','export','data']);
        assert.equal(group('data').querySelector('.slb-settings-group-heading strong').textContent,'데이터 초기화');
        for(const id of ['slb-backup-now','slb-backup-import','slb-backup-export-all','slb-backup-clear','slb-export-selected-lorebooks','slb-export-all-lorebooks','slb-clear-translations','slb-clear-backups','slb-reset-extension']) {
            assert.equal(root.querySelectorAll('#'+id).length,1,'no duplicate control '+id);
            assert.ok(dataPanel.querySelector('#'+id),'control remains in data tab '+id);
        }
        assert.equal(root.querySelector('.slb-translation-settings').open,true);
        assert.equal(root.querySelector('.slb-advanced-settings').open,false);
        assert.equal(root.querySelector('.slb-backup-settings').open,false);
        assert.equal(w.getCounters().backupReads,0);
        assert.equal(root.querySelector('#slb-library-launcher-size'),null,'launcher control belongs in the library gear panel');
        assert.equal(root.querySelector('#slb-translate-prompt').value,
            'Existing custom translation instructions');
        assert.equal(root.querySelector('#slb-profile').value,'stored-profile');
        for (const id of ['slb-provider','slb-profile','slb-output-tokens','slb-translate-content',
            'slb-translate-title','slb-translate-keywords','slb-hide-translated-source',
            'slb-translate-prompt','slb-filter-linked-lorebooks',
            'slb-show-mobile-entry-state','slb-show-mobile-token-summary','slb-show-mobile-entry-filters',
            'slb-show-bulk-edit-toolbar','slb-auto-backup-enabled','slb-backup-now','slb-backup-export-all','slb-clear-translations',
            'slb-reset-extension']) {
            assert.ok(root.querySelector('#'+id),'missing native setting '+id);
        }
        assert.equal(root.querySelector('#slb-connected-world-toggle'),null);
        assert.equal(root.querySelector('#slb-options-location'),null,'old location picker removed');
        assert.equal(w.document.querySelector('#world_popup #slb-quick-options'),null);
        assert.equal(root.querySelectorAll('#slb-quick-options-host > #slb-quick-options').length,1,
            'book-wide translation always mounts in extension settings');
        const prompt=root.querySelector('#slb-translate-prompt');
        prompt.value='Unsaved draft text';
        tabs[1].click();
        assert.deepEqual(panels.map(panel=>panel.hidden),[true,false,true]);
        assert.equal(tabs[1].getAttribute('aria-selected'),'true');
        const checkbox=root.querySelector('#slb-filter-linked-lorebooks');
        assert.equal(checkbox.checked,true);
        checkbox.checked=false;
        checkbox.dispatchEvent(new w.Event('change',{bubbles:true}));
        assert.equal(w.getCounters().settings.showOnlyLinkedLorebooks,false);
        assert.equal(w.getCounters().filterSync,1);
        assert.equal(w.getCounters().saves,1);
        assert.equal(w.getCounters().settings.translationPrompt,
            'Existing custom translation instructions');
        const bulk=root.querySelector('#slb-show-bulk-edit-toolbar');
        assert.equal(bulk.checked,false,'the non-native bulk editor is hidden by default');
        bulk.checked=true;
        bulk.dispatchEvent(new w.Event('change',{bubbles:true}));
        assert.equal(w.getCounters().settings.showBulkEditToolbar,true);
        assert.equal(w.getCounters().bulkResets,0);
        bulk.checked=false;
        bulk.dispatchEvent(new w.Event('change',{bubbles:true}));
        assert.equal(w.getCounters().settings.showBulkEditToolbar,false);
        assert.equal(w.getCounters().bulkResets,1,
            'turning the button off must first disarm any active bulk selection');
        assert.equal(w.getCounters().saves,3,'each display change is immediately saved');
        const backup=root.querySelector('.slb-backup-settings');
        tabs[2].click();
        assert.equal(backup.open,true);
        assert.equal(w.getCounters().backupReads,1);
        tabs[2].click();
        assert.equal(w.getCounters().backupReads,1,'same tab does not reread');
        tabs[1].click();
        assert.equal(backup.open,false);
        assert.equal(backup.hidden,true);
        tabs[0].click();
        assert.equal(root.querySelector('#slb-translate-prompt'),prompt);
        assert.equal(prompt.value,'Unsaved draft text');
        assert.equal(w.getCounters().settings.translationPrompt,'Existing custom translation instructions');
        tabs[2].click();
        assert.equal(w.getCounters().backupReads,2,'reentering data tab reads backups once');
    } finally {w.close();}
});

test('collapsed backup settings never initiate IndexedDB retrieval', async () => {
    const dom = makeDOM('<section id="slb-ai-tools"><details class="slb-backup-settings"><summary>Backup</summary><div id="slb-backup-list"></div></details><span id="slb-backup-count"></span></section>');
    const w=dom.window;
    const stubs=`
        const state={backupRenderRunId:0};
        let reads=0;
        const listLorebookBackups=async()=>{reads++;return []};
        const createElement=(tag,cls,text)=>{
            const el=document.createElement(tag);
            if(cls) el.className=cls;
            if(text) el.textContent=text;
            return el;
        };
    `;
    w.eval(stubs + '\n' + productionFunction('renderBackupList') + '\n'
        + 'window.loadBackups=renderBackupList;window.countReads=()=>reads;');
    try {
        await w.loadBackups();
        assert.equal(w.countReads(),0);
        const card=w.document.querySelector('.slb-backup-settings');
        card.open=true;
        await w.loadBackups();
        assert.equal(w.countReads(),1);
        assert.equal(w.document.getElementById('slb-backup-count').textContent,'0개');
        card.open=false;
        await w.loadBackups();
        assert.equal(w.countReads(),1);
    } finally {w.close();}
});

test('unavailable AI connection never erases saved profile', () => {
    const dom=makeDOM('<select id="slb-profile"></select>');
    const w=dom.window;
    const stubs=`
        const settings={profileId:'persist-profile'};
        const getSettings=()=>settings;
        const ConnectionManagerRequestService={getSupportedProfiles(){throw new Error('offline')}};
        let writes=0;
        const saveSettingsDebounced=()=>{writes++};
    `;
    w.eval(stubs + '\n' + productionFunction('fillProfileSelect') + '\n'
        + 'window.fill=fillProfileSelect;window.read=()=>({settings,writes});');
    try {
        w.fill();
        assert.equal(w.read().settings.profileId,'persist-profile');
        assert.equal(w.document.getElementById('slb-profile').value,'persist-profile');
        assert.equal(w.read().writes,0);
    } finally {w.close();}
});

test('shared notifications do not write unrelated actions into translation connection status', () => {
    const dom=makeDOM('<small id="slb-ai-status"></small>');
    const w=dom.window;
    w.eval(`const calls=[]; const slothToastTitle=()=> 'test';
        const toastr=Object.fromEntries(['info','success','warning','error'].map(type=>[type,(message)=>calls.push([type,message])]));
        ${productionFunction('notify')}
        window.send=notify; window.calls=calls;`);
    try {
        const status=w.document.getElementById('slb-ai-status');
        w.send('connection ok','success',false);
        assert.equal(status.textContent,'connection ok');
        w.send('display mode changed','success');
        w.send('backup disabled');
        w.send('backup failed','error');
        assert.equal(status.textContent,'connection ok');
        assert.deepEqual(JSON.parse(JSON.stringify(w.calls)),[['success','connection ok'],['success','display mode changed'],['info','backup disabled'],['error','backup failed']]);
        w.send('connection failed','error',false);
        assert.equal(status.textContent,'connection failed');
    } finally {w.close();}
});
