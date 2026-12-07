# BLACKWATER FALLS 404 — Complete Edition release checklist

Release baseline: RC19 main 6afda1f5dcb7c81014190b47527b24f2b57387d7. All automated acceptance gates and Pages deployment passed in run 47863178544. Project owner expressed general satisfaction with the result on 7 December 2026. GOLD is the stable project release designation, not a physical-hardware certification. Version-only promotion requires its own CI and deployment.

## Automated acceptance
- Node: canonical state, 64 decision paths per mode, two secret endings, collision, input, audio, storage, offline asset coverage.
- Chromium: complete seven-day scenario (one ending), real UI interaction, virtual controller, offline reload, backup and recovery. Exterior fixture coordinates are used for long-distance travel.
- Firefox and WebKit: startup, settings, inventory, map, snapshot, reload, 390px viewport. Smoke tests only.
- Pages: verify deployment of exact main commit after all gates.

## Detailed hardware acceptance not independently documented
- Windows 11 hardware: inspect rendering and audio, complete campaign from fresh start without fixture coordinates, verify all menus and at least one ending with a physical controller.
- Steam Deck/Linux: controls and actual frame pacing; measure frame rate and frame time with representative settings.
- macOS/iOS Safari: verify audio unlock, input, touch, offline install/reload and backups.
- Accessibility: keyboard-only, reduced motion, screen reader and readable mobile UI.
- Verify original art and audio acceptance; no third-party media is declared in runtime package.

## Rollback
Do not rewrite history. If a release regresses, restore the last verified tree with a reviewed forward commit and rerun CI. Export save JSON before changing browser storage. Close every game tab to allow the RC19 service worker to activate its successor.
