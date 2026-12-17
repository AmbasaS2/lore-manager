import { uiText } from './ui-language.js';
import { loreLanguageName } from './lore-language.js';
import { normalizeLibraryRecent, readLibrarySession, writeLibrarySession, writeLibrarySessionPosition } from './library-session.js';
export { normalizeLibraryRecent, readLibrarySessionPosition, writeLibrarySessionPosition } from './library-session.js';

// Independent, on-demand lorebook reader. This module neither watches nor
// reparents SillyTavern's WorldInfo DOM. Original data remains in ST world files.
export const LIBRARY_BOOK_TYPES = Object.freeze({
    general: '카드파일',
    memory: '메모리',
    world: '백과사전',
    people: '인물록',
});
const LIBRARY_THEME_LABELS = Object.freeze({
    mac: '맥북',
    blackberry: '블랙베리',
    ebook: 'E북 서재',
    antique: '클래식 아카이브',
});
const FOLDER_PATHS = Object.freeze({
    all: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    general: 'M3 5h18v14H3z M7 10h10 M7 14h7',
    memory: 'M5 3h14v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M7 3v18 M10 8h6 M10 12h6',
    world: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M16 12a4 9 0 1 1-8 0 4 9 0 0 1 8 0z M3 12h18 M5 7h14 M5 17h14',
    people: 'M15.5 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0z M5 20v-2a7 7 0 0 1 14 0v2z',
});
// Distinct BlackBerry app icons, independent of the book title.
const APP_PATHS = Object.freeze({
    general: 'M3 4h18v16H3z M3 9h18 M7 13h10 M7 17h7',
    memory: 'M5 2h15v20H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z M7 2v20 M10 7h6 M10 12h6 M10 17h4',
    world: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M16 12a4 9 0 1 1-8 0 4 9 0 0 1 8 0z M3 12h18 M5 7h14 M5 17h14',
    people: 'M5 2h14a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z M15 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0z M6 18v-1a6 6 0 0 1 12 0v1',
});
function folderGlyph(doc, type, paths = FOLDER_PATHS) {
    const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const path = doc.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', paths[type]);
    svg.append(path);
    return svg;
}
const MAC_READER_APPS = Object.freeze({ general: 'Preview', memory: 'Notes', world: 'Dictionary', people: 'Contacts' });
// Korean 가나다 order, Latin alphabetical order, natural numeric sorting.
const LIBRARY_TITLE_COLLATOR = new Intl.Collator('ko', { numeric: true, sensitivity: 'base' });

export function orderedLoreEntries(book) {
    const entries = Object.values(book?.entries || {}).filter(item => item && typeof item.content === 'string');
    // Reader-only numeric World Info Order. displayIndex belongs to the editor
    // and may be unrelated to the order values or numbered memory titles.
    // Missing/invalid orders follow numeric orders in ascending order; ties
    // retain the source-file order. Descending is the exact reversed list.
    return entries.map((entry, index) => {
        const raw = entry.order;
        const numeric = typeof raw === 'number' || (typeof raw === 'string' && raw.trim() !== '')
            ? Number(raw) : NaN;
        return { entry, index, order: Number.isFinite(numeric) ? numeric : Infinity };
    }).sort((a, b) => a.order === b.order ? a.index - b.index : a.order < b.order ? -1 : 1)
        .map(item => item.entry);
}

// User-defined book tags are metadata, never lorebook entry properties.
export function normalizeLibraryTags(tags) {
    if (!Array.isArray(tags)) return [];
    return [...new Set(tags.filter(tag => typeof tag === 'string').map(tag => tag.trim()).filter(Boolean))].slice(0, 8);
}

export function canonicalLibraryBookNames(worldNames) {
    return [...new Set((Array.isArray(worldNames) ? worldNames : [])
        .filter(name => typeof name === 'string' && name.trim()))];
}

// ST stores uploaded images at user/images/*. Do not render external URLs,
 // data: payloads or executable URLs from untrusted extension settings.
export function safeLibraryImagePath(value) {
    if (typeof value !== 'string') return '';
    const path = value.startsWith('/') ? value : '/' + value;
    if (!path.startsWith('/user/images/') || path.includes('..') || path.includes('\\')
        || /[<>?#]/.test(path) || /[\r\n\0]/.test(path)) return '';
    return path;
}

export function uniqueLibraryBooks(names, linkedNames) {
    const unique = [...new Set((names || []).map(String).map(value => value.trim()).filter(Boolean))];
    const linked = linkedNames instanceof Set ? linkedNames : null;
    return unique.map(name => ({ name, linked: linked === null || linked.has(name) }));
}

function element(doc, tag, className = '', text = '') {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
}

function button(doc, className, label, action, uid = null) {
    const node = element(doc, 'button', className, label);
    node.type = 'button';
    if (action) node.dataset.action = action;
    if (uid !== null) node.dataset.uid = String(uid);
    return node;
}

function faIcon(doc, icon) {
    const node = element(doc, 'i', 'fa-solid fa-' + icon);
    node.setAttribute('aria-hidden', 'true');
    return node;
}

export function normalizeLibraryLauncherSize(value) {
    const number = value === null || value === undefined || String(value).trim() === '' ? NaN : Number(value);
    return Number.isFinite(number) ? Math.min(80, Math.max(28, Math.round(number))) : 44;
}

export function normalizeLibraryFontScale(value) {
    const n = value === null || value === undefined || String(value).trim() === '' ? NaN : Number(value);
    return Number.isFinite(n) ? Math.min(125, Math.max(90, Math.round(n / 5) * 5)) : 100;
}

// Preserve the existing stored pixel preference; expose only seven size levels.
const LAUNCHER_LEVEL_SIZES = Object.freeze([28, 36, 44, 53, 62, 71, 80]);
function launcherLevelForSize(value) {
    const size = normalizeLibraryLauncherSize(value);
    return LAUNCHER_LEVEL_SIZES.reduce((best, next, i) =>
        Math.abs(next - size) < Math.abs(LAUNCHER_LEVEL_SIZES[best - 1] - size) ? i + 1 : best, 1);
}
function launcherSizeForLevel(value) {
    const level = Number(value);
    return Number.isInteger(level) && level >= 1 && level <= 7 ? LAUNCHER_LEVEL_SIZES[level - 1] : null;
}

function dateLabel(title) {
    const found = String(title || '').match(/\b(?:19|20)\d{2}[./-](?:0?[1-9]|1[0-2])[./-](?:[0-2]?\d|3[01])\b/);
    return found ? found[0].replace(/[./]/g, '-') : '';
}

// Read only a bounded prefix. Strip structural markup for list text only,
// without evaluating macros or constructing a DOM from user content.
export function libraryExcerpt(value, limit = 240, timeline = false) {
    const text = String(value || '').slice(0, 1024);
    let out = '', depth = 0;
    for (let i = 0; i < text.length;) {
        if (text.startsWith('{{', i)) { depth++; i += 2; continue; }
        if (depth) {
            if (text.startsWith('}}', i)) { depth--; i += 2; if (!depth) out += ' '; }
            else i++;
            continue;
        }
        if (text[i] === '<' && /^<\/?[\p{L}_:!?]/u.test(text.slice(i, i + 4))) {
            if (text.startsWith('<!--', i)) {
                const end = text.indexOf('-->', i + 4);
                if (end < 0) break;
                i = end + 3;
            } else {
                let quote = '';
                while (++i < text.length) {
                    if (quote) { if (text[i] === quote) quote = ''; }
                    else if (text[i] === '"' || text[i] === "'") quote = text[i];
                    else if (text[i] === '>') { i++; break; }
                }
            }
            out += ' ';
        } else out += text[i++];
    }
    const plain = (timeline ? out : out.replace(/\s+/gu, ' ')).trim();
    const chars = Array.from(plain.slice(0, 2 * limit + 2));
    return chars.length > limit ? chars.slice(0, limit).join('').trimEnd() + (timeline ? '…' : '') : plain;
}

// A timeline is a view of stored data, never a new AI-generated summary.
export function memoryTimelinePreview(content, title = '') {
    const text = String(content || '').trim();
    const lines = text.split(/\r?\n/u);
    const heading = line => line.trim().replace(/^#{1,6}\s+/u, '').replace(/\*\*|__/gu, '').trim();
    const datePattern = /^(?:Timeline|타임라인|시간선|시간대|일시|날짜)\s*[:：]/iu;
    const dateIndex = lines.findIndex(line => datePattern.test(heading(line)));
    const marker = dateIndex < 0 ? '' : heading(lines[dateIndex]).replace(/^[^:：]+[:：]\s*/u, '').trim();
    const date = marker && !/^(?:unknown|not established|미상|알 수 없음|불명|미확인)[.!]?$/iu.test(marker)
        ? marker : dateLabel(title);

    // Use one reading stream in both states. Remove a leading date only
    // when it is already shown verbatim above the title; a standalone Scene
    // heading is just the opening label, not part of the narrative. All
    // other sections (including Result) stay in their original order.
    let first = dateIndex === 0 && marker && date === marker ? 1 : 0;
    while (first < lines.length && !lines[first].trim()) first++;
    if (/^(?:Scene|장면|씬)\s*[:：]?$/iu.test(heading(lines[first] || ''))) first++;
    const body = lines.slice(first).join('\n').trim() || text;
    // Bound excerpt work even for very long entries and preserve Unicode.
    const preview = libraryExcerpt(body, 100, true);
    return { date, text: preview, body };
}

// Collapsed timeline previews are intentionally a tiny, inert subset.
export function appendTimelinePreviewInline(target, source) {
    // The caller supplies the existing <=100-code-point excerpt (+ ellipsis).
    // Recognize ATX headings without invoking the full Markdown renderer.
    const heading = line => line.match(/^ {0,3}(#{1,6})[ \t]+(\S.*)$/u)
        || line.match(/^ {0,3}(#{2,6})([\p{L}\p{N}].*)$/u);
    const lines = source.split(/\r?\n/u);
    if (!lines.some(line => heading(line))) {
        appendTimelineInline(target, source);
        return;
    }
    const doc = target.ownerDocument;
    let fence = '';
    for (const [index, line] of lines.entries()) {
        if (index) target.append('\n');
        const marker = line.match(/^ {0,3}(\x60{3,}|~{3,})/u)?.[1];
        if (marker) {
            if (!fence) fence = marker;
            else if (marker[0] === fence[0] && marker.length >= fence.length
                && /^ {0,3}(?:\x60{3,}|~{3,})[ \t]*$/u.test(line)) fence = '';
            target.append(line);
            continue;
        }
        if (fence) {
            target.append(line);
            continue;
        }
        const match = heading(line);
        if (!match) {
            appendTimelineInline(target, line);
            continue;
        }
        const label = doc.createElement('strong');
        label.className = 'slb-library-preview-heading';
        appendTimelineInline(label, match[2].replace(/[ \t]+#+[ \t]*$/u, '').trimEnd());
        target.append(label);
    }
}

function appendTimelineInline(target, source) {
    // Only safe paired inline delimiters: no HTML, images or links.
    const doc = target.ownerDocument;
    const styles = { '***': ['strong', 'em'], '___': ['strong', 'em'],
        '**': ['strong'], '__': ['strong'], '*': ['em'], '_': ['em'], '~~': ['del'] };
    const tokens = Array.from(source.matchAll(/\\[\\`*_~]|`+|\*+|_+|~+/gu), m =>
        ({ mark: m[0], start: m.index, end: m.index + m[0].length }));
    if (!tokens.length) {
        target.append(source);
        return;
    }
    const space = ch => !ch || /\s/u.test(ch);
    const word = ch => Boolean(ch && /[\p{L}\p{N}]/u.test(ch));
    function findClose(i, limit) {
        const open = tokens[i], code = open.mark[0] === '`';
        if (!code && (!Object.hasOwn(styles, open.mark) || space(source[open.end])
            || (open.mark[0] === '_' && word(source[open.start - 1])))) return -1;
        for (let j = i + 1; j < limit; j++) {
            const close = tokens[j];
            if (/[\r\n]/u.test(source.slice(open.end, close.start))) return -1;
            if (!code && close.mark[0] === '`') {
                const codeEnd = findClose(j, limit);
                if (codeEnd !== -1) j = codeEnd;
                continue;
            }
            if (close.mark !== open.mark || close.start <= open.end) continue;
            if (code || (!space(source[close.start - 1])
                && (open.mark[0] !== '_' || !word(source[close.end])))) return j;
        }
        return -1;
    }
    function emit(parent, first, limit, start, end) {
        let cursor = start;
        for (let i = first; i < limit; i++) {
            const token = tokens[i];
            if (token.mark[0] === '\\') {
                parent.append(source.slice(cursor, token.start), token.mark.slice(1));
                cursor = token.end;
                continue;
            }
            const closeIndex = findClose(i, limit);
            if (closeIndex === -1) continue; // Preserve unmatched/truncated syntax as literal text.
            const close = tokens[closeIndex];
            parent.append(source.slice(cursor, token.start));
            if (token.mark[0] === '`') {
                const node = doc.createElement('code');
                node.textContent = source.slice(token.end, close.start);
                parent.append(node);
            } else {
                let node = parent;
                for (const tag of styles[token.mark]) {
                    const child = doc.createElement(tag);
                    node.append(child);
                    node = child;
                }
                emit(node, i + 1, closeIndex, token.end, close.start);
            }
            cursor = close.end;
            i = closeIndex;
        }
        parent.append(source.slice(cursor, end));
    }
    emit(target, 0, tokens.length, 0, source.length);
}

// Preserve rendered Markdown and exact text, including quotes across inline
// emphasis. Never inspect attributes, links, code, or hidden entries.
export function highlightLibraryDialogue(target) {
    const doc = target.ownerDocument;
    const blocks = new Set(['P','DIV','LI','UL','OL','BLOCKQUOTE','H1','H2','H3','H4','H5','H6','TABLE','TR','TD','TH','BR','HR']);
    const excluded = new Set(['A','CODE','PRE','Q','SCRIPT','STYLE','TEXTAREA']);
    let parts = [];
    function flush() {
        if (!parts.length) return;
        const text = parts.map(node => node.data).join('');
        const ranges = [...text.matchAll(/"[^"\r\n]+"|“[^”\r\n]+”/gu)].map(m => [m.index, m.index + m[0].length]);
        let offset = 0, i = 0;
        for (const node of parts) {
            const value = node.data, end = offset + value.length;
            while (i < ranges.length && ranges[i][1] <= offset) i++;
            if (i < ranges.length && ranges[i][0] < end) {
                const fragment = doc.createDocumentFragment();
                let cursor = 0;
                for (let j = i; j < ranges.length && ranges[j][0] < end; j++) {
                    const start = Math.max(0, ranges[j][0] - offset);
                    const stop = Math.min(value.length, ranges[j][1] - offset);
                    fragment.append(value.slice(cursor, start));
                    const mark = doc.createElement('span');
                    mark.className = 'slb-library-dialogue';
                    mark.textContent = value.slice(start, stop);
                    fragment.append(mark);
                    cursor = stop;
                }
                fragment.append(value.slice(cursor));
                node.replaceWith(fragment);
            }
            offset = end;
        }
        parts = [];
    }
    function walk(node) {
        if (node.nodeType === 3) { parts.push(node); return; }
        if (node.nodeType !== 1) return;
        if (excluded.has(node.tagName) || node.classList.contains('slb-library-dialogue')) { flush(); return; }
        const block = blocks.has(node.tagName);
        if (block) flush();
        for (const child of [...node.childNodes]) walk(child);
        if (block) flush();
    }
    walk(target); flush();
}

export function createStandaloneLibrary({
    document: doc,
    listBooks,
    linkedBooks,
    loadBook,
    saveContent,
    saveInjection,
    saveLoreSettings = null,
    getLoreTargets = null,
    openGuide,
    loadTranslations,
    probeTranslationFiles = null,
    translationFor,
    searchTranslationFor = translationFor,
    renderReadMarkdown = null,
    getEntryTokenCount = null,
    translateOne,
    autoTranslateOne = null,
    reviseDraft = null,
    saveTranslation,
    saveTitle = null,
    deleteEntry = null,
    renameBook = null,
    deleteBook = null,
    openAdvanced,
    getType,
    setType,
    getTypeMap = null,
    getTags = () => [],
    getTagMap = null,
    getTagOrder = () => [],
    setTagOrder = null,
    deleteGlobalTag = null,
    renameGlobalTag = null,
    setTags = async () => {},
    getEntryImage = () => '',
    getEntryImageMap = () => null,
    uploadEntryImage = async () => {},
    removeEntryImage = async () => {},
    getBookCover = () => '',
    getBookCoverMap = null,
    uploadBookCover = async () => {},
    removeBookCover = async () => {},
    getTheme = () => 'antique',
    setTheme = async () => {},
    getLauncherSize = () => 44,
    setLauncherSize = async () => {},
    getFontScale = () => 100,
    setFontScale = async () => {},
    getWindowSize = () => null,
    setWindowSize = () => {},
    getWindowPosition = () => null,
    setWindowPosition = () => {},
    getShelfRows = () => 3,
    setShelfRows = async () => {},
    getListPageSize = () => 5,
    setListPageSize = async () => {},
    getListOrder = () => 'normal',
    getMemoryView = () => 'page',
    setMemoryView = async () => {},
    setListOrder = async () => {},
    getCleanVariant = () => 'mac',
    setCleanVariant = async () => {},
    getLinkedOnly = () => true,
    getCharacterName = () => '',
    getFavoritesEnabled = () => true,
    setFavoritesEnabled = async () => {},
    getFavorites = () => [],
    setFavorites = async () => {},
    getRecent = () => null,
    setRecent = () => {},
    getResumeScope = () => '',
    setLinkedOnly = async () => {},
    notify,
}) {
    let overlay = null;
    let originalFocus = null;
    let currentBook = '';
    let currentData = null;
    let entries = [];
    let selectedUid = null;
    let bookReadView = 'translated';
    let query = '';
    let catalogPage = 0;
    let diaryTocPage = 0;
    let memoryTocCollapsed = true;
    let worldTocCollapsed = true;
    let peopleTocCollapsed = true;
    let allBooks = false;
    let loadVersion = 0;
    let externalOpenSerial = 0;
    let edit = null;
    let saving = false;
    // At most one automatic request and one latest explicitly opened item.
    // Rendering, preview lists, search and scroll do not start translations.
    let autoOpenPending = null;
    let autoOpenRunning = null;
    let searchIndex = new Map();
    let searchIndexDirty = true;
    let entryNumbers = new Map();
    let filteredCache = null;
    let shelfColumnCount = 0;
    let diaryPageCount = 0;
    let favorites = new Set();
    let recent = null;
    let recentVersion = 0;
    let recentInitialized = false;
    let recentTitleRequest = null;
    let shelfResumeControl = null;
    let readingNodes = [];
    let readingScroller = null;
    let readingEvent = '';
    let readingTimer = null;
    let pendingBookRender = null;
    let globalSearchSerial = 0;
    let globalSearchOpen = false;
    let globalSearchRunning = false;
    let bookNames = [];
    let linkedNames = null;
    let characterName = '';
    let activationCounts = {};
    let renderedCounts = null;
    let shelfContextDirty = false;
    let shelfTag = 'all';
    let shelfRows = [1, 2, 3].includes(Number(getShelfRows())) ? Number(getShelfRows()) : 3;
    let worldTocPage = 0;
    let peoplePage = 0;
    let shelfType = 'all';
    let shelfScope = '';
    let shelfFavorites = false;
    let shelfQuery = '';
    let diaryIndex = 0;
    const memoryViews = ['continuous', 'timeline', 'page'];
    const preferredMemoryView = (book = currentBook) => {
        const value = getMemoryView(book);
        return memoryViews.includes(value) ? value : 'page';
    };
    let memoryView = preferredMemoryView();
    let memoryStreamStart = 0;
    let memoryStreamEnd = 0;
    function resetMemoryStream() {
        memoryStreamStart = Math.floor(diaryIndex / libraryPageSize()) * libraryPageSize();
        memoryStreamEnd = memoryStreamStart + libraryPageSize();
    }
    let worldQuery = '';
    let peopleQuery = '';
    let settingsOpen = false;
    let resizeCleanup = null;
    let dragCleanup = null;
    let movedByUser = false;
    let viewportCleanup = null;
    let floatingSize = null;
    let tagSaving = false;
    let tagDraft = '';
    let tagInitial = '';
    let tagPanelExpanded = false;
    let bookTagPanel = null;
    let tagManaging = false;
    let coverEditor = null;
    let coverContextBook = '';
    let activeCoverMenu = null;
    let suppressCoverClick = '';
    let bookManagementSaving = false;
    let pendingBookChange = null;
    let coverLongPressTimer = null;
    let coverLongPressPointer = null;
    let activeToolsUid = null;
    let activeReaderTool = null;
    let readerToolsLayers = [];
    let injectionPicker = null;
    let injectionSaving = false;
    let readerToolsScroller = null;
    let readerToolsScrollTop = 0;
    let confirmation = null;
    let appearanceSaving = false;
    let minimized = false;
    let pendingExternalWorldUpdate = null;
    let pendingTranslationRefresh = null;
    let pendingExternalWorldFlush = false;
    let minimizedLauncherPosition = null;
    // Desired top-left anchor, independent of viewport clamping.
    let launcherAnchor = null;
    let deferredInitialShelf = false;
    let launcherSize = 44;
    let minimizedDragCleanup = null;
    let ignoreMinimizedClick = false;
    let savedScrollPositions = [];
    // Only the currently opened book can have a pending, explicitly selected
    // image. These File objects are never stored in ST settings.

    function setReadingAnchor(next) {
        if (!next && !recent) return;
        if (next && recent?.book === next.book && recent.uid === next.uid && recent.title === next.title
            && recent.offset === next.offset && recent.view === next.view) return;
        recentVersion = Math.max(Date.now(), recentVersion + 1);
        recent = next ? { ...next, updatedAt: recentVersion } : null;
        // Bridge only SillyTavern's pending settings save on a same-tab reload.
        // The existing per-account libraryRecent setting remains authoritative.
        const session = readLibrarySession(doc);
        session.pendingRead = { scope: getResumeScope(), at: recentVersion, position: recent };
        writeLibrarySession(doc, session);
        setRecent(recent);
        syncResumeControl();
    }
    function readSavedAnchor() {
        const saved = normalizeLibraryRecent(getRecent());
        const session = readLibrarySession(doc);
        const pending = session.pendingRead;
        if (!pending) return saved;
        const position = normalizeLibraryRecent(pending.position);
        const usable = pending.scope === getResumeScope() && Number.isSafeInteger(pending.at)
            && pending.at > (saved?.updatedAt || 0) && (position || (saved && pending.position === null));
        if (!usable) {
            delete session.pendingRead;
            writeLibrarySession(doc, session);
            return saved;
        }
        recentVersion = pending.at;
        setRecent(position);
        return position;
    }
    function rememberEntry(uid, offset = null, extent = null, forceDetails = false) {
        const id = String(uid);
        if (!/^\d+$/.test(id)) return;
        const previous = recent?.book === currentBook && recent.uid === id ? recent : null;
        const entry = entries[entryNumbers.get(id) - 1];
        if (!entry) return;
        const measured = offset === null ? previous?.offset || 0 : Math.floor(Math.max(0, offset) / 16) * 16;
        if (previous && !forceDetails && measured === previous.offset && previous.title) return;
        const translation = previous?.view && previous.title && !forceDetails ? null : translationFor(currentBook, entry);
        const title = forceDetails || !previous?.title
            ? (translation?.title?.trim() || String(entry.comment || '').trim() || uiText("항목 #") + id).slice(0, 300)
            : previous.title;
        const view = bookReadView;
        setReadingAnchor({
            book: currentBook, uid: id, title, offset: Math.min(1e7, measured),
            extent: extent === null ? previous?.extent || 0 : Math.min(1e7, Math.ceil(extent)), view,
        });
    }
    let lastCapturedScrollTop = null;
    function captureReadingPosition() {
        if (readingTimer !== null) doc.defaultView.clearTimeout(readingTimer);
        readingTimer = null;
        if (!readingScroller || !readingNodes.length || minimized || !currentData) return;
        const scrollTop = readingScroller.scrollTop;
        if (lastCapturedScrollTop === scrollTop) return;
        lastCapturedScrollTop = scrollTop;
        const viewport = readingScroller.getBoundingClientRect();
        const readingLine = viewport.top + 16;
        // Nodes come from the current page or the explicitly loaded stream.
        // Binary search the vertical stream instead of sweeping the DOM.
        let first = 0, last = readingNodes.length - 1;
        while (first < last) {
            const middle = Math.floor((first + last) / 2);
            if (readingNodes[middle].getBoundingClientRect().bottom > readingLine) last = middle;
            else first = middle + 1;
        }
        let node = readingNodes[first];
        let bounds = node.getBoundingClientRect();
        // In a two-page spread, preserve the page the reader actually chose.
        const facingPage = readingNodes.length === 2 && first === 0 && readingNodes[1];
        if (facingPage && facingPage.dataset.uid === recent?.uid) {
            const facingBounds = facingPage.getBoundingClientRect();
            if (Math.abs(facingBounds.top - bounds.top) < 8) { node = facingPage; bounds = facingBounds; }
        }
        if (bounds.height > 0 && bounds.top < viewport.bottom)
            rememberEntry(node.dataset.uid, Math.min(bounds.height - 1, scrollTop <= 0 ? 0 : viewport.top - bounds.top), bounds.height);
    }
    function onReadingScroll() {
        if (readingEvent === 'scrollend') { captureReadingPosition(); return; }
        if (readingTimer !== null) doc.defaultView.clearTimeout(readingTimer);
        readingTimer = doc.defaultView.setTimeout(captureReadingPosition, 220);
    }
    function pauseReadingPosition() {
        if (readingTimer !== null) doc.defaultView.clearTimeout(readingTimer);
        readingTimer = null;
        if (readingScroller) {
            readingScroller.removeEventListener(readingEvent, onReadingScroll);
            doc.defaultView.removeEventListener('pagehide', captureReadingPosition);
        }
        readingScroller = null;
        lastCapturedScrollTop = null;
    }
    function resumeReadingPosition() {
        if (readingScroller || !readingNodes.length || minimized) return;
        readingScroller = overlay.querySelector('.slb-library-screen-scroll')
            || overlay.querySelector('.slb-library-body');
        lastCapturedScrollTop = readingScroller.scrollTop;
        readingEvent = 'onscrollend' in readingScroller ? 'scrollend' : 'scroll';
        readingScroller.addEventListener(readingEvent, onReadingScroll, { passive: true });
        doc.defaultView.addEventListener('pagehide', captureReadingPosition);
    }
    function resetReaderScroll() {
        const scroller = readingScroller || overlay?.querySelector('.slb-library-screen-scroll');
        if (scroller) scroller.scrollTop = 0;
        lastCapturedScrollTop = 0;
    }
    function syncResumeControl() {
        const control = shelfResumeControl;
        if (!control) return;
        const available = recent && bookNames.includes(recent.book);
        control.hidden = !available;
        if (available) control.querySelector('strong').textContent =
            recent.book + ' · ' + (recent.title || uiText("항목 #") + recent.uid);
    }
    function makeResumeControl() {
        const control = button(doc, 'slb-library-resume', '', 'resume-reading');
        const icon = element(doc, 'span', 'slb-library-resume-icon');
        icon.append(faIcon(doc, 'bookmark'));
        const arrow = element(doc, 'span', 'slb-library-resume-arrow', '›');
        icon.setAttribute('aria-hidden', 'true');
        arrow.setAttribute('aria-hidden', 'true');
        const text = element(doc, 'span', 'slb-library-resume-copy');
        text.append(element(doc, 'span', '', uiText("이어 읽기")), element(doc, 'strong'));
        control.append(icon, text, arrow);
        return control;
    }
    function resolveLegacyRecent() {
        const anchor = recent;
        if (!anchor || anchor.title || !bookNames.includes(anchor.book) || recentTitleRequest?.anchor === anchor) return;
        const request = { anchor, result: Promise.resolve().then(() => loadBook(anchor.book)) };
        recentTitleRequest = request;
        request.result.then(data => {
            if (!isOpen() || minimized || currentBook || recent !== anchor || recentTitleRequest !== request) return;
            const entry = findBookEntry(data, anchor.uid);
            if (entry) setReadingAnchor({
                ...anchor, title: String(entry.comment || '').trim().slice(0, 300) || uiText("항목 #") + anchor.uid,
            });
            else if (data?.entries) setReadingAnchor(null);
        }).catch(() => { /* A failed read does not invalidate a saved location. */ }).finally(() => {
            if (recentTitleRequest === request) recentTitleRequest = null;
        });
    }
    function findBookEntry(data, uid) {
        uid = String(uid);
        const direct = data?.entries?.[uid];
        if (String(direct?.uid) === uid && typeof direct?.content === 'string') return direct;
        return Object.values(data?.entries || {}).find(entry => String(entry?.uid) === uid
            && typeof entry?.content === 'string');
    }

    function isOpen() { return Boolean(overlay?.isConnected); }
    function libraryPageSize() {
        const value = Number(getListPageSize());
        return [5, 10, 20].includes(value) ? value : 5;
    }
    function pageData(total, current) {
        const size = libraryPageSize();
        const pageCount = Math.max(1, Math.ceil(total / size));
        const page = Math.min(Math.max(0, current), pageCount - 1);
        return { size, page, pageCount, start: page * size };
    }
    function libraryListOrder() {
        const order = getListOrder();
        return ['normal', 'reverse', 'title-asc', 'title-desc'].includes(order) ? order : 'normal';
    }
    function pageSizePicker() {
        // A single persisted setting shared across the four reader styles.
        // Place its selector next to each contents pager, never in settings.
        const select = element(doc, 'select', 'slb-library-page-size-select');
        select.setAttribute('aria-label', uiText("한 페이지에 표시할 항목 수"));
        select.setAttribute('title', uiText("한 페이지에 표시할 항목 수"));
        for (const size of [5, 10, 20]) {
            const option = element(doc, 'option', '', size + uiText("개"));
            option.value = String(size);
            select.append(option);
        }
        select.value = String(libraryPageSize());
        return select;
    }
    function pageOrderPicker() {
        const select = element(doc, 'select', 'slb-library-order-select');
        select.setAttribute('aria-label', uiText("목록 정렬 순서"));
        select.setAttribute('title', uiText("Order(로어북 순서값) 또는 제목 기준 정렬"));
        for (const [value, label] of [
            ['normal', 'Order↑'], ['reverse', 'Order↓'],
            ['title-asc', uiText("제목↑")], ['title-desc', uiText("제목↓")],
        ]) {
            const option = element(doc, 'option', '', label);
            option.value = value;
            select.append(option);
        }
        select.value = libraryListOrder();
        return select;
    }
    function pageOptions() {
        const options = element(doc, 'div', 'slb-library-page-options');
        options.append(pageSizePicker(), pageOrderPicker());
        return options;
    }
    function pageNavigation(previous, index, next) {
        const group = element(doc, 'div', 'slb-library-page-navigation');
        const [pageText, countText] = index.split(' / ');
        const page = Number(pageText) || 1;
        const pageCount = Math.max(1, Number(countText) || 1);
        const prefix = previous.dataset.action.replace(/-prev$/, '');
        const jump = button(doc, 'slb-library-page-jump', '', 'page-jump');
        jump.dataset.prefix = prefix;
        jump.dataset.page = String(page);
        jump.dataset.pageCount = String(pageCount);
        jump.setAttribute('aria-label', uiText("페이지 이동 · ") + page + ' / ' + pageCount);
        jump.setAttribute('title', uiText("페이지 번호를 눌러 이동"));
        jump.append(element(doc, 'small', '', index));
        const editor = element(doc, 'span', 'slb-library-page-jump-editor');
        editor.hidden = true;
        const input = element(doc, 'input', 'slb-library-page-jump-input');
        input.type = 'number';
        input.inputMode = 'numeric';
        input.min = '1';
        input.max = String(pageCount);
        input.step = '1';
        input.value = String(page);
        input.dataset.prefix = prefix;
        input.setAttribute('aria-label', uiText("이동할 페이지 번호 (1–") + pageCount + ')');
        input.autocomplete = 'off';
        input.addEventListener('keydown', event => {
            if (event.key === 'Enter') {
                event.preventDefault();
                event.stopPropagation();
                finishPageJump(input, true);
            } else if (event.key === 'Escape') {
                // Escape cancels only this numeric input, not the whole reader.
                event.preventDefault();
                event.stopPropagation();
                finishPageJump(input, false);
            }
        });
        input.addEventListener('blur', () => {
            if (!editor.hidden) finishPageJump(input, true);
        });
        editor.append(input, element(doc, 'small', '', '/ ' + pageCount));
        const first = button(doc, 'slb-library-page-edge', '«', prefix + '-first');
        first.disabled = page <= 1;
        first.setAttribute('aria-label', uiText("첫 페이지"));
        first.setAttribute('title', uiText("첫 페이지"));
        const last = button(doc, 'slb-library-page-edge', '»', prefix + '-last');
        last.disabled = page >= pageCount;
        last.setAttribute('aria-label', uiText("마지막 페이지"));
        last.setAttribute('title', uiText("마지막 페이지"));
        group.append(first, previous, jump, editor, next, last);
        return group;
    }
    function openPageJump(buttonNode) {
        const group = buttonNode.closest('.slb-library-page-navigation');
        const editor = group?.querySelector('.slb-library-page-jump-editor');
        const input = editor?.querySelector('.slb-library-page-jump-input');
        if (!input) return;
        // Number inputs cannot reliably select their contents in Chrome.
        // Start blank with the current page as a hint, so typing 18 goes
        // directly to page 18 instead of accidentally appending to "1".
        input.value = '';
        input.placeholder = buttonNode.dataset.page;
        buttonNode.hidden = true;
        editor.hidden = false;
        input.focus();
    }
    async function finishPageJump(input, commit) {
        const editor = input.closest('.slb-library-page-jump-editor');
        if (!editor || editor.hidden) return;
        editor.hidden = true;
        const group = editor.closest('.slb-library-page-navigation');
        const jump = group?.querySelector('[data-action="page-jump"]');
        if (!jump) return;
        jump.hidden = false;
        const pageCount = Number(jump.dataset.pageCount);
        const currentPage = Number(jump.dataset.page);
        const inputPage = Number(input.value);
        if (!commit || !Number.isFinite(inputPage) || input.value.trim() === '') {
            jump.focus?.();
            return;
        }
        const target = Math.max(1, Math.min(Math.trunc(inputPage), pageCount));
        if (target === currentPage) { jump.focus?.(); return; }
        const decision = discardOrStay({ allowTags: true });
        if (decision !== true && !await decision) {
            jump.focus?.();
            return;
        }
        const prefix = input.dataset.prefix;
        if (prefix === 'catalog-list') {
            catalogPage = target - 1;
            selectedUid = null;
        } else if (prefix === 'memory-list') {
            diaryTocPage = target - 1;
        } else if (prefix === 'world') {
            worldTocPage = target - 1;
        } else if (prefix === 'people') {
            peoplePage = target - 1;
        } else return;
        resetEdit();
        renderBook();
        overlay?.querySelector('[data-action="page-jump"][data-prefix="' + prefix + '"]')?.focus?.();
    }
    function pageButtons(actionPrefix, page, total, label, includeOptions = true) {
        const info = pageData(total, page);
        const pager = element(doc, 'nav', 'slb-library-list-pages');
        pager.setAttribute('aria-label', label + uiText(" 페이지 · ") + total + uiText("개 항목"));
        const previous = button(doc, '', '‹', actionPrefix + '-prev');
        previous.disabled = info.page === 0;
        previous.setAttribute('aria-label', uiText("이전 ") + label);
        const next = button(doc, '', '›', actionPrefix + '-next');
        next.disabled = info.page >= info.pageCount - 1;
        next.setAttribute('aria-label', uiText("다음 ") + label);
        pager.append(pageNavigation(previous, (info.page + 1) + ' / ' + info.pageCount, next));
        if (includeOptions) pager.append(pageOptions());
        return pager;
    }
    function libraryTheme() {
        const value = getTheme();
        return value === 'clean' ? 'ebook'
            : Object.hasOwn(LIBRARY_THEME_LABELS, value) ? value : 'mac';
    }
    function notifyStatus(message, type = 'info') {
        // Only explicit AI starts get a short ST progress toast. Ordinary
        // reading, background hydration and successful saves stay quiet.
        if (type === 'progress') notify?.(message, type, true);
        else if (type === 'warning' || type === 'error') notify?.(message, type);
    }
    function hasPendingEdit({ allowTags = false } = {}) {
        return Boolean((edit && edit.textarea && edit.textarea.value !== edit.initial)
            || (!allowTags && currentBook && tagDraft !== tagInitial));
    }
    // The clean path stays synchronous. Only a real unsaved draft or an
    // explicit unlink needs a temporary in-window confirmation.
    function finishConfirmation(accepted) {
        const active = confirmation;
        if (!active) return;
        confirmation = null;
        active.backdrop.remove();
        for (const node of active.inertNodes) node.removeAttribute('inert');
        if (active.focus?.isConnected) active.focus.focus?.({ preventScroll: true });
        active.resolve(Boolean(accepted && overlay === active.overlay && loadVersion === active.version));
    }
    function confirmInside(message, actionLabel = uiText("확인")) {
        if (!isOpen() || minimized || confirmation) return false;
        closeReaderTools();
        const shell = overlay.querySelector('.slb-library-shell');
        if (!shell) return false;
        const focus = doc.activeElement;
        const backdrop = element(doc, 'div', 'slb-library-cover-backdrop slb-library-confirm-backdrop');
        const dialog = element(doc, 'section', 'slb-library-cover-dialog slb-library-confirm-dialog');
        dialog.setAttribute('role', 'alertdialog');
        dialog.setAttribute('aria-modal', 'true');
        dialog.setAttribute('aria-describedby', 'slb-library-confirm-message');
        dialog.setAttribute('aria-label', actionLabel);
        const copy = element(doc, 'div', 'slb-library-confirm-message');
        copy.id = 'slb-library-confirm-message';
        const lines = Array.isArray(message) ? message : String(message).split(/\n+/).filter(Boolean);
        for (const [index, line] of lines.entries())
            copy.append(element(doc, 'p', Array.isArray(message) && index === 0 ? 'slb-library-confirm-subject' : '', line));
        const actions = element(doc, 'div', 'slb-library-cover-dialog-actions');
        const cancel = button(doc, '', uiText("취소"), 'confirm-cancel');
        const accept = button(doc, 'slb-library-cover-save', actionLabel, 'confirm-accept');
        actions.append(cancel, accept);
        dialog.append(copy, actions);
        backdrop.append(dialog);
        return new Promise(resolve => {
            const header = shell.querySelector('.slb-library-top');
            // The confirmation owns content actions, not the window's
            // title-bar grip: leave the heading draggable and isolate buttons.
            const inertNodes = [...shell.children].filter(node => node !== header)
                .concat([...header.children].filter(node => !node.classList.contains('slb-library-heading')))
                .filter(node => !node.hasAttribute('inert'));
            for (const node of inertNodes) node.setAttribute('inert', '');
            confirmation = { backdrop, cancel, accept, focus, inertNodes, resolve, overlay, version: loadVersion };
            cancel.addEventListener('click', event => { event.stopPropagation(); finishConfirmation(false); });
            accept.addEventListener('click', event => { event.stopPropagation(); finishConfirmation(true); });
            backdrop.addEventListener('click', event => {
                event.stopPropagation();
                if (event.target === backdrop) finishConfirmation(false);
            });
            shell.append(backdrop);
            cancel.focus({ preventScroll: true });
        });
    }
    function discardOrStay({ allowTags = false } = {}) {
        if (confirmation || coverEditor?.loreSettings) return false;
        if (saving || tagSaving || appearanceSaving || coverEditor?.saving) {
            notifyStatus(uiText("저장 작업이 완료된 후 이동할 수 있습니다."), 'warning');
            return false;
        }
        return !hasPendingEdit({ allowTags }) || confirmInside(uiText("저장하지 않은 수정 사항이 있습니다. 변경 내용을 버리고 이동하시겠습니까?"));
    }
    function flushPendingExternalWorldUpdate() {
        if (!isOpen() || minimized || edit || saving || coverEditor?.loreSettings) return;
        const pending = pendingExternalWorldUpdate;
        pendingExternalWorldUpdate = null;
        if (pending?.book === currentBook) onExternalWorldUpdate(pending.book, pending.data);
        // A structural world update may already have redrawn the reader.
        // Render once only if the translation refresh is still outstanding.
        if (pendingTranslationRefresh === currentBook && currentData && !edit && !saving) renderBook();
    }
    function queuePendingExternalWorldUpdate() {
        if ((!pendingExternalWorldUpdate && !pendingTranslationRefresh) || pendingExternalWorldFlush) return;
        pendingExternalWorldFlush = true;
        queueMicrotask(() => {
            pendingExternalWorldFlush = false;
            flushPendingExternalWorldUpdate();
        });
    }
    function resetEdit() {
        edit = null;
        // Navigation and rendering finish before a deferred save can redraw.
        queuePendingExternalWorldUpdate();
    }
    function setLauncherVisualSize(launcher, size) {
        const cssSize = size + 'px';
        if (launcher.style.getPropertyValue('--slb-launcher-size') !== cssSize) {
            launcher.style.setProperty('--slb-launcher-size', cssSize);
        }
    }
    function placeMinimizedLauncher(left, top) {
        const launcher = overlay?.querySelector('.slb-library-minimized-launcher');
        if (!launcher) return;
        const vp = visibleLibraryViewport();
        const margin = Math.max(0, Math.min(8, (vp.width - 1) / 2, (vp.height - 1) / 2));
        const size = Math.max(1, Math.min(launcherSize, vp.width - margin * 2, vp.height - margin * 2));
        setLauncherVisualSize(launcher, size);
        const nextLeft = Math.max(vp.left + margin,
            Math.min(left, vp.left + vp.width - margin - size));
        const nextTop = Math.max(vp.top + margin,
            Math.min(top, vp.top + vp.height - margin - size));
        if (minimizedLauncherPosition?.left !== nextLeft)
            launcher.style.setProperty('left', nextLeft + 'px', 'important');
        if (minimizedLauncherPosition?.top !== nextTop)
            launcher.style.setProperty('top', nextTop + 'px', 'important');
        minimizedLauncherPosition = { left: nextLeft, top: nextTop };
    }
    // Read the saved preference only when opening or explicitly changing it.
    // CSS selects a static theme asset; never re-render a reader or add a listener.
    function updateLauncherSize(previewSize) {
        if (!isOpen()) return;
        const launcher = overlay.querySelector('.slb-library-minimized-launcher');
        if (!launcher) return;
        launcherSize = normalizeLibraryLauncherSize(previewSize ?? getLauncherSize());
        if (minimized && minimizedLauncherPosition) {
            const anchor = launcherAnchor || minimizedLauncherPosition;
            placeMinimizedLauncher(anchor.left, anchor.top);
        } else setLauncherVisualSize(launcher, launcherSize);
    }
    function syncLauncherLevel(picker, level) {
        picker.value = String(level);
    }
    function rememberLibrarySession() {
        const shell = overlay?.querySelector('.slb-library-shell');
        if (!shell) return;
        writeLibrarySessionPosition(doc, launcherAnchor || {
            left: Number.parseFloat(shell.style.left),
            top: Number.parseFloat(shell.style.top),
        });
    }
    async function commitLauncherLevel(picker) {
        const next = launcherSizeForLevel(picker.value);
        if (!isOpen() || picker.disabled || next === null) return;
        const previous = normalizeLibraryLauncherSize(getLauncherSize());
        syncLauncherLevel(picker, launcherLevelForSize(next));
        updateLauncherSize(next);
        if (next === previous) return;
        picker.disabled = true;
        try {
            await setLauncherSize(next);
        } catch (error) {
            if (overlay?.querySelector('#slb-library-launcher-level') === picker) {
                updateLauncherSize(previous);
                syncLauncherLevel(picker, launcherLevelForSize(previous));
            }
            notifyStatus(uiText("저장 실패: ") + uiText(String(error?.message || error)), 'error');
        } finally {
            picker.disabled = false;
        }
    }
    function previewFontScale(value) {
        const next = normalizeLibraryFontScale(value);
        const factor = String(next / 100);
        if (overlay && overlay.style.getPropertyValue('--slb-font-scale') !== factor)
            overlay.style.setProperty('--slb-font-scale', factor);
        overlay?.querySelector('#slb-library-font-scale')?.setAttribute('aria-valuetext', next + '%');
        return next;
    }
    async function commitFontScale(picker) {
        if (!isOpen() || picker.disabled) return;
        const next = previewFontScale(picker.value);
        const previous = normalizeLibraryFontScale(getFontScale());
        picker.value = String(next);
        if (next === previous) return;
        picker.disabled = true;
        try { await setFontScale(next); }
        catch (error) {
            if (overlay?.querySelector('#slb-library-font-scale') === picker) {
                picker.value = String(previous);
                previewFontScale(previous);
            }
            notifyStatus(uiText("저장 실패: ") + uiText(String(error?.message || error)), 'error');
        } finally { picker.disabled = false; }
    }
    function setMinimized(value) {
        if (!isOpen()) return;
        const next = Boolean(value);
        if (minimized === next) return;
        const shell = overlay.querySelector('.slb-library-shell');
        const launcher = overlay.querySelector('.slb-library-minimized-launcher');
        if (!shell || !launcher) return;
        minimizedDragCleanup?.();
        minimizedDragCleanup = null;
        if (next) {
            if (confirmation) return;
            dragCleanup?.();
            dragCleanup = null;
            closeReaderTools();
            captureReadingPosition();
            pauseReadingPosition();
            savedScrollPositions = [...shell.querySelectorAll('.slb-library-screen-scroll, .slb-library-body')]
                .map(node => [node, node.scrollTop]);
            const x = Number.parseFloat(shell.style.left);
            const y = Number.parseFloat(shell.style.top);
            launcherAnchor ??= {
                left: Number.isFinite(x) ? x : 0,
                top: Number.isFinite(y) ? y : 16,
            };
            // Position the prepared button before making it visible.
            placeMinimizedLauncher(launcherAnchor.left, launcherAnchor.top);
            minimized = true;
            pauseLibraryInteraction();
            overlay.classList.add('slb-library-is-minimized');
            shell.hidden = true;
            launcher.hidden = false;
            if (!deferredInitialShelf) launcher.focus?.({ preventScroll: true });
            rememberLibrarySession();
        } else {
            minimized = false;
            const showBook = pendingBookRender;
            pendingBookRender = null;
            overlay.classList.remove('slb-library-is-minimized');
            launcher.hidden = true;
            shell.hidden = false;
            resumeLibraryInteraction();
            if (floatingSize) {
                const anchor = launcherAnchor || minimizedLauncherPosition;
                const vp = visibleLibraryViewport();
                placeFloatingShell(shell, floatingSize.width, floatingSize.height,
                    (anchor?.left ?? vp.left) + floatingSize.width / 2,
                    (anchor?.top ?? vp.top) + floatingSize.height / 2);
                movedByUser = true;
            }
            if (deferredInitialShelf) {
                deferredInitialShelf = false;
                readInitialShelfState();
                bookList();
            } else {
                refreshShelfContext();
            }
            for (const [node, position] of savedScrollPositions) node.scrollTop = position;
            savedScrollPositions = [];
            if (showBook) showBook();
            flushPendingExternalWorldUpdate();
            resumeReadingPosition();
            ignoreMinimizedClick = false;
            shell.focus?.({ preventScroll: true });
        }
    }
    function beginMinimizedDrag(event) {
        if (!minimized || event.button !== 0 && event.pointerType !== 'touch') return;
        const launcher = overlay?.querySelector('.slb-library-minimized-launcher');
        if (!launcher) return;
        minimizedDragCleanup?.();
        ignoreMinimizedClick = false;
        const initial = minimizedLauncherPosition || { left: 0, top: 0 };
        const startX = event.clientX;
        const startY = event.clientY;
        const pointerId = event.pointerId;
        const win = doc.defaultView;
        let moved = false;
        const move = e => {
            if (e.pointerId !== pointerId) return;
            if (!moved && Math.abs(e.clientX - startX) + Math.abs(e.clientY - startY) < 4) return;
            moved = true;
            placeMinimizedLauncher(initial.left + e.clientX - startX,
                initial.top + e.clientY - startY);
            e.preventDefault?.();
        };
        const end = e => {
            if (e.pointerId !== pointerId) return;
            ignoreMinimizedClick = moved;
            if (moved && e.type === 'pointerup') {
                launcherAnchor = { ...minimizedLauncherPosition };
                rememberLibrarySession();
            } else if (moved && launcherAnchor) {
                placeMinimizedLauncher(launcherAnchor.left, launcherAnchor.top);
            }
            minimizedDragCleanup?.();
            minimizedDragCleanup = null;
        };
        minimizedDragCleanup = () => {
            win.removeEventListener('pointermove', move);
            win.removeEventListener('pointerup', end);
            win.removeEventListener('pointercancel', end);
            try {
                if (launcher.hasPointerCapture?.(pointerId)) launcher.releasePointerCapture(pointerId);
            } catch {}
        };
        try { launcher.setPointerCapture?.(pointerId); } catch {}
        win.addEventListener('pointermove', move);
        win.addEventListener('pointerup', end);
        win.addEventListener('pointercancel', end);
    }
    function close({ force = false, confirmed = false } = {}) {
        if (confirmation) {
            if (!force) return false;
            finishConfirmation(false);
        }
        if (!isOpen()) {
            if (force) ++externalOpenSerial;
            return false;
        }
        if (coverEditor) {
            if (!force) return dismissCoverEditor();
            dismissCoverEditor(true);
        }
        closeReaderTools();
        if (!force && !confirmed) {
            const decision = discardOrStay();
            if (decision !== true) {
                if (decision !== false) void decision.then(ok => { if (ok) close({ confirmed: true }); });
                return false;
            }
        }
        captureReadingPosition();
        pauseReadingPosition();
        readingNodes = [];
        autoOpenPending = null;
        pendingBookRender = null;
        recentTitleRequest = null;
        shelfResumeControl = null;
        cancelCoverLongPress();
        closeCoverMenu();
        minimizedDragCleanup?.();
        minimizedDragCleanup = null;
        minimized = false;
        minimizedLauncherPosition = null;
        launcherAnchor = null;
        deferredInitialShelf = false;
        writeLibrarySessionPosition(doc, null);
        ignoreMinimizedClick = false;
        savedScrollPositions = [];
        loadVersion += 1;
        ++externalOpenSerial;
        ++globalSearchSerial;
        pendingExternalWorldUpdate = null;
        pendingTranslationRefresh = null;
        globalSearchOpen = false;
        resizeCleanup?.();
        resizeCleanup = null;
        dragCleanup?.();
        dragCleanup = null;
        pauseLibraryInteraction();
        floatingSize = null;
        overlay.remove();
        overlay = null;
        bookTagPanel = null;
        resetEdit();
        currentBook = '';
        currentData = null;
        entries = [];
        searchIndex.clear();
        searchIndexDirty = true;
        entryNumbers.clear();
        filteredCache = null;
        readerSnapshot.clear();
        readerSourceOrder = [];
        bookNames = [];
        linkedNames = null;
        shelfContextDirty = true;
        if (originalFocus?.isConnected) originalFocus.focus?.();
        originalFocus = null;
        return true;
    }
    function onKeyDown(event) {
        // While minimized, Escape belongs to SillyTavern and other extensions,
        // not to this hidden reader with possible unsaved edits.
        if (!isOpen() || minimized) return;
        if (confirmation) {
            if (!overlay.contains(event.target) && !overlay.contains(doc.activeElement)) return;
            if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                finishConfirmation(false);
            } else if (event.key === 'Tab') {
                event.preventDefault();
                (doc.activeElement === confirmation.cancel ? confirmation.accept : confirmation.cancel).focus();
            }
            return;
        }
        if (coverEditor?.loreSettings) {
            if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); if (!coverEditor.closeHelp?.()) dismissCoverEditor(); }
            if (event.key === 'Tab') {
                const nodes = [...coverEditor.backdrop.querySelectorAll('button, input, select, textarea, summary')]
                    .filter(node => !node.disabled && !node.closest('[inert]') && node.tabIndex >= 0 && node.getClientRects().length > 0);
                const first = nodes[0], last = nodes.at(-1);
                if (first && (!coverEditor.backdrop.contains(doc.activeElement)
                    || (!event.shiftKey && doc.activeElement === last) || (event.shiftKey && doc.activeElement === first))) {
                    event.preventDefault(); (event.shiftKey ? last : first).focus();
                }
            }
            return;
        }
        if (injectionPicker && event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            closeInjectionPicker(true);
            return;
        }
        if (['injection', 'edit-title'].includes(event.target.dataset?.action) && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();
            if (!event.repeat) event.target.click();
            return;
        }
        if (event.key === 'Enter' && !event.isComposing && event.keyCode !== 229
            && overlay.contains(event.target)) {
            if (event.target === edit?.textarea && edit.field === 'title') {
                event.preventDefault();
                void saveEdit();
                return;
            }
            if (event.target.id === 'slb-library-shelf-search') {
                event.preventDefault();
                void runGlobalSearch();
                return;
            }
            if (event.target.id === 'slb-library-search') {
                event.preventDefault();
                submitReaderSearch();
                return;
            }
        }
        if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
            const opener = coverOpener(event.target);
            if (opener) {
                event.preventDefault();
                openCoverMenu(opener);
                overlay.querySelector('.slb-library-cover-menu:not([hidden]) button')?.focus();
            }
            return;
        }
        if (event.key !== 'Escape' || event.target.closest?.('dialog')?.querySelector('[data-quick-guide]')) return;
        event.preventDefault();
        if (coverEditor) dismissCoverEditor();
        else if (coverContextBook) closeCoverMenu();
        else if (activeToolsUid !== null) closeReaderTools();
        else if (settingsOpen) setSettingsOpen(false);
        else if (bookTagPanel?.open) closeBookTagPanel();
        else if (globalSearchOpen) returnToShelf();
        else if (['slb-library-shelf-search','slb-library-search'].includes(event.target.id) || doc.activeElement?.id === 'slb-library-search') doc.activeElement?.blur();
        else close();
    }
    function closeBookTagPanel() {
        tagPanelExpanded = false;
        tagManaging = false;
        const panel = bookTagPanel;
        if (panel?.isConnected && panel.open) {
            panel.open = false;
            if (panel.querySelector('.slb-library-tag-management')) panel.replaceWith(renderBookTagPanel());
        }
    }
    function onOutsidePanelClick(event) {
        if (!isOpen() || minimized || coverEditor || confirmation) return;
        const target = event.target;
        if (settingsOpen && !target.closest?.('.slb-library-settings-panel, [data-action="settings"]')) setSettingsOpen(false);
        if (activeToolsUid !== null && !target.closest?.('.slb-library-tools-popover, [data-action="more-tools"]')) closeReaderTools();
        if (coverContextBook && !target.closest?.('.slb-library-cover-menu, [data-action="select-book"]')) closeCoverMenu();
        if (currentBook && bookTagPanel?.open && !bookTagPanel.contains(target)) closeBookTagPanel();
        if (injectionPicker && !injectionPicker.menu.contains(target) && !injectionPicker.trigger.contains(target)) closeInjectionPicker();
    }
    function cancelCoverLongPress() {
        if (coverLongPressTimer !== null) doc.defaultView.clearTimeout(coverLongPressTimer);
        coverLongPressTimer = null;
        coverLongPressPointer = null;
    }
    function closeCoverMenu() {
        coverContextBook = '';
        const active = activeCoverMenu;
        activeCoverMenu = null;
        if (!active) return;
        active.opener.setAttribute('aria-expanded', 'false');
        active.scroller?.removeEventListener('scroll', closeCoverMenu);
        active.menu.hidden = true;
        active.menu.removeAttribute('style');
        if (active.parent?.isConnected) active.parent.append(active.menu);
        else active.menu.remove();
    }
    function appendBookManagementActions(menu, book) {
        for (const [callback, action, label, className] of [
            [renameBook, 'book-rename', uiText("이름 변경"), 'slb-library-cover-config'],
            [deleteBook, 'book-delete', uiText("로어북 삭제"), 'slb-library-cover-config slb-library-book-delete'],
        ]) {
            if (!callback) continue;
            const control = button(doc, className, label, action);
            control.dataset.book = book;
            control.setAttribute('role', 'menuitem');
            menu.append(control);
        }
    }
    function coverOpener(target) {
        const opener = target.closest?.('[data-action="select-book"]')
            || target.closest?.('.slb-library-cover-item')?.querySelector('[data-action="select-book"]');
        if (!opener || !overlay?.contains(opener) || !bookNames.includes(opener.dataset.book)
            || (!opener.classList.contains('slb-library-cover-open') && !renameBook && !deleteBook)) return null;
        return opener;
    }
    function openCoverMenu(opener, point = null) {
        const book = opener?.dataset.book;
        if (!isShelfVisible() || coverEditor || confirmation || bookManagementSaving
            || !overlay.contains(opener) || !bookNames.includes(book)) return;
        closeCoverMenu();
        let menu = opener.closest('.slb-library-cover-item')?.querySelector('.slb-library-cover-menu');
        const parent = menu?.parentElement;
        if (!menu) {
            if (!renameBook && !deleteBook) return;
            menu = element(doc, 'div', 'slb-library-cover-menu');
            menu.setAttribute('role', 'menu');
            menu.setAttribute('aria-label', book + uiText(" · 로어북 메뉴"));
            appendBookManagementActions(menu, book);
        }
        const shell = overlay.querySelector('.slb-library-shell');
        if (!shell) return;
        coverContextBook = book;
        opener.setAttribute('aria-expanded', 'true');
        menu.hidden = false;
        shell.append(menu);
        // Only one explicit gesture measures a single menu and the target;
        // mount outside the scrolling shelf so edge cards cannot clip it.
        const anchor = opener.getBoundingClientRect(), bounds = shell.getBoundingClientRect();
        const rect = menu.getBoundingClientRect();
        const originX = bounds.left + shell.clientLeft, originY = bounds.top + shell.clientTop;
        const cursorX = point ? point.x : anchor.left;
        const cursorY = point ? point.y : anchor.bottom;
        const px = cursorX-originX, py = cursorY-originY;
        const x = Math.max(4, Math.min(px + 3, shell.clientWidth - rect.width - 4));
        const y = Math.max(4, Math.min(py + 4 + rect.height <= shell.clientHeight - 4 ? py + 4
            : py - rect.height - 4, shell.clientHeight - rect.height - 4));
        menu.style.left = x + 'px';
        menu.style.top = y + 'px';
        const scroller = overlay.querySelector('.slb-library-screen-scroll');
        scroller?.addEventListener('scroll', closeCoverMenu, {passive:true});
        activeCoverMenu = {menu, parent, opener, scroller};
    }
    function onCoverContextMenu(event) {
        if (!isShelfVisible() || coverEditor || confirmation) return;
        const opener = coverOpener(event.target);
        if (!opener) return;
        // Capture before host/descendant context handlers can stop bubbling.
        // Leave the native menu and host interactions alone everywhere else.
        event.preventDefault();
        event.stopPropagation();
        if (coverLongPressPointer || event.pointerType === 'touch' || event.pointerType === 'pen')
            suppressCoverClick = opener.dataset.book;
        cancelCoverLongPress();
        onOutsidePanelClick(event);
        openCoverMenu(opener, {x:event.clientX,y:event.clientY});
    }
    function onCoverPointerDown(event) {
        suppressCoverClick = '';
        const revisionButton = event.target.closest?.('[data-action="revise-draft"]');
        if (revisionButton && overlay?.contains(revisionButton) && edit?.textarea && edit.uid === revisionButton.dataset.uid) {
            edit.revisionSelection = { start: edit.textarea.selectionStart, end: edit.textarea.selectionEnd };
        }
        if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return;
        cancelCoverLongPress();
        const opener = coverOpener(event.target);
        if (!opener || !isShelfVisible() || coverEditor || confirmation || bookManagementSaving) return;
        const book = opener.dataset.book;
        suppressCoverClick = '';
        const point = {x:event.clientX,y:event.clientY};
        coverLongPressPointer = { id: event.pointerId, ...point };
        // A single short-lived hold timer per user gesture, never a scan/observer.
        coverLongPressTimer = doc.defaultView.setTimeout(() => {
            coverLongPressTimer = null;
            coverLongPressPointer = null;
            if (opener.isConnected && isOpen()) { suppressCoverClick = book; openCoverMenu(opener, point); }
        }, 520);
    }
    function onCoverPointerMove(event) {
        const start = coverLongPressPointer;
        if (!start || start.id !== event.pointerId) return;
        if (Math.abs(event.clientX - start.x) > 10 || Math.abs(event.clientY - start.y) > 10)
            cancelCoverLongPress();
    }
    function onCoverPointerEnd(event) {
        if (coverLongPressPointer?.id === event.pointerId) cancelCoverLongPress();
    }
    function onReaderToolsScroll() {
        // A scroll that positioned the trigger may dispatch after the click.
        // Keep the menu open unless the viewport actually moved since opening.
        if (readerToolsScroller && readerToolsScroller.scrollTop !== readerToolsScrollTop) closeReaderTools();
    }
    function closeReaderTools() {
        closeInjectionPicker();
        for (const layer of readerToolsLayers) layer.classList.remove('is-reader-tools-open');
        readerToolsLayers = [];
        if (readerToolsScroller) {
            readerToolsScroller.removeEventListener('scroll', onReaderToolsScroll);
            readerToolsScroller = null;
        }
        activeToolsUid = null;
        const active = activeReaderTool;
        activeReaderTool = null;
        if (active) {
            active.menu.hidden = true;
            active.trigger.setAttribute('aria-expanded', 'false');
        }
    }
    function fitReaderTools(article) {
        const menu = article?.querySelector('.slb-library-tools-popover');
        const row = menu?.parentElement;
        const trigger = row?.querySelector('[data-action="more-tools"]');
        const screen = overlay?.querySelector('.slb-library-screen-scroll');
        if (!menu || menu.hidden || !trigger || !screen) return;
        activeReaderTool = { menu, trigger };
        // Raise this record only while its menu is open, so nearby diary
        // records/controls cannot paint over the popup's lower rows.
        for (const layer of readerToolsLayers) layer.classList.remove('is-reader-tools-open');
        readerToolsLayers = [...new Set([article, article.closest('.slb-library-memory-record, .slb-library-diary-page')].filter(Boolean))];
        for (const layer of readerToolsLayers) layer.classList.add('is-reader-tools-open');
        const bounds = screen.getBoundingClientRect();
        const anchor = trigger.getBoundingClientRect();
        const origin = row.getBoundingClientRect();
        if (!bounds.height || !bounds.width) return;
        const top = bounds.top + 5, bottom = bounds.bottom - 5;
        const total = Math.max(1, bottom - top);
        menu.style.maxHeight = Math.min(310, total) + 'px';
        const desired = Math.min(310, menu.getBoundingClientRect().height);
        const above = Math.max(0, anchor.top - 4 - top);
        const below = Math.max(0, bottom - anchor.bottom - 4);
        const upward = below < desired && above > below;
        const available = upward ? above : below;
        // If the anchor is between two very small spaces, use the available
        // screen instead of squeezing the popup to a single unreadable row.
        const height = Math.min(desired, available >= 60 ? available : total);
        const y = Math.max(top, Math.min(bottom - height, upward ? anchor.top - 4 - height : anchor.bottom + 4));
        menu.style.maxHeight = Math.max(1, height) + 'px';
        menu.style.top = (y - origin.top) + 'px';
        menu.style.bottom = 'auto';
        if (readerToolsScroller !== screen) {
            readerToolsScroller?.removeEventListener('scroll', onReaderToolsScroll);
            readerToolsScroller = screen;
            screen.addEventListener('scroll', onReaderToolsScroll, { passive: true });
        }
        readerToolsScrollTop = screen.scrollTop;
    }
    function toggleReaderTools(uid, trigger) {
        if (!isOpen()) return;
        const id = String(uid);
        if (activeToolsUid === id) { closeReaderTools(); return; }
        closeReaderTools();
        const article = trigger.closest('.slb-library-detail,.slb-library-memory-record,.slb-library-diary-page');
        const entry = findBookEntry(currentData, id);
        const row = trigger.parentElement;
        if (!article || !entry || !row) return;
        row.querySelector('.slb-library-tools-popover')?.remove();
        const menu = createReaderMenu(entry);
        row.append(menu);
        activeToolsUid = id;
        menu.hidden = false;
        trigger.setAttribute('aria-expanded', 'true');
        fitReaderTools(article);
    }
    function createShell() {
        overlay = element(doc, 'div', 'slb-library-overlay');
        overlay.id = 'slb-library-overlay';
        const shell = element(doc, 'section', 'slb-library-shell');
        shell.setAttribute('role', 'dialog');
        shell.setAttribute('aria-modal', 'false');
        shell.setAttribute('aria-labelledby', 'slb-library-title');
        shell.tabIndex = -1;
        const top = element(doc, 'header', 'slb-library-top');
        top.addEventListener('pointerdown', beginHeaderDrag);
        const heading = element(doc, 'div', 'slb-library-heading');
        heading.append(element(doc, 'h2', '', libraryTheme() === 'mac' ? 'Finder' : 'THE LORE LIBRARY'));
        heading.querySelector('h2').id = 'slb-library-title';
        const headerActions = element(doc, 'div', 'slb-library-header-actions');
        const settingsButton = button(doc, 'slb-library-settings-button', '', 'settings');
        // SillyTavern provides Font Awesome; use the existing solid icons.
        settingsButton.append(faIcon(doc, 'gear'));
        settingsButton.setAttribute('aria-label', uiText("서재 설정"));
        settingsButton.setAttribute('aria-controls', 'slb-library-settings-panel');
        settingsButton.setAttribute('aria-expanded', 'false');
        const minimizeButton = button(doc, 'slb-library-minimize-button', '', 'minimize');
        minimizeButton.append(faIcon(doc, 'minus'));
        minimizeButton.setAttribute('aria-label', uiText("서재 최소화"));
        minimizeButton.setAttribute('title', uiText("서재 최소화"));
        const closeButton = button(doc, 'slb-library-close', '', 'close');
        closeButton.append(faIcon(doc, 'xmark'));
        closeButton.setAttribute('aria-label', uiText("서재 닫기"));
        const language = button(doc, 'slb-library-book-language', '', 'book-language');
        language.append(faIcon(doc, 'language'));
        language.setAttribute('aria-label', uiText("번역 보기"));
        language.hidden = true;
        headerActions.append(language, minimizeButton, settingsButton, closeButton);
        top.append(heading, headerActions);
        const navigation = element(doc, 'div', 'slb-library-navigation');
        const navTop = element(doc, 'div', 'slb-library-nav-top');
        const backToShelf = button(doc, 'slb-library-back-to-shelf', '', 'books');
        backToShelf.append(faIcon(doc, 'chevron-left'));
        backToShelf.setAttribute('aria-label', uiText("‹ 서재 목록"));
        backToShelf.title = uiText("‹ 서재 목록");
        navTop.append(backToShelf,
            element(doc, 'span', 'slb-library-current', uiText("연결된 로어북을 선택하세요.")),
            element(doc, 'div', 'slb-library-nav-tags'));
        const search = element(doc, 'input', '');
        search.id = 'slb-library-search';
        search.type = 'search';
        search.autocomplete = 'off';
        search.placeholder = uiText("검색");
        search.setAttribute('aria-label', uiText("로어북 내 검색"));
        search.setAttribute('enterkeyhint', 'search');
        const navTools = element(doc, 'div', 'slb-library-nav-tools');
        const searchToggle = button(doc, 'slb-library-reader-search-toggle', '', 'reader-search-toggle');
        searchToggle.prepend(faIcon(doc, 'magnifying-glass'));
        searchToggle.setAttribute('aria-label', uiText("검색"));
        searchToggle.setAttribute('title', uiText("검색"));
        searchToggle.setAttribute('aria-controls', 'slb-library-search');
        const readerSearchAnchor = element(doc, 'div', 'slb-library-reader-search-anchor');
        readerSearchAnchor.append(search, searchToggle);
        navTools.append(readerSearchAnchor);
        const appearance = element(doc, 'div', 'slb-library-appearance');
        const appearanceLabel = element(doc, 'label', '', uiText("테마"));
        appearanceLabel.htmlFor = 'slb-library-theme-mode';
        const themeMode = element(doc, 'select', 'slb-library-theme-select');
        themeMode.id = 'slb-library-theme-mode';
        for (const [value, title] of Object.entries(LIBRARY_THEME_LABELS)) {
            const option = element(doc, 'option', '', uiText(title));
            option.value = value;
            themeMode.append(option);
        }
        themeMode.setAttribute('aria-label', uiText("테마"));
        appearance.append(appearanceLabel, themeMode);
        const settingsPanel = element(doc, 'aside', 'slb-library-settings-panel');
        settingsPanel.id = 'slb-library-settings-panel';
        settingsPanel.hidden = true;
        settingsPanel.setAttribute('data-no-drag', '');
        const settingsHeading = element(doc, 'strong', 'slb-library-settings-title', uiText("로어북 서재 설정"));
        const launcherLevelRow = element(doc, 'div', 'slb-library-launcher-level-setting');
        const launcherLevelLabel = element(doc, 'label', '', uiText("최소화 버튼 크기"));
        launcherLevelLabel.htmlFor = 'slb-library-launcher-level';
        const launcherLevelControl = element(doc, 'div', 'slb-library-launcher-level-control');
        const launcherLevel = element(doc, 'input');
        launcherLevel.type = 'range';
        launcherLevel.id = 'slb-library-launcher-level';
        launcherLevel.min = '1';
        launcherLevel.max = '7';
        launcherLevel.step = '1';
        launcherLevelControl.append(launcherLevel);
        launcherLevelRow.append(launcherLevelLabel, launcherLevelControl);
        const fontScaleRow = element(doc, 'div', 'slb-library-font-scale-setting');
        const fontLabel = element(doc, 'label', '', uiText("글씨 크기"));
        fontLabel.htmlFor = 'slb-library-font-scale';
        const fontControl = element(doc, 'div', 'slb-library-font-scale-control');
        const fontScale = element(doc, 'input');
        fontScale.type = 'range';
        fontScale.id = 'slb-library-font-scale';
        fontScale.min = '90';
        fontScale.max = '125';
        fontScale.step = '5';
        fontScale.value = String(normalizeLibraryFontScale(getFontScale()));
        fontControl.append(fontScale);
        fontScaleRow.append(fontLabel, fontControl);
        const shelfRowsLabel = element(doc, 'label', 'slb-library-shelf-rows-setting');
        shelfRowsLabel.htmlFor = 'slb-library-shelf-rows';
        shelfRowsLabel.append(element(doc, 'span', '', uiText("서가 표시 줄 수")));
        const shelfRowsSelect = element(doc, 'select', 'slb-library-shelf-rows-select');
        shelfRowsSelect.id = 'slb-library-shelf-rows';
        shelfRowsSelect.setAttribute('aria-label', uiText("서가 표시 줄 수"));
        for (const count of [1, 2, 3]) {
            const option = element(doc, 'option', '', count + uiText("줄 보기"));
            option.value = String(count);
            shelfRowsSelect.append(option);
        }
        shelfRowsSelect.value = String([1, 2, 3].includes(Number(getShelfRows())) ? getShelfRows() : 3);
        shelfRowsLabel.append(shelfRowsSelect);
        const linkedLabel = element(doc, 'label', 'slb-library-linked-setting');
        const linkedCheck = element(doc, 'input');
        linkedCheck.type = 'checkbox';
        linkedCheck.id = 'slb-library-linked-only';
        linkedLabel.append(linkedCheck, element(doc, 'span', '',
            uiText("현재 캐릭터에 연결된 로어북만 보기")));
        if (openGuide) {
            const guide = button(doc, '', '', 'quick-guide');
            guide.title = uiText("빠른 안내");
            guide.setAttribute('aria-label', guide.title);
            guide.append(faIcon(doc, 'circle-question'));
            settingsHeading.append(guide);
        }
        const favoritesLabel = element(doc, 'label', 'slb-library-linked-setting');
        const favoritesCheck = element(doc, 'input');
        favoritesCheck.type = 'checkbox';
        favoritesCheck.id = 'slb-library-favorites-enabled';
        favoritesCheck.checked = getFavoritesEnabled() !== false;
        favoritesLabel.append(favoritesCheck, element(doc, 'span', '', uiText("즐겨찾기 사용")));
        settingsPanel.append(settingsHeading, launcherLevelRow, fontScaleRow, appearance, shelfRowsLabel, linkedLabel, favoritesLabel);
        navigation.append(navTop, navTools);
        const body = element(doc, 'main', 'slb-library-body');
        const screen = element(doc, 'div', 'slb-library-screen-scroll');
        screen.tabIndex = 0;
        screen.setAttribute('role', 'region');
        screen.setAttribute('aria-label', uiText("로어북 서재"));
        screen.append(navigation, body);
        // Keep the structural footer hook for existing layouts without
        // rendering the previous unsolicited bottom-left status messages.
        const footer = element(doc, 'footer', 'slb-library-footer');
        const resizeGrip = button(doc, 'slb-library-resize-grip', '', 'resize-grip');
        const gripSvg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
        gripSvg.setAttribute('viewBox', '0 0 20 20');
        gripSvg.setAttribute('aria-hidden', 'true');
        gripSvg.setAttribute('fill', 'none');
        gripSvg.setAttribute('stroke', 'currentColor');
        gripSvg.setAttribute('stroke-width', '1.5');
        gripSvg.setAttribute('stroke-linecap', 'round');
        const gripLines = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
        gripLines.setAttribute('d', 'M12 5 5 12M16 7 7 16M16 13 13 16');
        gripSvg.append(gripLines);
        resizeGrip.append(gripSvg);
        resizeGrip.setAttribute('aria-label', uiText("창 크기 조절"));
        resizeGrip.setAttribute('title', uiText("모서리를 끌어 창 크기 조절"));
        // Anchor settings to the title bar so it overlays the navigation
        // instead of being painted underneath the book controls.
        top.append(settingsPanel);
        shell.append(top, screen, footer, resizeGrip);
        const minimizedLauncher = button(doc, 'slb-library-minimized-launcher', '', 'restore');
        // Decorative art is supplied by scoped theme CSS, with the existing accessible button.
        minimizedLauncher.setAttribute('aria-label', uiText("서재 다시 열기"));
        minimizedLauncher.setAttribute('title', uiText("서재 다시 열기"));
        minimizedLauncher.hidden = true;
        minimizedLauncher.addEventListener('pointerdown', beginMinimizedDrag);
        overlay.append(shell, minimizedLauncher);
        resizeGrip.addEventListener('pointerdown', beginResize);
        resizeGrip.addEventListener('keydown', onResizeKeyDown);
        overlay.addEventListener('click', event => {
            if (!confirmation && event.target === overlay) close();
        });
        overlay.addEventListener('pointerdown', onCoverPointerDown);
        overlay.addEventListener('pointermove', onCoverPointerMove);
        overlay.addEventListener('pointerup', onCoverPointerEnd);
        overlay.addEventListener('pointercancel', onCoverPointerEnd);
        overlay.addEventListener('click', onClick);
        overlay.addEventListener('change', onChange);
        overlay.addEventListener('input', onInput);
        overlay.addEventListener('compositionend', onInput);
        return shell;
    }

    function setSettingsOpen(value) {
        if (!overlay) return;
        settingsOpen = Boolean(value);
        const panel = overlay.querySelector('#slb-library-settings-panel');
        if (panel) {
            panel.hidden = !settingsOpen;
            const launcherPicker = panel.querySelector('#slb-library-launcher-level');
            if (settingsOpen && launcherPicker && !launcherPicker.disabled) {
                syncLauncherLevel(launcherPicker, launcherLevelForSize(launcherSize));
            }
        }
        const opener = overlay.querySelector('[data-action="settings"]');
        if (opener) opener.setAttribute('aria-expanded', String(settingsOpen));
    }
    function refreshAfterResize() {
        closeCoverMenu();
        if (!isOpen() || minimized || globalSearchOpen || confirmation) return;
        closeReaderTools();
        if (!currentBook) {
            const body = overlay.querySelector('.slb-library-body');
            if (body?.dataset.type === 'books' && shelfColumns(body, libraryTheme()) !== shelfColumnCount)
                bookList({ resultsOnly: true });
            return;
        }
        // Only the journal depends on the reader's actual width for its
        // record count. Reuse the loaded entries, never reload or auto-save.
        // Do not replace an editor/unfinished upload in progress.
        if (currentData && getType(currentBook) === 'memory' && memoryView === 'page'
            && !edit && !tagSaving && !saving
            && diaryStep() !== diaryPageCount) {
            const screen = overlay.querySelector('.slb-library-screen-scroll');
            const previousScroll = screen?.scrollTop || 0;
            renderBook();
            if (screen) screen.scrollTop = previousScroll;
        }
        if (bookTagPanel?.open) positionBookTagPicker(bookTagPanel);
    }
    // Phrase Desk reference: position the window in viewport pixel coordinates
    // with fixed left/top and transform:none. Do not mix absolute 50% anchors
    // and translation during resizing: other ST themes can move that anchor.
    function visibleLibraryViewport() {
        const win = doc.defaultView;
        const visual = win.visualViewport;
        const width = visual?.width || win.innerWidth || doc.documentElement.clientWidth || 360;
        const height = visual?.height || win.innerHeight || doc.documentElement.clientHeight || 640;
        return {
            left: visual?.offsetLeft || 0,
            top: visual?.offsetTop || 0,
            width: Math.max(1, width),
            height: Math.max(1, height),
        };
    }
    function placeFloatingShell(shell, requestedWidth, requestedHeight, centerX, centerY) {
        const vp = visibleLibraryViewport();
        // Allow the reader to meet the visual viewport edges; no forced outer gap.
        const widthMax = Math.max(1, Math.min(libraryTheme() === 'blackberry' ? 350 : Infinity, vp.width));
        const heightMax = vp.height;
        const minWidth = Math.min(280, widthMax);
        const minHeight = Math.min(310, heightMax);
        const width = Math.min(widthMax, Math.max(minWidth, requestedWidth));
        const height = Math.min(heightMax, Math.max(minHeight, requestedHeight));
        const left = Math.min(vp.left + vp.width - width,
            Math.max(vp.left, centerX - width / 2));
        const top = Math.min(vp.top + vp.height - height,
            Math.max(vp.top, centerY - height / 2));
        // Local inline important declarations override the user's ST/theme
        // modal positioning while this independent reader is open.
        const set = (name, value) => shell.style.setProperty(name, value, 'important');
        set('position', 'fixed');
        set('left', left + 'px');
        set('top', top + 'px');
        set('right', 'auto');
        set('bottom', 'auto');
        set('transform', 'none');
        set('margin', '0');
        set('width', width + 'px');
        set('height', height + 'px');
        set('min-width', minWidth + 'px');
        set('min-height', minHeight + 'px');
        set('max-width', widthMax + 'px');
        set('max-height', heightMax + 'px');
        set('--slb-window-height', height + 'px');
        floatingSize = { width, height };
        return { width, height, left, top };
    }
    // Classify by the layout viewport, not the visual viewport: zoom and
    // the mobile keyboard must not switch the saved position profile.
    function narrowWindowPositionProfile() {
        return (doc.defaultView.innerWidth || doc.documentElement.clientWidth
            || visibleLibraryViewport().width) <= 760;
    }
    function rememberWindowPosition(shell, narrow) {
        const left = Number.parseFloat(shell.style.left);
        const top = Number.parseFloat(shell.style.top);
        if (!floatingSize || !Number.isFinite(left) || !Number.isFinite(top)) return;
        try {
            setWindowPosition({
                centerX: left + floatingSize.width / 2,
                centerY: top + floatingSize.height / 2,
            }, narrow);
        } catch {
            notifyStatus(uiText("서재 창 위치를 저장하지 못했습니다."), 'warning');
        }
    }
    function restoreFloatingShell(shell) {
        const vp = visibleLibraryViewport();
        const rect = shell.getBoundingClientRect();
        const preferred = getWindowSize(vp.width <= 760);
        const position = getWindowPosition(narrowWindowPositionProfile());
        const hasPosition = Number.isFinite(position?.centerX) && Number.isFinite(position?.centerY);
        movedByUser = hasPosition;
        placeFloatingShell(shell,
            preferred?.width ?? Math.min(460, vp.width - 20),
            preferred?.height ?? (rect.height || Math.min(785, vp.height - 32)),
            hasPosition ? position.centerX : vp.left + vp.width / 2,
            hasPosition ? position.centerY : vp.top + vp.height / 2);
    }
    function beginHeaderDrag(event) {
        if (!isOpen() || event.button !== 0 && event.pointerType !== 'touch') return;
        if (event.target.closest('button, input, select, textarea, a, [contenteditable="true"], [data-no-drag]')) return;
        const shell = overlay.querySelector('.slb-library-shell');
        const header = event.currentTarget;
        if (!shell) return;
        onOutsidePanelClick(event);
        dragCleanup?.();
        const rect = shell.getBoundingClientRect(), bounds = visibleLibraryViewport();
        const startX = event.clientX, startY = event.clientY;
        const win = doc.defaultView, pointerId = event.pointerId;
        const narrow = narrowWindowPositionProfile();
        event.preventDefault();
        let shifted = false, frame = null, x = rect.left, y = rect.top;
        let paintedX = x, paintedY = y;
        const updateCoordinates = e => {
            x = Math.max(bounds.left, Math.min(rect.left + e.clientX - startX, bounds.left + bounds.width - rect.width));
            y = Math.max(bounds.top, Math.min(rect.top + e.clientY - startY, bounds.top + bounds.height - rect.height));
        };
        const paint = () => {
            frame = null;
            if (x === paintedX && y === paintedY) return;
            // A transform can be composited without re-laying out the whole
            // reader. Coalesce pointer samples into at most one update/frame.
            shell.style.setProperty('transform', 'translate3d(' + (x-rect.left) + 'px,' + (y-rect.top) + 'px,0)', 'important');
            paintedX = x; paintedY = y;
        };
        const move = e => {
            if (e.pointerId !== pointerId) return;
            if (!shifted && Math.abs(e.clientX - startX) + Math.abs(e.clientY - startY) < 3) return;
            shifted = true;
            launcherAnchor = null;
            movedByUser = true;
            updateCoordinates(e);
            if (frame === null) frame = win.requestAnimationFrame(paint);
        };
        const end = e => {
            if (e?.pointerId !== pointerId) return;
            if (shifted && e.type === 'pointerup') updateCoordinates(e);
            dragCleanup?.();
            dragCleanup = null;
            if (shifted && e.type === 'pointerup') {
                if (narrow === narrowWindowPositionProfile()) rememberWindowPosition(shell, narrow);
                rememberLibrarySession();
            }
        };
        shell.classList.add('slb-library-is-dragging');
        dragCleanup = () => {
            if (frame !== null) { win.cancelAnimationFrame(frame); frame = null; }
            // Commit the last pointer coordinates exactly once. No transform
            // remains after release, cancellation, viewport change or close.
            if (shifted) {
                shell.style.setProperty('left', x + 'px', 'important');
                shell.style.setProperty('top', y + 'px', 'important');
                shell.style.setProperty('transform', 'none', 'important');
            }
            win.removeEventListener('pointermove', move);
            win.removeEventListener('pointerup', end);
            win.removeEventListener('pointercancel', end);
            shell.classList.remove('slb-library-is-dragging');
            try { if (header.hasPointerCapture?.(pointerId)) header.releasePointerCapture(pointerId); } catch {}
        };
        try { header.setPointerCapture?.(pointerId); } catch {}
        win.addEventListener('pointermove', move);
        win.addEventListener('pointerup', end);
        win.addEventListener('pointercancel', end);
    }
    function placeOnViewportChange() {
        if (!isOpen() || !floatingSize) return;
        dragCleanup?.();
        dragCleanup = null;
        if (minimized) {
            const anchor = launcherAnchor || minimizedLauncherPosition;
            if (anchor) placeMinimizedLauncher(anchor.left, anchor.top);
            // Do not re-render the hidden reader on viewport/keyboard changes.
            return;
        }
        const shell = overlay.querySelector('.slb-library-shell');
        if (!shell) return;
        const vp = visibleLibraryViewport();
        const rect = shell.getBoundingClientRect();
        placeFloatingShell(shell, floatingSize.width, floatingSize.height,
            launcherAnchor ? launcherAnchor.left + floatingSize.width / 2
                : movedByUser && rect.width ? rect.left + rect.width / 2 : vp.left + vp.width / 2,
            launcherAnchor ? launcherAnchor.top + floatingSize.height / 2
                : movedByUser && rect.height ? rect.top + rect.height / 2 : vp.top + vp.height / 2);
        refreshAfterResize();
    }
    function bindLibraryViewport({ launcherOnly = false } = {}) {
        viewportCleanup?.();
        const win = doc.defaultView;
        win.addEventListener('resize', placeOnViewportChange);
        if (!launcherOnly) {
            win.visualViewport?.addEventListener?.('resize', placeOnViewportChange);
            win.visualViewport?.addEventListener?.('scroll', placeOnViewportChange);
        }
        viewportCleanup = () => {
            win.removeEventListener('resize', placeOnViewportChange);
            if (!launcherOnly) {
                win.visualViewport?.removeEventListener?.('resize', placeOnViewportChange);
                win.visualViewport?.removeEventListener?.('scroll', placeOnViewportChange);
            }
        };
    }
    function pauseLibraryInteraction() {
        doc.removeEventListener('keydown', onKeyDown);
        doc.removeEventListener('click', onOutsidePanelClick, true);
        doc.defaultView.removeEventListener('contextmenu', onCoverContextMenu, true);
        viewportCleanup?.();
        viewportCleanup = null;
        resizeCleanup?.();
        resizeCleanup = null;
        dragCleanup?.();
        dragCleanup = null;
        cancelCoverLongPress();
        if (globalSearchRunning) clearGlobalSearch();
        // A minimized button only needs to remain within the browser window.
        if (minimized) bindLibraryViewport({ launcherOnly: true });
    }
    function resumeLibraryInteraction() {
        bindLibraryViewport();
        doc.addEventListener('keydown', onKeyDown);
        doc.addEventListener('click', onOutsidePanelClick, true);
        doc.defaultView.addEventListener('contextmenu', onCoverContextMenu, true);
    }
    // Save only an explicitly completed resize, never on initial layout,
    // mobile keyboard changes, viewport clamping, or minimize/restore.
    function rememberWindowSize() {
        if (!floatingSize) return;
        const narrow = visibleLibraryViewport().width <= 760;
        const width = libraryTheme() === 'blackberry'
            ? getWindowSize(narrow)?.width ?? 460 : floatingSize.width;
        const size = { width, height: floatingSize.height };
        if (!Number.isFinite(size.width) || !Number.isFinite(size.height)) return;
        try {
            setWindowSize(size, narrow);
        } catch {
            notifyStatus(uiText("서재 창 크기를 저장하지 못했습니다."), 'warning');
        }
    }
    function beginResize(event) {
        if (event.button !== 0 && event.pointerType !== 'touch') return;
        const shell = overlay?.querySelector('.slb-library-shell');
        if (!shell || !isOpen() || coverEditor || confirmation) return;
        closeReaderTools();
        event.preventDefault();
        resizeCleanup?.();
        const rect = shell.getBoundingClientRect();
        const vp = visibleLibraryViewport();
        const width = rect.width || floatingSize?.width || Math.min(1000, vp.width - 32);
        const height = rect.height || floatingSize?.height || Math.min(785, vp.height - 32);
        const centerX = rect.width ? rect.left + rect.width / 2 : vp.left + vp.width / 2;
        const centerY = rect.height ? rect.top + rect.height / 2 : vp.top + vp.height / 2;
        const startX = event.clientX, startY = event.clientY;
        let resized = false;
        // The initial fixed coordinates exactly preserve the current rectangle.
        placeFloatingShell(shell, width, height, centerX, centerY);
        const grip = event.currentTarget;
        const win = doc.defaultView;
        const onMove = move => {
            if (move.pointerId !== event.pointerId) return;
            if (move.clientX === startX && move.clientY === startY) return;
            resized = true;
            launcherAnchor = null;
            placeFloatingShell(shell,
                width + 2 * (move.clientX - startX),
                height + 2 * (move.clientY - startY),
                centerX, centerY);
        };
        const stop = move => {
            if (move && move.pointerId !== event.pointerId) return;
            resizeCleanup?.();
            resizeCleanup = null;
            if (resized && move?.type === 'pointerup') {
                rememberWindowSize();
                rememberLibrarySession();
            }
            refreshAfterResize();
        };
        resizeCleanup = () => {
            win.removeEventListener('pointermove', onMove);
            win.removeEventListener('pointerup', stop);
            win.removeEventListener('pointercancel', stop);
            try {
                if (grip.hasPointerCapture?.(event.pointerId)) grip.releasePointerCapture?.(event.pointerId);
            } catch {}
        };
        try { grip.setPointerCapture?.(event.pointerId); } catch {}
        win.addEventListener('pointermove', onMove);
        win.addEventListener('pointerup', stop);
        win.addEventListener('pointercancel', stop);
    }
    function onResizeKeyDown(event) {
        if (!['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
        const shell = overlay?.querySelector('.slb-library-shell');
        if (!shell) return;
        event.preventDefault();
        const rect = shell.getBoundingClientRect();
        const vp = visibleLibraryViewport();
        const width = rect.width || floatingSize?.width || 800;
        const height = rect.height || floatingSize?.height || 640;
        const centerX = rect.width ? rect.left + rect.width / 2 : vp.left + vp.width / 2;
        const centerY = rect.height ? rect.top + rect.height / 2 : vp.top + vp.height / 2;
        const step = event.shiftKey ? 50 : 20;
        launcherAnchor = null;
        placeFloatingShell(shell,
            width + (event.key === 'ArrowRight' ? step : event.key === 'ArrowLeft' ? -step : 0),
            height + (event.key === 'ArrowDown' ? step : event.key === 'ArrowUp' ? -step : 0),
            centerX, centerY);
        rememberLibrarySession();
        rememberWindowSize();
        refreshAfterResize();
    }
    // This editor is mounted only when a user explicitly opens a cover
    // setting; neither book data nor images are fetched for the antique shelf.
    function dismissCoverEditor(force = false, confirmed = false) {
        if (!coverEditor) return true;
        if (confirmation && !force) return false;
        if (coverEditor.saving && !force) {
            notifyStatus(uiText("저장 작업이 완료된 후 이동할 수 있습니다."), 'warning');
            return false;
        }
        if (!force && !confirmed && (coverEditor.file || coverEditor.dirty?.())) {
            const decision = confirmInside(uiText(coverEditor.loreSettings ? "저장하지 않은 수정 사항이 있습니다. 변경 내용을 버리고 이동하시겠습니까?" : "저장하지 않은 표지 이미지가 있습니다. 변경을 취소하시겠습니까?"));
            if (decision !== false) void decision.then(ok => { if (ok) dismissCoverEditor(false, true); });
            return false;
        }
        const previous = coverEditor;
        coverEditor = null;
        if (previous.previewUrl) doc.defaultView.URL?.revokeObjectURL?.(previous.previewUrl);
        previous.backdrop.remove();
        for (const node of previous.inertNodes || []) node.removeAttribute('inert');
        previous.focus?.focus?.();
        if (previous.loreSettings) queuePendingExternalWorldUpdate();
        return true;
    }
    // Mounted only on demand. The same verified write path as the native
    // reader activation picker owns persistence; this dialog owns a draft.
    async function openLoreSettings(uid) {
        if (!saveLoreSettings || coverEditor || saving || confirmation) return;
        const decision = discardOrStay({ allowTags: true });
        if (decision !== true && !await decision) return;
        const entry = findBookEntry(currentData, uid);
        if (!entry || isArchivedLore(entry) || !isOpen() || minimized) return;
        const original = structuredClone(entry), book = currentBook, version = loadVersion;
        const record = translationFor(book, entry) || {};
        const focus = [...overlay.querySelectorAll('[data-action="more-tools"]')].find(node => node.dataset.uid === String(uid));
        closeReaderTools();
        if (edit) { const previous = edit; resetEdit(); replaceEditSurface(previous.uid, previous.field); }
        const shell = overlay.querySelector('.slb-library-shell');
        const backdrop = element(doc, 'div', 'slb-library-cover-backdrop slb-library-lore-backdrop');
        const dialog = element(doc, 'section', 'slb-library-cover-dialog slb-library-lore-dialog');
        dialog.setAttribute('role', 'dialog');
        dialog.setAttribute('aria-modal', 'true');
        dialog.setAttribute('aria-label', uiText("발동 설정"));
        const head = element(doc, 'div', 'slb-library-cover-dialog-head');
        const closeButton = button(doc, 'slb-library-cover-dismiss', '×', 'cover-cancel');
        closeButton.setAttribute('aria-label', uiText("닫기"));
        const heading = element(doc, 'div', 'slb-library-lore-heading');
        const helpButton = button(doc, 'slb-library-lore-help-button', '');
        helpButton.append(faIcon(doc, 'circle-question'));
        helpButton.title = uiText("사용 설명");
        helpButton.setAttribute('aria-label', helpButton.title);
        helpButton.setAttribute('aria-haspopup', 'dialog');
        helpButton.setAttribute('aria-expanded', 'false');
        heading.append(element(doc, 'h3', '', uiText("발동 설정")), helpButton);
        head.append(heading, closeButton);
        const subject = element(doc, 'div', 'slb-library-lore-subject', titleOf(entry));
        const tabs = element(doc, 'div', 'slb-library-lore-tabs');
        tabs.setAttribute('role', 'tablist');
        const body = element(doc, 'div', 'slb-library-lore-scroll');
        const panel = {};
        const editors = new Map();
        const controls = [];
        const footer = element(doc, 'div', 'slb-library-cover-dialog-actions');
        const cancel = button(doc, '', uiText("취소"), 'cover-cancel');
        const save = button(doc, 'slb-library-cover-save', uiText("저장"));
        const errorLine = element(doc, 'div', 'slb-library-lore-error');
        errorLine.setAttribute('role', 'alert');
        errorLine.hidden = true;
        footer.append(cancel, save);
        dialog.append(head, subject, tabs, body, errorLine, footer);
        backdrop.append(dialog);
        const editor = { book, backdrop, focus, saving: false, loreSettings: true,
            dirty: () => [...editors.values()].some(field => field.initial !== field.snapshot()) };
        function update() {
            errorLine.hidden = true;
            save.disabled = editor.saving || !editor.dirty();
        }
        const tabDefs = [['activation', '발동 조건'], ['group', '그룹·주기'], ['scope', '적용 대상']];
        let helpBackdrop = null;
        function closeHelp() {
            if (!helpBackdrop) return false;
            helpBackdrop.remove();
            helpBackdrop = null;
            dialog.removeAttribute('inert');
            helpButton.setAttribute('aria-expanded', 'false');
            helpButton.focus({ preventScroll: true });
            return true;
        }
        editor.closeHelp = closeHelp;
        helpButton.addEventListener('click', () => {
            if (helpBackdrop || editor.saving) return;
            helpBackdrop = element(doc, 'div', 'slb-library-cover-backdrop slb-library-lore-help-backdrop');
            const helpDialog = element(doc, 'section', 'slb-library-cover-dialog slb-library-lore-help-dialog');
            helpDialog.setAttribute('role', 'dialog');
            helpDialog.setAttribute('aria-modal', 'true');
            helpDialog.setAttribute('aria-label', uiText("사용 설명"));
            const helpHead = element(doc, 'div', 'slb-library-cover-dialog-head');
            const close = button(doc, 'slb-library-cover-dismiss', '×');
            close.setAttribute('aria-label', uiText("닫기"));
            close.addEventListener('click', closeHelp);
            helpHead.append(element(doc, 'h3', '', uiText("사용 설명")), close);
            helpDialog.append(helpHead);
            const helpRows = {
                activation: [
                    ["bolt", "발동 방식", "상시: 키워드가 없어도 사용해요.\n키워드: 대화에 지정한 단어가 나오면 사용해요.\n벡터: 비슷한 내용을 찾아 사용해요.\n주입 안 함: 이 로어는 사용하지 않아요."],
                    ["location-dot", "삽입 위치", "AI에게 이 로어를 어디에 보여줄지 골라요.\n캐릭터 설정 전후, 작가 노트·예시 대화 전후, 채팅 깊이, 아웃렛 중 선택할 수 있어요."],
                    ["arrow-down-1-9", "순서", "같은 삽입 위치에 있는 로어의 배치 순서예요.\n그룹 우선 선택이 겹치면 숫자가 큰 쪽이 먼저 선택돼요."],
                    ["dice", "발동 확률 (%)", "조건에 맞아도 얼마나 자주 발동할지 정해요.\n100 = 매번, 50 = 약 절반, 0 = 발동 안 함.\n확률 사용을 끄면 확률 검사를 하지 않아요."],
                    ["layer-group", "삽입 깊이", "채팅 깊이에 삽입할 때만 사용해요.\n0 = 최신 메시지 뒤, 2 = 최근 두 메시지 앞."],
                    ["user", "역할", "채팅 깊이에 넣는 내용을 시스템 지시, 사용자 또는 AI 메시지 중 무엇으로 보낼지 정해요."],
                    ["link", "아웃렛 이름", "삽입 위치가 아웃렛일 때만 사용해요.\n프롬프트에서 같은 이름의 outlet 매크로를 쓰면 그 자리에 로어가 들어가요."],
                    ["key", "기본 키워드", "한 줄에 키워드 하나씩 적어요. 하나라도 일치하면 발동해요(키워드 방식).\n예: 호그와트, Hogwarts. 번역 키워드는 확인용이며 원문으로 검색해요."],
                    ["filter", "추가 키워드 조건", "기본 키워드가 맞으면 추가 조건을 확인해요.\n하나 이상 / 모두 일치 / 모두 일치하면 제외 / 하나라도 일치하면 제외.\n추가 키워드 사용을 끄면 확인하지 않아요."],
                    ["magnifying-glass", "검색 깊이", "최근 몇 개의 채팅에서 키워드를 찾아볼지 정해요.\n비워 두면 전체 로어북 설정을 따라가요."],
                    ["font", "대소문자 구분", "켜면 Rose와 rose를 다른 단어로 봐요.\n끄면 같게 봐요. 기본값은 전체 설정을 따라가요."],
                    ["spell-check", "단어 전체 일치", "켜면 king만 일치하고 liking은 일치하지 않아요.\n기본값은 전체 설정을 따라가요. 언어별 단어 구분에 따라 다를 수 있어요."],
                    ["ban", "재귀 발동 제외", "다른 로어에서 키워드를 발견해도 이 로어는 연쇄 발동하지 않아요.\n일반 채팅 검색은 그대로 해요."],
                    ["code-branch", "다른 로어의 재귀 발동 방지", "이 로어가 발동해도 본문으로 다른 로어를 연쇄 발동시키지 않아요."],
                    ["repeat", "재귀 발동 단계 (0 = 끔)", "1 이상이면 처음 채팅 검색에서는 제외하고 지정한 연쇄 검색 단계부터 발동해요.\n0 = 단계 제한 없음."],
                    ["coins", "토큰 예산 무시", "켜면 다른 조건을 만족했을 때 로어북 예산이 부족해도 넣을 수 있어요.\n모델의 실제 컨텍스트 한도가 늘어나는 건 아니에요."],
                    ["robot", "자동화 ID", "빠른 응답(Quick Replies) 자동 실행 ID와 연결해요.\n자동화를 안 쓰면 비워 두세요."],
                ],
                group: [
                    ["object-group", "포함 그룹", "같은 그룹의 로어 중 조건에 맞는 하나만 선택해요.\n예: 맑음·비를 weather 그룹으로 묶으면 두 날씨가 동시에 나오지 않아요."],
                    ["scale-balanced", "그룹 가중치", "우선 선택이 없는 그룹에서 뽑힐 비중이에요.\n200은 100의 두 배 비중이에요. 200% 확률이라는 뜻은 아니에요."],
                    ["ranking-star", "그룹 점수 사용", "같은 그룹에서 맞은 키워드가 더 많은 로어를 우선해요.\n기본값은 전체 설정, 사용 안 함은 점수 비교 끄기예요."],
                    ["star", "그룹 우선 선택", "켜면 같은 그룹의 다른 로어보다 먼저 선택해요.\n여러 개를 켰다면 순서 값이 높은 쪽이 우선이에요."],
                    ["thumbtack", "유지", "발동한 로어를 몇 메시지 더 유지할지 정해요.\n3 = 키워드가 다시 안 나와도 3개 메시지 동안 유지. 비우면 꺼져요."],
                    ["hourglass-half", "재발동 대기", "발동이 끝난 뒤 몇 메시지 동안 쉬게 할지 정해요.\n비우면 바로 다시 발동 조건을 확인해요."],
                    ["clock", "첫 발동 지연", "채팅이 몇 개 쌓인 뒤부터 발동할지 정해요.\n10 = 10개 쌓인 뒤부터. 비우면 제한 없어요."],
                ],
                scope: [
                    ...(modern ? [["users", "적용 대상", "캐릭터, 태그, 페르소나별로 조건을 고르세요. OR은 하나 이상, AND는 모두 일치해야 하며 NOT은 일치하면 제외합니다."]] : [
                    ["users", "캐릭터", "드롭다운에서 원하는 캐릭터나 태그를 선택해요. ×로 제거할 수 있어요.\n아무것도 고르지 않으면 캐릭터 제한이 없습니다."],
                    ["user-slash", "선택 대상 제외", "끄면 선택한 캐릭터·태그에만 적용해요.\n켜면 선택한 대상을 제외해요."],
                    ]),
                    ["comment-dots", "생성 유형", "일반 답변, 이어쓰기, 스와이프, 재생성, 사용자 대사, 백그라운드 중 체크한 상황에서만 사용해요.\n아무것도 체크하지 않으면 모두 허용해요."],
                    ["search-plus", "추가 검색 대상", "대화 외에도 키워드를 찾을 곳을 골라요.\n체크한 페르소나, 캐릭터 설명·성격·깊이 프롬프트, 시나리오, 제작자 노트도 검색해요."],
                ],
            };
            const helpTabs = element(doc, 'div', 'slb-library-lore-tabs');
            helpTabs.setAttribute('role', 'tablist');
            const helpBody = element(doc, 'div', 'slb-library-lore-help-scroll');
            const sections = new Map();
            const guideTabs = new Map();
            function showHelpTab(name) {
                for (const [key, section] of sections) section.hidden = key !== name;
                for (const [key, tab] of guideTabs) {
                    tab.setAttribute('aria-selected', String(key === name));
                    tab.tabIndex = key === name ? 0 : -1;
                }
                helpBody.scrollTop = 0;
            }
            for (const [name, label] of tabDefs) {
                const section = element(doc, 'section', 'slb-library-lore-help-section');
                const guideTab = button(doc, '', uiText(label));
                guideTab.id = 'slb-library-lore-guide-tab-' + name;
                guideTab.setAttribute('role', 'tab');
                guideTab.setAttribute('aria-controls', 'slb-library-lore-guide-panel-' + name);
                guideTab.addEventListener('click', () => showHelpTab(name));
                guideTab.addEventListener('keydown', event => {
                    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
                    event.preventDefault();
                    const index = tabDefs.findIndex(def => def[0] === name);
                    const next = tabDefs[event.key === 'Home' ? 0 : event.key === 'End' ? 2 : (index + (event.key === 'ArrowLeft' ? 2 : 1)) % 3][0];
                    showHelpTab(next); guideTabs.get(next).focus();
                });
                helpTabs.append(guideTab);
                guideTabs.set(name, guideTab);
                section.id = 'slb-library-lore-guide-panel-' + name;
                section.setAttribute('role', 'tabpanel');
                section.setAttribute('aria-labelledby', guideTab.id);
                sections.set(name, section);
                const list = element(doc, 'dl', '');
                for (const [icon, field, description] of helpRows[name]) {
                    const row = element(doc, 'div', 'slb-library-lore-help-item');
                    const label = element(doc, 'dt');
                    label.append(faIcon(doc, icon), element(doc, 'span', '', uiText(field)));
                    row.append(label, element(doc, 'dd', '', uiText(description)));
                    list.append(row);
                }
                section.append(list);
                helpBody.append(section);
            }
            helpDialog.append(helpTabs, helpBody);
            const current = [...tabButtons].find(([, tab]) => tab.getAttribute('aria-selected') === 'true')?.[0];
            showHelpTab(current || 'activation');
            helpBackdrop.append(helpDialog);
            helpBackdrop.addEventListener('click', event => { if (event.target === helpBackdrop) closeHelp(); });
            dialog.setAttribute('inert', '');
            backdrop.append(helpBackdrop);
            helpButton.setAttribute('aria-expanded', 'true');
            close.focus({ preventScroll: true });
        });
        const tabButtons = new Map();
        function showTab(name) {
            for (const [key, tab] of tabButtons) {
                tab.setAttribute('aria-selected', String(key === name));
                tab.tabIndex = key === name ? 0 : -1;
                panel[key].hidden = key !== name;
            }
            body.scrollTop = 0;
        }
        for (const [name, label] of tabDefs) {
            const tab = button(doc, '', uiText(label));
            tab.id = 'slb-library-lore-tab-' + name;
            tab.setAttribute('role', 'tab');
            tab.setAttribute('aria-controls', 'slb-library-lore-panel-' + name);
            tab.addEventListener('click', () => showTab(name));
            tab.addEventListener('keydown', event => {
                if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
                event.preventDefault();
                const index = tabDefs.findIndex(def => def[0] === name);
                const next = tabDefs[event.key === 'Home' ? 0 : event.key === 'End' ? 2 : (index + (event.key === 'ArrowLeft' ? 2 : 1)) % 3][0];
                showTab(next); tabButtons.get(next).focus();
            });
            tabs.append(tab); tabButtons.set(name, tab);
            const content = element(doc, 'section', 'slb-library-lore-panel');
            content.id = 'slb-library-lore-panel-' + name;
            content.setAttribute('role', 'tabpanel');
            content.setAttribute('aria-labelledby', tab.id);
            body.append(content);
            panel[name] = content;
        }
        function grid(parent, columns = 2) {
            const row = element(doc, 'div', 'slb-library-lore-grid');
            row.dataset.columns = String(columns);
            parent.append(row); return row;
        }
        function field(parent, key, label, control, read, snapshot = () => JSON.stringify(control.value)) {
            const wrap = element(doc, 'label', 'slb-library-lore-field');
            wrap.append(element(doc, 'span', '', uiText(label)), control);
            parent.append(wrap);
            control.dataset.loreField = key;
            control.addEventListener('input', update);
            control.addEventListener('change', update);
            controls.push(control);
            editors.set(key, { read, snapshot, initial: snapshot() });
            return control;
        }
        function choice(parent, key, label, value, options, parse = String) {
            const control = element(doc, 'select', '');
            const current = String(value);
            for (const [keyValue, name] of options) {
                const option = element(doc, 'option', '', uiText(name));
                option.value = String(keyValue); control.append(option);
            }
            if (![...control.options].some(option => option.value === current)) {
                const option = element(doc, 'option', '', current); option.value = current; control.append(option);
            }
            control.value = current;
            return field(parent, key, label, control, () => parse(control.value));
        }
        function numeric(parent, key, label, fallback, min, max, nullable = false) {
            const control = element(doc, 'input', '');
            control.type = 'number'; control.min = String(min); control.max = String(max); control.step = '1';
            control.value = String(original[key] ?? fallback ?? '');
            if (nullable) control.placeholder = uiText("기본값");
            return field(parent, key, label, control, () => {
                if (nullable && control.value === '') return null;
                const value = Number(control.value);
                if (control.value === '' || !Number.isInteger(value) || value < min || value > max) {
                    showTab(Object.keys(panel).find(name => panel[name].contains(control)));
                    if (control.closest('details')) control.closest('details').open = true;
                    control.reportValidity?.();
                    throw new Error(uiText("숫자 범위를 확인해주세요."));
                }
                return value;
            });
        }
        function textField(parent, key, label, value = original[key] ?? '', multiline = false, read = String) {
            const control = element(doc, multiline ? 'textarea' : 'input', '');
            if (multiline) control.rows = 2; else control.type = 'text';
            control.value = String(value);
            return field(parent, key, label, control, () => read(control.value));
        }
        function check(parent, key, label, value = Boolean(original[key])) {
            const control = element(doc, 'input', ''); control.type = 'checkbox'; control.checked = value;
            const wrap = element(doc, 'label', 'slb-library-lore-check');
            wrap.append(control, element(doc, 'span', '', uiText(label))); parent.append(wrap);
            control.dataset.loreField = key;
            controls.push(control);
            const snapshot = () => String(control.checked);
            editors.set(key, { snapshot, initial: snapshot(), read: () => control.checked });
            control.addEventListener('change', update);
            return control;
        }
        function tri(parent, key, label) {
            return choice(parent, key, label, original[key] ?? null,
                [['null', '기본값'], ['true', '사용'], ['false', '사용 안 함']],
                value => value === 'null' ? null : value === 'true');
        }
        function disclosure(parent, label) {
            const details = element(doc, 'details', 'slb-library-lore-details');
            details.append(element(doc, 'summary', '', uiText(label))); parent.append(details); return details;
        }
        const a = panel.activation;
        const placement = grid(a);
        choice(placement, 'mode', '발동 방식', activationMode(original), Object.entries(injectionLabels));
        choice(placement, 'position', '삽입 위치', original.position ?? 0, [
            [0, '캐릭터 설정 전'], [1, '캐릭터 설정 후'], [2, '작가 노트 전'], [3, '작가 노트 후'],
            [4, '채팅 깊이'], [5, '예시 대화 전'], [6, '예시 대화 후'], [7, '아웃렛'],
        ], Number);
        const orderRow = grid(a);
        numeric(orderRow, 'order', '순서', 100, -1000000, 1000000);
        const probability = numeric(orderRow, 'probability', '발동 확률 (%)', 100, 0, 100, true);
        const probabilityToggle = check(a, 'useProbability', '발동 확률 사용', original.useProbability ?? original.probability != null);
        const syncProbability = () => { probability.disabled = editor.saving || !probabilityToggle.checked; };
        probabilityToggle.addEventListener('change', syncProbability); syncProbability();
        const depthRow = grid(a);
        numeric(depthRow, 'depth', '삽입 깊이', 4, 0, 1000);
        choice(depthRow, 'role', '역할', original.role ?? 0, [[0, '시스템'], [1, '사용자'], [2, '어시스턴트']], Number);
        textField(a, 'outletName', '아웃렛 이름');
        for (const [key, label, translatedLabel] of [
            ['key', '기본 키워드', '번역된 기본 키워드'], ['keysecondary', '추가 키워드', '번역된 추가 키워드'],
        ]) {
            const keywords = textField(a, key, label, (original[key] || []).join('\n'), true,
                value => [...new Set(value.split(/\r?\n/).map(word => word.trim()).filter(Boolean))]);
            keywords.rows = Math.min(4, Math.max(2, (original[key] || []).length));
            keywords.placeholder = uiText("한 줄에 하나씩");
            if (record[key]?.trim()) {
                const translated = element(doc, 'div', 'slb-library-lore-translation');
                translated.append(element(doc, 'small', '', uiText(translatedLabel)),
                    element(doc, 'div', '', record[key]));
                a.append(translated);
            }
        }
        const logic = grid(a);
        choice(logic, 'selectiveLogic', '추가 키워드 조건', original.selectiveLogic ?? 0,
            [[0, '하나 이상 일치'], [3, '모두 일치'], [1, '모두 일치하면 제외'], [2, '하나라도 일치하면 제외']], Number);
        numeric(logic, 'scanDepth', '검색 깊이', null, 0, 1000, true);
        check(a, 'selective', '추가 키워드 사용', original.selective ?? true);
        const advanced = disclosure(a, '세부 발동 조건');
        const matching = grid(advanced);
        tri(matching, 'caseSensitive', '대소문자 구분');
        tri(matching, 'matchWholeWords', '단어 전체 일치');
        check(advanced, 'excludeRecursion', '재귀 발동 제외');
        check(advanced, 'preventRecursion', '다른 로어의 재귀 발동 방지');
        check(advanced, 'ignoreBudget', '토큰 예산 무시');
        const recursion = numeric(advanced, 'delayUntilRecursion', '재귀 발동 단계 (0 = 끔)', 0, 0, 1000);
        recursion.value = String(Number(original.delayUntilRecursion || 0));
        editors.get('delayUntilRecursion').initial = editors.get('delayUntilRecursion').snapshot();
        textField(advanced, 'automationId', '자동화 ID');
        const g = panel.group;
        textField(g, 'group', '포함 그룹');
        const weightRow = grid(g);
        numeric(weightRow, 'groupWeight', '그룹 가중치', 100, 1, 10000);
        tri(weightRow, 'useGroupScoring', '그룹 점수 사용');
        check(g, 'groupOverride', '그룹 우선 선택');
        const timing = grid(g, 3);
        numeric(timing, 'sticky', '유지', null, 1, 10000, true).placeholder = uiText("사용 안 함");
        numeric(timing, 'cooldown', '재발동 대기', null, 1, 10000, true).placeholder = uiText("사용 안 함");
        numeric(timing, 'delay', '첫 발동 지연', null, 1, 10000, true).placeholder = uiText("사용 안 함");
        const scope = panel.scope;
        const filter = original.characterFilter || {};
        const options = getLoreTargets?.() || {};
        const modern = Array.isArray(filter) || options.modern;
        const draft = { characterFilter: structuredClone(filter) };
        if (options.modern && original.characterFilter && (!Array.isArray(filter) || filter.some(item => !item.state))) {
            const { migrateCharacterFilter } = await import('../../../world-info-character-filter.js');
            migrateCharacterFilter(draft);
        }
        const rules = Array.isArray(draft.characterFilter) ? draft.characterFilter : [];
        const selected = { names: [...(filter.names || [])], tags: [...(filter.tags || [])] };
        const targetControls = [];
        const kinds = [['names', '캐릭터', 'character'], ['tags', '태그', 'tag']];
        if (modern) kinds.push(['personas', '페르소나', 'persona']);
        for (const [key, label, type] of kinds) {
            const wrap = element(doc, 'div', 'slb-library-lore-field');
            wrap.append(element(doc, 'span', '', uiText(label)));
            const list = element(doc, 'div', 'slb-library-lore-chips');
            const picker = element(doc, 'select', '');
            picker.setAttribute('aria-label', uiText(label));
            const labels = new Map((options[key] || []).map(item => [String(item.value), String(item.label)]));
            function renderTargets() {
                list.replaceChildren();
                const empty = element(doc, 'option', '', uiText("선택"));
                empty.value = '';
                picker.replaceChildren(empty);
                const values = modern ? rules.filter(item => item.type === type).map(item => item.name) : selected[key];
                const chosen = new Set(values);
                for (const value of values) {
                    const name = labels.get(value) || value;
                    const rule = modern && rules.find(item => item.type === type && item.name === value);
                    const chip = button(doc, '', modern ? '×' : name + ' ×');
                    chip.disabled = editor.saving;
                    chip.setAttribute('aria-label', name + ' · ' + uiText("삭제"));
                    chip.addEventListener('click', () => {
                        if (rule) rules.splice(rules.indexOf(rule), 1);
                        else selected[key] = selected[key].filter(item => item !== value);
                        renderTargets(); update();
                    });
                    if (rule) {
                        const row = element(doc, 'div', 'slb-library-lore-rule');
                        const condition = element(doc, 'select');
                        condition.setAttribute('aria-label', uiText(label) + ' · ' + name);
                        for (const [state, text] of [['oneOf','OR'],['required','AND'],['excluded','NOT']]) {
                            const opt = element(doc, 'option', '', text);
                            opt.value = state; condition.append(opt);
                        }
                        condition.value = rule.state;
                        condition.disabled = editor.saving;
                        condition.addEventListener('change', () => { rule.state = condition.value; update(); });
                        row.append(element(doc, 'span', '', name), condition, chip);
                        list.append(row);
                    } else list.append(chip);
                }
                for (const [value, label] of labels) if (!chosen.has(value)) {
                    const option = element(doc, 'option', '', label); option.value = value; picker.append(option);
                }
                list.hidden = !list.childElementCount;
            }
            picker.addEventListener('change', () => {
                if (modern && picker.value) rules.push({type, name: picker.value, state:'oneOf'});
                else if (picker.value && !selected[key].includes(picker.value)) selected[key].push(picker.value);
                renderTargets(); update();
            });
            targetControls.push({ picker, list, renderTargets });
            controls.push(picker);
            wrap.append(picker, list); scope.append(wrap); renderTargets();
        }
        if (modern) {
            const snapshot = () => JSON.stringify(rules);
            editors.set('characterFilter', { snapshot, initial: snapshot(), read: () => rules });
        } else {
            const exclude = check(scope, 'characterFilterExclude', '선택 대상 제외', Boolean(filter.isExclude));
            editors.delete('characterFilterExclude');
            const snapshotFilter = () => JSON.stringify([selected.names, selected.tags, exclude.checked]);
            editors.set('characterFilter', {
                snapshot: snapshotFilter, initial: snapshotFilter(),
                read: () => ({...filter, names: selected.names, tags: selected.tags, isExclude: exclude.checked}),
            });
        }
        const triggersTitle = element(doc, 'span', 'slb-library-lore-section-label', uiText("생성 유형"));
        scope.append(triggersTitle);
        const triggerGrid = grid(scope);
        const triggerSet = new Set(original.triggers || []);
        const triggerInputs = [];
        for (const [key, label] of [['normal', '일반'], ['continue', '이어쓰기'], ['swipe', '스와이프'], ['regenerate', '재생성'], ['impersonate', '사용자 대사 생성'], ['quiet', '백그라운드 생성']]) {
            const control = check(triggerGrid, 'trigger-' + key, label, triggerSet.has(key));
            editors.delete('trigger-' + key); triggerInputs.push([key, control]);
        }
        const snapshotTriggers = () => JSON.stringify(triggerInputs.map(([, control]) => control.checked));
        editors.set('triggers', { snapshot: snapshotTriggers, initial: snapshotTriggers(),
            read: () => [...new Set([...triggerSet].filter(key => !triggerInputs.some(([value]) => value === key))
                .concat(triggerInputs.filter(([, control]) => control.checked).map(([key]) => key)))] });
        const sources = disclosure(scope, '추가 검색 대상');
        for (const [key, label] of [
            ['matchPersonaDescription', '페르소나 설명'], ['matchCharacterDescription', '캐릭터 설명'],
            ['matchCharacterPersonality', '캐릭터 성격'], ['matchCharacterDepthPrompt', '캐릭터 깊이 프롬프트'],
            ['matchScenario', '시나리오'], ['matchCreatorNotes', '제작자 노트'],
        ]) check(sources, key, label);
        // Only show position-specific controls; retain their existing values.
        const position = placement.querySelector('[data-lore-field="position"]');
        const syncPlacement = () => {
            depthRow.hidden = position.value !== '4';
            a.querySelector('[data-lore-field="outletName"]').closest('label').hidden = position.value !== '7';
        };
        position.addEventListener('change', syncPlacement); syncPlacement();
        // Isolate the existing reader without adding any global event listeners.
        const inertNodes = [...shell.children].filter(node => !node.hasAttribute('inert'));
        for (const node of inertNodes) node.setAttribute('inert', '');
        editor.inertNodes = inertNodes;
        coverEditor = editor;
        backdrop.addEventListener('click', event => {
            if (event.target === backdrop) dismissCoverEditor();
        });
        function busy(value) {
            editor.saving = value;
            for (const control of controls) control.disabled = value;
            syncProbability();
            for (const target of targetControls) target.renderTargets();
            cancel.disabled = closeButton.disabled = helpButton.disabled = value;
            save.disabled = value || !editor.dirty();
        }
        save.addEventListener('click', async () => {
            if (editor.saving || coverEditor !== editor || !editor.dirty()) return;
            const pendingBeforeSave = pendingExternalWorldUpdate;
            try {
                const patch = Object.fromEntries([...editors].filter(([, field]) => field.initial !== field.snapshot())
                    .map(([key, field]) => [key, field.read()]));
                if (!probabilityToggle.checked) delete patch.probability;
                if (!Object.keys(patch).length) { dismissCoverEditor(true); return; }
                busy(true);
                injectionSaving = saving = true;
                const data = await saveLoreSettings(book, original, patch);
                if (currentReaderOperation(book, version) && coverEditor === editor) {
                    pendingExternalWorldUpdate ??= { book, data };
                    dismissCoverEditor(true);
                }
            } catch (error) {
                if (coverEditor === editor) {
                    if (error?.slbUnverifiedWorldUpdate) pendingExternalWorldUpdate = pendingBeforeSave;
                    errorLine.textContent = uiText(String(error?.message || error));
                    errorLine.hidden = false;
                    busy(false);
                }
            } finally {
                injectionSaving = false;
                if (currentReaderOperation(book, version)) {
                    saving = false;
                    if (coverEditor !== editor) flushPendingExternalWorldUpdate();
                }
            }
        });
        shell.append(backdrop);
        showTab('activation'); update();
        tabButtons.get('activation').focus({ preventScroll: true });
    }

    function openCoverEditor(book) {
        if (coverEditor || currentBook || !bookNames.includes(book) || !isOpen()) return;
        // Returning from the modal should focus the visible cover, not the
        // context menu item that becomes hidden when the editor opens.
        const coverOpener = [...overlay.querySelectorAll('.slb-library-cover-open')]
            .find(node => node.dataset.book === book);
        const restoreFocus = coverOpener || doc.activeElement;
        cancelCoverLongPress();
        closeCoverMenu();
        const backdrop = element(doc, 'div', 'slb-library-cover-backdrop');
        const dialog = element(doc, 'section', 'slb-library-cover-dialog');
        dialog.setAttribute('role', 'dialog');
        dialog.setAttribute('aria-modal', 'true');
        dialog.setAttribute('aria-labelledby', 'slb-library-cover-dialog-title');
        const header = element(doc, 'div', 'slb-library-cover-dialog-head');
        const title = element(doc, 'h3', '', uiText("책 표지 설정"));
        title.id = 'slb-library-cover-dialog-title';
        header.append(title, button(doc, 'slb-library-cover-dismiss', '×', 'cover-cancel'));
        const bookTitle = element(doc, 'p', 'slb-library-cover-book-name', book);
        const preview = element(doc, 'div', 'slb-library-cover-preview');
        const existing = safeLibraryImagePath(getBookCover(book));
        if (existing) {
            const image = element(doc, 'img', 'slb-library-cover-preview-image');
            image.src = existing;
            image.alt = book + uiText(" · 현재 책 표지");
            image.addEventListener('error', () => image.remove(), { once: true });
            preview.append(image);
        } else preview.append(element(doc, 'span', '', uiText("기본 표지")));
        const fileLabel = element(doc, 'label', 'slb-library-cover-file-label', uiText("이미지 선택"));
        fileLabel.htmlFor = 'slb-library-cover-file';
        const file = element(doc, 'input', 'slb-library-cover-file');
        file.id = 'slb-library-cover-file';
        file.type = 'file';
        file.accept = 'image/png,image/jpeg,image/webp';
        const status = element(doc, 'p', 'slb-library-cover-file-status', uiText("PNG · JPG · WEBP / 최대 5MB"));
        const actions = element(doc, 'div', 'slb-library-cover-dialog-actions');
        const reset = button(doc, '', uiText("기본 표지 복원"), 'cover-reset');
        reset.disabled = !existing;
        const cancel = button(doc, '', uiText("취소"), 'cover-cancel');
        const save = button(doc, 'slb-library-cover-save', uiText("표지 저장"), 'cover-save');
        save.disabled = true;
        actions.append(reset, cancel, save);
        dialog.append(header, bookTitle, preview, fileLabel, file, status, actions);
        backdrop.append(dialog);
        backdrop.addEventListener('click', event => {
            if (event.target === backdrop) dismissCoverEditor();
        });
        coverEditor = { book, backdrop, preview, file: null, previewUrl: null, focus: restoreFocus, saving: false };
        // Keep the picker inside the movable shell rather than centering it
        // on the full-screen overlay after the shell has been dragged.
        overlay.querySelector('.slb-library-shell').append(backdrop);
        fileLabel.tabIndex = 0;
        fileLabel.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                file.click();
            }
        });
        cancel.focus();
    }
    function refreshManagedShelf(book) {
        if (!isOpen()) return;
        updateShelfContext();
        favorites = new Set((getFavorites() || []).filter(name => bookNames.includes(name)));
        recent = normalizeLibraryRecent(getRecent());
        recentVersion = Math.max(recentVersion, recent?.updatedAt || 0);
        const session = readLibrarySession(doc);
        if (session.pendingRead?.position?.book === book) {
            delete session.pendingRead;
            writeLibrarySession(doc, session);
        }
        shelfContextDirty = true;
        if (isShelfVisible() && !globalSearchOpen) bookList();
    }
    function openBookRename(book) {
        if (!renameBook || coverEditor || saving || bookManagementSaving || confirmation || currentBook || !bookNames.includes(book)) return;
        const focus = activeCoverMenu?.opener || doc.activeElement;
        closeCoverMenu();
        const backdrop = element(doc, 'div', 'slb-library-cover-backdrop');
        const dialog = element(doc, 'form', 'slb-library-cover-dialog slb-library-book-rename-dialog');
        dialog.setAttribute('role', 'dialog');
        dialog.setAttribute('aria-modal', 'true');
        dialog.setAttribute('aria-label', uiText("로어북 이름 변경"));
        const title = element(doc, 'h3', '', uiText("로어북 이름 변경"));
        const input = element(doc, 'input', 'slb-library-book-name-input');
        input.id = 'slb-library-book-name';
        input.setAttribute('aria-label', uiText("새 이름"));
        input.type = 'text';
        input.value = book;
        input.required = true;
        const actions = element(doc, 'div', 'slb-library-cover-dialog-actions');
        const cancel = button(doc, '', uiText("취소"), 'cover-cancel');
        const save = button(doc, 'slb-library-cover-save', uiText("저장"), 'book-rename-save');
        save.type = 'submit';
        save.disabled = true;
        actions.append(cancel, save);
        dialog.append(title, input, actions);
        backdrop.append(dialog);
        const editor = {book, backdrop, focus, saving:false};
        coverEditor = editor;
        input.addEventListener('input', () => {
            save.disabled = editor.saving || !input.value.trim() || input.value.trim() === book;
        });
        dialog.addEventListener('submit', async event => {
            event.preventDefault();
            if (save.disabled || editor.saving || coverEditor !== editor) return;
            const next=input.value.trim();
            pendingBookChange={book,next};
            bookManagementSaving=true;
            // Saving is background work on this pair of books, not a modal
            // lock on the entire library. Never present the new name before
            // the operation actually succeeds.
            dismissCoverEditor(true);
            notifyStatus(uiText("저장 중…"), 'progress');
            try {
                await renameBook(book, next);
                refreshManagedShelf(book);
                notify?.(uiText("로어북 이름을 변경했습니다."),'success',true);
            } catch (error) {
                refreshManagedShelf(book);
                notifyStatus(uiText(String(error?.message || error)), 'error');
            } finally {
                pendingBookChange=null;
                bookManagementSaving=false;
            }
        });
        backdrop.addEventListener('click', event => { if (event.target === backdrop) dismissCoverEditor(); });
        overlay.querySelector('.slb-library-shell').append(backdrop);
        input.focus();
        input.select();
    }
    async function removeBookFromShelf(book) {
        if (!deleteBook || saving || bookManagementSaving || coverEditor || currentBook || !bookNames.includes(book)) return;
        closeCoverMenu();
        const accepted = confirmInside([book, uiText("로어북 전체와 연결된 번역 기록을 영구 삭제하시겠습니까?"),
            uiText("공유 중인 이미지와 공용 태그는 유지됩니다.")], uiText("로어북 삭제"));
        if (accepted === false || !await accepted) return;
        pendingBookChange = {book,next:null};
        bookManagementSaving = true;
        notifyStatus(uiText("삭제 중…"), 'progress');
        try {
            await deleteBook(book);
            refreshManagedShelf(book);
            notify?.(uiText("로어북을 삭제했습니다."),'success',true);
        } catch (error) {
            refreshManagedShelf(book);
            notifyStatus(uiText("로어북 삭제 실패: ") + uiText(String(error?.message || error)), 'error');
        } finally { pendingBookChange = null; bookManagementSaving = false; }
    }
    function previewCoverFile(file) {
        if (!coverEditor || coverEditor.saving) return;
        const editor = coverEditor;
        if (!file || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)
            || file.size < 1 || file.size > 5 * 1024 * 1024) {
            editor.file = null;
            if (editor.previewUrl) doc.defaultView.URL?.revokeObjectURL?.(editor.previewUrl);
            editor.previewUrl = null;
            editor.backdrop.querySelector('[data-action="cover-save"]').disabled = true;
            editor.backdrop.querySelector('.slb-library-cover-file-status').textContent =
                uiText("PNG, JPG 또는 WEBP 형식의 5MB 이하 이미지를 선택하세요.");
            return;
        }
        editor.file = file;
        if (editor.previewUrl) doc.defaultView.URL?.revokeObjectURL?.(editor.previewUrl);
        editor.previewUrl = null;
        editor.preview.replaceChildren();
        if (typeof doc.defaultView.URL?.createObjectURL === 'function') {
            editor.previewUrl = doc.defaultView.URL.createObjectURL(file);
            const image = element(doc, 'img', 'slb-library-cover-preview-image');
            image.src = editor.previewUrl;
            image.alt = uiText("선택한 표지 미리보기");
            editor.preview.append(image);
        } else editor.preview.append(element(doc, 'span', '', file.name));
        editor.backdrop.querySelector('.slb-library-cover-file-status').textContent = file.name;
        editor.backdrop.querySelector('[data-action="cover-save"]').disabled = false;
    }
    async function commitCover(remove = false) {
        const editor = coverEditor;
        if (!editor || editor.saving || (!remove && !editor.file)) return;
        editor.saving = true;
        for (const control of editor.backdrop.querySelectorAll('button, input')) control.disabled = true;
        const status = editor.backdrop.querySelector('.slb-library-cover-file-status');
        status.textContent = uiText("표지를 저장하는 중입니다…");
        try {
            if (remove) await removeBookCover(editor.book);
            else await uploadBookCover(editor.book, editor.file);
            dismissCoverEditor(true);
            if (isOpen()) {
                bookList();
                notifyStatus(remove ? uiText("기본 표지로 복원되었습니다.") : uiText("책 표지가 저장되었습니다."), 'success');
            }
        } catch (error) {
            status.textContent = uiText("표지 저장 실패: ") + uiText(String(error?.message || error));
            notify?.(status.textContent, 'error');
        } finally {
            editor.saving = false;
            if (coverEditor === editor) {
                for (const control of editor.backdrop.querySelectorAll('button, input')) control.disabled = false;
                editor.backdrop.querySelector('[data-action="cover-save"]').disabled = !editor.file;
                editor.backdrop.querySelector('[data-action="cover-reset"]').disabled =
                    !safeLibraryImagePath(getBookCover(editor.book));
            }
        }
    }
    function syncAppearanceControls() {
        if (!isOpen()) return;
        const value = libraryTheme();
        // Keep the stable legacy skin namespace for shared clean CSS, but
        // expose all four actual user-facing themes as dataset.libraryTheme.
        overlay.dataset.theme = value === 'antique' ? 'antique' : 'clean';
        overlay.dataset.variant = value === 'blackberry' ? 'blackberry'
            : value === 'mac' ? 'mac' : 'ebook';
        const previousTheme = overlay.dataset.libraryTheme;
        overlay.dataset.libraryTheme = value;
        const shell = overlay.querySelector('.slb-library-shell');
        const device = shell.querySelector('.slb-library-device-keyboard');
        if (value === 'blackberry' && !device) {
            const bezel = element(doc, 'div', 'slb-library-device-bezel');
            bezel.setAttribute('aria-hidden', 'true');
            bezel.addEventListener('pointerdown', beginHeaderDrag);
            const wordmark = element(doc, 'span', 'slb-library-device-wordmark');
            wordmark.append(blackBerryMark(), doc.createTextNode('BlackBerry'));
            bezel.append(wordmark);
            shell.prepend(bezel);
            shell.append(blackBerryKeys());
        } else if (value !== 'blackberry' && device) {
            device.remove();
            shell.querySelector('.slb-library-device-bezel')?.remove();
        }
        if (previousTheme && previousTheme !== value && (previousTheme === 'blackberry' || value === 'blackberry') && floatingSize) {
            const rect = shell.getBoundingClientRect();
            const vp = visibleLibraryViewport();
            const width = previousTheme === 'blackberry'
                ? getWindowSize(vp.width <= 760)?.width ?? 460 : floatingSize.width;
            placeFloatingShell(shell, width, floatingSize.height, rect.left + rect.width / 2, rect.top + rect.height / 2);
        }
        const themeSelect = overlay.querySelector('#slb-library-theme-mode');
        if (themeSelect) themeSelect.value = value;
        const rowsSelect = overlay.querySelector('#slb-library-shelf-rows');
        if (rowsSelect) rowsSelect.value = String([1, 2, 3].includes(Number(getShelfRows())) ? getShelfRows() : 3);
        const linkedCheck = overlay.querySelector('#slb-library-linked-only');
        if (linkedCheck) linkedCheck.checked = Boolean(getLinkedOnly());
        const favoritesCheck = overlay.querySelector('#slb-library-favorites-enabled');
        if (favoritesCheck) favoritesCheck.checked = getFavoritesEnabled() !== false;
    }
    async function updateAppearance(value) {
        if (!isOpen() || appearanceSaving || coverEditor) return;
        const decision = discardOrStay();
        if (decision !== true && !await decision) { syncAppearanceControls(); return; }
        if (!Object.hasOwn(LIBRARY_THEME_LABELS, value)) { syncAppearanceControls(); return; }
        const previous = libraryTheme();
        if (value === previous) return;
        appearanceSaving = true;
        const controls = overlay.querySelectorAll('.slb-library-appearance select');
        const host = overlay;
        for (const input of controls) input.disabled = true;
        try {
            await setTheme(value);
            if (overlay !== host) return;
            captureReadingPosition();
            // If persistence failed the callback must restore its old value.
            syncAppearanceControls();
            if (!currentBook) { shelfRows = [1, 2, 3].includes(Number(getShelfRows())) ? Number(getShelfRows()) : 3; shelfType = 'all'; bookList(); }
            else if (currentData) {
                const show = () => {
                    if (!(recent?.book === currentBook && revealEntry(recent))) renderBook();
                };
                if (minimized) pendingBookRender ??= show; else show();
            }
            notifyStatus(uiText("서재 테마가 저장되었습니다."), 'success');
        } catch (error) {
            syncAppearanceControls();
            notifyStatus(uiText("서재 테마 저장 실패: ") + uiText(String(error?.message || error)), 'error');
        } finally {
            appearanceSaving = false;
            for (const input of controls) input.disabled = false;
        }
    }
    async function updateLibraryPageSize(value) {
        const size = Number(value);
        const inputs = [...(overlay?.querySelectorAll('.slb-library-page-size-select') || [])];
        if (!isOpen() || appearanceSaving || ![5, 10, 20].includes(size)) {
            for (const input of inputs) input.value = String(libraryPageSize());
            return;
        }
        const decision = discardOrStay({ allowTags: true });
        if (decision !== true && !await decision) {
            for (const input of inputs) input.value = String(libraryPageSize());
            return;
        }
        if (size === libraryPageSize()) return;
        appearanceSaving = true;
        for (const input of inputs) input.disabled = true;
        try {
            await setListPageSize(size);
            if (getType(currentBook) === 'memory' && memoryView === 'timeline') resetEdit();
            catalogPage = 0;
            worldTocPage = 0;
            diaryTocPage = 0;
            peoplePage = 0;
            resetMemoryStream();
            if (currentData) renderBook();
        } catch (error) {
            notifyStatus(uiText("목록 표시 개수 저장 실패: ") + uiText(String(error?.message || error)), 'error');
        } finally {
            appearanceSaving = false;
            // Rerendering after save replaces the pager; handle either the
            // existing input (failure) or its new counterpart (success).
            for (const input of overlay?.querySelectorAll('.slb-library-page-size-select') || []) {
                input.disabled = false;
                input.value = String(libraryPageSize());
            }
        }
    }
    async function updateLibraryListOrder(value) {
        const selects = [...(overlay?.querySelectorAll('.slb-library-order-select') || [])];
        if (!isOpen() || appearanceSaving || !['normal', 'reverse', 'title-asc', 'title-desc'].includes(value)) {
            for (const select of selects) select.value = libraryListOrder();
            return;
        }
        const decision = discardOrStay({ allowTags: true });
        if (decision !== true && !await decision) {
            for (const select of selects) select.value = libraryListOrder();
            return;
        }
        if (value === libraryListOrder()) return;
        appearanceSaving = true;
        for (const select of selects) select.disabled = true;
        try {
            await setListOrder(value);
            // Start at the first visible entry in the selected reading order.
            // This also moves the journal's actual first reading page.
            catalogPage = 0;
            diaryTocPage = 0;
            diaryIndex = 0;
            resetMemoryStream();
            worldTocPage = 0;
            peoplePage = 0;
            selectedUid = null;
            resetEdit();
            if (currentData) renderBook();
        } catch (error) {
            notifyStatus(uiText("정렬 순서 저장 실패: ") + uiText(String(error?.message || error)), 'error');
        } finally {
            appearanceSaving = false;
            for (const select of overlay?.querySelectorAll('.slb-library-order-select') || []) {
                select.disabled = false;
                select.value = libraryListOrder();
            }
        }
    }
    async function updateShelfRows(nextValue) {
        const count = Number(nextValue);
        const picker = overlay?.querySelector('#slb-library-shelf-rows');
        if (!isOpen() || appearanceSaving || ![1, 2, 3].includes(count)) {
            if (picker) picker.value = String(getShelfRows());
            return;
        }
        if (count === Number(getShelfRows())) return;
        appearanceSaving = true;
        if (picker) picker.disabled = true;
        try {
            await setShelfRows(count);
            shelfRows = count;
            if (!currentBook) bookList();
        } catch (error) {
            notifyStatus(uiText("서가 표시 줄 수 저장 실패: ") + uiText(String(error?.message || error)), 'error');
        } finally {
            appearanceSaving = false;
            if (picker) {
                picker.disabled = false;
                picker.value = String(getShelfRows());
            }
        }
    }
    async function updateLibraryLinkedOnly(enabled) {
        if (!isOpen() || appearanceSaving || coverEditor) return;
        const old = Boolean(getLinkedOnly());
        if (old === enabled) return;
        appearanceSaving = true;
        const input = overlay.querySelector('#slb-library-linked-only');
        if (input) input.disabled = true;
        try {
            await setLinkedOnly(enabled);
            allBooks = !enabled;
            shelfScope = '';
            shelfFavorites = false;
            shelfRows = [1, 2, 3].includes(Number(getShelfRows())) ? Number(getShelfRows()) : 3;
            if (!currentBook) bookList();
            notifyStatus(uiText("연결된 책 표시 설정이 저장되었습니다."), 'success');
        } catch (error) {
            notifyStatus(uiText("표시 설정 저장 실패: ") + uiText(String(error?.message || error)), 'error');
        } finally {
            appearanceSaving = false;
            if (input) {
                input.disabled = false;
                input.checked = Boolean(getLinkedOnly());
            }
        }
    }
    async function updateFavoritesEnabled(enabled, input) {
        if (!isOpen() || appearanceSaving || coverEditor || saving) {
            input.checked = getFavoritesEnabled() !== false;
            return;
        }
        if ((getFavoritesEnabled() !== false) === enabled) return;
        const owner = overlay;
        appearanceSaving = true;
        input.disabled = true;
        try {
            await setFavoritesEnabled(enabled);
            if (!isOpen() || overlay !== owner) return;
            if (!enabled) shelfFavorites = false;
            const star = overlay.querySelector('[data-action="heading-favorite"]');
            if (star) star.hidden = !enabled;
            if (!currentBook) bookList();
        } catch (error) {
            notifyStatus(uiText("표시 설정 저장 실패: ") + uiText(String(error?.message || error)), 'error');
        } finally {
            appearanceSaving = false;
            input.disabled = false;
            input.checked = getFavoritesEnabled() !== false;
        }
    }
    function bookTags(book) {
        return normalizeLibraryTags(getTags(book));
    }
    function orderedTags(tags) {
        const remaining = new Set(tags);
        const result = [];
        for (const tag of getTagOrder() || []) if (remaining.delete(tag)) result.push(tag);
        return result.concat([...remaining]);
    }
    function commonTags() {
        const tags = new Set();
        const map = typeof getTagMap === 'function' ? getTagMap() : null;
        for (const tag of getTagOrder() || []) tags.add(tag);
        for (const value of map && typeof map === 'object' ? Object.values(map) : bookNames.map(bookTags)) {
            for (const tag of normalizeLibraryTags(value)) tags.add(tag);
        }
        return orderedTags(tags);
    }
    function renderTagManagement() {
        const list = element(doc, 'div', 'slb-library-tag-management');
        let drag = null;
        for (const tag of commonTags()) {
            const row = element(doc, 'div', 'slb-library-tag-manage-row');
            row.dataset.tag = tag;
            const grip = button(doc, 'slb-library-tag-grip', '≡', 'tag-grip');
            grip.setAttribute('aria-label', uiText("순서 변경: {0}", tag));
            grip.disabled = tagSaving;
            const del = button(doc, 'slb-library-tag-delete', '×', 'delete-global-tag');
            del.dataset.tag = tag;
            del.disabled = tagSaving;
            del.setAttribute('aria-label', uiText("{0} 태그 삭제", tag));
            const name = element(doc, 'span', '', tag);
            row.append(grip, name);
            if (renameGlobalTag) {
                const rename = button(doc, 'slb-library-tag-rename', '✎', 'tag-rename');
                rename.setAttribute('aria-label', uiText("{0} 태그 이름 변경", tag));
                rename.disabled = tagSaving;
                rename.addEventListener('click', () => {
                    if (tagSaving || drag || row.querySelector('input')) return;
                    const input = element(doc, 'input', 'slb-library-tag-rename-input');
                    input.type = 'text';
                    input.value = tag;
                    input.maxLength = 30;
                    input.setAttribute('aria-label', uiText("새 이름"));
                    const save = button(doc, 'slb-library-tag-rename-save', '✓', 'tag-rename-save');
                    save.setAttribute('aria-label', uiText("저장"));
                    const cancel = button(doc, 'slb-library-tag-rename-cancel', '×', 'tag-rename-cancel');
                    cancel.setAttribute('aria-label', uiText("취소"));
                    name.replaceWith(input);
                    rename.replaceWith(save, cancel);
                    grip.disabled = del.disabled = true;
                    const restore = () => {
                        if (tagSaving) return;
                        input.replaceWith(name);
                        save.replaceWith(rename);
                        cancel.remove();
                        grip.disabled = del.disabled = false;
                    };
                    const submit = async () => {
                        const next = input.value.trim();
                        if (tagSaving || !next || next === tag || next.includes(',')) return;
                        if (commonTags().includes(next)) { notifyStatus(uiText("이미 사용 중인 태그 이름입니다."), 'warning'); return; }
                        input.disabled = save.disabled = cancel.disabled = true;
                        const ok = await changeGlobalTagName(tag, next);
                        if (!ok) input.disabled = save.disabled = cancel.disabled = false;
                    };
                    save.addEventListener('click', submit);
                    cancel.addEventListener('click', restore);
                    input.addEventListener('keydown', event => {
                        if (event.isComposing) return;
                        if (event.key === 'Enter') { event.preventDefault(); event.stopPropagation(); void submit(); }
                        if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); restore(); }
                    });
                    input.focus();
                    input.select();
                });
                row.append(rename);
            }
            row.append(del);
            list.append(row);
            // Capture on the stable list, not on the row moved during reorder.
            grip.addEventListener('pointerdown', event => {
                if (tagSaving || !setTagOrder || event.button !== 0 || drag) return;
                event.preventDefault();
                drag = { row, pointerId: event.pointerId, order: [...list.children].map(node => node.dataset.tag) };
                list.setPointerCapture?.(event.pointerId);
                row.classList.add('is-dragging');
            });
            grip.addEventListener('keydown', event => {
                const offset = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0;
                if (!offset || tagSaving) return;
                event.preventDefault();
                const next = commonTags(), index = next.indexOf(tag), other = index + offset;
                if (other < 0 || other >= next.length) return;
                [next[index], next[other]] = [next[other], next[index]];
                void saveGlobalTagOrder(next);
            });
        }
        list.addEventListener('pointermove', event => {
            if (drag?.pointerId !== event.pointerId) return;
            const target = doc.elementFromPoint?.(event.clientX, event.clientY)?.closest('.slb-library-tag-manage-row');
            if (!target || target === drag.row || target.parentElement !== list) return;
            const box = target.getBoundingClientRect();
            const after = event.clientY >= box.top + box.height / 2;
            list.insertBefore(drag.row, after ? target.nextElementSibling : target);
        });
        const end = (event, cancel) => {
            if (drag?.pointerId !== event.pointerId) return;
            const { row, order: old } = drag; drag = null;
            row.classList.remove('is-dragging');
            try { list.releasePointerCapture?.(event.pointerId); } catch {}
            if (cancel) {
                for (const tag of old) {
                    const item = [...list.children].find(node => node.dataset.tag === tag);
                    if (item) list.append(item);
                }
                return;
            }
            const next = [...list.children].map(node => node.dataset.tag);
            if (next.join('\0') !== old.join('\0')) void saveGlobalTagOrder(next);
        };
        list.addEventListener('pointerup', event => end(event, false));
        list.addEventListener('pointercancel', event => end(event, true));
        list.addEventListener('lostpointercapture', event => end(event, true));
        return list;
    }
    async function saveGlobalTagOrder(tags) {
        if (!setTagOrder || tagSaving) return;
        tagSaving = true;
        const book = currentBook, version = loadVersion;
        try { await setTagOrder(tags); }
        catch (error) { notifyStatus(uiText("태그 저장 실패: ") + String(error?.message || error), 'error'); }
        finally {
            tagSaving = false;
            if (currentReaderOperation(book, version)) overlay.querySelector('.slb-library-book-meta')?.replaceWith(renderBookTagPanel());
        }
    }
    async function changeGlobalTagName(tag, next) {
        if (!renameGlobalTag || tagSaving || !commonTags().includes(tag)) return false;
        tagSaving = true;
        const book = currentBook, version = loadVersion;
        try {
            await renameGlobalTag(tag, next);
            if (currentReaderOperation(book, version)) {
                tagDraft = normalizeLibraryTags(tagDraft.split(',').map(item => item.trim() === tag ? next : item.trim())).join(', ');
                tagInitial = bookTags(book).join(', ');
                if (shelfTag === 'tag:' + tag) shelfTag = 'tag:' + next;
                notifyStatus(uiText("태그 이름을 변경했습니다."), 'success');
            }
            return true;
        } catch (error) {
            notifyStatus(uiText("태그 저장 실패: ") + String(error?.message || error), 'error');
            return false;
        } finally {
            tagSaving = false;
            if (currentReaderOperation(book, version)) overlay.querySelector('.slb-library-book-meta')?.replaceWith(renderBookTagPanel());
        }
    }
    async function removeGlobalTag(tag) {
        if (!deleteGlobalTag || tagSaving || !commonTags().includes(tag)) return;
        const book = currentBook, version = loadVersion;
        if (!await confirmInside([tag, uiText("모든 로어북에서 이 태그를 삭제하시겠습니까?")], uiText("삭제"))) return;
        if (!currentReaderOperation(book, version)) return;
        tagSaving = true;
        try {
            await deleteGlobalTag(tag);
            if (!currentReaderOperation(book, version)) return;
            const remove = value => normalizeLibraryTags(value.split(',').filter(item => item.trim() !== tag)).join(', ');
            tagInitial = bookTags(book).join(', ');
            tagDraft = remove(tagDraft);
            if (shelfTag === 'tag:' + tag) shelfTag = 'all';
        } catch (error) { notifyStatus(uiText("태그 저장 실패: ") + String(error?.message || error), 'error'); }
        finally {
            tagSaving = false;
            if (currentReaderOperation(book, version)) {
                overlay.querySelector('.slb-library-book-meta')?.replaceWith(renderBookTagPanel());
                updateBookHeader(filtered());
            }
        }
    }
    function spineTone(book) {
        // Deterministic full-name hash. No stored settings or shelf-order dependence.
        // Switching book types changes the palette, not the shade index.
        let hash = 2166136261;
        for (const char of book.normalize('NFC')) {
            hash = Math.imul(hash ^ char.codePointAt(0), 16777619) >>> 0;
        }
        return hash;
    }
    function shelfColumns(body, mode) {
        // Read geometry only on explicit shelf render, never through observers.
        const shellWidth = overlay?.querySelector('.slb-library-shell')?.clientWidth
            || Math.min(doc.defaultView.innerWidth || 1024, 1000);
        const width = body.clientWidth || Math.max(260, shellWidth - 32);
        if (mode === 'ebook') {
            const narrow = width <= 500;
            const cell = narrow ? 86 : 108;
            const gap = narrow ? 6 : 10;
            return Math.max(2, Math.floor((width - 28 + gap) / (cell + gap)));
        }
        if (mode === 'mac') {
            // Match the bounded Finder cells, including sidebar and inner padding.
            const narrow = width <= 500;
            const cell = narrow ? 65 : 82;
            const gap = narrow ? 5 : 7;
            const chrome = narrow ? 76 : 184;
            return Math.max(2, Math.floor((width - chrome + gap) / (cell + gap)));
        }
        if (mode === 'blackberry') return width >= 290 ? 4 : 3;
        return Math.max(3, Math.floor((width - 28 + 4) / 58));
    }
    function clearGlobalSearch() {
        ++globalSearchSerial;
        globalSearchOpen = false;
        globalSearchRunning = false;
        const body = overlay?.querySelector('.slb-library-body');
        body?.querySelector('.slb-library-global-panel')?.remove();
        body?.classList.remove('is-global-search');
    }
    async function returnToShelf() {
        if (currentBook) {
            const decision = discardOrStay();
            if (decision !== true && !await decision) return;
        }
        ++externalOpenSerial;
        clearGlobalSearch();
        const body = overlay?.querySelector('.slb-library-body');
        if (currentBook || shelfContextDirty) { bookList(); return; }
        if (body?.dataset.type === 'books' && shelfColumns(body, libraryTheme()) !== shelfColumnCount)
            bookList({ resultsOnly: true });
    }
    function releaseReaderNavigation(body) {
        const nav = body.querySelector('.slb-library-navigation');
        if (!nav) return;
        const line = nav.querySelector('.slb-library-reader-bookline');
        const back = line?.querySelector('[data-action="books"]');
        if (back) nav.querySelector('.slb-library-nav-top').prepend(back);
        const tools = line?.querySelector('.slb-library-nav-tools');
        if (tools) nav.append(tools);
        line?.remove();
        body.parentElement.insertBefore(nav, body);
    }
    function bookList({ resultsOnly = false, resetShelfScroll = false } = {}) {
        if (!isOpen()) return;
        closeCoverMenu();
        if (minimized) { shelfContextDirty = true; return; }
        if (shelfContextDirty) { resultsOnly = false; shelfContextDirty = false; }
        clearGlobalSearch();
        const body = overlay.querySelector('.slb-library-body');
        const viewport = overlay.querySelector('.slb-library-screen-scroll');
        const oldScroll = !resetShelfScroll && body.dataset.type === 'books' ? viewport.scrollTop : 0;
        const oldShelf = body.querySelector('.slb-library-bookshelf');
        const oldSummary = body.querySelector('.slb-library-shelf-summary');
        const partial = resultsOnly && body.dataset.type === 'books' && oldShelf && oldSummary;
        if (!partial) {
        captureReadingPosition();
        pauseReadingPosition();
        readingNodes = [];
        pendingBookRender = null;
        if (currentBook) {
            updateShelfContext();
            shelfContextDirty = false;
        }
        loadVersion++;
        ++globalSearchSerial;
        globalSearchOpen = false;
        resetEdit();
        closeReaderTools();
        cancelCoverLongPress();
        closeCoverMenu();
        currentBook = '';
        currentData = null;
        bookTagPanel = null;
        selectedUid = null;
        const nav = overlay.querySelector('.slb-library-navigation');
        nav.classList.remove('slb-library-has-book', 'is-search-open');
        overlay.querySelector('[data-action="book-language"]').hidden = true;
        updateLibraryWindowTitle();
        nav.querySelector('.slb-library-current').textContent = uiText("로어북 서가");
        nav.querySelector('.slb-library-nav-tags')?.replaceChildren();
        releaseReaderNavigation(body);
        body.replaceChildren();
        body.dataset.type = 'books';
        }

        const hasLinks = linkedNames instanceof Set && linkedNames.size > 0;
        const favoritesEnabled = getFavoritesEnabled() !== false;
        if (!favoritesEnabled) shelfFavorites = false;
        const scope = shelfFavorites ? 'favorites' : shelfScope || (allBooks ? 'all' : 'linked');
        const linked = uniqueLibraryBooks(bookNames, linkedNames).filter(book =>
            scope === 'favorites' ? favorites.has(book.name) : scope === 'all' || !hasLinks || book.linked);
        const tagMap = typeof getTagMap === 'function' ? getTagMap() : null;
        const tagsFor = book => tagMap && typeof tagMap === 'object'
            ? normalizeLibraryTags(Object.hasOwn(tagMap, book) ? tagMap[book] : []) : bookTags(book);
        let head, tagbar, scopeTabs, favoriteTab;
        if (!partial) {
        if (characterName) {
            const context = element(doc, 'div', 'slb-library-character');
            const initial = element(doc, 'span', '', Array.from(characterName)[0]);
            initial.setAttribute('aria-hidden', 'true');
            context.append(initial, doc.createTextNode(uiText("현재 캐릭터") + ' · ' + characterName));
            body.append(context);
        }
        scopeTabs = element(doc, 'div', 'slb-library-shelf-scope');
        scopeTabs.setAttribute('role', 'group');
        scopeTabs.setAttribute('aria-label', uiText("로어북 서재"));
        for (const [value, label] of [['all', uiText("전체")], ['linked', uiText("현재 캐릭터")]]) {
            const tab = button(doc, 'slb-library-scope-tab', label, 'shelf-scope');
            tab.dataset.filter = value;
            tab.setAttribute('aria-pressed', String(scope === value));
            scopeTabs.append(tab);
        }
        favoriteTab = button(doc, 'slb-library-scope-tab slb-library-scope-favorite', '', 'shelf-scope');
        favoriteTab.dataset.filter = 'favorites';
        favoriteTab.setAttribute('aria-label', uiText("즐겨찾기"));
        favoriteTab.title = uiText("즐겨찾기");
        favoriteTab.setAttribute('aria-pressed', String(shelfFavorites));
        favoriteTab.append(faIcon(doc, 'star'));
        const knownTags = new Set(getTagOrder() || []);
        if (tagMap && typeof tagMap === 'object') {
            for (const value of Object.values(tagMap)) for (const tag of normalizeLibraryTags(value)) knownTags.add(tag);
        } else for (const name of bookNames) for (const tag of tagsFor(name)) knownTags.add(tag);
        if (shelfTag.startsWith('tag:') && !knownTags.has(shelfTag.slice(4))) shelfTag = 'all';
        head = element(doc, 'div', 'slb-library-books-head');
        const shelfSearchToggle = button(doc, 'slb-library-shelf-search-toggle', '', 'shelf-search-toggle');
        shelfSearchToggle.setAttribute('aria-label', uiText("검색"));
        shelfSearchToggle.setAttribute('title', uiText("검색"));
        shelfSearchToggle.prepend(faIcon(doc, 'magnifying-glass'));
        shelfSearchToggle.setAttribute('aria-controls', 'slb-library-shelf-search');
        const titleSearch = element(doc, 'input', 'slb-library-shelf-search');
        titleSearch.id = 'slb-library-shelf-search';
        titleSearch.type = 'search';
        titleSearch.autocomplete = 'off';
        titleSearch.placeholder = uiText("검색");
        titleSearch.setAttribute('aria-label', uiText("전체 로어북 검색"));
        titleSearch.setAttribute('enterkeyhint', 'search');
        titleSearch.value = shelfQuery;
        head.append(titleSearch, shelfSearchToggle);

        tagbar = element(doc, 'nav', 'slb-library-tagbar');
        tagbar.setAttribute('aria-label', uiText("로어북 태그"));
        const tagSelect = element(doc, 'select', 'slb-library-shelf-tag-select');
        tagSelect.id = 'slb-library-shelf-tag-select';
        tagSelect.setAttribute('aria-label', uiText("저장된 로어북 태그 선택"));
        const allOption = element(doc, 'option', '', uiText("태그 선택"));
        allOption.value = '';
        const untaggedOption = element(doc, 'option', '', uiText("미분류"));
        untaggedOption.value = 'untagged';
        tagSelect.append(allOption, untaggedOption);
        for (const tag of orderedTags(knownTags)) {
            const option = element(doc, 'option', '', tag);
            option.value = 'tag:' + tag;
            tagSelect.append(option);
        }
        tagSelect.value = shelfTag === 'all' ? '' : shelfTag;
        tagbar.append(tagSelect);
        }
        const typeMap = typeof getTypeMap === 'function' ? getTypeMap() : null;
        const mode = libraryTheme();
        const savedTypeOf = book => {
            const value = typeMap && typeof typeMap === 'object'
                ? (Object.hasOwn(typeMap, book) ? typeMap[book] : 'general')
                : getType(book);
            return Object.hasOwn(LIBRARY_BOOK_TYPES, value) ? value : 'general';
        };
        let candidates = linked.filter(book => {
            const tags = tagsFor(book.name);
            if (shelfTag === 'untagged' && tags.length) return false;
            if (shelfTag.startsWith('tag:') && !tags.includes(shelfTag.slice(4))) return false;
            if (mode === 'mac' && shelfType !== 'all' && savedTypeOf(book.name) !== shelfType) return false;
            return true;
        });
        if (favoritesEnabled && favorites.size) candidates = [
            ...candidates.filter(book => favorites.has(book.name)),
            ...candidates.filter(book => !favorites.has(book.name)),
        ];
        const ebook = mode === 'ebook';
        const classic = mode === 'antique';
        const shelf = element(doc, 'div', 'slb-library-bookshelf' +
            (classic ? '' : ' slb-library-digital-bookshelf slb-library-mode-' + mode));
        const scroll = element(doc, 'div', 'slb-library-books-scroll');
        scroll.setAttribute('role', 'region');
        scroll.setAttribute('aria-label', classic ? uiText("책등 목록")
            : ebook ? uiText("전자책 표지 목록") : mode === 'mac' ? uiText("폴더 목록") : uiText("앱 목록"));
        const spines = element(doc, 'div', classic ? 'slb-library-book-spines'
            : ebook ? 'slb-library-cover-grid' : mode === 'mac' ? 'slb-library-folder-grid' : 'slb-library-app-grid');
        const coverMap = ebook && typeof getBookCoverMap === 'function' ? getBookCoverMap() : null;
        const rowWidth = shelfColumns(body, mode);
        shelfColumnCount = rowWidth;
        spines.style.setProperty('--slb-shelf-columns', String(rowWidth));
        const maxVisible = shelfRows * rowWidth;
        const shown = candidates.slice(0, maxVisible);
        for (const [index, item] of shown.entries()) {
            const type = savedTypeOf(item.name);
            if (mode === 'mac') {
                const folder = button(doc, 'slb-library-folder-card', '', 'select-book');
                folder.classList.toggle('is-recent-book', recent?.book === item.name);
                folder.classList.toggle('is-favorite', favoritesEnabled && favorites.has(item.name));
                folder.dataset.book = item.name;
            if (renameBook || deleteBook) { folder.setAttribute("aria-haspopup", "menu"); folder.setAttribute("aria-expanded", "false"); }
                folder.title = item.name;
                folder.setAttribute('aria-label', item.name + uiText(" · 폴더 열기"));
                const face = element(doc, 'span', 'slb-library-folder-icon slb-library-folder-type-' + type);
                const symbol = folderGlyph(doc, type);
                symbol.classList.add('slb-library-folder-symbol');
                face.append(symbol);
                folder.append(face, element(doc, 'span', 'slb-library-folder-caption', item.name));
                spines.append(folder);
                continue;
            }
            if (mode === 'blackberry') {
                const app = button(doc, 'slb-library-app-card', '', 'select-book');
                app.classList.toggle('is-recent-book', recent?.book === item.name);
                app.classList.toggle('is-favorite', favoritesEnabled && favorites.has(item.name));
                app.dataset.book = item.name;
            if (renameBook || deleteBook) { app.setAttribute("aria-haspopup", "menu"); app.setAttribute("aria-expanded", "false"); }
                app.title = item.name;
                app.setAttribute('aria-label', item.name + uiText(" · 앱 열기"));
                const icon = element(doc, 'span', 'slb-library-app-icon slb-library-app-type-' + type
                    + ' slb-library-type-variant-' + (spineTone(item.name) % 3));
                const symbol = folderGlyph(doc, type, APP_PATHS);
                symbol.classList.add('slb-library-app-symbol');
                icon.append(symbol);
                app.append(icon, element(doc, 'span', 'slb-library-app-caption', item.name));
                spines.append(app);
                continue;
            }
            if (ebook) {
                const entry = element(doc, 'div', 'slb-library-cover-item');
                const opener = button(doc, 'slb-library-cover-open', '', 'select-book');
                opener.classList.toggle('is-recent-book', recent?.book === item.name);
                opener.classList.toggle('is-favorite', favoritesEnabled && favorites.has(item.name));
                opener.dataset.book = item.name;
                opener.setAttribute('aria-label', item.name + uiText(" · 로어북 열기"));
                const art = element(doc, 'div', 'slb-library-cover-art slb-library-cover-type-' + type
                    + ' slb-library-type-variant-' + (spineTone(item.name) % 3));
                art.append(element(doc, 'span', 'slb-library-cover-mark',
                    { general: 'F', memory: 'J', world: 'W', people: 'A–Z' }[type]));
                art.append(element(doc, 'span', 'slb-library-cover-title', item.name));
                art.append(element(doc, 'span', 'slb-library-cover-type-label',
                    { general: 'RECORD', memory: 'JOURNAL', world: 'ATLAS', people: 'PROFILE' }[type]));
                const stored = coverMap && typeof coverMap === 'object'
                    ? (Object.hasOwn(coverMap, item.name) ? coverMap[item.name] : '')
                    : getBookCover(item.name);
                const imagePath = safeLibraryImagePath(stored);
                if (imagePath) {
                    const image = element(doc, 'img', 'slb-library-cover-image');
                    image.src = imagePath;
                    image.alt = item.name + uiText(" 표지 이미지");
                    image.loading = 'lazy';
                    image.decoding = 'async';
                    image.addEventListener('error', () => image.remove(), { once: true });
                    art.append(image);
                }
                opener.append(art, element(doc, 'span', 'slb-library-cover-caption', item.name));
                opener.title = uiText("클릭하여 열기 · 우클릭 또는 길게 눌러 로어북 관리");
                opener.setAttribute('aria-haspopup', 'menu');
                opener.setAttribute('aria-expanded', String(coverContextBook === item.name));
                const menu = element(doc, 'div', 'slb-library-cover-menu');
                menu.hidden = coverContextBook !== item.name;
                menu.setAttribute('role', 'menu');
                menu.setAttribute('aria-label', item.name + uiText(" · 표지 메뉴"));
                const configure = button(doc, 'slb-library-cover-config', imagePath ? uiText("표지 교체") : uiText("표지 설정"), 'cover-config');
                configure.dataset.book = item.name;
                configure.setAttribute('role', 'menuitem');
                configure.setAttribute('aria-label', item.name + uiText(" · 표지 설정"));
                appendBookManagementActions(menu, item.name);
                menu.append(configure);
                entry.append(opener, menu);
                spines.append(entry);
                continue;
            }
            const tone = spineTone(item.name);
            // The saved book type owns its cover/binding identity. The full
            // book name selects the shade within that same type template.
            const binding = { general: 'linen', memory: 'leather', world: 'leather', people: 'cloth' }[type];
            const spine = button(doc, 'slb-library-book-spine slb-library-spine-type-' + type
                + ' slb-library-type-variant-' + (tone % 3)
                + ' slb-library-binding-' + binding, '', 'select-book');
            spine.dataset.book = item.name;
            if (renameBook || deleteBook) { spine.setAttribute("aria-haspopup", "menu"); spine.setAttribute("aria-expanded", "false"); }
            spine.dataset.bookType = type;
            spine.classList.toggle('is-recent-book', recent?.book === item.name);
            spine.title = item.name;
            spine.setAttribute('aria-label', item.name + uiText(" · 로어북 열기"));
            const adornment = { general: 'F', memory: 'J', world: 'W', people: 'A–Z' };
            spine.append(element(doc, 'span', 'slb-library-spine-ornament', adornment[type]));
            const name = element(doc, 'span', 'slb-library-spine-title', item.name);
            name.lang = /[가-힣]/.test(item.name) ? 'ko' : 'en';
            spine.append(name);
            spine.append(element(doc, 'span', 'slb-library-spine-bottom',
                { general: 'FILE', memory: 'DIARY', world: 'ATLAS', people: 'A–Z' }[type]));
            spines.append(spine);
        }
        if (!shown.length) {
            spines.append(element(doc, 'p', 'slb-library-shelf-empty',
                linked.length === 0 && scope !== 'favorites'
                    ? (allBooks ? uiText("저장된 로어북이 없습니다.") : uiText("연결된 로어북이 없습니다. 설정에서 전체 보기를 선택하세요."))
                    : uiText("검색 또는 분류에 해당하는 로어북이 없습니다.")));
        }
        scroll.append(spines);
        if (mode === 'mac') {
            const finder = element(doc, 'section', 'slb-library-finder');
            const workspace = element(doc, 'div', 'slb-library-finder-workspace');
            const sidebar = element(doc, 'nav', 'slb-library-finder-sidebar');
            sidebar.setAttribute('aria-label', uiText("폴더 분류"));
            sidebar.append(element(doc, 'small', '', 'COLLECTIONS'));
            for (const [value, label] of [['all', uiText("전체")],
                ...Object.entries(LIBRARY_BOOK_TYPES).map(([key, label]) => [key, uiText(label)])]) {
                const tab = button(doc, 'slb-library-finder-category' +
                    (shelfType === value ? ' is-active' : ''), label, 'shelf-type');
                tab.dataset.filter = value;
                tab.setAttribute('aria-pressed', String(shelfType === value));
                tab.setAttribute('aria-label', label);
                tab.title = label;
                tab.replaceChildren(folderGlyph(doc, value),
                    element(doc, 'span', 'slb-library-finder-category-name', label));
                sidebar.append(tab);
            }
            workspace.append(sidebar, scroll);
            finder.append(workspace);
            shelf.append(finder);
        } else if (mode === 'blackberry') {
            const device = element(doc, 'section', 'slb-library-app-device');
            const screen = element(doc, 'div', 'slb-library-app-device-screen');
            screen.append(scroll);
            device.append(screen);
            shelf.append(device);
        } else if (ebook) shelf.append(scroll);
        else shelf.append(scroll, element(doc, 'div', 'slb-library-wood-plank'));
        if (!partial) {
        const toolbar = element(doc, 'div', 'slb-library-shelf-toolbar');
        shelfResumeControl = makeResumeControl();
        const filterRow = element(doc, 'div', 'slb-library-shelf-filter-row');
        filterRow.append(scopeTabs, tagbar);
        if (favoritesEnabled) filterRow.append(favoriteTab);
        toolbar.append(filterRow, head);
        syncResumeControl();
        resolveLegacyRecent();
        body.append(toolbar);
        }
        const summary = element(doc, 'div', 'slb-library-shelf-summary');
        summary.append(element(doc, 'span', '', uiText("{0}권 중 {1}권 표시", candidates.length, shown.length)));
        if (candidates.length > shown.length) {
            const more = button(doc, 'slb-library-shelf-more', '', 'shelf-more');
            more.append(element(doc, 'span', 'slb-library-more-caption',
                uiText("더 보기 (") + (candidates.length - shown.length) + ')'));
            summary.append(more);
        }
        if (partial) {
            oldShelf.replaceWith(shelf);
            oldSummary.replaceWith(summary);
        } else body.append(shelf, summary, shelfResumeControl);
        viewport.scrollTop = oldScroll;
        notifyStatus(candidates.length + uiText("권"));
    }
    function positionBookTagPicker(row) {
        if (!row.open || !row.isConnected) return;
        const trigger = row.querySelector('summary'), picker = row.querySelector('.slb-library-book-tag-picker');
        const header = row.closest('.slb-library-reader-bookline') || row.closest('.slb-library-reader-frame') || overlay.querySelector('.slb-library-shell');
        const shell = overlay.querySelector('.slb-library-shell');
        if (!trigger || !picker || !header || !shell) return;
        const anchor = trigger.getBoundingClientRect(), bounds = header.getBoundingClientRect(), viewport = shell.getBoundingClientRect();
        if (bounds.width <= 0) return;
        const width = Math.min(300, bounds.width);
        const left = Math.max(0, Math.min(anchor.right - bounds.left - width, bounds.width - width));
        picker.style.left = left + 'px';
        picker.style.maxHeight = Math.max(72, viewport.bottom - bounds.bottom - 10) + 'px';
    }
    function renderBookTagPanel() {
        // Native details/summary provides a lightweight toggle without observers,
        // extra DOM reflow passes or a bespoke accordion state machine.
        const row = element(doc, 'details', 'slb-library-book-meta');
        bookTagPanel = row;
        row.setAttribute('aria-label', uiText("로어북 정보 및 설정"));
        row.open = tagPanelExpanded;
        row.addEventListener('toggle', () => {
            if (row.isConnected) {
                tagPanelExpanded = row.open;
                if (row.open) positionBookTagPicker(row);
                if (!row.open && tagManaging) {
                    tagManaging = false;
                    row.replaceWith(renderBookTagPanel());
                }
            }
        });
        const summary = element(doc, 'summary', 'slb-library-book-meta-summary');
        summary.setAttribute('aria-label', uiText("로어북 정보 및 설정"));
        summary.title = uiText("로어북 정보 및 설정");
        summary.append(faIcon(doc, 'ellipsis'));
        // Metadata-only suggestions: no lorebook file reads, writes, or content
        // scans. The popover is absolutely positioned, so TOC controls do not shift.
        const picker = element(doc, 'div', 'slb-library-book-tag-picker');
        // One book-level disclosure owns counts, the existing reading controls
        // and tag editing. It never repeats the title or changes the reader layout.
        const info = element(doc, 'div', 'slb-library-book-info');
        info.append(bookCountLine());
        const filters = element(doc, 'div', 'slb-library-filters');
        const typeLabel = element(doc, 'label', '', uiText("분류 방식"));
        typeLabel.htmlFor = 'slb-library-book-type';
        const select = element(doc, 'select');
        select.id = 'slb-library-book-type';
        for (const [value, caption] of Object.entries(LIBRARY_BOOK_TYPES)) {
            const option = element(doc, 'option', '', uiText(caption));
            option.value = value;
            select.append(option);
        }
        select.value = getType(currentBook) || 'general';
        const typeArrows = faIcon(doc, 'sort');
        typeArrows.classList.add('slb-library-type-arrows');
        filters.append(typeLabel, select, typeArrows);
        const memoryLabel = element(doc, 'label', 'slb-library-book-memory-setting');
        memoryLabel.htmlFor = 'slb-library-reader-memory-view';
        memoryLabel.append(element(doc, 'span', '', uiText("메모리 보기 방식")));
        const readerMemoryView = element(doc, 'select', 'slb-library-memory-view-select');
        readerMemoryView.setAttribute('aria-label', uiText("메모리 보기 방식"));
        for (const [value, label] of [['continuous', "연속 기록장"], ['timeline', "타임라인"], ['page', "페이지 넘김"]]) {
            const option = element(doc, 'option', '', uiText(label));
            option.value = value;
            readerMemoryView.append(option);
        }
        readerMemoryView.id = 'slb-library-reader-memory-view';
        readerMemoryView.value = memoryView;
        readerMemoryView.disabled = appearanceSaving;
        memoryLabel.append(readerMemoryView);
        memoryLabel.hidden = readerMemoryView.hidden = select.value !== 'memory';
        info.append(filters, memoryLabel);
        picker.append(info);
        if (!tagManaging) {
            const tagHeading = element(doc, 'div', 'slb-library-book-tag-heading');
            tagHeading.append(element(doc, 'strong', '', uiText("태그")));
            picker.append(tagHeading);
        }
        const manage = setTagOrder && deleteGlobalTag
            ? button(doc, 'slb-library-tag-manage', uiText(tagManaging ? "완료" : "관리"), 'manage-tags')
            : null;
        if (manage) {
            manage.disabled = tagSaving;
            if (!tagManaging) manage.setAttribute('aria-label', uiText("태그 관리"));
            else {
                const header = element(doc, 'div', 'slb-library-tag-picker-header');
                header.append(manage);
                picker.append(header);
            }
        }
        if (tagManaging) {
            picker.append(renderTagManagement());
            row.append(summary, picker);
            return row;
        }
        const allTags = commonTags();
        if (allTags.length) {
            const suggestions = element(doc, 'div', 'slb-library-book-tag-suggestions');
            suggestions.setAttribute('role', 'group');
            suggestions.setAttribute('aria-label', uiText("기존 태그 선택"));
            const draftTags = new Set(tagDraft.split(',').map(value => value.trim()).filter(Boolean));
            for (const tag of allTags) {
                const isSelected = draftTags.has(tag);
                const choice = button(doc, 'slb-library-book-tag-suggestion' +
                    (isSelected ? ' is-selected' : ''), tag, 'book-tag-suggest');
                choice.dataset.tag = tag;
                choice.setAttribute('aria-pressed', String(isSelected));
                choice.disabled = tagSaving;
                suggestions.append(choice);
            }
            picker.append(suggestions);
        }
        const field = element(doc, 'div', 'slb-library-book-tag-field');
        const input = element(doc, 'input', 'slb-library-book-tag-input');
        input.id = 'slb-library-book-tag-input';
        input.type = 'text';
        input.autocomplete = 'off';
        input.maxLength = 250;
        input.placeholder = uiText("쉼표로 구분 · 최대 8개");
        input.setAttribute('aria-label', uiText("로어북 태그 입력"));
        input.value = tagDraft;
        input.disabled = tagSaving;
        const save = button(doc, 'slb-library-book-tag-save', uiText("저장"), 'book-tag-save');
        save.disabled = tagSaving || tagDraft === tagInitial;
        field.append(input, save);
        if (manage) field.append(manage);
        picker.append(field);
        row.append(summary, picker);
        return row;
    }
    function toggleBookTagSuggestion(tag) {
        if (!currentBook || tagSaving || typeof tag !== 'string') return;
        const draft = normalizeLibraryTags(tagDraft.split(',').map(value => value.trim()).filter(Boolean));
        const index = draft.indexOf(tag);
        if (index >= 0) draft.splice(index, 1);
        else {
            if (draft.length >= 8) {
                notifyStatus(uiText("태그는 최대 8개까지 지정할 수 있습니다."), 'warning');
                return;
            }
            draft.push(tag);
        }
        tagDraft = draft.join(', ');
        const input = overlay?.querySelector('#slb-library-book-tag-input');
        if (input) input.value = tagDraft;
        const save = overlay?.querySelector('[data-action="book-tag-save"]');
        if (save) save.disabled = tagDraft === tagInitial;
        syncTagSuggestionStates();
    }
    function syncTagSuggestionStates() {
        const current = new Set(tagDraft.split(',').map(value => value.trim()).filter(Boolean));
        for (const choice of overlay?.querySelectorAll('[data-action="book-tag-suggest"]') || []) {
            const selected = current.has(choice.dataset.tag);
            choice.classList.toggle('is-selected', selected);
            choice.setAttribute('aria-pressed', String(selected));
        }
    }
    async function saveBookTags() {
        if (!currentBook || tagSaving || !overlay?.isConnected) return;
        const input = overlay.querySelector('#slb-library-book-tag-input');
        if (!input) return;
        tagDraft = input.value;
        const parts = tagDraft.split(',').map(item => item.trim()).filter(Boolean);
        if (parts.length > 8 || parts.some(item => item.length > 30)) {
            notifyStatus(uiText("태그는 최대 8개, 각 30자까지 지정할 수 있습니다."), 'warning');
            return;
        }
        const next = normalizeLibraryTags(parts);
        const oldTags = bookTags(currentBook);
        if (next.length === oldTags.length && next.every((value, i) => value === oldTags[i])) {
            tagInitial = next.join(', ');
            tagDraft = tagInitial;
            overlay.querySelector('.slb-library-book-meta')?.replaceWith(renderBookTagPanel());
            return;
        }
        tagSaving = true;
        const book = currentBook;
        const version = loadVersion;
        input.disabled = true;
        const button = overlay.querySelector('[data-action="book-tag-save"]');
        if (button) button.disabled = true;
        try {
            // Only extension settings metadata is persisted; worldbook stays intact.
            await setTags(book, next);
            if (!currentReaderOperation(book, version)) return;
            tagInitial = next.join(', ');
            tagDraft = tagInitial;
            if (isOpen()) {
                overlay.querySelector('.slb-library-book-meta')?.replaceWith(renderBookTagPanel());
                updateBookHeader(filtered());
                notifyStatus(uiText("태그가 저장되었습니다."), 'success');
            }
        } catch (error) {
            notifyStatus(uiText("태그 저장 실패: ") + uiText(String(error?.message || error)), 'error');
        } finally {
            tagSaving = false;
            const freshInput = overlay?.querySelector('#slb-library-book-tag-input');
            if (freshInput) freshInput.disabled = false;
            const freshSave = overlay?.querySelector('[data-action="book-tag-save"]');
            if (freshSave) freshSave.disabled = tagDraft === tagInitial;
        }
    }
    async function selectBook(book, preloadedData = null, readTarget = null, { signal } = {}) {
        if (signal?.aborted || !bookNames.includes(book)) return false;
        if (pendingBookChange && (book===pendingBookChange.book || book===pendingBookChange.next)) {
            notifyStatus(uiText(pendingBookChange.next ? "저장 중…" : "삭제 중…"),'progress');
            return false;
        }
        const decision = discardOrStay();
        if (decision !== true && !await decision) return false;
        captureReadingPosition();
        pauseReadingPosition();
        readingNodes = [];
        pendingBookRender = null;
        shelfResumeControl = null;
        clearGlobalSearch();
        resetEdit();
        closeReaderTools();
        const version = ++loadVersion;
        pendingExternalWorldUpdate = null;
        pendingTranslationRefresh = null;
        currentBook = book;
        bookTagPanel = null;
        tagPanelExpanded = false;
        tagManaging = false;
        tagInitial = bookTags(book).join(', ');
        tagDraft = tagInitial;
        memoryTocCollapsed = true;
        worldTocCollapsed = true;
        peopleTocCollapsed = true;
        catalogPage = 0;
        diaryTocPage = 0;
        currentData = null;
        entries = [];
        selectedUid = null;
        diaryIndex = 0;
        memoryView = preferredMemoryView();
        memoryTocCollapsed = true;
        resetMemoryStream();
        worldQuery = '';
        peopleQuery = '';
        worldTocPage = 0;
        peoplePage = 0;
        overlay?.querySelector('.slb-library-nav-tags')?.replaceChildren();
        searchIndex = new Map();
        query = '';
        bookReadView = 'translated';
        const body = overlay?.querySelector('.slb-library-body');
        if (!body) return false;
        overlay.querySelector('.slb-library-navigation').classList.add('slb-library-has-book');
        overlay.querySelector('[data-action="book-language"]').hidden = true;
        overlay.querySelector('.slb-library-current').textContent = book;
        overlay.querySelector('#slb-library-search').value = '';
        body.classList.remove('is-global-search');
        releaseReaderNavigation(body);
        body.replaceChildren(element(doc, 'p', 'slb-library-loading', uiText("책과 번역 기록을 여는 중…")));
        body.dataset.type = 'loading';
        const scroller = overlay.querySelector('.slb-library-screen-scroll') || body;
        scroller.scrollTop = 0;
        notifyStatus(uiText("선택한 로어북 파일을 불러오는 중입니다."));
        try {
            // Translation loading does not trigger an AI call or retranslate.
            const [data] = await Promise.all([preloadedData ? Promise.resolve(preloadedData) : loadBook(book), loadTranslations(book)]);
            if (signal?.aborted || !isOpen() || version !== loadVersion || currentBook !== book) return false;
            if (!data?.entries) throw new Error(uiText("로어북 데이터가 비어 있거나 올바르지 않습니다."));
            if (readTarget && (!listBooks().includes(book) || !findBookEntry(data,String(readTarget.uid)))) return false;
            currentData = data;
            entries = orderedLoreEntries(data);
            buildSearchIndex();
            const show = () => {
                if (readTarget && !revealEntry(readTarget, {autoTranslate:true})) return false;
                if (!readTarget) {
                    renderBook();
                    requestCurrentReadingTranslation();
                }
                notifyStatus(entries.length + uiText("개 항목"));
                return true;
            };
            if (minimized) { pendingBookRender = show; return true; }
            return show();
        } catch (error) {
            if (!isOpen() || version !== loadVersion || currentBook !== book) return false;
            const showError = () => {
                releaseReaderNavigation(body);
                body.replaceChildren(element(doc, 'p', 'slb-library-empty', uiText("로어북 불러오기 실패: ") + uiText(String(error.message || error))));
                notifyStatus(uiText("로어북 불러오기 실패 · 원본은 변경되지 않았습니다."), 'error');
            };
            if (minimized) pendingBookRender = showError; else showError();
            return false;
        }
    }
    let readerSnapshot = new Map();
    let readerSourceOrder = [];
    function readerMetadata(entry) {
        return JSON.stringify([entry.comment, entry.key, entry.keysecondary, entry.order]);
    }
    function buildSearchIndex() {
        readerSnapshot = new Map(entries.map(entry => [String(entry.uid), {
            content: entry.content, metadata: readerMetadata(entry), mode: activationMode(entry),
        }]));
        readerSourceOrder = Object.values(currentData?.entries || {})
            .filter(entry => entry && typeof entry.content === 'string').map(entry => String(entry.uid));
        searchIndex = new Map();
        searchIndexDirty = true;
        entryNumbers = new Map();
        activationCounts = { constant: 0, normal: 0, vectorized: 0, disabled: 0 };
        filteredCache = null;
        for (const [index, entry] of entries.entries()) {
            entryNumbers.set(String(entry.uid), index + 1);
            activationCounts[activationMode(entry)]++;
        }
    }
    function searchableFields(entry, translation) {
        return [
            entry.comment || '',
            ...(Array.isArray(entry.key) ? entry.key : []),
            ...(Array.isArray(entry.keysecondary) ? entry.keysecondary : []),
            entry.content || '',
            translation?.text,
            translation?.title,
            translation?.fields?.comment?.text,
            translation?.fields?.key?.text,
            translation?.fields?.keysecondary?.text,
        ].filter(value => typeof value === 'string').join('\n').toLocaleLowerCase();
    }
    function indexEntry(entry) {
        searchIndex.set(String(entry.uid), searchableFields(entry, searchTranslationFor?.(currentBook, entry)));
    }
    function ensureSearchIndex() {
        if (!searchIndexDirty) return;
        searchIndex.clear();
        for (const entry of entries) indexEntry(entry);
        searchIndexDirty = false;
    }
    function invalidateTranslationSearch(book = null) {
        if (book && book !== currentBook) return;
        searchIndexDirty = true;
        filteredCache = null;
    }
    function filtered() {
        // Presentation-only sort: preserve live WorldInfo entries, UIDs,
        // displayIndex and translation/source data. Filter before ordering.
        const needle = query.toLocaleLowerCase().trim();
        const order = libraryListOrder();
        if (needle) ensureSearchIndex();
        if (filteredCache?.needle === needle && filteredCache.order === order) return filteredCache.found;
        const found = needle
            ? entries.filter(item => searchIndex.get(String(item.uid))?.includes(needle))
            : entries.slice();
        let result = found;
        if (order === 'reverse') result = found.reverse();
        else if (order !== 'normal') {
            const direction = order === 'title-desc' ? -1 : 1;
            result = found.map((entry, index) => ({ entry, index, title: titleOf(entry) }))
                .sort((a, b) => direction * LIBRARY_TITLE_COLLATOR.compare(a.title, b.title)
                    || a.index - b.index)
                .map(item => item.entry);
        }
        filteredCache = { needle, order, found: result };
        return result;
    }
    function originalEntryNumber(entry) {
        return entryNumbers.get(String(entry.uid)) || 0;
    }
    function titleOf(entry) {
        const name = String(entry.comment || '').trim();
        if (bookReadView === 'source')
            return name || uiText("항목 #") + entry.uid;
        const translation = translationFor(currentBook, entry, { titleOnly: true });
        return translation?.title?.trim() || name || uiText("항목 #") + entry.uid;
    }
    function isArchivedLore(entry) {
        return entry.STMB_slothLegacyArchive || entry.STMB_slothSceneMergedInto || entry.STMB_slothSceneSplitArchive || entry.STMB_slothWorkshopReplaced || entry.STMB_slothRetconRemoved;
    }
    function activationMode(entry) {
        return entry.disable ? 'disabled' : entry.constant ? 'constant' : entry.vectorized ? 'vectorized' : 'normal';
    }
    const injectionLabels = { constant: '상시', normal: '키워드', vectorized: '벡터', disabled: '주입 안 함' };
    function activationMark(entry, mode = activationMode(entry)) {
        const label = uiText(injectionLabels[mode]);
        const mark = element(doc, 'span', 'slb-library-activation slb-library-activation-' + mode);
        // Some titles are inside a native row button. Do not nest a button.
        const changeable = saveInjection && entry?.uid != null && !isArchivedLore(entry);
        if (changeable) {
            mark.dataset.action = 'injection';
            mark.dataset.uid = String(entry.uid);
            mark.tabIndex = 0;
            mark.setAttribute('aria-expanded', 'false');
        }
        mark.setAttribute('role', changeable ? 'button' : 'img');
        mark.setAttribute('aria-label', label);
        mark.title = label;
        mark.append(faIcon(doc, mode === 'disabled' ? 'ban' : mode === 'vectorized' ? 'link' : 'circle'));
        return mark;
    }
    function closeInjectionPicker(restore = false) {
        if (!injectionPicker) return;
        const { menu, trigger, screen } = injectionPicker;
        injectionPicker = null;
        screen.removeEventListener('scroll', closeReaderTools);
        menu.remove();
        trigger.setAttribute('aria-expanded', 'false');
        if (restore) trigger.focus({ preventScroll: true });
    }
    function toggleInjectionPicker(trigger, uid) {
        if (injectionPicker) { closeInjectionPicker(true); return; }
        if (saving || edit) {
            notifyStatus(uiText("편집 또는 저장을 마친 후 주입 방식을 변경해 주세요."), 'warning');
            return;
        }
        const entry = findBookEntry(currentData, uid);
        const screen = trigger.closest('.slb-library-screen-scroll');
        const shell = trigger.closest('.slb-library-shell');
        if (!entry || !screen || !shell || !saveInjection) return;
        closeReaderTools();
        const menu = element(doc, 'div', 'slb-library-injection-picker');
        menu.setAttribute('role', 'group');
        menu.setAttribute('aria-label', uiText("주입 방식"));
        for (const mode of Object.keys(injectionLabels)) {
            const option = button(doc, '', '', 'set-injection', uid);
            option.dataset.mode = mode;
            option.title = uiText(injectionLabels[mode]);
            option.setAttribute('aria-label', option.title);
            option.setAttribute('aria-pressed', String(mode === activationMode(entry)));
            option.append(activationMark(null, mode));
            menu.append(option);
        }
        shell.append(menu);
        const box = shell.getBoundingClientRect(), anchor = trigger.getBoundingClientRect();
        const y = anchor.bottom - box.top + 3;
        const height = menu.offsetHeight;
        menu.style.left = Math.max(2, Math.min(anchor.left - box.left, shell.clientWidth - menu.offsetWidth - 2)) + 'px';
        menu.style.top = Math.max(2, y + height <= shell.clientHeight ? y : anchor.top - box.top - height - 3) + 'px';
        injectionPicker = { menu, trigger, screen, entry };
        trigger.setAttribute('aria-expanded', 'true');
        screen.addEventListener('scroll', closeReaderTools, { passive: true });
        menu.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
    }
    async function changeInjection(mode) {
        if (!injectionPicker || saving) return;
        const { entry, trigger } = injectionPicker;
        closeInjectionPicker(true);
        if (!trigger.isConnected || activationMode(entry) === mode) return;
        const book = currentBook, version = loadVersion;
        injectionSaving = saving = true;
        try {
            const data = await saveInjection(book, structuredClone(entry), mode);
            if (currentReaderOperation(book, version)) pendingExternalWorldUpdate ??= { book, data };
        } catch (error) {
            if (currentReaderOperation(book, version)) {
                // Native save can emit before readback. Never present an
                // unverified mode as persisted if that readback failed.
                const pending = pendingExternalWorldUpdate;
                const updated = pending?.book === book && findBookEntry(pending.data, String(entry.uid));
                if (updated && activationMode(updated) === mode) pendingExternalWorldUpdate = null;
                notifyStatus(uiText("저장 실패: ") + uiText(String(error.message || error)), 'error');
            }
        } finally {
            injectionSaving = false;
            if (currentReaderOperation(book, version)) {
                saving = false;
                flushPendingExternalWorldUpdate();
            }
        }
    }
    // Keep activation state inside the existing title element so it follows
    // the first title line in every reader skin, without positional offsets.
    function entryTitle(tag, entry) {
        const uid = String(entry.uid);
        const title = element(doc, tag, 'slb-library-entry-title');
        const span = element(doc, 'span', 'slb-library-title-text', titleOf(entry));
        title.append(activationMark(entry), span);
        // Only reading headings are interactive; list rows retain navigation.
        if (tag !== 'h3' || !saveTitle) return title;
        title.dataset.titleUid = uid;
        if (edit?.uid === uid && edit.field === 'title') {
            span.textContent = '';
            span.classList.add('slb-library-title-edit');
            const label = uiText(edit.kind === 'source' ? "원문 제목 수정" : "번역 제목 수정");
            const input = element(doc, 'input', 'slb-library-editor-title');
            input.type = 'text';
            input.value = edit.textarea?.value ?? edit.initial;
            input.setAttribute('aria-label', label);
            input.placeholder = String(entry.comment ?? '');
            const actions = element(doc, 'span', 'slb-library-edit-actions');
            actions.append(button(doc, 'slb-library-save', uiText("저장"), 'save-edit', uid),
                button(doc, '', uiText("취소"), 'cancel-edit', uid));
            span.append(input, actions);
            edit.textarea = input;
        } else {
            span.dataset.action = 'edit-title';
            span.dataset.uid = uid;
            span.tabIndex = 0;
            span.setAttribute('role', 'button');
            span.title = uiText("제목 수정");
        }
        return title;
    }
    function replaceTitleHeading(uid) {
        const entry = entries.find(item => String(item.uid) === String(uid));
        const heading = [...(overlay?.querySelectorAll('[data-title-uid]') || [])]
            .find(node => node.dataset.titleUid === String(uid));
        if (entry && heading) heading.replaceWith(entryTitle('h3', entry));
    }
    function replaceEditSurface(uid, field) {
        if (field === 'title') replaceTitleHeading(uid);
        else replaceEntryDetail(uid);
    }
    function syncListThumbnails(root, onlyUid = null) {
        const images = getEntryImageMap(currentBook);
        if (!root || !images || typeof images !== 'object') return;
        // Only the bounded list already rendered for this page is visited.
        const rows = root.querySelectorAll('button:is(.slb-library-person-row,.slb-library-index-item,.slb-library-catalog-card,.slb-library-clean-list-row,.slb-library-toc-entry)[data-uid]');
        for (const row of rows) {
            const uid = row.dataset.uid;
            if (onlyUid !== null && uid !== onlyUid) continue;
            const path = safeLibraryImagePath(Object.hasOwn(images, uid) ? images[uid] : '');
            const existing = row.querySelector('.slb-library-entry-thumbnail');
            const initial = row.querySelector('.slb-library-person-initial');
            if (!path) {
                if (existing && initial) initial.textContent = row.querySelector('.slb-library-title-text')?.textContent?.slice(0, 1) || '•';
                else existing?.remove();
                continue;
            }
            if (existing?.getAttribute('src') === path) continue;
            const image = existing || element(doc, 'img', 'slb-library-entry-thumbnail');
            image.alt = '';
            image.setAttribute('loading', 'lazy');
            image.setAttribute('decoding', 'async');
            image.src = path;
            if (existing) continue;
            if (initial) initial.replaceChildren(image);
            else if (row.querySelector('.slb-library-index-initial')) row.querySelector('.slb-library-index-initial').after(image);
            else row.querySelector('.slb-library-entry-title')?.prepend(image);
        }
    }
    function readerBookLine() {
        // Keep book name and tag editor in their original shared header.
        // TOC labels and chevrons belong only inside the actual TOC pane.
        const line = element(doc, 'div', 'slb-library-reader-bookline');
        const title = element(doc, 'strong', 'slb-library-reader-book-title', currentBook);
        title.title = currentBook;
        const tags = element(doc, 'div', 'slb-library-reader-book-tags');
        const star = button(doc, 'slb-library-heading-star', '', 'heading-favorite');
        star.append(faIcon(doc, 'star'));
        star.setAttribute('aria-label', uiText("즐겨찾기"));
        star.setAttribute('aria-pressed', String(favorites.has(currentBook)));
        star.hidden = getFavoritesEnabled() === false;
        line.append(star, title, tags);
        return line;
    }
    function bookCountLine() {
        renderedCounts = activationCounts;
        const counts = element(doc, 'span', 'slb-library-book-counts', entries.length + uiText("개 항목"));
        for (const [mode, count] of Object.entries(activationCounts)) {
            if (!count) continue;
            const badge = element(doc, 'span', 'slb-library-mode-count');
            badge.append(activationMark(null, mode),
                doc.createTextNode(uiText(injectionLabels[mode]) + ' ' + count));
            counts.append(badge);
        }
        return counts;
    }
    function entryStepper(type, index, total, step = 1) {
        const nav = element(doc, 'nav', 'slb-library-entry-stepper');
        nav.setAttribute('aria-label', uiText("카드 기록 탐색"));
        const prev = button(doc, '', '', 'reader-entry-prev');
        const next = button(doc, '', '', 'reader-entry-next');
        for (const [control, caption, glyph] of [[prev, '이전 기록', 'chevron-left'], [next, '다음 기록', 'chevron-right']]) {
            control.dataset.readerType = type;
            control.setAttribute('aria-label', uiText(caption));
            control.title = uiText(caption);
            control.append(faIcon(doc, glyph));
        }
        prev.disabled = index <= 0;
        next.disabled = index + step >= total;
        const end = Math.min(index + step, total);
        const position = end > index + 1 ? (index + 1) + '–' + end : String(index + 1);
        const caption = type === 'general'
            ? position.padStart(2, '0') + ' / ' + String(total).padStart(2, '0')
            : position + ' / ' + total;
        nav.append(prev, element(doc, 'span', type === 'general' ? 'slb-library-catalog-position' : '', caption), next);
        return nav;
    }
    function inlineTocHeading(type, collapsed, collapsible = true) {
        const heading = element(doc, 'div', 'slb-library-toc-heading');
        const label = type === 'people' ? uiText("인물 목록") : uiText("CONTENTS · 목차");
        if (!collapsible) {
            heading.append(element(doc, 'strong', 'slb-library-toc-label', label));
            return heading;
        }
        const action = type + '-toc-toggle';
        const toggle = button(doc, 'slb-library-toc-inline-button', '', action);
        toggle.setAttribute('aria-controls', type === 'memory'
            ? 'slb-library-memory-contents' : type === 'world'
                ? 'slb-library-world-contents' : 'slb-library-people-contents');
        toggle.setAttribute('aria-label', collapsed ? uiText("목차 펼치기") : uiText("목차 접기"));
        toggle.setAttribute('aria-expanded', String(!collapsed));
        toggle.append(element(doc, 'strong', 'slb-library-toc-label', label),
            element(doc, 'span', 'slb-library-toc-chevron', collapsed ? '▾' : '▴'));
        heading.append(toggle);
        return heading;
    }
    function updateLibraryWindowTitle(type) {
        const title = overlay.querySelector('#slb-library-title');
        if (!title) return;
        title.textContent = libraryTheme() === 'mac' ? MAC_READER_APPS[type] || 'Finder' : 'THE LORE LIBRARY';
    }
    function cleanReaderChrome() {
        const chrome = element(doc, 'div', 'slb-library-clean-chrome');
        const dots = element(doc, 'span', 'slb-library-window-dots');
        dots.setAttribute('aria-hidden', 'true');
        dots.append(element(doc, 'i'), element(doc, 'i'), element(doc, 'i'));
        chrome.append(dots, readerBookLine());
        return chrome;
    }
    function blackBerryMark() {
        const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 20 16');
        svg.setAttribute('aria-hidden', 'true');
        const mark = doc.createElementNS(svg.namespaceURI, 'path');
        mark.setAttribute('d', 'M2 1h5l-1.4 3.5h-5zm8 0h5l-1.4 3.5h-5zM2 6h5l-1.4 3.5h-5zm8 0h5l-1.4 3.5h-5zm-4 5h5l-1.4 3.5h-5zm8 0h5l-1.4 3.5h-5z');
        svg.append(mark);
        return svg;
    }
    function blackBerryKeys() {
        const keyboard = element(doc, 'div', 'slb-library-device-keyboard');
        keyboard.setAttribute('aria-hidden', 'true');
        const nav = element(doc, 'div', 'slb-library-device-controls');
        nav.setAttribute('aria-hidden', 'true');
        for (const [icon, name] of [['phone', 'call'], ['bars', 'menu'], ['', 'trackpad'],
            ['rotate-left', 'back'], ['phone', 'end']]) {
            const key = element(doc, 'span', 'slb-library-device-' + name);
            if (name === 'menu') key.append(blackBerryMark());
            else if (icon) key.append(faIcon(doc, icon));
            nav.append(key);
        }
        keyboard.append(nav);
        const keyboardRows = [
            ['QWERTYUIOP', '#123()_-+@'],
            ['ASDFGHJKL⌫', "*456/;:'\""],
            ['⌥ZXCVBNM$↵', ' 789?!.,€'],
        ];
        for (const [letters, symbols] of keyboardRows) {
            const row = element(doc, 'div', 'slb-library-device-key-row');
            [...letters].forEach((letter, index) => {
                const key = element(doc, 'span', 'slb-library-device-key');
                const symbol = symbols[index];
                if (symbol?.trim()) key.append(element(doc, 'small', '', symbol));
                key.append(element(doc, 'b', '', letter));
                row.append(key);
            });
            keyboard.append(row);
        }
        const bottom = element(doc, 'div', 'slb-library-device-key-row slb-library-device-key-last');
        for (const label of ['⇧', '0', 'sym', 'SPACE', '.', '⇧', '↵']) {
            bottom.append(element(doc, 'span', 'slb-library-device-key', label));
        }
        keyboard.append(bottom);
        return keyboard;
    }
    function readerContainer(body, type) {
        const mode = libraryTheme();
        const skin = mode === 'antique' ? 'slb-library-reader-classic'
            : mode === 'ebook' ? 'slb-library-reader-ebook'
            : 'slb-library-reader-clean slb-library-reader-' + mode;
        const frame = element(doc, 'section', 'slb-library-reader-frame ' + skin);
        frame.dataset.bookType = type;
        frame.dataset.libraryMode = mode;
        const inner = element(doc, 'div', 'slb-library-reader-inner');
        if (mode === 'mac') {
            frame.append(cleanReaderChrome());
            const workspace = element(doc, 'div', 'slb-library-clean-workspace');
            // The book-type picker already exists above the reader; duplicating
            // it in a left COLLECTIONS rail wastes space on narrow windows.
            workspace.append(inner);
            frame.append(workspace);
        } else if (mode === 'blackberry') {
            const top = element(doc, 'div', 'slb-library-app-device-head');
            const led = element(doc, 'span', 'slb-library-app-device-led', '•');
            led.setAttribute('aria-hidden', 'true');
            top.append(led, readerBookLine(),
                element(doc, 'span', 'slb-library-device-signal', '▰ ▰'));
            const screen = element(doc, 'div', 'slb-library-app-reading-screen');
            screen.append(inner);
            frame.append(top, screen);
        } else if (mode === 'ebook') {
            const paper = element(doc, 'div', 'slb-library-ebook-paper');
            paper.append(readerBookLine(), inner);
            frame.append(paper);
        } else {
            const banner = element(doc, 'div', 'slb-library-classic-banner');
            banner.append(readerBookLine());
            frame.append(banner, inner);
        }
        body.append(frame);
        return inner;
    }
    function prepareReaderPage(body, type) {
        const frame = body.querySelector('.slb-library-reader-frame');
        if (frame && frame.dataset.libraryMode === libraryTheme() && frame.dataset.bookType === type) {
            const inner = frame.querySelector('.slb-library-reader-inner');
            inner.replaceChildren();
            return inner;
        }
        const nav = overlay.querySelector('.slb-library-navigation');
        const tags = overlay.querySelector('.slb-library-book-meta');
        if (tags) nav.querySelector('.slb-library-nav-tags').append(tags);
        releaseReaderNavigation(body);
        body.replaceChildren();
        const inner = readerContainer(body, type);
        const line = body.querySelector('.slb-library-reader-bookline');
        line.replaceWith(nav);
        nav.querySelector('.slb-library-nav-top').after(line);
        line.querySelector('.slb-library-reader-book-tags').append(tags || renderBookTagPanel());
        const back = nav.querySelector('.slb-library-nav-top [data-action="books"]');
        if (back) line.prepend(back);
        line.append(nav.querySelector('.slb-library-nav-tools'));
        if (bookTagPanel?.open) positionBookTagPicker(bookTagPanel);
        return inner;
    }
    function updateBookHeader(found) {
        const language = overlay.querySelector('[data-action="book-language"]');
        language.hidden = false;
        const translated = bookReadView === 'translated';
        language.setAttribute('aria-pressed', String(translated));
        language.title = translated ? uiText("원문 보기") : uiText("번역 보기");
        language.setAttribute('aria-label', language.title);
        const info = bookTagPanel?.querySelector('.slb-library-book-info');
        if (info) {
            if (renderedCounts !== activationCounts) info.querySelector('.slb-library-book-counts').replaceWith(bookCountLine());
            const type = getType(currentBook) || 'general';
            info.querySelector('#slb-library-book-type').value = type;
            info.querySelector('.slb-library-book-memory-setting').hidden = type !== 'memory';
            const memoryPicker = info.querySelector('#slb-library-reader-memory-view');
            memoryPicker.hidden = type !== 'memory';
            memoryPicker.value = memoryView;
        }
    }
    // A single book-wide view switch updates only the already-mounted
    // memory records. Keep timeline expansion, pagination and scroll stable.
    function switchBookReadView() {
        const scroll = overlay.querySelector('.slb-library-screen-scroll');
        const scrollTop = scroll?.scrollTop || 0;
        const prior = filtered();
        bookReadView = bookReadView === 'translated' ? 'source' : 'translated';
        closeReaderTools();
        const order = libraryListOrder();
        if (order.startsWith('title-')) filteredCache = null;
        const found = filtered();
        const sameOrder = prior.length === found.length && prior.every((entry, i) => entry === found[i]);
        if (getType(currentBook) === 'memory' && sameOrder) {
            for (const row of overlay.querySelectorAll('#slb-library-memory-toc [data-action="diary-entry"]')) {
                const entry = findBookEntry(currentData, row.dataset.uid);
                if (entry && row.lastElementChild) row.lastElementChild.textContent = titleOf(entry);
            }
            for (const record of overlay.querySelectorAll('.slb-library-memory-record,.slb-library-diary-page')) {
                const entry = findBookEntry(currentData, record.dataset.uid);
                if (!entry) continue;
                const heading = record.querySelector('[data-title-uid]');
                if (heading && (!heading.querySelector('.slb-library-title-text') || heading.querySelector('.slb-library-title-edit') ||
                    (memoryView !== 'timeline' && heading.querySelector('.slb-library-title-text').textContent !== titleOf(entry)))) {
                    heading.replaceWith(entryTitle('h3', entry));
                }
                if (memoryView === 'timeline') refreshTimelineSummary(record, entry);
                const detail = record.querySelector('.slb-library-detail');
                if (detail && (detail.querySelector('.slb-library-reading')?.dataset.readView !== readView(entry) ||
                    detail.querySelector('.slb-library-edit-panel'))) replaceEntryDetail(entry.uid, detail, entry);
            }
            updateBookHeader(found);
        } else {
            // Title-order changes require the bounded page to be sorted again.
            renderBook({ remember: false });
        }
        const nextScroll = overlay.querySelector('.slb-library-screen-scroll');
        if (nextScroll) nextScroll.scrollTop = scrollTop;
        if (recent?.book === currentBook) rememberEntry(recent.uid, null, null, true);
    }
    function renderBook({ remember = true } = {}) {
        if (!currentData || !isOpen()) return;
        if (minimized) { pendingTranslationRefresh = currentBook; return; }
        if (pendingTranslationRefresh === currentBook) pendingTranslationRefresh = null;
        const type = getType(currentBook) || 'general';
        updateLibraryWindowTitle(type);
        const body = overlay.querySelector('.slb-library-body');
        body.dataset.type = type;
        closeReaderTools();
        const found = filtered();
        const inner = prepareReaderPage(body, type);
        if (type === 'memory') inner.dataset.memoryView = memoryView;
        updateBookHeader(found);
        if (!found.length) {
            inner.append(element(doc, 'p', 'slb-library-empty', uiText("검색 결과가 없습니다.")));
            readingNodes = [];
            pauseReadingPosition();
            return;
        }
        if (type === 'memory') {
            renderDiary(inner, found);
        }
        else if (type === 'world') renderIndex(inner, found, 'world');
        else if (type === 'people') renderPeople(inner, found);
        else renderCatalog(inner, found);
        syncListThumbnails(inner);
        const selector = type === 'memory'
            ? (memoryView === 'page' ? '.slb-library-diary-page' : '.slb-library-memory-record')
            : inner.querySelector('.slb-library-detail') ? '.slb-library-detail' : '.slb-library-person-row,.slb-library-catalog-card,.slb-library-clean-list-row';
        readingNodes = [...inner.querySelectorAll(selector)];
        if (readingNodes.length) resumeReadingPosition(); else pauseReadingPosition();
        const uid = type === 'memory' ? found[diaryIndex]?.uid : selectedUid || readingNodes[0]?.dataset.uid;
        if (remember && uid != null) rememberEntry(uid);
    }
    function renderCatalog(body, found) {
        const clean = ['mac', 'blackberry'].includes(libraryTheme());
        const selectedIndex = found.findIndex(item => String(item.uid) === selectedUid);
        // The card directory is the actual reading index, not a separately
        // collapsible TOC. An unopened book has no selected detail.
        if (selectedIndex >= 0) catalogPage = Math.floor(selectedIndex / libraryPageSize());
        const info = pageData(found.length, catalogPage);
        catalogPage = info.page;
        const frame = element(doc, 'div', 'slb-library-catalog-frame slb-library-paged-contents');
        const contents = element(doc, 'div', 'slb-library-paged-list');
        contents.id = 'slb-library-catalog-contents';
        const stack = element(doc, 'div', clean ? 'slb-library-clean-list' : 'slb-library-catalog');
        for (const [index, entry] of found.slice(info.start, info.start + info.size).entries()) {
            const active = String(entry.uid) === selectedUid;
            const item = button(doc, (clean ? 'slb-library-clean-list-row' : 'slb-library-catalog-card') +
                (active ? ' is-active' : ''), '', 'entry', String(entry.uid));
            if (active) item.setAttribute('aria-current', 'true');
            if (!clean) item.dataset.filingNumber = String(info.start + index + 1).padStart(2, '0');
            item.append(entryTitle('strong', entry));
            const excerpt = cardExcerpt(entry);
            if (clean || excerpt) item.append(element(doc, 'span', 'slb-library-card-excerpt', excerpt));
            if (clean) item.append(element(doc, 'span', 'slb-library-clean-list-chevron', '›'));
            stack.append(item);
        }
        contents.append(stack, pageButtons('catalog-list', info.page, found.length, uiText("카드 목록")));
        frame.append(contents);
        body.append(frame);
        if (selectedIndex < 0) return;

        const nav = element(doc, 'div', 'slb-library-catalog-detail-nav');
        nav.append(button(doc, '', uiText("‹ 카드함"), 'catalog-back'));
        nav.append(entryStepper('general', selectedIndex, found.length));
        const detail = renderDetail(found[selectedIndex], 'general');
        body.append(nav);
        if (clean) {
            const preview = element(doc, 'div', 'slb-library-clean-preview');
            preview.append(detail);
            body.append(preview);
        } else body.append(detail);
        const pager = element(doc, 'nav', 'slb-library-catalog-pager');
        pager.setAttribute('aria-label', uiText("카드 기록 탐색"));
        const first = button(doc, '', '«', 'catalog-first');
        const prev = button(doc, '', '‹', 'catalog-prev');
        const next = button(doc, '', '›', 'catalog-next');
        const last = button(doc, '', '»', 'catalog-last');
        first.disabled = prev.disabled = selectedIndex === 0;
        next.disabled = last.disabled = selectedIndex === found.length - 1;
        for (const [control, caption] of [
            [first, uiText("첫 기록")], [prev, uiText("이전 기록")], [next, uiText("다음 기록")], [last, uiText("마지막 기록")],
        ]) control.setAttribute('aria-label', caption);
        pager.append(first, prev, next, last);
        body.append(pager);
    }
    function scrollCatalogReading() {
        overlay?.querySelector('.slb-library-catalog-detail-nav')
            ?.scrollIntoView?.({ block: 'start', behavior: 'auto' });
    }
    async function shiftCatalog(direction) {
        const found = filtered();
        const current = found.findIndex(item => String(item.uid) === selectedUid);
        if (current < 0) return;
        const next = current + direction;
        if (next < 0 || next >= found.length) return;
        const decision = discardOrStay({ allowTags: true });
        if (decision !== true && !await decision) return;
        resetEdit();
        selectedUid = String(found[next].uid);
        catalogPage = Math.floor(next / libraryPageSize());
        renderBook();
        scrollCatalogReading();
        requestOpenTranslation(selectedUid);
    }
    function diaryStep() {
        // A narrow floating window renders ONE actual journal page, not a
        // two-page spread with the second page hidden by CSS.
        const readerWidth = overlay?.querySelector('.slb-library-reader-inner')?.clientWidth
            || overlay?.querySelector('.slb-library-body')?.clientWidth
            || doc.defaultView.innerWidth || 1024;
        return getTheme() === 'antique' && readerWidth > 710 ? 2 : 1;
    }
    function memoryRecordPreview(entry) {
        const translated = translationFor(currentBook, entry) || {};
        const view = readView(entry, translated);
        return memoryTimelinePreview(displayedEntryContent(entry, view, translated), entry.comment);
    }
    function fillTimelinePreview(summary, preview) {
        summary.replaceChildren();
        // Keep the bounded preview lazy and inert; full Markdown and images
        // are still rendered only when this record is expanded.
        const paragraph = element(doc, 'p', 'slb-library-memory-preview');
        const source = preview.text || uiText("본문이 비어 있습니다.");
        appendTimelinePreviewInline(paragraph, source);
        // Compact only the displayed blank lines in this bounded excerpt.
        // Keep original whitespace in textContent and never rewrite lore.
        if (/\r?\n(?:[ \t]*\r?\n)+/u.test(source)) {
            paragraph.normalize();
            for (const node of [...paragraph.childNodes]) {
                if (node.nodeType !== 3) continue;
                const chunks = node.textContent.split(/(\r?\n(?:[ \t]*\r?\n)+)/u);
                if (chunks.length === 1) continue;
                const fragment = doc.createDocumentFragment();
                chunks.forEach((chunk, i) => {
                    if (!chunk) return;
                    if (i % 2) fragment.append(element(doc, 'span', 'slb-library-preview-paragraph-break', chunk));
                    else fragment.append(chunk);
                });
                node.replaceWith(fragment);
            }
        }
        if (/["“]/u.test(source)) highlightLibraryDialogue(paragraph);
        summary.append(paragraph);
    }
    function refreshTimelineSummary(record, entry) {
        const preview = memoryRecordPreview(entry);
        record.querySelector('.slb-library-memory-date').textContent =
            uiText("기록 ") + String(originalEntryNumber(entry)).padStart(2, '0') + (preview.date ? ' · ' + preview.date : '');
        record.querySelector('.slb-library-memory-record-heading .slb-library-title-text').textContent = titleOf(entry);
        fillTimelinePreview(record.querySelector('.slb-library-memory-summary'), preview);
    }
    function memoryRecord(entry, index) {
        const uid = String(entry.uid);
        const record = element(doc, 'section', 'slb-library-memory-record');
        record.dataset.uid = uid;
        const preview = memoryRecordPreview(entry);
        const head = element(doc, 'header', 'slb-library-memory-record-heading');
        head.append(element(doc, 'small', 'slb-library-memory-date',
            uiText("기록 ") + String(originalEntryNumber(entry)).padStart(2, '0') + (preview.date ? ' · ' + preview.date : '')));
        head.append(entryTitle('h3', entry), createReaderTools(entry, { lazy: memoryView !== 'continuous' }));
        record.append(head);
        if (memoryView === 'continuous') {
            record.append(renderDetail(entry, 'memory'));
        } else {
            const summary = element(doc, 'div', 'slb-library-memory-summary');
            const open = button(doc, 'slb-library-memory-open', uiText("전문 읽기 ▾"), 'memory-toggle-full', uid);
            open.dataset.index = String(index);
            const full = element(doc, 'div', 'slb-library-memory-expanded');
            full.id = 'slb-library-memory-full-' + uid;
            full.hidden = true;
            open.setAttribute('aria-controls', full.id);
            open.setAttribute('aria-expanded', 'false');
            record.append(summary, full, open);
            fillTimelinePreview(summary, preview);
        }
        return record;
    }
    function toggleTimelineRecord(target, confirmed = false, autoTranslate = true) {
        if (memoryView !== 'timeline' || getType(currentBook) !== 'memory') return false;
        const record = target?.closest('.slb-library-memory-record');
        if (!record || !overlay?.contains(record)) return false;
        const uid = record.dataset.uid;
        const entry = entries.find(item => String(item.uid) === uid);
        const summary = record.querySelector('.slb-library-memory-summary');
        const full = record.querySelector('.slb-library-memory-expanded');
        if (!entry || !summary || !full) return false;
        if (!full.hidden) {
            if (saving || confirmation) return false;
            if (edit?.uid === uid && !confirmed) {
                const decision = discardOrStay({ allowTags: true });
                if (decision !== true) {
                    if (decision !== false) void decision.then(ok => { if (ok) toggleTimelineRecord(target, true); });
                    return false;
                }
            }
            if (edit?.uid === uid) {
                const field = edit.field;
                resetEdit();
                if (field === 'title') replaceTitleHeading(uid);
            }
            if (activeToolsUid === uid) closeReaderTools();
            // Read the current translation/source selection when folding.
            refreshTimelineSummary(record, entry);
            full.replaceChildren();
            full.hidden = true;
            summary.hidden = false;
            target.textContent = uiText("전문 읽기 ▾");
            target.setAttribute('aria-expanded', 'false');
            target.scrollIntoView?.({ block: 'nearest', behavior: 'auto' });
            return true;
        }
        // Mount only the requested record. The existing delegated click
        // handler and detail reader retain translation/edit/image functionality.
        // No page navigation, layout measurement, or reload is needed.
        const actions = record.querySelector('.slb-library-memory-record-heading .slb-library-reader-tools');
        if (actions && !actions.querySelector('.slb-library-tools-popover')) actions.append(createReaderMenu(entry));
        full.append(renderDetail(entry, 'memory', { timeline: true }));
        summary.hidden = true;
        full.hidden = false;
        target.textContent = uiText("전문 접기 ▴");
        target.setAttribute('aria-expanded', 'true');
        diaryIndex = Number(target.dataset.index);
        rememberEntry(uid);
        if (autoTranslate) requestOpenTranslation(uid);
        return true;
    }
    function renderMemoryStream(body, found) {
        const size = libraryPageSize();
        if (memoryStreamEnd <= memoryStreamStart || diaryIndex < memoryStreamStart || diaryIndex >= memoryStreamEnd) resetMemoryStream();
        memoryStreamStart = Math.max(0, Math.min(memoryStreamStart, Math.floor((found.length - 1) / size) * size));
        memoryStreamEnd = Math.min(found.length, Math.max(memoryStreamStart + size, memoryStreamEnd));
        const previous = button(doc, 'slb-library-memory-more', uiText("이전 기록 더 보기"), 'memory-more-prev');
        previous.hidden = memoryStreamStart === 0;
        const list = element(doc, 'div', 'slb-library-memory-stream slb-library-memory-' + memoryView);
        for (let i = memoryStreamStart; i < memoryStreamEnd; i++) list.append(memoryRecord(found[i], i));
        const more = button(doc, 'slb-library-memory-more', uiText("더 보기"), 'memory-more');
        more.hidden = memoryStreamEnd >= found.length;
        const count = element(doc, 'small', 'slb-library-memory-count',
            (memoryStreamStart + 1) + '–' + memoryStreamEnd + ' / ' + found.length);
        body.append(previous, list, count, more);
    }
    function extendMemoryStream(previous) {
        const found = filtered();
        const list = overlay?.querySelector('.slb-library-memory-stream');
        if (!list || memoryView === 'page') return;
        const oldStart = memoryStreamStart, oldEnd = memoryStreamEnd;
        const nextStart = previous ? Math.max(0, oldStart - libraryPageSize()) : oldStart;
        const nextEnd = previous ? oldEnd : Math.min(found.length, oldEnd + libraryPageSize());
        if (nextStart === oldStart && nextEnd === oldEnd) return;
        const fragment = doc.createDocumentFragment();
        const start = previous ? nextStart : oldEnd;
        const end = previous ? oldStart : nextEnd;
        for (let i = start; i < end; i++) fragment.append(memoryRecord(found[i], i));
        const scroller = overlay.querySelector('.slb-library-screen-scroll');
        const priorHeight = previous ? scroller.scrollHeight : 0;
        const priorTop = previous ? scroller.scrollTop : 0;
        if (previous) list.prepend(fragment); else list.append(fragment);
        readingNodes = [...list.children];
        memoryStreamStart = nextStart;
        memoryStreamEnd = nextEnd;
        overlay.querySelector('[data-action="memory-more-prev"]').hidden = nextStart === 0;
        overlay.querySelector('[data-action="memory-more"]').hidden = nextEnd >= found.length;
        overlay.querySelector('.slb-library-memory-count').textContent = (nextStart + 1) + '–' + nextEnd + ' / ' + found.length;
        if (previous) scroller.scrollTop = priorTop + scroller.scrollHeight - priorHeight;
    }
    function memoryAnchorIndex() {
        if (memoryView === 'page') return diaryIndex;
        const scroller = overlay?.querySelector('.slb-library-screen-scroll');
        if (!scroller) return diaryIndex;
        const top = scroller.getBoundingClientRect().top;
        // Measure only on an explicit view switch, not on scrolling or chat events.
        const records = [...scroller.querySelectorAll('.slb-library-memory-record')];
        const visible = records.find(record => record.getBoundingClientRect().bottom > top);
        return visible ? memoryStreamStart + records.indexOf(visible) : diaryIndex;
    }
    function scrollMemoryAnchor() {
        if (diaryIndex === 0) {
            overlay.querySelector('.slb-library-screen-scroll').scrollTop = 0;
            return;
        }
        const uid = String(filtered()[diaryIndex]?.uid ?? '');
        if (!uid) return;
        const record = [...overlay.querySelectorAll('.slb-library-memory-record, .slb-library-diary-page')]
            .find(node => node.dataset.uid === uid);
        record?.scrollIntoView?.({ block: 'start', behavior: 'auto' });
    }
    function applyMemoryView(mode, targetIndex) {
        closeReaderTools();
        resetEdit();
        const previous = memoryView;
        memoryView = mode;
        if (mode !== 'page' && previous === 'page') memoryTocCollapsed = true;
        diaryIndex = targetIndex;
        diaryTocPage = Math.floor(diaryIndex / libraryPageSize());
        resetMemoryStream();
        renderBook();
        scrollMemoryAnchor();
    }
    async function changeMemoryView(mode, index = null) {
        if (!memoryViews.includes(mode) || (memoryView === mode && index === null)) return;
        const decision = discardOrStay({ allowTags: true });
        if (decision !== true && !await decision) return;
        const found = filtered();
        const targetIndex = index ?? memoryAnchorIndex();
        if (!Number.isInteger(targetIndex) || targetIndex < 0 || targetIndex >= found.length) return;
        applyMemoryView(mode, targetIndex);
    }
    async function updateMemoryViewPreference(mode, picker = overlay?.querySelector('#slb-library-reader-memory-view')) {
        if (!picker) return;
        const book = currentBook;
        const version = loadVersion;
        const preferred = preferredMemoryView(book);
        const restorePicker = input => {
            input.value = input.id === 'slb-library-reader-memory-view' ? memoryView : preferredMemoryView();
        };
        if (!isOpen() || appearanceSaving || !memoryViews.includes(mode)) {
            restorePicker(picker);
            return;
        }
        const activeMemory = currentData && getType(currentBook) === 'memory';
        const needsViewChange = activeMemory && mode !== memoryView;
        if (needsViewChange) {
            const decision = discardOrStay({ allowTags: true });
            if (decision !== true && !await decision) {
                restorePicker(picker);
                return;
            }
        }
        if (!isOpen() || currentBook !== book || loadVersion !== version) {
            restorePicker(picker);
            return;
        }
        // The picker within a book remembers that book.
        // Only an open memory reader with a different view needs a rerender.
        const targetIndex = needsViewChange && filtered().length ? memoryAnchorIndex() : null;
        if (mode === preferred) {
            if (targetIndex !== null) applyMemoryView(mode, targetIndex);
            restorePicker(picker);
            return;
        }
        const previous = memoryView;
        appearanceSaving = true;
        const pickers = overlay.querySelectorAll('.slb-library-memory-view-select');
        for (const input of pickers) input.disabled = true;
        try {
            await setMemoryView(mode, book);
            if (!isOpen() || currentBook !== book || loadVersion !== version || memoryView !== previous) return;
            if (targetIndex !== null) applyMemoryView(mode, targetIndex);
            else if (!activeMemory || needsViewChange) memoryView = mode;
            // If a temporary page becomes the saved preference, remove its
            // now-unnecessary return link without replacing an edited entry.
            else overlay.querySelector('[data-action="memory-return"]')?.remove();
        } catch (error) {
            notifyStatus(uiText("메모리 보기 저장 실패: ") + uiText(String(error?.message || error)), 'error');
        } finally {
            appearanceSaving = false;
            for (const input of pickers) {
                input.disabled = false;
                restorePicker(input);
            }
        }
    }
    function renderDiary(body, found) {
        diaryIndex = Math.min(Math.max(0, diaryIndex), found.length - 1);
        const info = pageData(found.length, diaryTocPage);
        diaryTocPage = info.page;
        const frame = element(doc, 'div', 'slb-library-paged-contents slb-library-diary-toc');
        frame.id = 'slb-library-memory-toc';
        const heading = inlineTocHeading('memory', memoryTocCollapsed);
        const numberOfPages = memoryView === 'page' ? diaryStep() : 0;
        heading.classList.add('slb-library-memory-heading');
        if (memoryView === 'page') heading.append(entryStepper('memory', diaryIndex, found.length, numberOfPages));
        if (memoryView === 'page' && preferredMemoryView() !== 'page') {
            const back = button(doc, 'slb-library-memory-return', uiText("‹ 타임라인"), 'memory-return');
            back.textContent = preferredMemoryView() === 'continuous' ? uiText("‹ 연속 기록장") : uiText("‹ 타임라인");
            back.setAttribute('aria-label', back.textContent.slice(2) + uiText("으로 돌아가기"));
            heading.append(back);
        }
        frame.append(heading);
        const contents = element(doc, 'div', 'slb-library-paged-list');
        contents.id = 'slb-library-memory-contents';
        contents.hidden = memoryTocCollapsed;
        const index = element(doc, 'nav', 'slb-library-index');
        index.setAttribute('aria-label', uiText("기록 목차"));
        for (const [offset, entry] of found.slice(info.start, info.start + info.size).entries()) {
            const position = info.start + offset;
            const item = button(doc, 'slb-library-index-item' +
                (position === diaryIndex ? ' is-selected' : ''), '', 'diary-entry', String(entry.uid));
            item.dataset.index = String(position);
            item.append(element(doc, 'span', 'slb-library-index-initial',
                String(originalEntryNumber(entry)).padStart(2, '0')),
                element(doc, 'span', '', titleOf(entry)));
            index.append(item);
        }
        contents.append(index, pageButtons('memory-list', info.page, found.length, uiText("기록 목차")));
        frame.append(contents);
        body.append(frame);
        if (memoryView !== 'page') {
            renderMemoryStream(body, found);
            return;
        }
        const journal = element(doc, 'div', 'slb-library-journal');
        diaryPageCount = numberOfPages;
        for (const entry of found.slice(diaryIndex, diaryIndex + numberOfPages)) {
            const page = element(doc, 'article', 'slb-library-diary-page');
            page.dataset.uid = String(entry.uid);
            page.setAttribute('aria-label', uiText("기록 ") +
                String(originalEntryNumber(entry)).padStart(2, '0') + ' / ' + String(entries.length).padStart(2, '0'));
            const head = element(doc, 'header', 'slb-library-diary-heading');
            const date = dateLabel(entry.comment);
            if (date) head.append(element(doc, 'span', 'slb-library-diary-date', date));
            head.append(entryTitle('h3', entry), createReaderTools(entry));
            page.append(head, renderDetail(entry, 'memory'));
            journal.append(page);
        }
        body.append(journal);
        // The reading spread remains one/two actual pages, independently of
        // the number of entries displayed in the TOC.
        const pager = element(doc, 'nav', 'slb-library-diary-pager');
        pager.setAttribute('aria-label', uiText("일기 페이지 탐색"));
        const first = button(doc, '', '«', 'diary-first');
        const previous = button(doc, '', '‹', 'diary-prev');
        const next = button(doc, '', '›', 'diary-next');
        const last = button(doc, '', '»', 'diary-last');
        first.disabled = previous.disabled = diaryIndex === 0;
        next.disabled = last.disabled = diaryIndex + numberOfPages >= found.length;
        for (const [control, caption] of [
            [first, uiText("첫 일기 페이지")], [previous, uiText("이전 일기 페이지")],
            [next, uiText("다음 일기 페이지")], [last, uiText("마지막 일기 페이지")],
        ]) control.setAttribute('aria-label', caption);
        // The TOC stepper already displays the reading position. Keep only
        // the four navigation actions here for readers of long entries.
        pager.append(first, previous, next, last);
        body.append(pager);
    }
    function renderIndex(body, found, type) {
        // World reference retains a separate, paged TOC in the common scrollport.
        // Contacts use renderPeople and never share this layout.
        const chosen = found.find(item => String(item.uid) === selectedUid) || found[0];
        selectedUid = String(chosen.uid);
        const layout = element(doc, 'div', 'slb-library-index-layout');
        layout.classList.toggle('is-index-open', !worldTocCollapsed); // Toggle TOC without replacing the detail.
        const index = element(doc, 'nav', 'slb-library-index');
        index.id = 'slb-library-world-contents';
        const heading = inlineTocHeading('world', worldTocCollapsed);
        heading.append(entryStepper('world', found.indexOf(chosen), found.length));
        index.append(heading);
        index.setAttribute('aria-label', uiText("세계관 목차"));
        // Global reader search already searches titles, keys, and original content.
        // One TOC only; render five bounded entries, page via buttons (no horizontal scroll).
        const info = pageData(found.length, worldTocPage);
        const pageCount = info.pageCount;
        worldTocPage = info.page;
        for (const [position, entry] of found.slice(info.start, info.start + info.size).entries()) {
            const uid = String(entry.uid);
            const item = button(doc, 'slb-library-index-item', '', 'entry', uid);
            if (String(chosen.uid) === uid) item.classList.add('is-selected');
            const originalPosition = originalEntryNumber(entry);
            item.append(element(doc, 'span', 'slb-library-index-initial',
                String(originalPosition).padStart(2, '0')));
            item.append(element(doc, 'span', '', titleOf(entry)));
            index.append(item);
        }
        const pages = element(doc, 'div', 'slb-library-world-pages');
        const prev = button(doc, '', '‹', 'world-prev');
        prev.setAttribute('aria-label', uiText("이전 목차"));
        prev.setAttribute('title', uiText("이전 목차"));
        prev.disabled = worldTocPage <= 0;
        const next = button(doc, '', '›', 'world-next');
        next.setAttribute('aria-label', uiText("다음 목차"));
        next.setAttribute('title', uiText("다음 목차"));
        next.disabled = worldTocPage >= pageCount - 1;
        pages.setAttribute('aria-label', uiText("세계관 목차 페이지 · ") + found.length + uiText("개 항목"));
        pages.append(pageNavigation(prev, (worldTocPage + 1) + ' / ' + pageCount, next),
            pageOptions());
        index.append(pages);
        const paper = element(doc, 'div', 'slb-library-index-paper');
        // The TOC is the only list. Render exactly the selected lore; do not
        // append duplicate previews that turn an encyclopedia into a feed.
        paper.append(renderDetail(chosen, type));
        layout.append(index, paper);
        const frame = element(doc, 'div', 'slb-library-contents-frame');
        frame.append(layout);
        body.append(frame);
    }
    function renderPeople(body, found) {
        const selected = found.find(entry => String(entry.uid) === selectedUid);
        // Keep the real paged directory available alongside the selected
        // profile, instead of replacing it with a back-only detail screen.
        const directory = element(doc, 'div', 'slb-library-person-directory slb-library-paged-contents');
        directory.id = 'slb-library-people-toc';
        if (selected) {
            const heading = inlineTocHeading('people', peopleTocCollapsed);
            heading.append(entryStepper('people', found.indexOf(selected), found.length));
            directory.append(heading);
        }
        const contents = element(doc, 'div', 'slb-library-paged-list');
        contents.id = 'slb-library-people-contents';
        contents.hidden = Boolean(selected && peopleTocCollapsed);
        const names = element(doc, 'div', 'slb-library-people-list');
        const info = pageData(found.length, peoplePage);
        const pages = info.pageCount;
        peoplePage = info.page;
        for (const item of found.slice(info.start, info.start + info.size)) {
            const row = button(doc, 'slb-library-person-row' +
                (selected && String(selected.uid) === String(item.uid) ? ' is-selected' : ''),
                '', 'entry', String(item.uid));
            if (selected) row.setAttribute('aria-current', String(selected.uid) === String(item.uid) ? 'true' : 'false');
            row.append(element(doc, 'span', 'slb-library-person-initial', titleOf(item).slice(0, 1) || '•'),
                entryTitle('strong', item),
                element(doc, 'span', 'slb-library-person-chevron', '›'));
            if (!selected) row.append(element(doc, 'span', 'slb-library-card-excerpt', cardExcerpt(item)));
            names.append(row);
        }
        if (!found.length) names.append(element(doc, 'p', 'slb-library-empty', uiText("검색 결과가 없습니다.")));
        contents.append(names);
        const pager = element(doc, 'nav', 'slb-library-people-pages');
        pager.setAttribute('aria-label', uiText("인물록 페이지 · ") + found.length + uiText("개 항목"));
        const prev = button(doc, '', '‹', 'people-prev');
        prev.setAttribute('aria-label', uiText("이전 인물"));
        prev.setAttribute('title', uiText("이전 인물"));
        prev.disabled = peoplePage === 0;
        const next = button(doc, '', '›', 'people-next');
        next.setAttribute('aria-label', uiText("다음 인물"));
        next.setAttribute('title', uiText("다음 인물"));
        next.disabled = peoplePage >= pages - 1;
        pager.append(pageNavigation(prev, (peoplePage + 1) + ' / ' + pages, next),
            pageOptions());
        contents.append(pager);
        directory.append(contents);
        if (selected) {
            const layout = element(doc, 'div', 'slb-library-people-detail-layout');
            layout.classList.toggle('is-people-toc-open', !peopleTocCollapsed);
            const detailPage = element(doc, 'div', 'slb-library-person-profile');
            detailPage.append(renderDetail(selected, 'people'));
            layout.append(directory, detailPage);
            body.append(layout);
        } else body.append(directory);
    }
    function displayedEntryContent(entry, format, info) {
        return format === 'source'
            ? (String(entry.content || '') || uiText("원문이 비어 있습니다."))
            : (String(info.text || '') || (!String(entry.content || '').trim() && (info.title || info.key || info.keysecondary)
                ? uiText("본문이 비어 있습니다.") : uiText("저장된 번역본이 없습니다. 수정 버튼으로 번역문을 작성할 수 있습니다.")));
    }
    function readView(entry, info) {
        if (bookReadView === 'source') return 'source';
        return (info || translationFor(currentBook, entry, { titleOnly: true }))?.text ? 'translated' : 'source';
    }
    function cardExcerpt(entry) {
        const info = translationFor(currentBook, entry, { titleOnly: true }) || {};
        const text = readView(entry, info) === 'translated' ? info.text : entry.content;
        return libraryExcerpt(text);
    }
    function contentText(entry, format, { timeline = false } = {}) {
        const info = translationFor(currentBook, entry) || {};
        const translated = String(info.text || '');
        const section = element(doc, 'section', 'slb-library-reading');
        section.dataset.readView = format;
        const pair = info.pair || { sourceLanguage: 'English', translationLanguage: 'Korean' };
        const language = format === 'source' ? pair.sourceLanguage : pair.translationLanguage;
        let lang = language;
        try { lang = loreLanguageName(language); } catch { /* Legacy display value. */ }
        const hasTranslation = translated || (!String(entry.content || '').trim() && (info.title || info.key || info.keysecondary));
        const languageMark = element(doc, 'small', 'slb-library-language-mark', format === 'source'
            ? uiText("원문 · ") + lang : hasTranslation ? uiText("번역 · ") + lang : uiText("번역 없음"));
        if (!timeline) section.append(languageMark);
        const prose = element(doc, 'div', 'slb-library-prose');
        const displayed = displayedEntryContent(entry, format, info);
        const content = timeline ? memoryTimelinePreview(displayed, entry.comment).body : displayed;
        if (typeof renderReadMarkdown === 'function') {
            try {
                renderReadMarkdown(prose, content);
                prose.classList.add('is-markdown');
            } catch {
                // The optional presentation renderer cannot block original lore reading.
                prose.textContent = content;
            }
        } else prose.textContent = content;
        if (/["“]/u.test(content)) highlightLibraryDialogue(prose);
        section.append(prose);
        if (timeline) section.append(languageMark);
        if (format === 'translated' && info.stale) section.append(element(doc, 'small', 'slb-library-stale', uiText("원문 변경 이전에 저장된 번역입니다. 필요한 경우 다시 번역하세요.")));
        return section;
    }
    function createReaderMenu(entry, imagePath = safeLibraryImagePath(getEntryImage(currentBook, entry))) {
        const uid = String(entry.uid);
        const record = translationFor(currentBook, entry) || {};
        const menu = element(doc, 'div', 'slb-library-tools-popover');
        menu.hidden = true;
        menu.setAttribute('role', 'group');
        menu.setAttribute('aria-label', uiText("기록 추가 기능"));
        menu.append(button(doc, '', uiText("수정"), 'edit', uid));
        if (saveLoreSettings && !isArchivedLore(entry)) menu.append(button(doc, '', uiText("발동 설정"), 'lore-settings', uid));
        if (!record.text?.trim() && String(entry.content || '').trim())
            menu.append(button(doc, '', uiText("번역문 직접 작성"), 'edit-translation', uid));
        menu.append(button(doc, '', uiText("AI 번역"), 'translate', uid));
        menu.append(button(doc, '', uiText("로어북 바로가기"), 'advanced', uid));
        const imageControls = element(doc, 'div', 'slb-library-entry-image-controls');
        const fileInput = element(doc, 'input', 'slb-library-image-file');
        fileInput.type = 'file';
        fileInput.accept = 'image/png,image/jpeg,image/webp,image/gif';
        fileInput.dataset.uid = uid;
        fileInput.hidden = true;
        fileInput.setAttribute('aria-label', uiText("로어 이미지 파일 선택"));
        imageControls.append(fileInput, button(doc, 'slb-library-image-pick',
            imagePath ? uiText("이미지 교체") : uiText("참고 이미지 추가"), 'image-pick', uid));
        if (imagePath) imageControls.append(button(doc, 'slb-library-image-remove', uiText("이미지 삭제"), 'image-remove', uid));
        menu.append(imageControls);
        if (deleteEntry) menu.append(button(doc, 'slb-library-delete-entry', uiText("항목 삭제"), 'delete-entry', uid));
        return menu;
    }
    function createReaderTools(entry, { lazy = false, imagePath } = {}) {
        const uid = String(entry.uid);
        const tools = element(doc, 'div', 'slb-library-reader-tools');
        const more = button(doc, 'slb-library-more-tools', '', 'more-tools', uid);
        more.append(faIcon(doc, 'ellipsis'));
        more.setAttribute('aria-label', uiText("기록 추가 기능"));
        more.setAttribute('title', uiText("수정 · 번역 · 이미지 등 추가 기능"));
        more.setAttribute('aria-haspopup', 'true');
        more.setAttribute('aria-expanded', 'false');
        tools.append(more);
        if (!lazy) tools.append(createReaderMenu(entry, imagePath));
        return tools;
    }
    let entryTokenWork = Promise.resolve();
    function renderEntryMetadata(entry) {
        const meta = element(doc, 'small', 'slb-library-entry-meta');
        const token = element(doc, 'span', 'slb-library-entry-token-count', uiText("토큰") + ' —');
        token.title = uiText("원문 토큰");
        meta.append(token, ' · UID ' + String(entry.uid));
        const book = currentBook, version = loadVersion, content = entry.content;
        const stillCurrent = () => meta.isConnected && currentReaderOperation(book, version)
            && findBookEntry(currentData, entry.uid)?.content === content;
        // Yield before each request. Collapsed previews and detached pages
        // never count tokens; a single worker avoids flooding remote tokenizers.
        entryTokenWork = entryTokenWork.then(async () => {
            if (!stillCurrent()) return;
            await new Promise(resolve => setTimeout(resolve, 0));
            if (!stillCurrent()) return;
            try {
                const count = await getEntryTokenCount(book, entry);
                if (stillCurrent() && Number.isFinite(count) && count >= 0)
                    token.textContent = uiText("토큰") + ' ' + count.toLocaleString();
            } catch { /* A missing count must not interrupt reading. */ }
        });
        return meta;
    }
    function renderDetail(entry, type, { timeline = false } = {}) {
        const uid = String(entry.uid);
        const article = element(doc, 'article', 'slb-library-detail slb-library-detail-' + type);
        article.dataset.uid = uid;
        const imagePath = safeLibraryImagePath(getEntryImage(currentBook, entry));
        let header = null;
        if (type !== 'memory') {
            header = element(doc, 'header', 'slb-library-detail-head');
            header.append(entryTitle('h3', entry));
            if (type === 'people' && !imagePath) header.prepend(element(doc, 'span', 'slb-library-avatar', (titleOf(entry).trim()[0] || '?').toUpperCase()));
            header.append(createReaderTools(entry, { imagePath }));
            article.append(header);
        }
        const record = translationFor(currentBook, entry) || {};
        const view = readView(entry, record);
        // The saved picture is user metadata; render only when the detail is open.
        let trailingImage = null;
        if (imagePath) {
            const frame = element(doc, 'figure', 'slb-library-entry-image' + (type === 'people' ? ' slb-library-profile-photo' : ''));
            const img = element(doc, 'img', 'slb-library-entry-image-element');
            img.src = imagePath;
            img.alt = uiText("로어 참고 이미지");
            img.setAttribute('loading', 'lazy');
            img.setAttribute('decoding', 'async');
            frame.append(img);
            if (timeline) trailingImage = frame;
            else article.append(frame);
        }
        const pages = element(doc, 'div', 'slb-library-pages');
        pages.append(contentText(entry, view, { timeline }));
        article.append(pages);
        if (trailingImage) article.append(trailingImage);
        // The v72 design's keyword chips reuse real ST key strings only.
        // Bound the visible chip count/length for huge lorebooks and regex keys.
        const originalKeys = field => Array.isArray(entry[field]) ? entry[field] : [];
        // Display-only metadata; never substitute translated activation keys
        // into ST's original entry. Keep each field's translated list intact.
        const keys = ['key', 'keysecondary'].flatMap(field => {
            const originals = originalKeys(field);
            if (view !== 'translated' || !record[field]) return originals;
            const translated = record[field].split(/,\s*/);
            // A comma inside an original regex/key is not an item boundary.
            return translated.length === originals.length ? translated : [record[field]];
        });
        const visibleKeys = [...new Set(keys.filter(key => typeof key === 'string')
            .map(key => key.trim()).filter(Boolean))].slice(0, 6);
        if (visibleKeys.length) {
            const chips = element(doc, 'div', 'slb-library-entry-keywords');
            chips.setAttribute('aria-label', uiText("이 로어의 키워드"));
            for (const key of visibleKeys) {
                const chip = element(doc, 'span', 'slb-library-keyword-chip', key.slice(0, 32));
                if (key.length > 32) chip.title = key;
                chips.append(chip);
            }
            article.append(chips);
        }
        if (edit && edit.uid === uid && edit.field !== 'title') {
            const editor = element(doc, 'section', 'slb-library-edit-panel');
            const input = element(doc, 'textarea', 'slb-library-editor-text');
            input.rows = 10;
            input.value = edit.textarea?.value ?? edit.initial;
            input.setAttribute('aria-label', edit.kind === 'source' ? uiText("원문 수정") : uiText("번역 수정"));
            editor.append(input);
            const actions = element(doc, 'div', 'slb-library-edit-actions');
            if (reviseDraft) actions.append(button(doc, '', uiText("AI 수정"), 'revise-draft', uid));
            actions.append(button(doc, 'slb-library-save', uiText("저장"), 'save-edit', uid), button(doc, '', uiText("취소"), 'cancel-edit', uid));
            editor.append(actions);
            article.append(editor);
            edit.textarea = input;
        }
        if (getEntryTokenCount) article.append(renderEntryMetadata(entry));
        return article;
    }
    function currentReaderOperation(book, version) {
        return isOpen() && loadVersion === version && currentBook === book;
    }
    function requestOpenTranslation(uid) {
        if (!autoTranslateOne || uid == null || !isOpen() || minimized || edit || saving || coverEditor?.loreSettings || !currentData) return;
        const key = String(uid);
        if (bookReadView === 'source') return;
        const entry = entries.find(item => String(item.uid) === key);
        if (!entry) return;
        const book = currentBook, version = loadVersion;
        if (autoOpenRunning?.book === book && autoOpenRunning.uid === key && autoOpenRunning.version === version) return;
        autoOpenPending = {book, uid:key, version, entry};
        if (!autoOpenRunning) void drainOpenTranslation();
    }
    function requestCurrentReadingTranslation() {
        if (getType(currentBook) === 'memory') {
            if (memoryView === 'timeline') return;
            requestOpenTranslation(filtered()[diaryIndex]?.uid);
        } else if (selectedUid != null) requestOpenTranslation(selectedUid);
    }
    async function drainOpenTranslation() {
        if (autoOpenRunning || !autoOpenPending) return;
        const task = autoOpenPending;
        autoOpenPending = null;
        const {book, uid, version, entry} = task;
        const stillCurrent = () => currentReaderOperation(book, version) && !minimized && !edit && !saving
            && bookReadView !== 'source'
            && (getType(book) === 'memory' ? String(filtered()[diaryIndex]?.uid) === uid : selectedUid === uid);
        if (!stillCurrent()) return;
        autoOpenRunning = task;
        let finish;
        task.done = new Promise(resolve => { finish = resolve; });
        try {
            const allowSave = () => !(currentReaderOperation(book, version) && edit?.uid === uid);
            const changed = await autoTranslateOne(book, entry, {stillCurrent, allowSave});
            if (!changed || !currentReaderOperation(book, version)) return;
            invalidateTranslationSearch(book);
            // The user may have moved or started editing while the AI answered.
            // Keep the saved result, but do not replace a draft or another page.
            if (minimized || edit || saving || coverEditor?.loreSettings) { pendingTranslationRefresh = book; return; }
            if (!stillCurrent()) return;
            if (getType(book) === 'memory' && memoryView === 'timeline') {
                replaceEntryDetail(uid);
                const record = [...overlay.querySelectorAll('.slb-library-memory-record')].find(node=>node.dataset.uid===uid);
                if (record) refreshTimelineSummary(record, entry);
            } else renderBook({remember:false});
        } catch (error) {
            if (stillCurrent()) notifyStatus(uiText("AI 번역 실패: ") + uiText(String(error.message || error)), 'error');
        } finally {
            autoOpenRunning = null;
            finish();
            if (autoOpenPending) void drainOpenTranslation();
        }
    }
    function renderSavedEntry(uid, renderPage = false) {
        if (minimized) pendingTranslationRefresh = currentBook;
        else if (renderPage) renderBook();
        else replaceEntryDetail(uid);
    }
    function replaceEntryDetail(uid, current = [...(overlay?.querySelectorAll('.slb-library-detail') || [])]
            .find(node => node.dataset.uid === String(uid)), entry = entries.find(item => String(item.uid) === String(uid))) {
        if (current && entry) {
            const focusAction = current.contains(doc.activeElement) ? doc.activeElement.dataset.action : null;
            const replacement = renderDetail(entry, getType(currentBook) || 'general', {
                timeline: Boolean(current.closest('.slb-library-memory-expanded')),
            });
            current.replaceWith(replacement);
            if (activeToolsUid === String(uid)) closeReaderTools();
            const anchorIndex = readingNodes.indexOf(current);
            if (anchorIndex >= 0) readingNodes[anchorIndex] = replacement;
            if (focusAction) [...replacement.querySelectorAll('[data-action]')]
                .find(node => node.dataset.action === focusAction)?.focus({ preventScroll: true });
        }
    }
    function pickEntryImage(uid) {
        if (saving || confirmation) return;
        const input = [...(overlay?.querySelectorAll('.slb-library-image-file') || [])]
            .find(node => node.dataset.uid === String(uid));
        input?.click();
    }
    async function saveEntryImage(uid, file) {
        if (saving || confirmation || !currentBook || !isOpen()) return;
        const entry = entries.find(item => String(item.uid) === String(uid));
        if (!file || !entry) return;
        const book = currentBook;
        const version = loadVersion;
        saving = true;
        notifyStatus(uiText("이미지를 저장하는 중입니다."));
        try {
            await uploadEntryImage(book, entry, file);
            if (!currentReaderOperation(book, version)) return;
            closeReaderTools();
            renderSavedEntry(uid);
            if (!minimized) syncListThumbnails(overlay, String(uid));
            notifyStatus(uiText("이미지가 연결되었습니다."), 'success');
        } catch (error) {
            if (!currentReaderOperation(book, version)) return;
            notifyStatus(uiText("이미지 저장 실패: ") + uiText(String(error?.message || error)), 'error');
        } finally {
            if (currentReaderOperation(book, version)) {
                saving = false;
                queuePendingExternalWorldUpdate();
            }
        }
    }
    async function clearEntryImage(uid) {
        if (saving || !currentBook || !isOpen()) return;
        const entry = entries.find(item => String(item.uid) === String(uid));
        if (!entry || !safeLibraryImagePath(getEntryImage(currentBook, entry))) return;
        const book = currentBook;
        const version = loadVersion;
        if (!await confirmInside(uiText("이 로어의 이미지 파일을 삭제하시겠습니까?"), uiText("이미지 삭제"))) return;
        if (!currentReaderOperation(book, version) || saving) return;
        saving = true;
        try {
            await removeEntryImage(book, entry);
            if (!currentReaderOperation(book, version)) return;
            closeReaderTools();
            renderSavedEntry(uid);
            if (!minimized) syncListThumbnails(overlay, String(uid));
            notifyStatus(uiText("이미지가 삭제되었습니다."), 'success');
        } catch (error) {
            if (!currentReaderOperation(book, version)) return;
            notifyStatus(uiText("이미지 삭제 실패: ") + uiText(String(error?.message || error)), 'error');
        } finally {
            if (currentReaderOperation(book, version)) {
                saving = false;
                queuePendingExternalWorldUpdate();
            }
        }
    }
    async function removeLoreEntry(uid) {
        if (!deleteEntry || saving || !isOpen()) return;
        const decision = discardOrStay({ allowTags: true });
        if (decision !== true && !await decision) return;
        const entry = entries.find(item => String(item.uid) === String(uid));
        if (!entry) return;
        const book = currentBook, version = loadVersion;
        if (!await confirmInside(uiText("이 로어북 항목의 원문과 번역 기록을 함께 삭제하시겠습니까?"), uiText("항목 삭제"))) return;
        if (!currentReaderOperation(book, version) || saving) return;
        resetEdit();
        saving = true;
        try {
            const pending = autoOpenRunning;
            if (pending?.book === book && pending.uid === String(uid)) await pending.done;
            if (!currentReaderOperation(book, version)) return;
            const fresh = await deleteEntry(book, entry);
            if (!currentReaderOperation(book, version)) return;
            invalidateTranslationSearch(book);
            if (fresh?.entries) pendingExternalWorldUpdate = { book, data: fresh };
        } catch (error) {
            if (currentReaderOperation(book, version)) {
                renderBook({ remember: false });
                notifyStatus(uiText("삭제 실패: ") + uiText(String(error?.message || error)), 'error');
            }
        } finally {
            if (currentReaderOperation(book, version)) {
                saving = false;
                queuePendingExternalWorldUpdate();
            }
        }
    }
    async function showEntry(uid) {
        const decision = discardOrStay({ allowTags: true });
        if (decision !== true && !await decision) return;
        resetEdit();
        closeReaderTools();
        selectedUid = String(uid);
        if (['people','world','general'].includes(getType(currentBook))) {
            const position = filtered().findIndex(entry => String(entry.uid) === String(uid));
            if (position >= 0) {
                const page = Math.floor(position / libraryPageSize());
                if (getType(currentBook) === 'people') peoplePage = page;
                else if (getType(currentBook) === 'world') worldTocPage = page;
                else catalogPage = page;
            }
        }
        renderBook();
        requestOpenTranslation(uid);
        const selected = overlay?.querySelector('.slb-library-detail[data-uid="' + String(uid).replace(/[^a-zA-Z0-9_-]/g, '') + '"]');
        if (getType(currentBook) === 'general') scrollCatalogReading();
        else if (selected) {
            const anchor = getType(currentBook) === 'world' ? selected.querySelector('.slb-library-detail-head') || selected : selected;
            anchor.scrollIntoView?.({ block: 'nearest', behavior: 'auto' });
        }
    }
    async function showTitleEdit(uid) {
        if (!saveTitle) return;
        const decision = discardOrStay({ allowTags: true });
        if (decision !== true && !await decision) return;
        const entry = entries.find(item => String(item.uid) === String(uid));
        if (!entry) return;
        const previous = edit;
        const info = translationFor(currentBook, entry) || {};
        // A title-only translation can be displayed with an untranslated body.
        const kind = bookReadView === 'translated' && info.title?.trim() ? 'translated' : 'source';
        edit = { uid: String(uid), field: 'title', kind,
            initial: kind === 'source' ? String(entry.comment ?? '') : String(info.title ?? ''), textarea: null };
        if (previous && (previous.uid !== edit.uid || previous.field !== 'title')) replaceEditSurface(previous.uid, previous.field);
        replaceTitleHeading(uid);
        edit.textarea?.focus();
        edit.textarea?.select?.();
    }
    async function showEdit(uid, requestedKind = null) {
        const decision = discardOrStay({ allowTags: true });
        if (decision !== true && !await decision) return;
        const entry = entries.find(item => String(item.uid) === String(uid));
        if (!entry) return;
        if (getType(currentBook) === 'memory' && memoryView === 'timeline') {
            const record = [...overlay.querySelectorAll('.slb-library-memory-record')].find(node => node.dataset.uid === String(uid));
            const full = record?.querySelector('.slb-library-memory-expanded');
            if (full?.hidden && !toggleTimelineRecord(record.querySelector('[data-action="memory-toggle-full"]'), true, false)) return;
        }
        const previousEdit = edit;
        const current = translationFor(currentBook, entry) || {};
        // If there is no saved translation the reader displays the source.
        // Therefore the single Edit action must never write a phantom
        // translated record while showing source text.
        const kind = requestedKind || readView(entry, current);
        edit = {
            uid: String(uid),
            kind,
            initial: kind === 'source' ? String(entry.content || '') : String(current.text || ''),
            textarea: null,
        };
        if (getType(currentBook) !== 'memory') selectedUid = String(uid);
        if (previousEdit && (previousEdit.uid !== String(uid) || previousEdit.field === 'title')) replaceEditSurface(previousEdit.uid, previousEdit.field);
        replaceEntryDetail(uid);
        edit.textarea?.focus();
    }
    async function runDraftRevision(uid, fromPointer = false) {
        if (!reviseDraft || !edit || edit.field === 'title' || edit.uid !== String(uid) || saving || !isOpen() || minimized) return;
        const active = edit, field = active.textarea;
        if (!field || !field.value.trim()) return;
        const text = field.value, book = currentBook, version = loadVersion;
        const pendingWorld = pendingExternalWorldUpdate, pendingTranslation = pendingTranslationRefresh;
        const selection = (fromPointer && active.revisionSelection) || { start: field.selectionStart, end: field.selectionEnd };
        active.revisionSelection = null;
        const stillCurrent = () => currentReaderOperation(book, version) && !minimized
            && edit === active && active.textarea === field && field.isConnected && field.value === text
            && pendingExternalWorldUpdate === pendingWorld && pendingTranslationRefresh === pendingTranslation;
        saving = true;
        field.disabled = true;
        try {
            const revised = await reviseDraft({
                text, start: selection.start, end: selection.end,
                kind: active.kind === 'source' ? 'source' : 'translation',
                stillCurrent, onStart: () => notifyStatus(uiText("AI 수정 중…"), 'progress'),
            });
            if (!revised || !stillCurrent()) return;
            // Only update the draft. The user's existing Save action remains
            // the sole write path, including directional auto-translation.
            field.value = revised.text;
            field.setSelectionRange(revised.start, revised.end);
        } catch (error) {
            if (stillCurrent()) notifyStatus(uiText("오류 상세: {0}", uiText(String(error.message || error))), 'error');
        } finally {
            field.disabled = false;
            if (currentReaderOperation(book, version)) {
                saving = false;
                queuePendingExternalWorldUpdate();
            }
        }
    }
    async function saveEdit() {
        if (!edit || saving || !isOpen()) return;
        const active = edit;
        const next = active.textarea?.value;
        const entry = entries.find(item => String(item.uid) === active.uid);
        if (!entry || typeof next !== 'string') return;
        if (next === active.initial) {
            resetEdit();
            replaceEditSurface(active.uid, active.field);
            return;
        }
        const book = currentBook;
        const version = loadVersion;
        saving = true;
        active.textarea.disabled = true;
        notifyStatus(uiText("저장 중…"));
        try {
            // An explicit edit wins over any already-issued auto translation.
            // Wait for its existing per-entry guard to release, without
            // adding another request, timer, or losing the user's draft.
            const pending = autoOpenRunning;
            if (pending?.book === book && pending.uid === active.uid) await pending.done;
            if (!currentReaderOperation(book, version) || edit !== active) return;
            const fresh = active.field === 'title'
                ? await saveTitle(book, entry, active.kind, next, active.initial)
                : active.kind === 'source'
                    ? await saveContent(book, active.uid, active.initial, next)
                    : await saveTranslation(book, entry, next, active.initial);
            if (!currentReaderOperation(book, version)) return;
            invalidateTranslationSearch(book);
            if (fresh?.entries) {
                // Both directions can update the original. Reuse the existing
                // coalesced update path and patch the changed entry once.
                pendingExternalWorldUpdate ??= { book, data: fresh };
                resetEdit();
                if (active.field === 'title') replaceTitleHeading(active.uid);
                notifyStatus(uiText("저장 완료 · 원본 로어북/번역 파일에 반영되었습니다."), 'success');
                return;
            }
            if (active.field === 'title') {
                resetEdit();
                renderBook({ remember: false });
                return;
            }
            if (active.kind === 'source') {
                entry.content = next;
                buildSearchIndex();
            }
            resetEdit();
            renderSavedEntry(active.uid, active.kind === 'source' || Boolean(query.trim()));
            notifyStatus(uiText("저장 완료 · 원본 로어북/번역 파일에 반영되었습니다."), 'success');
        } catch (error) {
            if (!currentReaderOperation(book, version)) return;
            active.textarea.disabled = false;
            notifyStatus(uiText("저장 실패: ") + uiText(String(error.message || error)), 'error');
        } finally {
            if (currentReaderOperation(book, version)) {
                saving = false;
                queuePendingExternalWorldUpdate();
            }
        }
    }
    async function runTranslate(uid, { missingOnly = false, confirmed = false } = {}) {
        if (saving) return;
        if (autoOpenRunning?.book === currentBook && autoOpenRunning.uid === String(uid)) return;
        const decision = confirmed || discardOrStay({ allowTags: true });
        if (decision !== true && !await decision) return;
        const entry = entries.find(item => String(item.uid) === String(uid));
        if (!entry || ![entry.content, entry.comment, ...(Array.isArray(entry.key) ? entry.key : [entry.key]),
            ...(Array.isArray(entry.keysecondary) ? entry.keysecondary : [entry.keysecondary])].some(value => String(value ?? '').trim())) {
            notifyStatus(uiText("번역할 원문이 없습니다."), 'warning');
            return;
        }
        const previousEditUid = edit?.uid;
        resetEdit();
        if (previousEditUid) replaceEntryDetail(previousEditUid);
        const book = currentBook;
        const version = loadVersion;
        saving = true;
        notifyStatus(uiText("AI 번역 중…"), 'progress');
        try {
            const beforeTitle = titleOf(entry);
            await translateOne(book, entry, { missingOnly });
            if (!currentReaderOperation(book, version)) return;
            invalidateTranslationSearch(book);
            renderSavedEntry(uid, Boolean(query.trim()) || beforeTitle !== titleOf(entry));
            notifyStatus(uiText("AI 번역이 저장되었습니다."), 'success');
        } catch (error) {
            if (!currentReaderOperation(book, version)) return;
            notifyStatus(uiText("AI 번역 실패: ") + uiText(String(error.message || error)), 'error');
        } finally {
            if (currentReaderOperation(book, version)) {
                saving = false;
                queuePendingExternalWorldUpdate();
            }
        }
    }
    async function runGlobalSearch() {
        if (!isOpen() || currentBook) return;
        const body = overlay.querySelector('.slb-library-body');
        const input = body.querySelector('#slb-library-shelf-search');
        const needle = input?.value.toLocaleLowerCase().trim();
        if (!input) return;
        shelfQuery = input.value;
        ++externalOpenSerial;
        if (!needle) { returnToShelf(); return; }
        clearGlobalSearch();
        const serial = globalSearchSerial;
        globalSearchOpen = true;
        globalSearchRunning = true;
        const panel = element(doc, 'section', 'slb-library-global-panel');
        const heading = element(doc, 'div', 'slb-library-global-heading');
        heading.append(element(doc, 'strong', '', uiText("검색 결과")),
            button(doc, 'slb-library-search-action', uiText("서가로 돌아가기"), 'return-to-shelf'));
        const results = element(doc, 'div', 'slb-library-global-results');
        results.setAttribute('aria-live', 'polite');
        panel.append(heading, results);
        body.append(panel);
        body.classList.add('is-global-search');
        const screen = overlay.querySelector('.slb-library-screen-scroll') || body;
        screen.scrollTop = 0;
        const alive = () => isOpen() && !minimized && globalSearchOpen && serial === globalSearchSerial && results.isConnected;
        results.replaceChildren(element(doc, 'p', '', uiText("검색 중…")));
        const names = pendingBookChange ? bookNames.filter(book => book !== pendingBookChange.book && book !== pendingBookChange.next) : bookNames;
        const bookMatches = names.filter(book => book.toLocaleLowerCase().includes(needle));
        const matches = [];
        let failed = 0;
        let translationFailed = 0;
        const limit = 100;
        // Read on submit only. ST caches original books, and ensureBook caches
        // the translation files; no separate persistent corpus or polling.
        let existence;
        for (const [index, book] of names.entries()) {
            if (!alive()) return;
            if (probeTranslationFiles && index % 12 === 0) {
                // The host verifies an array of paths in one request. Keep
                // original reads sequential and stop between books on close.
                try { existence = await probeTranslationFiles(names.slice(index, index + 12)); }
                catch { existence = null; } // Older hosts retain the per-file verification path.
                if (!alive()) return;
            }
            try {
                const [source, translated] = await Promise.allSettled([loadBook(book), loadTranslations(book, existence?.get(book))]);
                if (!alive()) return;
                if (source.status !== 'fulfilled' || !source.value?.entries) { failed++; continue; }
                if (translated.status !== 'fulfilled' || translated.value === false) translationFailed++;
                for (const entry of Object.values(source.value.entries)) {
                    if (!entry || !/^\d+$/.test(String(entry.uid))) continue;
                    const translation = searchTranslationFor?.(book, entry);
                    if (searchableFields(entry, translation).includes(needle)) {
                        const title = translation?.title || translation?.fields?.comment?.text || entry.comment || uiText("항목 #") + entry.uid;
                        matches.push({ book, uid: String(entry.uid), title });
                    }
                    if (matches.length >= limit) break;
                }
            } catch { failed++; }
            if (matches.length >= limit) break;
        }
        if (!alive()) return;
        globalSearchRunning = false;
        results.replaceChildren(element(doc, 'p', '', uiText("책 ") + bookMatches.length + uiText("권 · ") +
            (matches.length >= limit ? uiText("처음 ") : '') + uiText("항목 ") + matches.length + uiText("개") +
            (failed ? uiText(" · 읽지 못한 책 ") + failed + uiText("권") : '') +
            (translationFailed ? uiText(" · 번역 기록 읽기 실패 ") + translationFailed + uiText("권") : '')));
        for (const book of bookMatches.slice(0, limit)) {
            const row = button(doc, 'slb-library-global-result', '', 'select-book');
            row.dataset.book = book;
            row.append(element(doc, 'strong', '', book), element(doc, 'small', '', uiText("책 이름")));
            results.append(row);
        }
        for (const match of matches) {
            const row = button(doc, 'slb-library-global-result', '', 'global-result', match.uid);
            row.dataset.book = match.book;
            row.append(element(doc, 'strong', '', match.title), element(doc, 'small', '', match.book));
            results.append(row);
        }
    }
    async function onClick(event) {
        const target = event.target.closest?.('[data-action]');
        if (!target || !overlay?.contains(target)) return;
        const action = target.dataset.action, uid = target.dataset.uid;
        if (confirmation || (bookManagementSaving && !pendingBookChange) || (coverEditor && !coverEditor.backdrop.contains(target))) return;
        if (['edit', 'edit-title', 'edit-translation', 'translate', 'advanced', 'delete-entry'].includes(action)) closeReaderTools();
        if (action === 'quick-guide') { void openGuide(); return; }
        if (action === 'injection' || action === 'set-injection') {
            event.preventDefault();
            event.stopPropagation();
            if (action === 'injection') toggleInjectionPicker(target, uid);
            else void changeInjection(target.dataset.mode);
            return;
        }
        if (action === 'page-jump') openPageJump(target);
        else if (action === 'minimize') setMinimized(true);
        else if (action === 'restore') {
            // A drag of the collapsed launcher is not a request to reopen.
            if (ignoreMinimizedClick && event.detail !== 0) ignoreMinimizedClick = false;
            else setMinimized(false);
        }
        else if (action === 'settings') setSettingsOpen(!settingsOpen);
        else if (action === 'return-to-shelf') returnToShelf();
        else if (action === 'global-result') {
            ++globalSearchSerial;
            void openEntry(target.dataset.book, uid, { keepMinimized: true }).then(opened => {
                if (!opened && globalSearchOpen) notifyStatus(uiText("검색 결과의 로어를 열지 못했습니다."), 'warning');
            });
        } else if (action === 'resume-reading') {
            setSettingsOpen(false);
            const anchor = recent;
            if (anchor) void openEntry(anchor.book, anchor.uid, { anchor, keepMinimized: true }).then(opened => {
                if (!opened && isOpen() && !currentBook && (!recent || recent === anchor))
                    notifyStatus(uiText("마지막으로 읽은 항목을 찾지 못했습니다."), 'warning');
            });
        } else if (action === 'heading-favorite') {
            if (saving || !currentBook || getFavoritesEnabled() === false) return;
            const book = currentBook;
            const next = new Set(favorites);
            if (next.has(book)) next.delete(book); else next.add(book);
            saving = true;
            try {
                await setFavorites([...next]);
                favorites = next;
                if (!isOpen() || currentBook !== book) return;
                const star = overlay.querySelector('[data-action="heading-favorite"]');
                star.setAttribute('aria-pressed', String(favorites.has(book)));
            } catch (error) { notifyStatus(uiText("즐겨찾기 저장 실패: ") + uiText(String(error?.message || error)), 'error'); }
            finally { saving = false; queuePendingExternalWorldUpdate(); }
        }
        else if (['memory-toc-toggle', 'world-toc-toggle', 'people-toc-toggle'].includes(action)) {
            const isMemory = action === 'memory-toc-toggle';
            const isWorld = action === 'world-toc-toggle';
            if (isMemory) memoryTocCollapsed = !memoryTocCollapsed;
            else if (isWorld) worldTocCollapsed = !worldTocCollapsed;
            else peopleTocCollapsed = !peopleTocCollapsed;
            const collapsed = isMemory ? memoryTocCollapsed
                : isWorld ? worldTocCollapsed : peopleTocCollapsed;
            if (isMemory) {
                const contents = overlay.querySelector('#slb-library-memory-contents');
                if (contents) contents.hidden = collapsed;
            } else if (isWorld) {
                overlay.querySelector('.slb-library-index-layout')
                    ?.classList.toggle('is-index-open', !collapsed);
            } else {
                // Only hide the directory contents, not its inline header.
                // The actual profile/editor remains mounted without rerender.
                const contents = overlay.querySelector('#slb-library-people-contents');
                if (contents) contents.hidden = collapsed;
                overlay.querySelector('.slb-library-people-detail-layout')
                    ?.classList.toggle('is-people-toc-open', !collapsed);
            }
            target.querySelector('.slb-library-toc-chevron').textContent = collapsed ? '▾' : '▴';
            target.setAttribute('aria-label', collapsed ? uiText("목차 펼치기") : uiText("목차 접기"));
            target.setAttribute('aria-expanded', String(!collapsed));
        }
        else if (action === 'reader-entry-prev' || action === 'reader-entry-next') {
            const type = target.dataset.readerType;
            if ((getType(currentBook) || 'general') !== type) return;
            const direction = action === 'reader-entry-prev' ? -1 : 1;
            if (type === 'general') { await shiftCatalog(direction); return; }
            const found = filtered();
            const step = type === 'memory' ? diaryStep() : 1;
            const current = type === 'memory' ? diaryIndex : found.findIndex(entry => String(entry.uid) === selectedUid);
            if (current < 0 || !found.length) return;
            const limit = type === 'memory' ? Math.floor((found.length - 1) / step) * step : found.length - 1;
            const next = Math.max(0, Math.min(current + direction * step, limit));
            if (next === current) return;
            const decision = discardOrStay({ allowTags: true });
            if (decision !== true && !await decision) return;
            resetEdit();
            closeReaderTools();
            if (type === 'memory') {
                diaryIndex = next;
                diaryTocPage = Math.floor(next / libraryPageSize());
            } else {
                selectedUid = String(found[next].uid);
                if (type === 'world') worldTocPage = Math.floor(next / libraryPageSize());
                else peoplePage = Math.floor(next / libraryPageSize());
            }
            renderBook();
            resetReaderScroll();
            if (type === 'memory') requestCurrentReadingTranslation();
            else requestOpenTranslation(selectedUid);
        }
        else if (action === 'shelf-scope') {
            if (target.dataset.filter === 'favorites') {
                if (getFavoritesEnabled() === false) return;
                if (!shelfFavorites) shelfScope ||= allBooks ? 'all' : 'linked';
                shelfFavorites = !shelfFavorites;
            } else {
                shelfScope = target.dataset.filter;
                shelfFavorites = false;
            }
            shelfRows = [1, 2, 3].includes(Number(getShelfRows())) ? Number(getShelfRows()) : 3;
            bookList({ resetShelfScroll: true });
        }
        else if (action === 'shelf-search-toggle') void runGlobalSearch();
        else if (action === 'reader-search-toggle') void submitReaderSearch();
        else if (action === 'more-tools') toggleReaderTools(uid, target);
        else if (action === 'book-tag-suggest') toggleBookTagSuggestion(target.dataset.tag);
        else if (action === 'manage-tags' && !tagSaving) {
            tagManaging = !tagManaging;
            tagPanelExpanded = true;
            overlay.querySelector('.slb-library-book-meta')?.replaceWith(renderBookTagPanel());
        }
        else if (action === 'delete-global-tag') void removeGlobalTag(target.dataset.tag);
        else if (action === 'book-rename') openBookRename(target.dataset.book);
        else if (action === 'book-delete') void removeBookFromShelf(target.dataset.book);
        else if (action === 'cover-config') openCoverEditor(target.dataset.book);
        else if (action === 'cover-cancel') dismissCoverEditor();
        else if (action === 'cover-save') void commitCover(false);
        else if (action === 'cover-reset') void commitCover(true);
        else if (action === 'close') close();
        else if (action === 'books') returnToShelf();
        else if (action === 'shelf-type') {
            shelfType = target.dataset.filter || 'all';
            shelfRows = [1, 2, 3].includes(Number(getShelfRows())) ? Number(getShelfRows()) : 3;
            bookList({ resetShelfScroll: true });
        } else if (action === 'shelf-more') {
            shelfRows += 2;
            bookList();
        } else if (action === 'select-book') {
            // Mobile long-press can synthesize a regular click afterward.
            // Keep the explicit cover menu open instead of opening a book.
            if (coverContextBook === target.dataset.book && suppressCoverClick === target.dataset.book) { suppressCoverClick = ''; return; }
            closeCoverMenu();
            ++externalOpenSerial;
            void selectBook(target.dataset.book);
        } else if (action === 'book-tag-save') {
            void saveBookTags();
        } else if (action === 'image-pick') {
            pickEntryImage(uid);
        } else if (action === 'image-remove') {
            void clearEntryImage(uid);
        } else if (action === 'catalog-back') {
            const decision = discardOrStay({ allowTags: true });
            if (decision !== true && !await decision) return;
            resetEdit();
            selectedUid = null;
            renderBook();
            resetReaderScroll();
        } else if (/^(catalog-list|memory-list)-(first|prev|next|last)$/.test(action)) {
            const decision = discardOrStay({ allowTags: true });
            if (decision !== true && !await decision) return;
            const direction = action.endsWith('-first') ? 'first'
                : action.endsWith('-last') ? 'last' : action.endsWith('-next') ? 'next' : 'prev';
            const lastPage = pageData(filtered().length, 0).pageCount - 1;
            const jumpTo = current => direction === 'first' ? 0
                : direction === 'last' ? lastPage : current + (direction === 'next' ? 1 : -1);
            if (action.startsWith('catalog-list-')) {
                catalogPage = Math.max(0, Math.min(jumpTo(catalogPage), lastPage));
                selectedUid = null;
            } else {
                diaryTocPage = Math.max(0, Math.min(jumpTo(diaryTocPage), lastPage));
            }
            renderBook();
        } else if (action === 'memory-return') {
            changeMemoryView(preferredMemoryView());
        } else if (action === 'memory-toggle-full') {
            toggleTimelineRecord(target);
        } else if (action === 'memory-more' || action === 'memory-more-prev') {
            extendMemoryStream(action === 'memory-more-prev');
        } else if (action === 'diary-entry') {
            const decision = discardOrStay({ allowTags: true });
            if (decision !== true && !await decision) return;
            const nextIndex = Number(target.dataset.index);
            if (!Number.isInteger(nextIndex) || nextIndex < 0 || nextIndex >= filtered().length) return;
            diaryIndex = nextIndex;
            if (nextIndex < memoryStreamStart || nextIndex >= memoryStreamEnd) resetMemoryStream();
            diaryTocPage = Math.floor(nextIndex / libraryPageSize());
            resetEdit();
            renderBook();
            if (memoryView !== 'page') scrollMemoryAnchor();
            if (memoryView !== 'timeline') requestCurrentReadingTranslation();
        } else if (action === 'catalog-prev') shiftCatalog(-1);
        else if (action === 'catalog-next') shiftCatalog(1);
        else if (action === 'catalog-first' || action === 'catalog-last') {
            const decision = discardOrStay({ allowTags: true });
            if (decision !== true && !await decision) return;
            const found = filtered();
            if (!found.length) return;
            const targetIndex = action === 'catalog-first' ? 0 : found.length - 1;
            resetEdit();
            selectedUid = String(found[targetIndex].uid);
            catalogPage = Math.floor(targetIndex / libraryPageSize());
            renderBook();
            scrollCatalogReading();
            requestOpenTranslation(selectedUid);
        } else if (/^diary-(first|prev|next|last)$/.test(action)) {
            const decision = discardOrStay({ allowTags: true });
            if (decision !== true && !await decision) return;
            const found = filtered();
            if (!found.length) return;
            const step = diaryStep();
            const lastSpread = Math.floor((found.length - 1) / step) * step;
            diaryIndex = action === 'diary-first' ? 0
                : action === 'diary-last' ? lastSpread
                : Math.max(0, Math.min(diaryIndex + (action === 'diary-next' ? step : -step), lastSpread));
            diaryTocPage = Math.floor(diaryIndex / libraryPageSize());
            resetEdit();
            renderBook();
            resetReaderScroll();
            requestCurrentReadingTranslation();
        } else if (/^world-(first|prev|next|last)$/.test(action)) {
            const decision = discardOrStay({ allowTags: true });
            if (decision !== true && !await decision) return;
            const lastPage = pageData(filtered().length, 0).pageCount - 1;
            worldTocPage = action === 'world-first' ? 0
                : action === 'world-last' ? lastPage
                : Math.max(0, Math.min(worldTocPage + (action === 'world-next' ? 1 : -1), lastPage));
            renderBook();
        } else if (/^people-(first|prev|next|last)$/.test(action)) {
            const decision = discardOrStay({ allowTags: true });
            if (decision !== true && !await decision) return;
            const lastPage = pageData(filtered().length, 0).pageCount - 1;
            peoplePage = action === 'people-first' ? 0
                : action === 'people-last' ? lastPage
                : Math.max(0, Math.min(peoplePage + (action === 'people-next' ? 1 : -1), lastPage));
            renderBook();
        } else if (action === 'entry' || action === 'catalog-jump') showEntry(uid);
        else if (action === 'book-language') {
            if (!currentData) return;
            const decision = discardOrStay({ allowTags: true });
            if (decision !== true && !await decision) return;
            resetEdit();
            switchBookReadView();
        }
        else if (action === 'edit') showEdit(uid);
        else if (action === 'lore-settings') void openLoreSettings(uid);
        else if (action === 'edit-title') void showTitleEdit(uid);
        else if (action === 'delete-entry') void removeLoreEntry(uid);
        else if (action === 'edit-translation') showEdit(uid, 'translated');
        else if (action === 'cancel-edit') {
            const decision = discardOrStay({ allowTags: true });
            if (decision !== true && !await decision) return;
            const previous = edit;
            resetEdit();
            if (previous) replaceEditSurface(previous.uid, previous.field);
        } else if (action === 'revise-draft') void runDraftRevision(uid, event.detail !== 0);
        else if (action === 'save-edit') void saveEdit();
        else if (action === 'translate') void runTranslate(uid);
        else if (action === 'advanced') {
            const decision = discardOrStay();
            if (decision !== true && !await decision) return;
            const book = currentBook;
            captureReadingPosition();
            rememberEntry(uid);
            if (close({ confirmed: true })) void openAdvanced(book, uid);
        }
    }
    async function onChange(event) {
        if (confirmation) return;
        if (event.target?.id === 'slb-library-launcher-level') {
            void commitLauncherLevel(event.target);
            return;
        }
        if (event.target?.id === 'slb-library-font-scale') {
            void commitFontScale(event.target);
            return;
        }
        if (event.target?.id === 'slb-library-shelf-tag-select') {
            const chosen = event.target.value;
            shelfTag = chosen === 'untagged' || chosen.startsWith('tag:') ? chosen : 'all';
            shelfRows = [1, 2, 3].includes(Number(getShelfRows())) ? Number(getShelfRows()) : 3;
            bookList({ resetShelfScroll: true });
            return;
        }
        if (event.target?.classList?.contains('slb-library-memory-view-select')) {
            void updateMemoryViewPreference(event.target.value, event.target);
            return;
        }
        if (event.target?.id === 'slb-library-shelf-rows') {
            void updateShelfRows(event.target.value);
            return;
        }
        if (event.target?.id === 'slb-library-favorites-enabled') {
            void updateFavoritesEnabled(event.target.checked, event.target);
            return;
        }
        if (event.target?.id === 'slb-library-linked-only') {
            void updateLibraryLinkedOnly(event.target.checked);
            return;
        }
        if (event.target?.id === 'slb-library-cover-file') {
            previewCoverFile(event.target.files?.[0]);
            return;
        }
        if (event.target?.id === 'slb-library-theme-mode') {
            void updateAppearance(event.target.value);
            return;
        }
        if (event.target?.classList?.contains('slb-library-page-size-select')) {
            void updateLibraryPageSize(event.target.value);
            return;
        }
        if (event.target?.classList?.contains('slb-library-order-select')) {
            void updateLibraryListOrder(event.target.value);
            return;
        }
        if (event.target?.classList?.contains('slb-library-image-file')) {
            const uid = event.target.dataset.uid;
            const file = event.target.files?.[0];
            if (!file) return;
            // Permit selecting the same file again after a failed upload.
            event.target.value = '';
            if (saving || !event.target.isConnected || !overlay?.contains(event.target)) return;
            if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)
                || file.size > 5 * 1024 * 1024 || file.size < 1) {
                notifyStatus(uiText("PNG, JPG, WEBP 또는 GIF 형식의 5MB 이하 이미지를 선택하세요."), 'warning');
                return;
            }
            void saveEntryImage(uid, file);
            return;
        }
        if (event.target?.id !== 'slb-library-book-type' || !currentData) return;
        const book = currentBook, version = loadVersion;
        const decision = discardOrStay({ allowTags: true });
        if (decision !== true && !await decision) {
            event.target.value = getType(book) || 'general';
            return;
        }
        if (!currentReaderOperation(book, version)) return;
        resetEdit();
        setType(book, event.target.value);
        selectedUid = null;
        worldTocPage = 0;
        peoplePage = 0;
        catalogPage = 0;
        diaryTocPage = 0;
        renderBook();
    }
    function onInput(event) {
        if (event.target?.id === 'slb-library-font-scale') {
            previewFontScale(event.target.value);
            return;
        }
        if (event.target?.id === 'slb-library-shelf-search') {
            // Draft text only; no fetch, filter, sort or render while typing.
            shelfQuery = event.target.value;
            return;
        }
        if (event.target?.id === 'slb-library-book-tag-input') {
            tagDraft = event.target.value;
            const save = overlay?.querySelector('[data-action="book-tag-save"]');
            if (save) save.disabled = tagSaving || tagDraft === tagInitial;
            syncTagSuggestionStates();
        }
    }
    async function submitReaderSearch() {
        const input = overlay?.querySelector('#slb-library-search');
        if (!input || !currentData || !currentBook) return;
        const decision = discardOrStay({ allowTags: true });
        if (decision !== true && !await decision) return;
        const next = input.value;
        if (next === query && (!next.trim() || !searchIndexDirty)) return;
        resetEdit();
        query = next;
        selectedUid = null;
        catalogPage = 0;
        diaryIndex = 0;
        resetMemoryStream();
        diaryTocPage = 0;
        worldTocPage = 0;
        peoplePage = 0;
        renderBook();
        resetReaderScroll();
    }
    // Stable, opt-in entry opener for other extensions. Uses the saved WorldInfo
    // book name + UID, never a displayed/translated title or positional index.
    // A missing entry must not leave an empty modal behind. A cancelled
    // external link is handled, not a request for the caller to reopen it.
    async function openEntry(book, uid, { anchor = null, keepMinimized = false, cancelAsHandled = false, signal } = {}) {
        if (signal?.aborted) return cancelAsHandled;
        if (confirmation) return false;
        const serial = ++externalOpenSerial;
        const name = typeof book === 'string' ? book : '';
        if (pendingBookChange && (name===pendingBookChange.book || name===pendingBookChange.next)) return false;
        const entryUid = typeof uid === 'string' || typeof uid === 'number' ? String(uid) : '';
        const liveNames = listBooks();
        const forgetInvalidAnchor = () => {
            if (anchor && recent === anchor && serial === externalOpenSerial) setReadingAnchor(null);
        };
        if (!name || !/^\d+$/.test(entryUid) || !liveNames.includes(name)) {
            forgetInvalidAnchor();
            return false;
        }
        const target = anchor || { uid: entryUid };
        if (!isOpen()) {
            // No extra popup or shelf render: the existing reader shell owns
            // its loading state and close action before the first data read.
            open({ entryPending: true });
            if (!isOpen()) return false;
            const opened = await selectBook(name, null, target, {signal});
            if (serial !== externalOpenSerial) return cancelAsHandled;
            if (signal?.aborted) {
                close();
                return cancelAsHandled;
            }
            if (!opened) {
                forgetInvalidAnchor();
                close();
            }
            return opened;
        }
        let data;
        try {
            data = currentBook === name && currentData ? currentData
                : await (recentTitleRequest?.anchor.book === name ? recentTitleRequest.result : loadBook(name));
        } catch {
            return (signal?.aborted || serial !== externalOpenSerial) && cancelAsHandled;
        }
        if (signal?.aborted || serial !== externalOpenSerial) return cancelAsHandled;
        if (!data?.entries) return false;
        const refreshedNames = listBooks();
        if (!refreshedNames.includes(name) || !findBookEntry(data, entryUid)) {
            forgetInvalidAnchor();
            return false;
        }

        if (minimized && keepMinimized) {
            pendingBookRender = () => {
                if (serial !== externalOpenSerial || (anchor && (recent?.book !== name || recent.uid !== entryUid))) return;
                updateShelfContext();
                void selectBook(name, data, target);
            };
            return true;
        }
        const wasOpen = isOpen();
        if (!wasOpen) open();
        else if (minimized) setMinimized(false);
        if (!isOpen()) return false;
        updateShelfContext(refreshedNames);
        if (currentBook !== name || !currentData) {
            const opened = await selectBook(name, data, target);
            if (serial !== externalOpenSerial || signal?.aborted) return cancelAsHandled;
            if (!opened && !wasOpen) close();
            return opened;
        } else {
            const decision = discardOrStay({ allowTags: true });
            if (decision !== true && !await decision) return false;
        }
        if (signal?.aborted || serial !== externalOpenSerial) return cancelAsHandled;
        resetEdit();
        closeReaderTools();
        // A previous search or a 5-item page may hide the requested record.
        // Reset view-only filters and navigate to the exact UID in every reader.
        query = '';
        const search = overlay.querySelector('#slb-library-search');
        if (search) search.value = '';
        return revealEntry(target, {autoTranslate:true});
    }
    function revealEntry(target, {autoTranslate = false} = {}) {
        const entryUid = target.uid;
        const index = filtered().findIndex(entry => String(entry.uid) === entryUid);
        if (index < 0) return false;
        const page = Math.floor(index / libraryPageSize());
        selectedUid = entryUid;
        catalogPage = diaryTocPage = worldTocPage = peoplePage = page;
        diaryIndex = index;
        resetMemoryStream();
        if (target.view === 'source' || target.view === 'translated') { bookReadView = target.view; filteredCache = null; }
        renderBook();
        if (getType(currentBook) === 'memory' && memoryView === 'timeline') {
            const toggle = overlay.querySelector('[data-action="memory-toggle-full"][data-uid="' + entryUid + '"]');
            if (!toggleTimelineRecord(toggle, false, autoTranslate)) return false;
        } else if (autoTranslate) requestOpenTranslation(entryUid);
        const node = readingNodes.find(item => item.dataset.uid === entryUid);
        if (node && readingScroller) {
            const bounds = node.getBoundingClientRect();
            const viewport = readingScroller.getBoundingClientRect();
            const offset = target.extent > 0 ? target.offset * bounds.height / target.extent : target.offset || 0;
            const max = Math.max(0, bounds.height - Math.min(viewport.height, 32));
            readingScroller.scrollTop += bounds.top - viewport.top + Math.min(max, offset);
            lastCapturedScrollTop = readingScroller.scrollTop;
        }
        return true;
    }
    function updateShelfContext(names = listBooks()) {
        const linked = linkedBooks();
        const name = String(getCharacterName() || '').trim();
        if (name !== characterName) { characterName = name; shelfContextDirty = true; }
        const sameNames = names.length === bookNames.length && names.every((name, i) => name === bookNames[i]);
        const sameLinks = linked === linkedNames || (linked instanceof Set && linkedNames instanceof Set
            && linked.size === linkedNames.size && [...linked].every(name => linkedNames.has(name)));
        if (sameNames && sameLinks) return;
        if (!sameNames) {
            bookNames = [...names];
        }
        if (!sameLinks) linkedNames = linked instanceof Set ? new Set(linked) : linked;
        shelfContextDirty = true;
    }
    function isShelfVisible() {
        return isOpen() && !deferredInitialShelf && !minimized && !currentBook;
    }
    function refreshShelfContext() {
        if (!isShelfVisible()) return;
        // Native list changes also fire while a verified copy/delete is in
        // progress. Do not expose intermediate shelf contents as a finished
        // operation; refreshManagedShelf publishes them at completion.
        if (bookManagementSaving) { shelfContextDirty = true; return; }
        updateShelfContext();
        if (shelfContextDirty) bookList();
    }
    function readInitialShelfState() {
        updateShelfContext();
        favorites = new Set((getFavorites() || []).filter(book => bookNames.includes(book)));
        if (!recentInitialized) {
            recentInitialized = true;
            recent = readSavedAnchor();
            recentVersion = Math.max(recentVersion, recent?.updatedAt || 0);
        }
        allBooks = !Boolean(getLinkedOnly());
    }
    function open({ resumePosition = null, entryPending = false } = {}) {
        if (isOpen()) {
            if (minimized) setMinimized(false);
            else overlay.querySelector('.slb-library-shell')?.focus();
            return;
        }
        minimized = false;
        minimizedLauncherPosition = null;
        deferredInitialShelf = Number.isFinite(resumePosition?.left) && Number.isFinite(resumePosition?.top);
        launcherAnchor = deferredInitialShelf ? { ...resumePosition } : null;
        ignoreMinimizedClick = false;
        savedScrollPositions = [];
        originalFocus = doc.activeElement;
        // Reload opens only the button. The current book list is read on click.
        if (!deferredInitialShelf) readInitialShelfState();
        shelfTag = 'all';
        shelfRows = [1, 2, 3].includes(Number(getShelfRows())) ? Number(getShelfRows()) : 3;
        shelfType = 'all';
        shelfScope = '';
        shelfFavorites = false;
        shelfQuery = '';
        worldTocPage = 0;
        peoplePage = 0;
        catalogPage = 0;
        diaryTocPage = 0;
        movedByUser = false;
        diaryIndex = 0;
        memoryView = preferredMemoryView('');
        memoryTocCollapsed = true;
        resetMemoryStream();
        worldQuery = '';
        peopleQuery = '';
        settingsOpen = false;
        tagSaving = false;
        tagDraft = '';
        tagInitial = '';
        tagPanelExpanded = false;
        tagManaging = false;
        coverEditor = null;
        cancelCoverLongPress();
        coverContextBook = '';
        activeToolsUid = null;
        appearanceSaving = false;
        currentBook = '';
        currentData = null;
        bookReadView = 'translated';
        selectedUid = null;
        query = '';
        saving = false;
        queuePendingExternalWorldUpdate();
        edit = null;
        ++loadVersion;
        const shell = createShell();
        doc.body.append(overlay);
        // Convert the flex/grid centered initial rectangle to viewport-fixed
        // pixels *before* any drag, avoiding a positioning-mode jump.
        syncAppearanceControls();
        previewFontScale(getFontScale());
        restoreFloatingShell(shell);
        updateLauncherSize();
        setSettingsOpen(false);
        if (deferredInitialShelf) {
            setMinimized(true);
        } else {
            resumeLibraryInteraction();
            if (!entryPending) bookList();
            rememberLibrarySession();
            shell.focus({ preventScroll: true });
        }
    }
    function onTranslationsCleared() {
        invalidateTranslationSearch();
        if (!isOpen() || !currentBook || !currentData) return;
        if (edit?.kind === 'translation') resetEdit();
        refreshTranslations(currentBook);
    }
    function refreshTranslations(book) {
        if (isOpen() && book && currentBook === book && currentData) {
            invalidateTranslationSearch(book);
            // Translation completion can arrive during bulk translation or
            // while the reader is minimized. Reuse its existing deferred flush.
            if (minimized || edit || saving || coverEditor?.loreSettings) pendingTranslationRefresh = book;
            else renderBook();
        }
    }
    function onExternalWorldUpdate(book, data) {
        if (!isOpen() || !data?.entries) return;
        if (book !== currentBook) {
            if (recent?.book === book && !findBookEntry(data, recent.uid)) setReadingAnchor(null);
            return;
        }
        if (minimized || edit || saving || coverEditor?.loreSettings) {
            // Coalesce to the newest authoritative update, even during an edit.
            // Never replace the active draft or redraw the minimized reader.
            pendingExternalWorldUpdate = { book, data };
            if (!injectionSaving && (edit || saving)) notifyStatus(uiText("다른 화면에서 로어북이 수정되었습니다. 현재 편집 내용을 확인하세요."), 'warning');
            return;
        }
        pendingExternalWorldUpdate = null;
        const next = Object.values(data.entries).filter(entry => entry && typeof entry.content === 'string');
        // Compare the fields the reader actually uses, not full lore JSON.
        // ST may mutate the same entry object, so retain immutable field snapshots.
        const changed = [];
        const modes = [];
        const sameStructure = next.length === readerSnapshot.size && next.every((entry, index) => {
            const uid = String(entry.uid);
            const previous = readerSnapshot.get(uid);
            if (!previous || readerSourceOrder[index] !== uid || previous.metadata !== readerMetadata(entry)) return false;
            if (previous.content !== entry.content) changed.push(entry);
            if (previous.mode !== activationMode(entry)) modes.push(entry);
            return true;
        });
        currentData = data;
        if (sameStructure) {
            if (modes.length) {
                closeInjectionPicker();
                const updates = new Map();
                for (const entry of modes) {
                    const uid = String(entry.uid), previous = readerSnapshot.get(uid);
                    activationCounts[previous.mode]--;
                    previous.mode = activationMode(entry);
                    activationCounts[previous.mode]++;
                    entries[entryNumbers.get(uid) - 1] = entry;
                    updates.set(uid, entry);
                }
                filteredCache = null;
                for (const mark of overlay.querySelectorAll('[data-action="injection"]')) {
                    const entry = updates.get(mark.dataset.uid);
                    if (!entry) continue;
                    const nextMark = activationMark(entry);
                    const focused = doc.activeElement === mark;
                    mark.replaceWith(nextMark);
                    if (focused) nextMark.focus({ preventScroll: true });
                }
                overlay.querySelector('.slb-library-book-counts')?.replaceWith(bookCountLine());
            }
            if (!changed.length) return;
            filteredCache = null;
            for (const entry of changed) {
                const uid = String(entry.uid);
                entries[entryNumbers.get(uid) - 1] = entry;
                readerSnapshot.get(uid).content = entry.content;
                if (!searchIndexDirty) indexEntry(entry);
            }
            if (!query.trim()) {
                for (const entry of changed) {
                    replaceEntryDetail(entry.uid);
                    if (getType(currentBook) === 'memory' && memoryView === 'timeline') {
                        const record = [...overlay.querySelectorAll('.slb-library-memory-timeline > .slb-library-memory-record')]
                            .find(node => node.dataset.uid === String(entry.uid));
                        if (record) refreshTimelineSummary(record, entry);
                    }
                    const cards = overlay.querySelectorAll('button[data-action="entry"]');
                    for (const card of cards) {
                        if (card.dataset.uid !== String(entry.uid) || !card.matches('.slb-library-catalog-card,.slb-library-clean-list-row,.slb-library-person-row:has(.slb-library-card-excerpt)')) continue;
                        const excerpt = cardExcerpt(entry);
                        const previous = card.querySelector('.slb-library-card-excerpt');
                        if (excerpt && previous) previous.textContent = excerpt;
                        else if (excerpt) card.append(element(doc, 'span', 'slb-library-card-excerpt', excerpt));
                        else previous?.remove();
                    }
                }
                return;
            }
        } else {
            captureReadingPosition();
            const anchor = recent?.book === book ? recent : null;
            entries = orderedLoreEntries(data);
            buildSearchIndex();
            if (anchor) {
                if (!entryNumbers.has(anchor.uid)) {
                    setReadingAnchor(null);
                    renderBook({ remember: false });
                    return;
                }
                if (revealEntry(anchor)) {
                    rememberEntry(anchor.uid, null, null, true);
                    return;
                }
            }
        }
        renderBook();
    }
    function updateTheme() {
        if (!isOpen()) return;
        const previous = overlay.dataset.libraryTheme;
        syncAppearanceControls();
        if (previous !== overlay.dataset.libraryTheme && !currentBook) { shelfType = 'all'; bookList(); }
    }
    return { open, openEntry, close, isOpen, isShelfVisible, refreshTranslations, onTranslationsCleared, refreshShelfContext, invalidateTranslationSearch, onExternalWorldUpdate, updateTheme, updateLauncherSize };
}
