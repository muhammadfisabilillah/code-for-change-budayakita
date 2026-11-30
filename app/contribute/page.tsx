import type { Metadata } from "next";
import { ContributeForm } from "@/components/contribute-form";
import { T } from "@/components/ui/T";

export const metadata: Metadata = {
  title: "Suggest a Culture",
  description:
    "Propose a cultural tradition for BudayaKita Global. Every submission includes an image description so the atlas stays accessible to everyone.",
};

export default function ContributePage() {
  return (
    <div className="page-shell min-h-screen bg-stone-50 dark:bg-stone-950">
      <section className="border-b border-border">
        <div className="container py-12 md:py-16">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            <T en="Community contribution" id="Kontribusi komunitas" />
          </p>
          <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight text-balance sm:text-4xl md:text-5xl">
            <T en="Suggest a culture" id="Usulkan budaya" />
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground text-pretty">
            <T
              en="Know a tradition that belongs in this atlas? Tell us about it. Proposals are reviewed before publishing — and every entry must include a description of the photograph, so the story stays accessible to screen-reader users."
              id="Tahu tradisi yang layak masuk atlas ini? Ceritakan kepada kami. Setiap usulan akan ditinjau sebelum dipublikasikan — dan setiap entri wajib menyertakan deskripsi foto agar tetap bisa diakses pembaca layar."
            />
          </p>
        </div>
      </section>

      <section aria-labelledby="contribute-form-heading" className="container py-12 md:py-16">
        <h2 id="contribute-form-heading" className="sr-only">
          <T en="Culture proposal form" id="Formulir usulan budaya" />
        </h2>
        <div className="mx-auto max-w-3xl rounded-lg border border-border bg-background p-6 shadow-sm md:p-10">
          <ContributeForm />
        </div>
      </section>
    </div>
  );
}
