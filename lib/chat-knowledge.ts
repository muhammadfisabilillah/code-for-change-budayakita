/**
 * Curated knowledge base for the "Ask BudayaKita" assistant.
 *
 * Retrieval is deterministic and runs entirely on our bundled content, so the
 * chat still works without an API key. The Groq route handler uses the same
 * sources as grounding context for the language model.
 */

import { cultureDetailsEn } from "./culture-content-en";
import { cultureDetailsId } from "./culture-content-id";
import { cultureSlug } from "./culture-slugs";
import { getCountries, getCultures } from "./data";
import { seedCountries } from "./seed";

export type ChatLanguage = "en" | "id";

export interface ChatSource {
  id: string;
  type: "culture" | "country";
  title: string;
  category: string;
  excerpt: string;
  href: string;
}

export interface RetrievalResult {
  answer: string;
  sources: ChatSource[];
  context: string;
  found: boolean;
}

interface Localized {
  en: string;
  id: string;
}

interface Doc {
  key: string;
  type: "culture" | "country";
  href: string;
  titles: Localized;
  categories: Localized;
  intros: Localized;
  bodies: Localized;
  extras: Localized;
  /** Normalized, concatenated fields used for matching. */
  search: {
    title: string;
    category: string;
    intro: string;
    body: string;
    extras: string;
  };
}

const STOPWORDS = new Set([
  "the", "a", "an", "and", "or", "of", "in", "on", "for", "to", "with",
  "is", "are", "was", "were", "be", "can", "could", "would", "should",
  "what", "which", "who", "where", "when", "why", "how", "tell", "about",
  "from", "does", "did", "do", "you", "please", "me", "more", "some", "come",
  "apa", "dan", "yang", "di", "dari", "untuk", "dengan", "bagaimana",
  "mengapa", "dimana", "mana", "asal", "cerita", "ceritakan", "tahu",
  "budaya", "negara", "tradisi", "saya", "kami", "iya", "ada", "ini", "itu",
]);

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function tokenize(question: string): string[] {
  return normalize(question)
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length >= 3 && !STOPWORDS.has(token));
}

function truncate(text: string, max = 240): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max / 2 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

const COUNTRY_NAMES_ID: Record<string, string> = {
  Indonesia: "Indonesia",
  Japan: "Jepang",
  Mexico: "Meksiko",
  Italy: "Italia",
  India: "India",
  Nigeria: "Nigeria",
};

const TYPE_ID: Record<string, string> = {
  Food: "Kuliner",
  Dance: "Tari",
  Art: "Seni",
  Language: "Bahasa",
};

function makeDoc(input: Omit<Doc, "search">): Doc {
  const joined = (a: string, b: string) => normalize(`${a} ${b}`);
  return {
    ...input,
    search: {
      title: joined(input.titles.en, input.titles.id),
      category: joined(input.categories.en, input.categories.id),
      intro: joined(input.intros.en, input.intros.id),
      body: joined(input.bodies.en, input.bodies.id),
      extras: joined(input.extras.en, input.extras.id),
    },
  };
}

const docs: Doc[] = [
  ...cultureDetailsEn.map((culture) => {
    const localized = cultureDetailsId.find((item) => item.slug === culture.slug);
    const country = culture.category.split("•")[0]?.trim() ?? "";
    return makeDoc({
      key: culture.slug,
      type: "culture",
      href: `/culture/${culture.slug}`,
      titles: { en: culture.title, id: localized?.title ?? culture.title },
      categories: { en: culture.category, id: localized?.category ?? culture.category },
      intros: { en: culture.intro, id: localized?.intro ?? culture.intro },
      bodies: {
        en: culture.body.join(" "),
        id: localized?.body?.join(" ") ?? culture.body.join(" "),
      },
      extras: {
        en: `${culture.altText} ${culture.transcript}`,
        id: `${localized?.altText ?? culture.altText} ${localized?.transcript ?? culture.transcript}`,
      },
    });
  }),
  ...seedCountries.map((country) =>
    makeDoc({
      key: country.id,
      type: "country",
      href: `/countries/${country.id}`,
      titles: { en: country.name, id: COUNTRY_NAMES_ID[country.name] ?? country.name },
      categories: {
        en: `Country · ${country.iso_code}`,
        id: `Negara · ${country.iso_code}`,
      },
      intros: { en: country.description, id: country.description },
      bodies: { en: "", id: "" },
      extras: { en: country.iso_code, id: country.iso_code },
    }),
  ),
];

/** Refresh DB-backed knowledge at most once a minute. */
let cachedDocs: { docs: Doc[]; expiresAt: number } | null = null;
const CACHE_MS = 60_000;

function cloneDoc(doc: Doc): Doc {
  return {
    ...doc,
    titles: { ...doc.titles },
    categories: { ...doc.categories },
    intros: { ...doc.intros },
    bodies: { ...doc.bodies },
    extras: { ...doc.extras },
    search: { ...doc.search },
  };
}

/**
 * Merge the curated editorial content with live DB rows. Cultures that exist
 * in both get their DB alt text / transcript added to the searchable fields;
 * cultures that exist only in the DB become searchable automatically.
 */
async function currentDocs(): Promise<Doc[]> {
  const now = Date.now();
  if (cachedDocs && cachedDocs.expiresAt > now) return cachedDocs.docs;

  try {
    const [cultures, countries] = await Promise.all([
      getCultures(),
      getCountries(),
    ]);
    const merged = docs.map(cloneDoc);
    const culturesBySlug = new Map(
      merged
        .filter((doc) => doc.type === "culture")
        .map((doc) => [doc.key, doc]),
    );

    for (const culture of cultures) {
      const slug = cultureSlug(culture.name);
      const countryName = culture.country?.name ?? "";
      const altText = culture.accessibility?.alt_text ?? "";
      const transcript = culture.accessibility?.transcript ?? "";
      const extra = `${culture.detail_desc} ${countryName} ${altText} ${transcript}`;
      const existing = culturesBySlug.get(slug);

      if (existing) {
        existing.search.intro = `${existing.search.intro} ${normalize(extra)}`;
        existing.search.extras = `${existing.search.extras} ${normalize(extra)}`;
        existing.extras.en = `${existing.extras.en} ${extra}`;
        existing.extras.id = `${existing.extras.id} ${extra}`;
        continue;
      }

      const doc = makeDoc({
        key: slug,
        type: "culture",
        href: `/cultures/${culture.id}`,
        titles: { en: culture.name, id: culture.name },
        categories: {
          en: `${countryName || "World"} • ${culture.type}`,
          id: `${countryName || "Dunia"} • ${TYPE_ID[culture.type] ?? culture.type}`,
        },
        intros: { en: culture.detail_desc, id: culture.detail_desc },
        bodies: { en: "", id: "" },
        extras: { en: `${altText} ${transcript}`, id: `${altText} ${transcript}` },
      });
      merged.push(doc);
      culturesBySlug.set(slug, doc);
    }

    const knownCountries = new Set(
      merged
        .filter((doc) => doc.type === "country")
        .map((doc) => doc.titles.en),
    );
    for (const country of countries) {
      if (knownCountries.has(country.name)) continue;
      merged.push(
        makeDoc({
          key: country.id,
          type: "country",
          href: `/countries/${country.id}`,
          titles: {
            en: country.name,
            id: COUNTRY_NAMES_ID[country.name] ?? country.name,
          },
          categories: {
            en: `Country · ${country.iso_code}`,
            id: `Negara · ${country.iso_code}`,
          },
          intros: { en: country.description, id: country.description },
          bodies: { en: "", id: "" },
          extras: { en: country.iso_code, id: country.iso_code },
        }),
      );
    }

    cachedDocs = { docs: merged, expiresAt: now + CACHE_MS };
    return merged;
  } catch (error) {
    console.error(
      "Chat knowledge: DB refresh failed, using bundled content:",
      error,
    );
    return docs;
  }
}

function scoreDoc(
  doc: Doc,
  tokens: string[],
  question: string,
): { score: number; matched: number; titleHit: boolean; exact: boolean } {
  let score = 0;
  let matched = 0;
  let titleHit = false;

  for (const token of tokens) {
    let hit = false;
    if (doc.search.title.includes(token)) {
      score += 6;
      hit = true;
      titleHit = true;
    }
    if (doc.search.category.includes(token)) {
      score += 3;
      hit = true;
    }
    if (doc.search.intro.includes(token)) {
      score += 3;
      hit = true;
    }
    if (doc.search.body.includes(token)) {
      score += 1;
      hit = true;
    }
    if (doc.search.extras.includes(token)) {
      score += 1;
      hit = true;
    }
    if (hit) matched += 1;
  }

  const normalizedQuestion = normalize(question).trim();
  const exact =
    normalizedQuestion.length > 3 &&
    Object.values(doc.search).join(" ").includes(normalizedQuestion);
  if (exact) score += 5;

  return { score, matched, titleHit, exact };
}

export async function retrieve(
  question: string,
  language: ChatLanguage,
): Promise<RetrievalResult> {
  const tokens = tokenize(question);
  const ranked = (await currentDocs())
    .map((doc) => ({ doc, ...scoreDoc(doc, tokens, question) }))
    // Require a title match, two independent token matches, or an exact phrase —
    // otherwise unrelated questions slip in through a single weak word.
    .filter(
      (entry) =>
        entry.score > 0 &&
        (entry.titleHit || entry.matched >= 2 || entry.exact),
    )
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  if (ranked.length === 0) {
    const answer =
      language === "id"
        ? "Belum ada di koleksi kami. Coba tanya soal budaya tertentu (misalnya Tari Saman, ikebana, atau rendang) atau sebutkan negara, lalu jelajahi semua budaya di halaman Jelajahi budaya."
        : "I don't have that in our collection yet. Try asking about a specific tradition (for example Tari Saman, ikebana, or rendang) or name a country — or browse all cultures via the Explore cultures page.";
    return { answer, sources: [], context: "", found: false };
  }

  const sources: ChatSource[] = ranked.map(({ doc }) => ({
    id: doc.key,
    type: doc.type,
    title: doc.titles[language],
    category: doc.categories[language],
    excerpt: truncate(doc.intros[language] || doc.bodies[language]),
    href: doc.href,
  }));

  const context = ranked
    .map(({ doc }) =>
      [
        `Title: ${doc.titles.en}${doc.titles.id === doc.titles.en ? "" : ` / ${doc.titles.id}`}`,
        `Category: ${doc.categories.en}`,
        `Summary: ${doc.intros.en}`,
        `Details: ${truncate(doc.bodies.en || doc.intros.en, 900)}`,
        `Accessibility: ${truncate(doc.extras.en, 500)}`,
      ].join("\n"),
    )
    .join("\n\n---\n\n");

  const header =
    language === "id"
      ? `Saya menemukan ${sources.length} entri terkait di koleksi kami:\n\n`
      : `I found ${sources.length} related ${sources.length === 1 ? "entry" : "entries"} in our collection:\n\n`;

  const answer =
    header +
    sources
      .map((source) => `• ${source.title} — ${source.category}: ${source.excerpt}`)
      .join("\n\n");

  return { answer, sources, context, found: true };
}
