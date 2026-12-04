// UI-only selection helper. This module never saves or changes lorebook links.
export function linkedBooksForCharacter(character, worldSettings, fileName) {
    if (!character) return null;
    const books = new Set();
    const primary = character.data?.extensions?.world;
    if (typeof primary === 'string' && primary.trim()) books.add(primary);
    const entry = Array.isArray(worldSettings?.charLore)
        ? worldSettings.charLore.find(item => item?.name === fileName)
        : null;
    for (const name of Array.isArray(entry?.extraBooks) ? entry.extraBooks : []) {
        if (typeof name === 'string' && name.trim()) books.add(name);
    }
    return books;
}

export function getWorldNameForOption(value, fallbackText, worldNames) {
    if (String(value) === '') return '';
    const index = Number(value);
    return Number.isSafeInteger(index) && index >= 0 && typeof worldNames?.[index] === 'string'
        ? worldNames[index]
        : String(fallbackText ?? '').trim();
}

export function isVisibleWorldOption(value, fallbackText, worldNames, linkedBooks) {
    if (String(value) === '' || linkedBooks === null) return true;
    return linkedBooks.has(getWorldNameForOption(value, fallbackText, worldNames));
}

// Native mobile select popovers (notably WebKit) can ignore option.hidden.
// Give the user a real select containing only eligible options, without
// removing, moving, or renumbering any of ST's canonical editor options.
export function createNativeLinkedWorldPicker(source, { readLinked, readWorldNames, onSelect }) {
    const doc = source.ownerDocument;
    const picker = doc.createElement('select');
    picker.className = 'slb-native-world-picker';
    for (const name of ['class', 'title', 'dir', 'lang', 'aria-label', 'aria-labelledby']) {
        const value = source.getAttribute(name);
        if (name === 'class') {
            if (value) picker.className += ' ' + value;
        } else if (value !== null) picker.setAttribute(name, value);
    }
    if (!picker.hasAttribute('aria-label') && !picker.hasAttribute('aria-labelledby')) {
        picker.setAttribute('aria-label', source.options[0]?.textContent?.trim() || 'Lorebook');
    }
    let signature = null;
    let openingSignature = null;
    let disposed = false;

    function syncSelection() {
        if (disposed) return;
        picker.disabled = source.disabled;
        const visible = Array.from(picker.options).some(option => option.value === source.value);
        picker.value = visible ? source.value : '';
        // The currently open native book may be unlinked (e.g. import or
        // character switch). Leave that editor intact, not silently switched.
        if (!visible && source.value !== '') picker.title = source.selectedOptions[0]?.textContent || '';
        else picker.title = source.title || '';
    }

    function sync(linked = readLinked(), names = readWorldNames()) {
        if (disposed || linked === null) return;
        const rows = Array.from(source.options)
            .filter(option => isVisibleWorldOption(option.value, option.textContent, names, linked))
            .map(option => ({
                value: option.value,
                name: getWorldNameForOption(option.value, option.textContent, names),
                label: option.textContent,
                disabled: option.disabled,
            }));
        const nextSignature = JSON.stringify(rows);
        if (signature !== nextSignature) {
            const fragment = doc.createDocumentFragment();
            for (const row of rows) {
                const option = doc.createElement('option');
                option.value = row.value;
                option.textContent = row.label;
                option.disabled = row.disabled;
                option.dataset.slbWorldName = row.name;
                fragment.append(option);
            }
            picker.replaceChildren(fragment);
            signature = nextSignature;
        }
        syncSelection();
    }

    const beginInteraction = () => {
        sync();
        openingSignature = signature;
    };
    picker.addEventListener('pointerdown', beginInteraction, { passive: true });
    picker.addEventListener('keydown', beginInteraction);
    picker.addEventListener('change', () => {
        if (disposed) return;
        const chosen = picker.selectedOptions[0];
        const linked = readLinked();
        const names = readWorldNames();
        const listChangedDuringInteraction = openingSignature !== null && openingSignature !== signature;
        openingSignature = null;
        if (listChangedDuringInteraction) {
            // A rebuilt list may reuse numeric values for different books.
            // Do not accept a selection made in an obsolete OS popover.
            sync(linked, names);
            return;
        }
        if (!chosen || linked === null || source.disabled || source.classList.contains('select2-hidden-accessible')) {
            syncSelection();
            return;
        }
        // The host may have rebuilt or renumbered the list while the OS
        // picker was open. Resolve the chosen stable name against live data.
        const name = chosen.dataset.slbWorldName;
        const match = Array.from(source.options).find(option => !option.disabled
            && getWorldNameForOption(option.value, option.textContent, names) === name
            && isVisibleWorldOption(option.value, option.textContent, names, linked));
        if (match && source.value !== match.value) onSelect(match.value);
        sync(linked, names);
    });
    source.after(picker);
    source.classList.add('slb-native-world-source');
    return {
        source, element: picker, sync, syncSelection,
        dispose() {
            disposed = true;
            source.classList.remove('slb-native-world-source');
            picker.remove();
        },
    };
}
