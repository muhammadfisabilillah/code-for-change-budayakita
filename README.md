# BudayaKita Global

**An inclusive digital platform celebrating world cultural heritage — designed for everyone, without barriers.**

---

## About

Cultural heritage is often documented in ways that exclude the very people it belongs to. Museum and archive websites frequently lack alt text, transcripts, keyboard navigation, and readable contrast — leaving blind, deaf, and motor-impaired visitors unable to take part in stories that are collectively theirs.

**BudayaKita Global** is our answer: a premium, editorial-style atlas of world cultures built with **WCAG 2.1 AA** as a design foundation rather than an afterthought. Every cultural entry pairs beautiful imagery with meaningful alternative text, narration, transcripts, and sign-language context. The interface stays calm and spacious — inspired by architecture and culture magazines — so the content, not the chrome, does the talking.

Built for the **Code for Change** hackathon.

---

## Key Features

- **Architectural Editorial Design** — Generous whitespace, light-weight editorial typography, a warm stone palette, and a single restrained terracotta accent. Full-bleed hero photography, manifesto sections, magazine-style featured grids, and long-form culture storytelling.
- **Accessibility-First**
  - Screen-reader friendly semantic landmarks, headings, and ARIA attributes
  - Descriptive alt text stored alongside each cultural item
  - Narration transcripts and audio narration (with speech-synthesis fallback)
  - Sign-language context with an equivalent text alternative when media is unavailable
  - High contrast mode, keyboard navigation, skip link, and visible focus states
  - Reduced-motion support throughout
- **Theme System**
  - **Light** — warm off-white with terracotta accent
  - **Dark** — deep stone with a muted amber accent
  - **High Contrast** — pure black/white with a yellow accent
  - Preferences persist in `localStorage`; dark mode also respects the OS preference.
- **Global Search** — Find any country or cultural tradition from the navbar (`Ctrl/⌘ + K`) with full keyboard navigation.
- **Ask BudayaKita** — Ask about a culture or country in English or Indonesian. Answers are grounded in the curated collection **and live database entries** (refreshed every minute); they use Groq when `GROQ_API_KEY` is configured, and fall back to deterministic curated search when no key is available.
- **Community Contributions** — Suggest a culture at `/contribute`. Proposals require an image description (alt text) and a source, are rate-limited and spam-filtered, and are stored for review before publishing.
- **Kita, the Atlas Companion** — An original globe-bodied guide with a neutral geometric headband, a compass-star mark, and a clear face plate. Waves, thinks, and reacts while Ask BudayaKita works. Decorative to screen readers, respects reduced motion, and has a persisted pause control (WCAG 2.2.2).
- **Responsive & Performant** — Mobile-first layouts, optimized images via `next/image`, static pre-rendering for editorial routes, and graceful fallback to bundled seed data when Supabase is not configured.

---

## 🎥 Demo

Watch the 60-second demo: hero → explore heritage → country → culture → TTS narration.

▶️ [Watch on YouTube](https://youtu.be/jMaKVgoRgm8)

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI Primitives | Radix UI (`@radix-ui/react-slot`, `@radix-ui/react-dialog`) |
| Backend | Supabase (PostgreSQL, read-only anon access) |
| Animation | Framer Motion |
| Icons | Lucide React |
| Utilities | clsx, tailwind-merge |

---

## Getting Started

### Prerequisites

- Node.js 18.17 or newer
- npm 9 or newer
- A Supabase project (optional — the app runs with bundled seed data without it)

### Installation

```bash
git clone https://github.com/muhammadfisabilillah/code-for-change-budayakita.git
cd code-for-change-budayakita
npm install
```

### Environment Variables

Copy the example file and fill in your credentials:

```bash
cp .env.example .env.local
```

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key (read-only access) |
| `SUPABASE_URL` | Used by the seeder script |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-only** key used by `npm run seed:supabase`; never expose it in browser code |
| `DATABASE_URL` | Neon connection string (primary data source). When empty, bundled seed data is used. |
| `GROQ_API_KEY` | **Optional, server-only.** Groq API key for natural-language answers in Ask BudayaKita. Get a free key at [console.groq.com/keys](https://console.groq.com/keys). |
| `GROQ_MODEL` | Optional Groq model override (default: `openai/gpt-oss-20b`). |

If `DATABASE_URL` is empty, the app automatically falls back to the curated data in `lib/seed.ts`. If `GROQ_API_KEY` is empty, Ask BudayaKita automatically uses curated search instead of an external API.

### Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Other Scripts

```bash
npm run build       # production build
npm run start       # serve the production build
npm run lint        # ESLint
npm run typecheck   # TypeScript check
npm run seed        # populate Neon with starter data
npm run migrate:submissions  # create the culture_submissions table + RLS policy
```

The database schema lives in [`supabase/schema.sql`](supabase/schema.sql). Run it in the SQL editor before seeding. Community submission storage is defined in [`supabase/submissions.sql`](supabase/submissions.sql) — apply it once with `npm run migrate:submissions` before using `/contribute`.

---

## Accessibility Commitment

Accessibility is a requirement, not a feature flag. We aim to meet **WCAG 2.1 AA** across the experience: every interactive element is keyboard reachable with a visible focus indicator, media has text alternatives, motion respects user preferences, and contrast is verified in all three themes.

**In place today**
- Skip link jumps to `#main-content`; visible focus rings on controls, including high-contrast overrides.
- Media: database alt text, toggleable transcript, audio/TTS narration, sign-language fallback text.
- Motion: `prefers-reduced-motion` respected via CSS and Framer Motion.
- Themes: light / dark / high-contrast (Black / White / Yellow), preference persisted.
- Search: full keyboard support (`Ctrl/⌘+K`, arrows, Enter, Esc) with focus management.
- Assistant: keyboard-operable dialog, `aria-live` response announcements, focus returned to the trigger, EN/ID labels, and no dependence on an external API.
- Mascot: decorative (`aria-hidden`), no tab stop, static pose under `prefers-reduced-motion`, and a separate pause button whose preference is saved in `localStorage`.

If you find a barrier, please open an issue — fixing it is a contribution to everyone's heritage.

---

## Author

**Muhammad Fisabilillah** — [https://github.com/muhammadfisabilillah](https://github.com/muhammadfisabilillah)

---

## License

Released under the [MIT License](LICENSE).
