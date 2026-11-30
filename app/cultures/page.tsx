import type { Metadata } from "next";
import { CultureExplorer } from "@/components/culture-explorer";
import { getCultures } from "@/lib/data";
import { T } from "@/components/ui/T";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "All Cultures",
  description:
    "Browse every documented tradition — food, dance, art, and language — with full accessibility support.",
};

export default async function CulturesPage() {
  const cultures = await getCultures();

  return (
    <>
      <section className="border-b border-border">
        <div className="container py-12">
          <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
            <T en="All cultures" id="Semua budaya" />
          </h1>
          <p className="mt-2 max-w-2xl text-muted-foreground text-pretty">
            <T
              en="Filter by tradition type or search across countries. Every entry includes alt text, a transcript, and narration options."
              id="Filter berdasarkan jenis tradisi atau cari lintas negara. Setiap entri menyertakan teks alternatif, transkrip, dan opsi narasi."
            />
          </p>
        </div>
      </section>
      <CultureExplorer cultures={cultures} />
    </>
  );
}