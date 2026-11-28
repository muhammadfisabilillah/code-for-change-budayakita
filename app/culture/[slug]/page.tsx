import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Camera,
  Eye,
  Volume2,
} from "lucide-react";
import { LocalizedAudioPlayer } from "@/components/ui/LocalizedAudioPlayer";
import { CultureCard } from "@/components/ui/CultureCard";
import { Reveal } from "@/components/reveal";
import { T } from "@/components/ui/T";
import { LocalizedParagraphs } from "@/components/ui/LocalizedParagraphs";
import { cultureDetailsEn } from "@/lib/culture-content-en";
import { cultureDetailsId } from "@/lib/culture-content-id";

interface CultureDetail {
  slug: string;
  category: string;
  title: string;
  heroImage: string;
  photoCredit: string;
  photoCreditUrl: string;
  intro: string;
  body: string[];
  altText: string;
  transcript: string;
  audioUrl: string;
  relatedSlugs: string[];
}

const cultureDetails: CultureDetail[] = cultureDetailsEn;

function findCulture(slug: string) {
  return cultureDetails.find((culture) => culture.slug === slug);
}

function findCultureId(slug: string) {
  return cultureDetailsId.find((culture) => culture.slug === slug);
}

export function generateStaticParams() {
  return cultureDetails.map((culture) => ({ slug: culture.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const culture = findCulture(params.slug);
  if (!culture) return { title: "Culture not found" };
  return { title: culture.title, description: culture.intro };
}

export default function CultureDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const culture = findCulture(params.slug);
  if (!culture) notFound();
  const localized = findCultureId(params.slug);

  const related = culture.relatedSlugs
    .map((slug) => findCulture(slug))
    .filter((item): item is CultureDetail => Boolean(item));

  return (
    <div className="page-shell min-h-screen bg-stone-50 dark:bg-stone-950">
      <Link
        href="/"
        className="back-button fixed left-6 top-24 z-40 rounded-sm border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium uppercase tracking-widest text-white backdrop-blur-sm transition-all duration-300 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-stone-900 md:left-12"
      >
        <T en="← Back" id="← Kembali" />
      </Link>

      <section className="relative h-[60vh] overflow-hidden md:h-[80vh]">
        <Image
          src={culture.heroImage}
          alt={culture.altText}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-stone-900/20 via-transparent to-stone-900/60"
        />

        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-6 pb-16 md:px-12 md:pb-20">
          <p className="mb-4 text-xs font-medium uppercase tracking-widest text-stone-300">
            <T en={culture.category} id={localized?.category ?? culture.category} />
          </p>
          <h1 className="max-w-4xl text-4xl font-light tracking-tight text-white md:text-6xl lg:text-7xl">
            <T en={culture.title} id={localized?.title ?? culture.title} />
          </h1>
        </div>

        <p className="absolute bottom-6 right-6 z-10 text-[10px] italic text-white/70">
          {culture.photoCredit}
        </p>
      </section>

      <article className="mx-auto max-w-3xl px-6 py-24 md:px-12 md:py-32">
        <Reveal>
          <p className="mb-12 text-xl font-light leading-relaxed text-stone-700 first-letter:mr-2 first-letter:text-5xl first-letter:font-light first-letter:text-stone-900 dark:text-stone-300 dark:first-letter:text-stone-100 md:text-2xl">
            <T en={culture.intro} id={localized?.intro ?? culture.intro} />
          </p>
          <LocalizedParagraphs
            en={culture.body}
            id={localized?.body ?? culture.body}
            className="space-y-6 text-base leading-[1.8] text-stone-600 dark:text-stone-400 md:text-lg"
          />
        </Reveal>

        <Reveal>
          <section
            aria-labelledby="accessibility-heading"
            className="mt-16 border-t border-stone-200 pt-12 dark:border-stone-800"
          >
            <h2
              id="accessibility-heading"
              className="mb-8 text-xs font-medium uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400"
            >
              <T en="Accessibility & context" id="Aksesibilitas & konteks" />
            </h2>

            <div className="grid grid-cols-1 gap-10">
              <div className="flex gap-4">
                <Eye
                  className="mt-0.5 size-5 shrink-0 text-stone-400"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="mb-2 text-sm font-medium text-stone-900 dark:text-stone-100">
                    <T en="Visual description" id="Deskripsi visual" />
                  </h3>
                  <p className="text-base leading-relaxed text-stone-600 dark:text-stone-400">
                    <T en={culture.altText} id={localized?.altText ?? culture.altText} />
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-3 text-xs font-medium uppercase tracking-widest text-stone-500 dark:text-stone-400">
                  <T en="Audio narration" id="Narasi audio" />
                </p>
                <LocalizedAudioPlayer
                  en={culture.transcript}
                  id={localized?.transcript ?? culture.transcript}
                />
              </div>

              <div className="flex gap-4">
                <Volume2
                  className="mt-0.5 size-5 shrink-0 text-stone-400"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="mb-2 text-sm font-medium text-stone-900 dark:text-stone-100">
                    <T en="Narration transcript" id="Transkrip narasi" />
                  </h3>
                  <div className="max-h-64 overflow-y-auto rounded-sm border border-stone-200 bg-stone-50 p-6 dark:border-stone-800 dark:bg-stone-900">
                    <p className="text-base leading-relaxed text-stone-600 dark:text-stone-400">
                      <T en={culture.transcript} id={localized?.transcript ?? culture.transcript} />
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <Camera
                  className="mt-0.5 size-5 shrink-0 text-stone-400"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="mb-2 text-sm font-medium text-stone-900 dark:text-stone-100">
                    <T en="Image attribution" id="Kredit gambar" />
                  </h3>
                  <p className="text-base leading-relaxed text-stone-600 dark:text-stone-400">
                    {culture.photoCreditUrl ? (
                      <a
                        href={culture.photoCreditUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="underline decoration-stone-300 underline-offset-4 transition-colors duration-500 ease-out hover:text-accent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        {culture.photoCredit}
                      </a>
                    ) : (
                      culture.photoCredit
                    )}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </Reveal>

        <Reveal>
          <section
            aria-labelledby="related-heading"
            className="mt-24 border-t border-stone-200 pt-12 dark:border-stone-800"
          >
            <h2
              id="related-heading"
              className="mb-8 text-xs font-medium uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400"
            >
              <T en="You may also explore" id="Mungkin juga ingin menjelajahi" />
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {related.map((item) => (
                <CultureCard
                  key={item.slug}
                  category={item.category}
                  title={item.title}
                  image={item.heroImage}
                  alt={item.altText}
                  href={`/culture/${item.slug}`}
                />
              ))}
            </div>
          </section>
        </Reveal>
      </article>
    </div>
  );
}
