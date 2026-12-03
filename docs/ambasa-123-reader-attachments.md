# .123 — Direct attachment and full-width reader illustration
Base: 45d28240541f8a3ef285581f4c86c25834dd9753 (.122). Requested: short ST AI-start toast; file selection immediately saves the image; small list/TOC thumbnails and full-width detail image.
- Reuse existing native image upload and save-path rollback; no storage migration, automatic retries, new observer, timer, or polling. Remove staged image draft and second save button. Cover picker unchanged.
- Details display one lazy image across the text width, preserving aspect ratio, with no fixed portrait crop/height. Timeline full images remain trailing. Lists only use existing bounded DOM and one book-level metadata lookup; no new all-book or network scan. Update only affected thumbnail after upload/unlink.
- Explicit single-entry translation start uses a short ST toastr.info; no browser confirmation, no extra AI call.
- Actual installed files/ST version and device rendering not checked. Rollback: 45d28240541f8a3ef285581f4c86c25834dd9753.
