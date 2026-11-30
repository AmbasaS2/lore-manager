# Notification locale audit — 1.4.85-ambasa.104

Baseline: fcf1c8532aa324653ddb1c0a8b0a9a16def10634; ST host 1.19.1 (repository's last verified host, not a new device test).

- Localize notification/progress templates (export, restore/backup, bulk translation, reset, native editor rebind and duplicate installation), using the existing ST locale provider and six documented interface languages. Keep English fallback for other locales.
- Localize the API error envelope and known display-only error strings; retain raw external/provider error details for diagnosis, and keep user data, book names, counts and API status codes unchanged.
- No changes to prompts, API requests, storage, budgets, CSS, event listeners, polling or rendering.
- Add notification locale regression tests; real device/mobile and unsupported language UI coverage remain outside this patch.
- Rollback: revert the notification localization commit; do not reset user data.
