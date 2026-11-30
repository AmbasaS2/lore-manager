# Native editor rebind — 2026-11-30

ST 1.19.1 (82b64a45) displayWorldEntries closes over the data object. world_refresh and filter redraws reuse it, while loadWorldInfo clones cached objects. Explicit verified Manager saves now call the host showWorldEditor on the same selected book only. Removed old-row replay and redundant filter redraw after save. This rebuilds the native editor once (may reset page/open entry); no timer, listener, polling, generation-path change, or additional backend read when the cache is present. Recovery rebinds verified disk; newer pending cache is not replaced. A failed rebind is reported separately from disk storage. Simultaneous native/cross-device writes remain outside server CAS guarantees.

Source-only change; rollback parent 14ef5b76522701079a6bc2f0bfde0001ef19c5d3. No production files, versions or settings changed.
