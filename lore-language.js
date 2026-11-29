// Locale identifiers are data, not storage paths. Preserve legacy English/Korean
// record values verbatim and keep one translation per book + UID.
export const LORE_LANGUAGES = Object.freeze([
    ['en','English'], ['ko','Korean'], ['ja','Japanese'], ['fr','French'],
    ['es','Spanish'], ['zh-CN','Chinese (Simplified)'], ['zh-TW','Chinese (Traditional)'],
    ['de','German'], ['it','Italian'], ['pt','Portuguese'], ['pt-BR','Portuguese (Brazil)'],
    ['ru','Russian'], ['uk','Ukrainian'], ['ar','Arabic'], ['he','Hebrew'],
    ['hi','Hindi'], ['th','Thai'], ['vi','Vietnamese'], ['id','Indonesian'],
    ['tr','Turkish'], ['pl','Polish'], ['nl','Dutch'], ['sv','Swedish'],
]);
const byCode = new Map(LORE_LANGUAGES.map(([code,name])=>[code.toLowerCase(),name]));
const byName = new Map(LORE_LANGUAGES.map(([code,name])=>[name.toLowerCase(),code]));
function canonicalCode(value) {
    try { return Intl.getCanonicalLocales(String(value || '').trim().replaceAll('_','-'))[0] || ''; }
    catch { return ''; }
}
export function customLoreLanguage(name, code = '') {
    const clean = String(name || '').trim().normalize('NFC');
    if (!clean || clean.length > 80 || !/^[\p{L}\p{M}\p{N} .,'’()\-]+$/u.test(clean)) return null;
    const normalizedCode = canonicalCode(code);
    if (String(code || '').trim() && !normalizedCode) return null;
    return 'custom:' + encodeURIComponent(clean) + ':' + normalizedCode;
}
function customParts(value) {
    if (!String(value).startsWith('custom:')) return null;
    const match = String(value).match(/^custom:([^:]+):([^:]*)$/);
    if (!match) return null;
    try {
        const name = decodeURIComponent(match[1]);
        const normalized = customLoreLanguage(name, match[2]);
        return normalized ? { name, code: canonicalCode(match[2]), value: normalized } : null;
    } catch { return null; }
}
export function normalizeLoreLanguage(value) {
    if (typeof value !== 'string') return null;
    const clean = value.trim();
    const custom = customParts(clean);
    if (custom) return custom.value;
    const code = byName.get(clean.toLowerCase()) || canonicalCode(clean);
    return byCode.get(String(code || '').toLowerCase()) || null;
}
export function loreLanguageCode(value) {
    const normalized = normalizeLoreLanguage(value);
    return customParts(normalized)?.code || byName.get(String(normalized || '').toLowerCase()) || '';
}
export function loreLanguageName(value, locale = 'en') {
    const normalized = normalizeLoreLanguage(value);
    const custom = customParts(normalized);
    if (custom) return custom.name;
    if (!normalized) throw new Error('Unsupported lorebook language');
    const code = loreLanguageCode(normalized);
    if (String(locale).toLowerCase().startsWith('en')) return normalized;
    try { return new Intl.DisplayNames([canonicalCode(locale) || 'en'], {type:'language'}).of(code) || normalized; }
    catch { return normalized; }
}
export function loreLanguageBadge(value) {
    const normalized = normalizeLoreLanguage(value);
    const code = loreLanguageCode(normalized);
    return code ? code.toUpperCase() : customParts(normalized)?.name.slice(0,12) || '?';
}
export function loreGoogleLanguageCode(value) {
    const normalized = normalizeLoreLanguage(value);
    if (!normalized) return null;
    const code = loreLanguageCode(normalized);
    // No silent Korean fallback for custom/unsupported codes. Keep distinctions
    // supported by Google, including Simplified/Traditional Chinese.
    return byCode.has(code.toLowerCase()) ? (code === 'he' ? 'iw' : code === 'pt-BR' ? 'pt' : code) : null;
}
export function resolveConfiguredLorePair(settings = {}, locale = 'en') {
    const sourceLanguage = normalizeLoreLanguage(settings.defaultSourceLanguage) || 'English';
    let translationLanguage;
    if (settings.defaultTranslationLanguage === 'auto') {
        const canonical = canonicalCode(locale);
        const base = canonical.split('-')[0];
        const lower = canonical.toLowerCase();
        const match = /^zh-(?:hant|tw|hk|mo)(?:-|$)/.test(lower) ? 'zh-TW'
            : /^zh(?:-|$)/.test(lower) ? 'zh-CN'
            : normalizeLoreLanguage(canonical) ? canonical : base;
        translationLanguage = normalizeLoreLanguage(match);
        // Unknown host locales can still be used by AI, but only with a real
        // language name and an explicit code. Never invent a translation target.
        if (!translationLanguage && canonical) {
            try {
                const name = new Intl.DisplayNames(['en'], {type:'language'}).of(canonical);
                if (name && name !== canonical) translationLanguage = customLoreLanguage(name, canonical);
            } catch {}
        }
    } else translationLanguage = normalizeLoreLanguage(settings.defaultTranslationLanguage);
    if (!translationLanguage || sourceLanguage === translationLanguage
        || loreLanguageCode(sourceLanguage) && loreLanguageCode(sourceLanguage) === loreLanguageCode(translationLanguage)) {
        translationLanguage = sourceLanguage === 'Korean' ? 'English' : 'Korean';
    }
    return {sourceLanguage, translationLanguage};
}
// Bind only the two explicit settings controls. No observer, polling, entry
// rewrite, or implicit translation request.
export function bindLoreLanguageSettings(root, settings, {locale='en', labels={}, onSave=()=>{}, onError=()=>{}}={}) {
    const controls = ['source','target'].map((role,index)=>{
        const select=root.querySelector('#slb-'+role+'-language');
        const custom=root.querySelector('#slb-'+role+'-custom');
        const name=root.querySelector('#slb-'+role+'-custom-name');
        const code=root.querySelector('#slb-'+role+'-custom-code');
        if (!select || !custom || !name || !code) return null;
        const key=index ? 'defaultTranslationLanguage' : 'defaultSourceLanguage';
        const doc=root.ownerDocument || root;
        function option(value,label) {
            const node=doc.createElement('option');
            node.value=value; node.textContent=label; select.append(node);
        }
        if (index) option('auto', labels.auto || 'SillyTavern language');
        for (const [,language] of LORE_LANGUAGES) option(language,loreLanguageName(language,locale));
        option('custom',labels.custom || 'Custom');
        const saved=settings[key] ?? (index ? 'Korean' : 'English');
        const parts=customParts(saved);
        select.value=parts ? 'custom' : saved === 'auto' && index ? 'auto' : normalizeLoreLanguage(saved) || (index?'Korean':'English');
        if(parts){name.value=parts.name;code.value=parts.code;}
        custom.hidden=select.value!=='custom';
        return {select,custom,name,code,key};
    });
    if (controls.some(x=>!x)) return;
    function change() {
        for (const c of controls) c.custom.hidden=c.select.value!=='custom';
        const values=controls.map(c=>c.select.value==='custom'?customLoreLanguage(c.name.value,c.code.value):c.select.value==='auto'?'auto':normalizeLoreLanguage(c.select.value));
        if(values.some(v=>!v)){onError(labels.invalid || 'Enter a valid language name and code.');return;}
        const a=values[0],b=values[1];
        if(b!=='auto'&&(a===b||loreLanguageCode(a)&&loreLanguageCode(a)===loreLanguageCode(b))){
            onError(labels.same || 'Choose two different languages.');return;
        }
        if(settings.defaultSourceLanguage===a&&settings.defaultTranslationLanguage===b)return;
        settings.defaultSourceLanguage=a;settings.defaultTranslationLanguage=b;
        onSave();
    }
    for(const c of controls)for(const field of [c.select,c.name,c.code])field.addEventListener('change',change);
}
