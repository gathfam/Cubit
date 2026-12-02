<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project Context — read first

This repo is an **Interactive Bento Portfolio Builder** (Bento.me-style).

- **Full blueprint:** [`docs/BLUEPRINT.md`](./docs/BLUEPRINT.md) — scope, phases, HLD/ERD/LLD, and the live **Progress Tracker**.
- **Session log:** [`docs/SESSION-LOG.md`](./docs/SESSION-LOG.md) — chronological record of what was built, the concepts applied, and **why** each approach was chosen. Read this before re-deriving a decision.
- **Before starting work:** read `docs/BLUEPRINT.md`, check the Progress Tracker for the active phase.
- **Before ending a session:** update the Progress Tracker there, and append a dated section to `docs/SESSION-LOG.md`.
- **Setiap penambahan fitur baru:** buat *implementation plan* terlebih dahulu di `docs/plans/` sebelum menulis kode, dan dokumentasikan setiap perubahan/penambahan yang dilakukan (file, simbol, serta ringkasannya).
- **Saat user bilang `"kita akhiri sesi"`:** perbarui Progress Tracker di `docs/BLUEPRINT.md` dan tulis ringkasan sesi ke `docs/SESSION-LOG.md` dengan format **tabel yang rapi** (berisi fitur/topik, perubahan & file terkait, serta konsep/alasan).

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
