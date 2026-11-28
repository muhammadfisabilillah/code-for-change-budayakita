import Link from "next/link";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { T } from "@/components/ui/T";

const LINKS = [
  { href: "/", en: "Home", id: "Beranda" },
  { href: "/countries", en: "Countries", id: "Negara" },
  { href: "/cultures", en: "Cultures", id: "Budaya" },
  { href: "/about", en: "About", id: "Tentang" },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="container py-16 md:py-20">
        <div className="grid gap-12 md:grid-cols-[1fr_auto] md:items-start">
          <div>
            <p className="text-lg font-light tracking-tight text-foreground">
              BudayaKita <span className="text-muted-foreground">Global</span>
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
              <T
                en="An atlas of living traditions, designed for everyone, without barriers."
                id="Atlas tradisi hidup yang dirancang untuk semua orang, tanpa batasan."
              />
            </p>
          </div>

          <div>
            <p className="editorial-label mb-4">
              <T en="Navigate" id="Navigasi" />
            </p>
            <ul className="flex flex-col gap-3 text-sm">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="rounded-sm text-muted-foreground underline-offset-4 transition-colors duration-500 ease-out hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <T en={link.en} id={link.id} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            © 2026 BudayaKita Global · WCAG 2.1 AA
          </p>
          <div className="flex items-center gap-3">
            <T
              en="Language"
              id="Bahasa"
              className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground"
            />
            <LanguageToggle />
          </div>
        </div>
      </div>
    </footer>
  );
}
