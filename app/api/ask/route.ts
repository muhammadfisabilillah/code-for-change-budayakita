import { NextResponse } from "next/server";
import { retrieve, type ChatLanguage } from "@/lib/chat-knowledge";

export const runtime = "nodejs";

/** Tiny in-memory throttle so a public demo cannot exhaust a free-tier key. */
const attempts = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 12;

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (attempts.get(ip) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    attempts.set(ip, recent);
    return true;
  }
  recent.push(now);
  attempts.set(ip, recent);
  return false;
}

function systemPrompt(language: ChatLanguage, context: string): string {
  const languageRule =
    language === "id"
      ? "Answer in Indonesian (Bahasa Indonesia)."
      : "Answer in English.";
  const fallback =
    language === "id"
      ? 'If the context has no relevant entry, say honestly: "Belum ada di koleksi BudayaKita." and suggest exploring the collection. Never invent facts.'
      : 'If the context has no relevant entry, say honestly: "That is not in the BudayaKita collection." and suggest exploring the collection. Never invent facts.';

  return [
    "You are the BudayaKita Global culture assistant.",
    languageRule,
    "Answer using ONLY the CONTEXT below. Be warm, concise (max 120 words), and factual.",
    "Mention the names of the entries you used so the user can find them.",
    "Do not use markdown headings. Plain prose or a short bullet list is fine.",
    fallback,
    "",
    "CONTEXT:",
    context || "(no relevant entries)",
  ].join("\n");
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      question?: unknown;
      language?: unknown;
    };

    const language: ChatLanguage = body.language === "id" ? "id" : "en";
    const question =
      typeof body.question === "string"
        ? body.question.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 500)
        : "";

    if (question.length < 3) {
      return NextResponse.json(
        { error: "Pertanyaan terlalu pendek / Question is too short." },
        { status: 400 },
      );
    }

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (rateLimited(ip)) {
      return NextResponse.json(
        {
          error:
            language === "id"
              ? "Terlalu banyak pertanyaan. Tunggu sebentar ya."
              : "Too many questions. Please wait a moment.",
        },
        { status: 429 },
      );
    }

    // Deterministic, grounded retrieval — always available, even without a key.
    const result = retrieve(question, language);
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ ...result, mode: "retrieval" });
    }

    try {
      const response = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
            messages: [
              { role: "system", content: systemPrompt(language, result.context) },
              { role: "user", content: question },
            ],
            temperature: 0.2,
            max_tokens: 400,
          }),
          signal: AbortSignal.timeout(12_000),
        },
      );

      if (!response.ok) throw new Error(`Groq responded ${response.status}`);

      const payload = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const answer = payload.choices?.[0]?.message?.content?.trim();

      if (!answer) throw new Error("Groq returned an empty answer");

      return NextResponse.json({
        answer,
        sources: result.sources,
        found: result.found,
        mode: "llm",
      });
    } catch (error) {
      // Network issue, exhausted free tier, or bad key — fall back silently.
      console.error("Groq unavailable, using curated retrieval:", error);
      return NextResponse.json({ ...result, mode: "retrieval" });
    }
  } catch {
    return NextResponse.json(
      { error: "Permintaan tidak valid / Invalid request." },
      { status: 400 },
    );
  }
}
