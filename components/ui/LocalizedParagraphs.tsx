"use client";

import { useLanguage } from "@/contexts/LanguageContext";

export function LocalizedParagraphs({
  en,
  id,
  className,
}: {
  en: string[];
  id: string[];
  className?: string;
}) {
  const { language } = useLanguage();
  const paragraphs = language === "id" ? id : en;

  return (
    <div className={className}>
      {paragraphs.map((paragraph) => (
        <p key={paragraph.slice(0, 40)}>{paragraph}</p>
      ))}
    </div>
  );
}
