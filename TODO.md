# BudayaKita Global — Submission TODO

Target: hackathon submission in 4 days. Order matters — do the top items first.

## H-4 — Stabilise (today)

- [x] Add EN/ID language switch (navbar) with bilingual editorial content.
- [x] Align header with the Architectural Editorial system.
- [x] Neon data layer live and seeded (6 countries / 10 cultures / 10 accessibility records).
- [ ] Proofread English copy once end-to-end (hero, mission, culture detail, about, metadata).
- [x] Run a clean build: `rm -rf .next && npm run typecheck && npm run lint && npm run build`.
- [x] Commit + push the English/header changes. (HEAD: `6750c59` — includes navbar/search/About/Indonesian completion)

## H-3 — Accessibility proof

- [ ] Keyboard-only walkthrough: skip link, navbar search (`Ctrl/⌘+K`), cards, theme toggles, TTS button.
- [ ] Run `axe-core` against `/`, `/countries`, `/culture/rendang`, `/about`.
- [ ] Verify focus ring visible in light, dark, and high-contrast modes.
- [ ] Confirm TTS voice matches transcript language (`en-US` + English transcript).
- [ ] Re-check alt text for every local photo.
- [x] Write a short "Accessibility commitment" note in README with what was tested (avoid over-claiming). (Added "In place today" scope.)
- [ ] Reconcile high-contrast palette with spec: Black / White / **Yellow** (README currently says Black / White / Soft-blue).

## H-2 — Content & polish

- [ ] Replace remaining placeholder photos with real licensed images: `Tari Saman`, `Edomae Sushi`, `Mole Poblano`, `Opera Buffa`.
- [ ] Add `audio_narration_url` and `sign_language_gif_url` for at least one culture if assets are available.
- [ ] Review related-culture links on `/culture/[slug]` for obvious mismatches.
- [ ] Check mobile layout at 375px and 768px: hero, grid, navbar menu, detail page.
- [ ] Install `sharp` for production image optimization.

## H-1 — Documentation & submission

- [ ] Update README: Neon setup, `DATABASE_URL`, `npm run seed`, `/culture/[slug]`, TTS, themes, local photos.
- [ ] Document fallback behaviour when `DATABASE_URL` is empty.
- [ ] Add screenshots / short demo recording (60s): Hero → Explore Heritage → Country → Culture → TTS.
- [x] Final clean build + smoke test all routes (200). (Clean build passed; smoke tests: /, /about, /cultures, /countries, /culture/borobudur, /culture/pendet-dance, /culture/batik-writing → 200.)
- [ ] Tag release: `git tag v1.0 && git push --tags`.
- [ ] Verify GitHub repo is public and README renders correctly.

## Notes / risks

- `.env.local` contains the Neon connection string and must never be committed.
- Supabase adapter is legacy; keep it documented as optional, not primary.
- Old `/cultures/[id]` route still works as a fallback; main flow uses `/culture/[slug]`.
- Judges may not have Indonesian keyboard/Locale: English UI reduces friction.
- If time runs short, prioritise H-4 + H-3 over extra photos.
