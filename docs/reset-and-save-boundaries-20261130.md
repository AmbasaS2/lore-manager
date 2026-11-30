# Manager reset, save and shelf boundaries — 2026-11-30

Base: 9513d76b38118ea82ae0c99093cfe9a27a363761 (includes PR #48). Version 1.4.85-ambasa.106 (supersedes .105; corrected test harness synchronization and stale cached-record eviction). No CSS, lore schema, translation prompts, generation-path or production data changes.

- Recheck exact saved translation and language pair after the source read. Block old async translation/reflection/revision results across a reset epoch; cancel existing bulk job and its existing timers, prevent new translation writes while resetting, and clear the detached native-page cache once.
- Reset backs up the newest server index and files, checks them before destructive operations, and updates index membership as books are processed. Keep language pairs for translation-only reset. Fail explicitly with the recovery backup path on detected conflicts. ST file endpoints still have no atomic CAS; cross-device writes strictly between comparison and mutation remain a limit.
- Refresh an open library shelf only when its book names/character link set changed. Preserve an open reader and source draft while updating context; no new observer or periodic refresh.
- Explicit partial-result messages for native deletion followed by translation cleanup failure and failed local reset cleanup. Disable hook quiesces existing background work and flushes pending translation saves without clearing data; ST's page reload remains responsible for final page-lifetime listener/DOM cleanup. ST 1.19.1 limits extension hook waits to five seconds; long network writes can outlast that limit.
- Revert this commit (not user data) if regression occurs. Restore translation recovery files only by an explicit, separately verified recovery operation.

## .107 follow-up

Backup reason labels and the stale-lorebook save notice follow the SillyTavern interface language. The same conflict still blocks saving, and current-book restore still creates a safety backup of the verified current source. Rollback baseline: `3a8b92867bab10bc837754df1c108e5bf38b3023`.

## .108 follow-up

Ignore pointer exits from ordinary World Info elements in the Manager help tooltip handler. Hovering and leaving a help icon still opens and dismisses the tooltip. Rollback baseline `b16d6c9a5fbbce0fcbb42bd3039dce6332a31396`.
