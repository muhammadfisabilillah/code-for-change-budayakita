import type { Metadata } from "next";
import {
  Accessibility,
  Contrast,
  Keyboard,
  Captions,
  Hand,
  Search,
  Moon,
} from "lucide-react";
import { T } from "@/components/ui/T";
import { Reveal } from "@/components/reveal";

export const metadata: Metadata = {
  title: "Accessibility",
  description:
    "How BudayaKita Global meets WCAG 2.1 AA: keyboard navigation, high contrast, transcripts, and reduced motion.",
};

const INDONESIAN_FEATURES: Record<string, string> = {
  "Full keyboard support":
    "Dukungan keyboard lengkap",
  "High contrast mode":
    "Mode kontras tinggi",
  "Transcripts & captions":
    "Transkrip & judul",
  "Reduced motion":
    "Gerakan ringan",
  "Global search":
    "Pencarian global",
  "Night gallery":
    "Galeri malam",
  "Sign language":
    "Bahasa isyarat",
};

const INDONESIAN_FEATURE_BODIES: Record<string, string> = {
  "Every interactive element is reachable and operable by keyboard, with a highly visible focus ring on each control.":
    "Setiap elemen interaktif dapat dicapai dan dioperasikan melalui keyboard, dengan cincin fokus yang sangat terlihat pada setiap kontrol.",
  "Toggle the Black / White / Soft-blue palette from the navbar. Your preference is saved for next time.":
    "Beralih palette hitam putih dan biru lembut dari navbar. Preferensi Anda disimpan untuk digunakan berikutnya.",
  "Audio and visual media include a toggleable transcript that serves as a full text alternative.":
    "Media audio dan visual mencakup transkrip yang dapat ditampilkan sebagai teks alternatif lengkap.",
  "Animations automatically respect your system’s prefers-reduced-motion setting.":
    "Animasi secara otomatis mengikuti pengatur prefers-reduced-motion dari sistem Anda.",
  "Find any country or cultural tradition from the navbar — mouse or keyboard, with Ctrl/⌘+K as a shortcut.":
    "Temukan negara mana pun atau tradisi budaya dari navbar — dengan mouse atau keyboard, dengan pintasan Ctrl/⌘+K.",
  "A muted stone-950 dark theme keeps the editorial calm after sunset, with amber accents instead of harsh neon.":
    "Tema gelap batu-950 yang redup menenangkan setelah matahari terbenam, dengan aksen amber, bukan neon yang kuat.",
  "Entries include a sign language interpretation when available, with an equivalent text alternative always provided.":
    "Entri menyertakan interpretasi bahasa isyarat ketika tersedia, dengan alternatif teks setara yang selalu disediakan.",
};

const FEATURES = [
  {
    icon: Keyboard,
    title: "Full keyboard support",
    body: "Every interactive element is reachable and operable by keyboard, with a highly visible focus ring on each control.",
  },
  {
    icon: Contrast,
    title: "High contrast mode",
    body: "Toggle the Black / White / Soft-blue palette from the navbar. Your preference is saved for next time.",
  },
  {
    icon: Captions,
    title: "Transcripts & captions",
    body: "Audio and visual media include a toggleable transcript that serves as a full text alternative.",
  },
  {
    icon: Accessibility,
    title: "Reduced motion",
    body: "Animations automatically respect your system’s prefers-reduced-motion setting.",
  },
  {
    icon: Search,
    title: "Global search",
    body: "Find any country or cultural tradition from the navbar — mouse or keyboard, with Ctrl/⌘+K as a shortcut.",
  },
  {
    icon: Moon,
    title: "Night gallery",
    body: "A muted stone-950 dark theme keeps the editorial calm after sunset, with amber accents instead of harsh neon.",
  },
  {
    icon: Hand,
    title: "Sign language",
    body: "Entries include a sign language interpretation when available, with an equivalent text alternative always provided.",
  },
];

export default function AboutPage() {
  return (
    <div className="container py-12">
      <header className="max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
          <T en="Built for everyone" id="Dibuat untuk semua orang" />
        </h1>
        <p className="mt-3 text-lg text-muted-foreground text-pretty">
          <T
            en="BudayaKita Global is designed to meet WCAG 2.1 AA so that people with visual, auditory, and motor impairments can explore world cultures with the same richness as anyone else."
            id="BudayaKita Global dirancang untuk memenuhi WCAG 2.1 AA sehingga orang dengan gangguan penglihatan, pendengaran, dan motor dapat menjelajahi budaya dunia dengan kekayaan yang sama seperti semua orang."
          />
        </p>
      </header>

      <section
        aria-label="Accessibility features"
        className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2"
      >
        {FEATURES.map((feature) => {
          const Icon = feature.icon;
          return (
            <Reveal key={feature.title} className="h-full">
              <article className="h-full rounded-lg border border-border bg-card p-6 shadow-sm transition-shadow duration-300 hover:shadow-md focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background">
                <span className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-lg font-semibold">
                  <T
                    en={feature.title}
                    id={INDONESIAN_FEATURES[feature.title] ?? feature.title}
                  />
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  <T
                    en={feature.body}
                    id={INDONESIAN_FEATURE_BODIES[feature.body] ?? feature.body}
                  />
                </p>
              </article>
            </Reveal>
          );
        })}
      </section>

      <Reveal>
        <section
          aria-labelledby="commitment-heading"
          className="border-t border-stone-200 dark:border-stone-800"
        >
          <div className="mx-auto max-w-4xl px-6 py-24 text-center md:px-12 md:py-32">
            <p className="mb-6 text-xs font-medium uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400">
              <T en="Our commitment" id="Komitmen kami" />
            </p>
            <h2
              id="commitment-heading"
              className="text-3xl font-light leading-tight tracking-tight text-stone-900 dark:text-stone-50 md:text-5xl"
            >
              <T
                en="We use semantic HTML landmarks, Radix UI primitives for robust accessibility, and continuous review against the WCAG 2.1 AA checklist. If you encounter a barrier, we want to hear about it."
                id="Kami menggunakan HTML semantik, primitif Radix UI untuk aksesibilitas yang kuat, dan tinjau berkelanjutan terhadap daftar periksa WCAG 2.1 AA. Jika Anda menemukan hambatan, kami ingin mendengarnya."
              />
            </h2>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
