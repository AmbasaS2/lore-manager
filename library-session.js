const LIBRARY_SESSION_POSITION_KEY = 'slb-library-visible-position-v1';
export function normalizeLibraryRecent(value) {
    if (typeof value?.book !== 'string' || !value.book.trim() || !/^\d+$/.test(String(value.uid))) return null;
    return {
        book: value.book,
        uid: String(value.uid),
        title: typeof value.title === 'string' ? value.title.slice(0, 300) : '',
        offset: Number.isFinite(value.offset) ? Math.min(1e7, Math.max(0, value.offset)) : 0,
        extent: Number.isFinite(value.extent) ? Math.min(1e7, Math.max(0, value.extent)) : 0,
        view: ['source', 'translated'].includes(value.view) ? value.view : '',
        updatedAt: Number.isSafeInteger(value.updatedAt) ? Math.max(0, value.updatedAt) : 0,
    };
}
export function readLibrarySession(doc) {
    try {
        const value = JSON.parse(doc.defaultView.sessionStorage.getItem(LIBRARY_SESSION_POSITION_KEY));
        return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    } catch { return {}; }
}
export function writeLibrarySession(doc, value) {
    try {
        const storage = doc.defaultView.sessionStorage;
        if (Object.keys(value).length) storage.setItem(LIBRARY_SESSION_POSITION_KEY, JSON.stringify(value));
        else storage.removeItem(LIBRARY_SESSION_POSITION_KEY);
    } catch { /* Storage is optional. */ }
}
export function readLibrarySessionPosition(doc) {
    const { left, top } = readLibrarySession(doc);
    return Number.isFinite(left) && Number.isFinite(top) ? { left, top } : null;
}
export function writeLibrarySessionPosition(doc, position) {
    const { pendingRead } = readLibrarySession(doc);
    const value = pendingRead ? { pendingRead } : {};
    if (Number.isFinite(position?.left) && Number.isFinite(position?.top)) {
        value.left = position.left;
        value.top = position.top;
    }
    writeLibrarySession(doc, value);
}
