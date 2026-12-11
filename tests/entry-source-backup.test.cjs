const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync(require('node:path').join(__dirname, '../index.js'), 'utf8');
const extract = name => source.match(new RegExp('^(?:async )?function ' + name + '\\([^]*?^}', 'm'))[0];

test('full source replacement writes one fixed slot across books without touching full backups', async () => {
    const records = new Map([['manual', {id:'manual', book:'A', lorebook:{entries:{}}}]]);
    const writes = [];
    let revision = 0;
    const context = vm.createContext({
        state:{backupTasks:new Set(), backupClearInProgress:false},
        BACKUP_SCHEMA_VERSION:1, VERSION:'test', backupId:()=>String(++revision), hashText:String,
        putLorebookBackup:async record=>{writes.push(record);records.set(record.id, record);},
        renderBackupList:()=>{},
    });
    vm.runInContext(extract('createEntrySourceBackup'), context);
    for (let i=0; i<30; i++) {
        await context.createEntrySourceBackup('A'+i, i, 'old'+i, 'new'+i);
    }
    assert.equal(records.size, 2);
    assert.equal(writes.length,30);
    const latest = records.get('latest-entry-source');
    assert.equal(latest.book,'A29');
    assert.equal(latest.uid,'29');
    assert.equal(latest.sourceBefore,'old29');
    assert.equal(latest.replacementHash,'new29');
    assert.equal(latest.lorebook,undefined);
    assert.equal(latest.translations,undefined);
    assert.equal(context.state.backupTasks.size,0);
    await context.createEntrySourceBackup('A',0,'same','same');
    await context.createEntrySourceBackup('A',0,'','new');
    context.state.backupClearInProgress=true;
    assert.equal((await context.createEntrySourceBackup('A',0,'old','new')).status,'clearing');
    assert.equal(writes.length,30);
});

test('full backup retention counts 20 full records independently of the latest source slot', async () => {
    const records = [{id:'latest-entry-source',scope:'entry-source'},...Array.from({length:22},(_,i)=>({id:'full'+i}))];
    const deleted=[];
    const ctx=vm.createContext({BACKUP_RETENTION_TOTAL:20,listLorebookBackups:async()=>records,deleteLorebookBackup:async id=>deleted.push(id)});
    vm.runInContext(extract('pruneLorebookBackups'),ctx);
    await ctx.pruneLorebookBackups();
    assert.deepEqual(deleted,['full20','full21']);
});

test('entry restoration affects only its original text and refuses stale or replaced slots', async () => {
    const record={id:'latest-entry-source',revision:'one',scope:'entry-source',book:'A',uid:'4',sourceBefore:'old',replacementHash:'new'};
    let active=record, content='new', writes=[];
    const ctx=vm.createContext({state:{},getLorebookBackup:async()=>active,showSlbActionDialog:async()=>true,
        uiText:x=>x,notify:()=>{},withLibraryEditSync:async(_b,_u,fn)=>fn(),
        loadWorldInfo:async()=>({entries:{4:{content}}}),findLibraryEntry:(data,uid)=>data.entries[uid],hashText:String,
        writeLibraryOriginal:async(book,uid,old,next,before)=>{await before();writes.push([book,uid,old,next]);content=next;},
    });
    vm.runInContext(extract('getCurrentEntrySourceBackup')+'\n'+extract('restoreEntrySourceBackup'),ctx);
    await ctx.restoreEntrySourceBackup(record);
    assert.deepEqual(writes,[['A','4','new','old']]);
    content='later edit';
    await assert.rejects(ctx.restoreEntrySourceBackup(record),/원문이 이후 변경/);
    active={...record,revision:'two'};
    await assert.rejects(ctx.restoreEntrySourceBackup(record),/최근 원문 백업이 변경/);
    assert.equal(writes.length,1);
});

test('both editor and library full replacement use the small backup path', () => {
    assert.match(extract('reflectEntryTranslation'), /createEntrySourceBackup\(ui\.book, ui\.uid, source, revisedSource\)/);
    assert.match(extract('saveLibraryTranslation'), /createEntrySourceBackup\(book, uid, source, revisedSource\)/);
    assert.doesNotMatch(extract('reflectEntryTranslation'), /createLorebookBackup\(/);
    assert.doesNotMatch(extract('saveLibraryTranslation'), /createLorebookBackup\(/);
    assert.doesNotMatch(extract('createEntrySourceBackup'), /listLorebookBackups\(|pruneLorebookBackups\(|loadWorldInfo\(|structuredClone\(|translationFiles\./);
});
