# .124 — WorldInfo idle and drawer scope
Base / rollback: d16599b28d6a771b7efad413dba1a020b0763dc3 (.123).
- Retain compatibility for silent external changes, but check the visible page every 12s instead of 4s, and skip empty books and closed-row activation repair. Native change/save events remain immediate.
- Pause existing resize observers and per-editor filter observation when the drawer is suspended; re-arm valid targets through the existing lifecycle. Keep narrow mutation observers for native list changes/book-switch evidence and shared library context. No additional observer, event, timer or API request path.
- Opening the same book with usable rows does not hide the entire list. The drawer-opening-only fallback is 1.2s; true book-switch isolation remains unchanged. Per-row integrity guards and save paths are preserved.
- UI design, prompts, lorebook/translation contents and backup scheduling unchanged. Unit/browser CI required before merge; actual user device and live multi-extension timing not established.
