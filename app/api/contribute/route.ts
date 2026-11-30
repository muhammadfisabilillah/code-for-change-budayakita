import { neon } from "@neondatabase/serverless";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const TYPES = new Set(["Food", "Dance", "Art", "Language", "Other"]);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const attempts = new Map<string, number[]>();
const WINDOW_MS = 3_600_000;
const MAX_REQUESTS = 3;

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

function text(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
}

function isUrl(value: string): boolean {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const language = body.language === "id" ? "id" : "en";

    // Honeypot: bots fill hidden fields. Respond as if successful, store nothing.
    if (text(body.website, 200)) {
      return NextResponse.json({ ok: true });
    }

    const name = text(body.name, 120);
    const country = text(body.country, 80);
    const type = text(body.type, 20);
    const description = text(body.description, 1500);
    const altText = text(body.altText, 800);
    const imageUrl = text(body.imageUrl, 500);
    const imageCredit = text(body.imageCredit, 200);
    const sourceUrl = text(body.sourceUrl, 500);
    const email = text(body.submitterEmail, 200);
    const notes = text(body.notes, 1000);

    const invalid: string[] = [];
    if (name.length < 3) invalid.push("name");
    if (country.length < 2) invalid.push("country");
    if (!TYPES.has(type)) invalid.push("type");
    // Alt text is mandatory — accessibility is a requirement, not an option.
    if (description.length < 20) invalid.push("description");
    if (altText.length < 20) invalid.push("altText");
    if (!isUrl(imageUrl)) invalid.push("imageUrl");
    if (!isUrl(sourceUrl)) invalid.push("sourceUrl");
    if (email && !EMAIL.test(email)) invalid.push("submitterEmail");

    if (invalid.length > 0) {
      return NextResponse.json(
        {
          error:
            language === "id"
              ? "Mohon periksa kolom yang ditandai."
              : "Please check the highlighted fields.",
          invalid,
        },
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
              ? "Terlalu banyak usulan. Coba lagi nanti ya."
              : "Too many submissions. Please try again later.",
        },
        { status: 429 },
      );
    }

    const url = process.env.DATABASE_URL;
    if (!url) {
      return NextResponse.json(
        {
          error:
            language === "id"
              ? "Pengiriman belum tersedia."
              : "Submissions are not available yet.",
        },
        { status: 503 },
      );
    }

    const sql = neon(url, { fullResults: false });
    await sql`
      INSERT INTO culture_submissions (
        name, country, type, description, alt_text,
        image_url, image_credit, source_url, submitter_email, notes
      )
      VALUES (
        ${name}, ${country}, ${type}, ${description}, ${altText},
        ${imageUrl || null}, ${imageCredit || null}, ${sourceUrl || null},
        ${email || null}, ${notes || null}
      )
    `;

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Submission failed:", error);
    return NextResponse.json(
      {
        error:
          "Pengiriman gagal. Silakan coba lagi. / Submission failed. Please try again.",
      },
      { status: 500 },
    );
  }
}
