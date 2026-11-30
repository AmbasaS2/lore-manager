// Optional preview/save bridge. No UI, observers, settings or independent storage.
// A preview is an opaque session token; only an approved, persisted source can
// register its translation, using the Manager's ordinary verified file writer.
export function createSideDraftTranslationBridge(deps) {
    const previews = new WeakMap();
    const id = value => value == null ? null : String(value);
    const snapshot = (book, uid) => JSON.stringify(deps.snapshot(book, uid));
    const assert = (condition, message) => { if (!condition) throw new Error(message); };
    return Object.freeze({
        apiVersion: 1,
        async preview({ book, uid = null, source, signal } = {}) {
            signal?.throwIfAborted();
            assert(typeof book === 'string' && book && typeof source === 'string' && source.trim(), 'Invalid Side Prompt translation source.');
            assert(deps.canTranslate(), 'Configure a Lorebook Manager translation provider first.');
            const target = id(uid);
            if (target !== null) await deps.ensureBook(book);
            signal?.throwIfAborted();
            const pair = { ...(target === null ? deps.getDefaultPair() : deps.getPair(book, target)) };
            assert(pair.sourceLanguage && pair.translationLanguage && pair.sourceLanguage !== pair.translationLanguage, 'Invalid translation language pair.');
            const previous = target === null ? null : snapshot(book, target);
            const text = await deps.translate(source, pair.translationLanguage, signal);
            signal?.throwIfAborted();
            assert(typeof text === 'string' && text.trim(), 'Empty Side Prompt translation.');
            const token = Object.freeze({ text });
            previews.set(token, { book, target, source, pair, previous, text });
            return token;
        },
        async save({ book, uid, created = false, source, preview } = {}) {
            const record = preview && previews.get(preview), target = id(uid);
            assert(record && record.book === book && record.source === source && target !== null, 'Side Prompt translation no longer matches its approved source.');
            assert(created === true || target === record.target, 'Side Prompt translation entry changed.');
            await deps.withWriteLane(book, async () => {
                await deps.ensureBook(book);
                const live = await deps.readBook(book);
                const entry = live?.entries?.[target];
                assert(entry && id(entry.uid) === target && entry.content === source, 'Saved Side Prompt source changed.');
                const current = deps.snapshot(book, target);
                if (created === true) {
                    assert(!current.record && !current.pair, 'A translation already exists for the new entry UID.');
                } else {
                    assert(snapshot(book, target) === record.previous &&
                        JSON.stringify(deps.getPair(book, target)) === JSON.stringify(record.pair),
                        'Side Prompt translation changed during review.');
                }
                deps.writeRecord(book, target, source, record.text, record.pair);
                await deps.flushBook(book);
            });
            previews.delete(preview);
            return true;
        },
    });
}
