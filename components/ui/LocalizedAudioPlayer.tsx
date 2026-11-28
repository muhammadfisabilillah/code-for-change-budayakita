"use client";

import { AudioPlayer } from "@/components/ui/AudioPlayer";
import { useLanguage } from "@/contexts/LanguageContext";

export function LocalizedAudioPlayer({
  en,
  id,
  lang,
}: {
  en: string;
  id: string;
  lang?: string;
}) {
  const { language } = useLanguage();
  return (
    <AudioPlayer
      text={language === "id" ? id : en}
      lang={lang ?? (language === "id" ? "id-ID" : "en-US")}
    />
  );
}
