"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Loader2, MessageCircle, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { T } from "@/components/ui/T";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import type { ChatLanguage, ChatSource } from "@/lib/chat-knowledge";
import type { MascotState } from "@/components/Mascot";

const Mascot = dynamic(
  () => import("@/components/Mascot").then((mod) => mod.Mascot),
  { ssr: false },
);

const MascotPauseButton = dynamic(
  () => import("@/components/Mascot").then((mod) => mod.MascotPauseButton),
  { ssr: false },
);

type Message = {
  id: number;
  role: "user" | "assistant";
  text: string;
  sources?: ChatSource[];
  mode?: "llm" | "retrieval" | "chat";
};

const SUGGESTIONS: Record<ChatLanguage, string[]> = {
  en: [
    "What is Tari Saman?",
    "Tell me about the Kyoto tea ceremony",
    "Which traditions come from Japan?",
    "What is Adire textile?",
  ],
  id: [
    "Apa itu Tari Saman?",
    "Ceritakan upacara teh Kyoto",
    "Budaya apa saja dari Jepang?",
    "Apa itu kain Adire?",
  ],
};

export function CultureChat() {
  const { language } = useLanguage();
  const [open, setOpen] = React.useState(false);
  const [input, setInput] = React.useState("");
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [mascotState, setMascotState] = React.useState<MascotState>("idle");
  const mascotTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const nextId = React.useRef(0);
  const logRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const flashMascot = React.useCallback((next: MascotState, ms = 1600) => {
    setMascotState(next);
    if (mascotTimer.current) clearTimeout(mascotTimer.current);
    mascotTimer.current = setTimeout(() => setMascotState("idle"), ms);
  }, []);

  React.useEffect(
    () => () => {
      if (mascotTimer.current) clearTimeout(mascotTimer.current);
    },
    [],
  );

  React.useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, loading]);

  const ask = React.useCallback(
    async (question: string) => {
      const clean = question.trim();
      if (!clean || loading) return;

      const id = () => ++nextId.current;
      setMessages((current) => [...current, { id: id(), role: "user", text: clean }]);
      setInput("");
      setLoading(true);
      setMascotState("thinking");

      try {
        const history = messages.slice(-6).map(({ role, text }) => ({
          role,
          text,
        }));
        const lastAssistant = [...messages]
          .reverse()
          .find((message) => message.role === "assistant");
        const topic = lastAssistant?.sources?.[0]?.title ?? "";

        const response = await fetch("/api/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: clean, language, history, topic }),
        });
        const data = (await response.json()) as {
          answer?: string;
          sources?: ChatSource[];
          mode?: "llm" | "retrieval" | "chat";
          error?: string;
        };
        if (!response.ok) throw new Error(data.error ?? "Request failed");

        setMessages((current) => [
          ...current,
          {
            id: id(),
            role: "assistant",
            text: data.answer ?? "",
            sources: data.sources ?? [],
            mode: data.mode ?? "retrieval",
          },
        ]);
        flashMascot("speaking", 2200);
      } catch {
        setMascotState("idle");
        setMessages((current) => [
          ...current,
          {
            id: id(),
            role: "assistant",
            text:
              language === "id"
                ? "Maaf, sedang ada gangguan. Coba lagi sebentar ya."
                : "Sorry, something went wrong. Please try again in a moment.",
          },
        ]);
      } finally {
        setLoading(false);
        setMascotState((current) => (current === "thinking" ? "idle" : current));
      }
    },
    [language, loading, messages, flashMascot],
  );

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button
          variant="ghost"
          className="h-10 gap-2 px-2 text-xs font-medium uppercase tracking-widest text-muted-foreground transition-colors duration-500 ease-out hover:text-foreground focus-visible:ring-2"
          aria-label={
            language === "id" ? "Tanya BudayaKita" : "Ask BudayaKita a question"
          }
        >
          <MessageCircle aria-hidden="true" className="size-4" />
          <span>
            <T en="Ask culture" id="Tanya budaya" />
          </span>
        </Button>
      </Dialog.Trigger>

      <Dialog.Trigger asChild>
        <button
          type="button"
          onPointerEnter={() => flashMascot("wave", 1500)}
          onClick={() => flashMascot("wave", 1500)}
          aria-label={
            language === "id"
              ? "Buka Tanya BudayaKita"
              : "Open Ask BudayaKita"
          }
          className="fixed bottom-4 right-4 z-40 grid size-16 place-items-center rounded-full border-2 border-accent bg-background shadow-lg transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transform-none motion-reduce:transition-none md:bottom-6 md:right-6"
        >
          <Mascot state={mascotState} size={52} />
        </button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-stone-950/60 backdrop-blur-[2px]" />
        <Dialog.Content
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            inputRef.current?.focus();
          }}
          className="fixed left-1/2 top-1/2 z-[61] flex max-h-[85vh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-lg border border-border bg-background shadow-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
            <div className="flex items-start gap-3">
              <Mascot state={mascotState} size={48} />
              <div>
                <Dialog.Title className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
                  <T en="Ask BudayaKita" id="Tanya BudayaKita" />
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-xs text-muted-foreground">
                  <T
                    en="Answers come from our curated collection of cultures."
                    id="Jawaban bersumber dari koleksi budaya kami."
                  />
                </Dialog.Description>
              </div>
            </div>
            <MascotPauseButton />
            <Dialog.Close asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-9 shrink-0 rounded-sm"
                aria-label={language === "id" ? "Tutup" : "Close"}
              >
                <X aria-hidden="true" className="size-4" />
              </Button>
            </Dialog.Close>
          </div>

          <div
            ref={logRef}
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            aria-label={
              language === "id" ? "Riwayat percakapan" : "Conversation history"
            }
            className="flex-1 space-y-4 overflow-y-auto px-5 py-5"
          >
            {messages.length === 0 ? (
              <div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  <T
                    en="Curious about a tradition? Pick a question or type your own."
                    id="Penasaran dengan suatu tradisi? Pilih pertanyaan atau ketik sendiri."
                  />
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {SUGGESTIONS[language].map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => void ask(suggestion)}
                      className="rounded-full border border-border bg-background px-3 py-2 text-left text-xs text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex flex-col gap-2",
                    message.role === "user" ? "items-end" : "items-start",
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[92%] rounded-lg px-4 py-3 text-sm leading-relaxed",
                      message.role === "user"
                        ? "bg-muted text-foreground"
                        : "border border-border bg-background text-foreground",
                    )}
                  >
                    <p className="whitespace-pre-wrap">{message.text}</p>
                    {message.sources && message.sources.length > 0 ? (
                      <ul className="mt-3 space-y-2 border-t border-border pt-3">
                        {message.sources.map((source) => (
                          <li key={`${source.id}-${source.href}`}>
                            <Link
                              href={source.href}
                              onClick={() => setOpen(false)}
                              className="inline-flex items-center gap-2 rounded text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                            >
                              <span>{source.title}</span>
                              <span className="text-muted-foreground">
                                {source.category}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {message.role === "assistant" && message.mode !== "chat" ? (
                      <p className="mt-2 text-[10px] uppercase tracking-widest text-muted-foreground">
                        {message.mode === "llm" ? (
                          <T en="Grounded answer" id="Jawaban berbasis sumber" />
                        ) : (
                          <T en="Curated search" id="Pencarian kurasi" />
                        )}
                      </p>
                    ) : null}
                  </div>
                </div>
              ))
            )}

            {loading ? (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2
                  aria-hidden="true"
                  className="size-4 animate-spin motion-reduce:animate-none"
                />
                <T
                  en="Looking through our collection…"
                  id="Mencari di koleksi kami…"
                />
              </div>
            ) : null}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              void ask(input);
            }}
            className="border-t border-border p-4"
          >
            <label htmlFor="ask-culture-input" className="sr-only">
              <T en="Your question" id="Pertanyaan Anda" />
            </label>
            <div className="flex gap-2">
              <input
                id="ask-culture-input"
                ref={inputRef}
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                maxLength={500}
                placeholder={
                  language === "id"
                    ? "Tanya soal budaya atau negara…"
                    : "Ask about a culture or country…"
                }
                className="h-11 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              />
              <Button
                type="submit"
                size="icon"
                disabled={loading || input.trim().length < 3}
                aria-label={language === "id" ? "Kirim" : "Send"}
              >
                <Send aria-hidden="true" className="size-4" />
              </Button>
            </div>
            <p className="mt-2 text-[10px] text-muted-foreground">
              <T
                en="Uses Groq when a key is configured; otherwise curated search."
                id="Memakai Groq jika kunci tersedia; jika tidak, pencarian kurasi."
              />
            </p>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
