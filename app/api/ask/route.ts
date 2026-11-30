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

function sanitize(value: unknown): string {
  return typeof value === "string"
    ? value.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 500)
    : "";
}

interface ChatTurn {
  role: "user" | "assistant";
  text: string;
}

function parseHistory(value: unknown): ChatTurn[] {
  if (!Array.isArray(value)) return [];
  const turns: ChatTurn[] = [];
  for (const item of value.slice(-6)) {
    if (typeof item !== "object" || item === null) continue;
    const raw = item as { role?: unknown; text?: unknown };
    if (raw.role !== "user" && raw.role !== "assistant") continue;
    const text = sanitize(raw.text);
    if (text) turns.push({ role: raw.role, text });
  }
  return turns;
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
    "For follow-up questions such as 'where is it from?', refer to the entry discussed in the conversation history and answer from CONTEXT.",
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
      history?: unknown;
      topic?: unknown;
    };

    const language: ChatLanguage = body.language === "id" ? "id" : "en";
    const question = sanitize(body.question);
    const history = parseHistory(body.history);
    const topic = sanitize(body.topic);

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
    // Follow-ups ("where is it from?") often carry no searchable keyword, so
    // retry with the last discussed topic + previous question as context.
    let result = await retrieve(question, language);
    if (!result.found) {
      const recentUser =
        [...history].reverse().find((turn) => turn.role === "user")?.text ?? "";
      const resolvedQuery = [topic, recentUser, question]
        .filter(Boolean)
        .join(" ");
      if (resolvedQuery.length > question.length) {
        const retry = await retrieve(resolvedQuery, language);
        if (retry.found) result = retry;
      }
    }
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
              ...history.slice(-4).map((turn) => ({
                role: turn.role,
                content: turn.text,
              })),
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
