# Lorebook Manager (Sloth) — fork changes

Fork maintained by AmbasaS2, based on Lorebook Manager by foreverharibo-boop. See [NOTICE](NOTICE), [LICENSE](LICENSE), and [upstream README](docs/UPSTREAM_README.md).

## 1.4.85-ambasa.153 (December 2026)

- Allow dragging the BlackBerry by its top bezel as well as the title bar.
- Dismiss nonmodal settings and reader popovers on outside clicks, including clicks in SillyTavern, without discarding edits.
- Keep only the text size slider, retaining its accessible value and one-save-per-change behavior.
- Reuse the existing outside-click handler and update only the active reader menu, without extra polling or loading.
- Keep the visible floating reader on a stable compositor layer so grabbing or releasing the title bar does not change text rasterization.
- Capture book context-menu gestures before competing host handlers and keep the rename dialog compact.
- Use compact translation markers, restore ordinary formatting locally, and retain completed named fields from truncated responses.
- Place Save and Manage side by side in the tag picker.

## 1.4.85-ambasa.152 (December 2026)

- Remove redundant shelf headings in all four themes, including the inner Finder title bar.
- Refine classic archive card-file and unclassified book spines with muted cloth bindings and readable labels.
- Use the same compact Font Awesome favorite icon in the shelf and reader.
- Keep pagination, counts, reading metadata, keyword labels and shelf controls legible across theme palettes.

## 1.4.85-ambasa.151 (December 2026)

- Group the shelf scope tabs, place the tag dropdown and compact Font Awesome favorite toggle next to them, and align the search field to the right (wrapping it only when space is limited).
- Clicking the active favorite filter restores the previous shelf scope.
- Keep the resize grip visually stable on hover.

## 1.4.85-ambasa.150 (December 2026)

- Use a borderless empty or filled star for the shelf favorites filter.
- Split destructive confirmations and edit hints into readable lines; keep the title bar movable and other books available during a confirmed deletion.
- Provide the same always-visible compact submit-on-demand search field inside readers as on the shelf.
- Harmonize extension typography and add a 90–125% live text-size slider in the library settings. Save the preference once per completed change.

## 1.4.85-ambasa.149 (December 2026)

- Use an in-field search icon and compact shelf search across themes; remove the redundant e-book shelf heading.
- Open cover actions at the pointer or touch location and keep them inside the library.
- Close the rename dialog on submit, keep other books usable, and reduce redundant server reads while retaining source and translation conflict checks.
- Match tag action button dimensions and remove the drag handle border.

## 1.4.85-ambasa.148 (December 2026)

- Right-click or hold on a shelf book to rename or delete the entire lorebook, keeping its linked translations and shelf information intact on rename.
- Confirm whole-book deletion and safely remove its translation file and unshared extension-owned images.
- Rename shared tags across all books, retain common tags, and use a single shelf tag dropdown in saved order.
- Anchor the tag picker directly beneath its trigger and use only the reader header star for favorites.
- Keep shelf filters at the same height in one row and center e-book shelf captions under their covers.
- Use a compact, borderless quick-guide icon in shelf settings.
- Coalesce floating window drag updates into compositor transforms and commit the position once on release.

## 1.4.85-ambasa.147 (December 2026)

- Edit entry titles directly in the standalone reader, respecting the forward and reverse translation-sync settings.
- Clarify edit-mode notices and match save, cancel and AI revision controls to compact reader buttons across themes.
- Delete a lorebook entry and its translation with confirmation; replace or delete extension-owned reference image files safely.
- Close the tag picker on outside clicks, and manage shared tag order and global tag deletion.
- Remove the redundant contact-directory contents heading and keep reader action menus above neighboring records.

## 1.4.85-ambasa.144 (December 2026)

- Choose an entry's injection mode from its icon in the standalone library.

## 1.4.85-ambasa.143 (December 2026)

- Standalone library for browsing, searching, reading, translating and editing lorebooks.
- Integrated World Info editor with bulk operations and native editor compatibility.
- Theme-aware reader, entry attachments, compact responsive controls and localized notifications.
- Translation settings, translation-inclusive backups and verified saves with conflict protection.
- Optional integration with Memory Books for translating newly saved or changed memories.
- On-demand diagnostics and reduced unnecessary editor processing.

For current features and usage, see the [English guide](https://ambasas2.github.io/en/lore-manager.html) or [한국어 사용 설명서](https://ambasas2.github.io/ko/lore-manager.html).
