"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Contrast, Menu, Moon, Sun, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { T } from "@/components/ui/T";
import { NavbarSearch } from "@/components/layout/navbar-search";
import { useAccessibility } from "@/contexts/AccessibilityContext";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { CultureChat } from "@/components/culture-chat";
import { cn } from "@/lib/utils";
import type { Country, CultureWithMeta } from "@/lib/types";

const NAV_LINKS = [
  { href: "/", label: "Home", labelId: "Beranda" },
  { href: "/countries", label: "Countries", labelId: "Negara" },
  { href: "/cultures", label: "Cultures", labelId: "Budaya" },
  { href: "/about", label: "About", labelId: "Tentang" },
  { href: "/contribute", label: "Contribute", labelId: "Kontribusi" },
] as const;

/** Kept out of the cramped mid-size navbar, still visible in the mobile menu. */
const DESKTOP_ONLY = new Set<string>(["/contribute"]);

interface NavbarProps {
  cultures: Pick<
    CultureWithMeta,
    "id" | "name" | "type" | "detail_desc" | "country"
  >[];
  countries: Pick<Country, "id" | "name" | "iso_code" | "flag_url">[];
}

export function Navbar({ cultures, countries }: NavbarProps) {
  const pathname = usePathname();
  const { highContrast, toggleHighContrast, darkMode, toggleDarkMode } =
    useAccessibility();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const menuId = "primary-navigation";

  React.useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background">
      <div className="border-b border-border/70">
        <div className="container flex h-8 items-center">
          <p className="hidden text-[10px] font-medium uppercase tracking-widest text-muted-foreground sm:block">
            <T en="An atlas of living traditions" id="Atlas tradisi yang hidup" />
          </p>
        </div>
      </div>

      <nav
        aria-label="Primary"
        className="container flex h-16 items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-baseline gap-2 rounded-sm font-normal tracking-tight text-foreground transition-colors duration-500 ease-out hover:text-accent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <span className="text-lg font-light tracking-tight">BudayaKita</span>
            <span className="hidden text-[10px] font-medium uppercase tracking-widest text-muted-foreground sm:inline">
              Global
            </span>
          </Link>
        </div>

        <ul className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <li
              key={link.href}
              className={cn(DESKTOP_ONLY.has(link.href) && "hidden lg:block")}
            >
              <Link
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "inline-flex h-10 items-center text-xs font-medium uppercase tracking-widest transition-colors duration-500 ease-out",
                  "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  isActive(link.href)
                    ? "text-foreground underline decoration-1 underline-offset-8"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <T en={link.label} id={link.labelId} />
              </Link>
            </li>
          ))}
          <li>
            <LanguageToggle />
          </li>
          <li>
            <CultureChat />
          </li>
        </ul>

        <div className="flex items-center gap-1 sm:gap-2">
          <NavbarSearch cultures={cultures} countries={countries} />

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleDarkMode}
            aria-pressed={darkMode}
            aria-label={
              darkMode ? "Disable dark mode" : "Enable dark mode"
            }
            title={darkMode ? "Disable dark mode" : "Enable dark mode"}
            className="rounded-sm text-muted-foreground transition-all duration-500 ease-out hover:text-foreground"
          >
            {darkMode ? (
              <Sun aria-hidden="true" />
            ) : (
              <Moon aria-hidden="true" />
            )}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleHighContrast}
            aria-pressed={highContrast}
            aria-label={
              highContrast
                ? "Disable high contrast mode"
                : "Enable high contrast mode"
            }
            title={
              highContrast
                ? "Disable high contrast mode"
                : "Enable high contrast mode"
            }
            className="rounded-sm text-muted-foreground transition-all duration-500 ease-out hover:text-foreground"
          >
            <Contrast aria-hidden="true" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="rounded-sm transition-all duration-500 ease-out md:hidden"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <X aria-hidden="true" />
            ) : (
              <Menu aria-hidden="true" />
            )}
          </Button>
        </div>
      </nav>

      {menuOpen && (
        <div id={menuId} className="border-t border-border md:hidden">
          <ul className="container flex flex-col py-4">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={cn(
                    "flex h-12 items-center text-xs font-medium uppercase tracking-widest transition-colors duration-500 ease-out",
                    "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    isActive(link.href)
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <T en={link.label} id={link.labelId} />
                </Link>
              </li>
            ))}
            <li>
              <LanguageToggle />
            </li>
            <li>
              <CultureChat />
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
