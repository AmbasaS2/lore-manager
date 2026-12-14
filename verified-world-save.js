// Explicit Manager writes only: no polling, no native event wrapping.
// The caller holds the shared same-page Sloth write lane. Server-side CAS is
// not available in ST 1.19.1: this is conflict detection, not a cross-device lock.
export function sameLorebook(a, b) {
    if (Object.is(a, b)) return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length
        && keys.every(key => Object.hasOwn(b, key) && sameLorebook(a[key], b[key]));
}

export function createVerifiedWorldSaver({ read, list, load, save, cache, onCommitted = async () => {}, onRecovered = async () => {} }) {
    const conflict = () => new Error('다른 화면에서 로어북이 변경되었습니다. 저장하지 않았습니다. 변경 사항을 확인하고 다시 열어주세요.');
    const invalid = () => new Error('로어북을 불러오지 못했습니다.');
    const valid = data => data && typeof data.entries === 'object' && data.entries !== null && !Array.isArray(data.entries);

    async function prepare(book, { create = false, cacheMatches = sameLorebook } = {}) {
        if (!book) throw invalid();
        if (create) {
            if ((await list()).includes(book) || cache.has(book)) throw conflict();
            return null;
        }
        // loadWorldInfo can return cached/native editor data, including edits
        // pending a debounced save. Never discard those or overwrite the disk.
        const cached = await load(book);
        const fresh = await read(book);
        if (!valid(cached) || !valid(fresh)) throw invalid();
        if (!cacheMatches(cached, fresh) || (cache.has(book) && !cacheMatches(cache.get(book), fresh))) throw conflict();
        return structuredClone(fresh);
    }

    async function assertUnchanged(book, baseline, cacheMatches = sameLorebook) {
        if (baseline === null) {
            if ((await list()).includes(book) || cache.has(book)) throw conflict();
            return;
        }
        const current = await read(book);
        if (!valid(current) || !sameLorebook(current, baseline)
            || (cache.has(book) && !cacheMatches(cache.get(book), baseline))) throw conflict();
    }

    async function commit(book, next, baseline, cacheMatches = sameLorebook) {
        if (!valid(next)) throw invalid();
        await assertUnchanged(book, baseline, cacheMatches);
        const expected = structuredClone(next);
        let persisted;
        try {
            // Native immediate save keeps the host's cache and debounce/event
            // behavior. ST 1.19.1 may resolve on HTTP failure: read back.
            await save(book, structuredClone(expected), true);
            persisted = await read(book);
            if (!valid(persisted) || !sameLorebook(persisted, expected)) throw Error('로어북 저장 결과를 확인하지 못했습니다. 최신 내용을 다시 확인해주세요.');
        } catch (error) {
            // The host updates its cache before attempting the write. Remove
            // only our optimistic snapshot; never touch a newer native edit.
            if (cache.has(book) && sameLorebook(cache.get(book), expected)) {
                if (valid(persisted)) cache.set(book, persisted);
                else cache.delete(book);
                if (valid(persisted)) {
                    try { await onRecovered(book, persisted); } catch { /* failure remains explicit */ }
                }
            }
            throw error;
        }
        // Storage is already confirmed. A UI refresh is not another save and
        // must not enter the optimistic-cache failure rollback path.
        await onCommitted(book, persisted);
        return persisted;
    }
    return { prepare, assertUnchanged, commit };
}
