"use client";

import type { ReactNode } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

/** Renders the English or Indonesian version of a short UI string. */
export function T({
  en,
  id,
  className,
}: {
  en: ReactNode;
  id: ReactNode;
  className?: string;
}) {
  const { language } = useLanguage();
  return <span className={className}>{language === "id" ? id : en}</span>;
}
