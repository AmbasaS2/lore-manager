# .124 — WorldInfo idle and drawer scope
- Retain compatibility for silent external changes, but check the visible page every 12s instead of 4s, and skip empty books and closed-row activation repair. Native change/save events remain immediate.
- Pause existing resize observers and per-editor filter observation when the drawer is suspended; re-arm valid targets through the existing lifecycle. Keep narrow mutation observers for native list changes/book-switch evidence and shared library context. No additional observer, event, timer or API request path.
- Opening the same book with usable rows does not hide the entire list. The drawer-opening-only fallback is 1.2s; true book-switch isolation remains unchanged. Per-row integrity guards and save paths are preserved.
- These changes do not alter UI design, prompts, lorebook or translation content, or backup scheduling.
