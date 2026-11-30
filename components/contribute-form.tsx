"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

const COPY = {
  en: {
    name: "Culture or tradition name",
    nameHint: "e.g. Randai, Gamelan, Day of the Dead",
    country: "Country",
    countryHint: "Where is it practised?",
    type: "Type",
    typeHint: "Choose a category",
    description: "Short description",
    descriptionHint: "At least 20 characters. What makes it meaningful?",
    altText: "Image description (alt text)",
    altTextHint:
      "Required — describe the actual photo for screen-reader users (at least 20 characters).",
    imageUrl: "Image URL (optional)",
    imageCredit: "Image credit (optional)",
    sourceUrl: "Source link (optional)",
    email: "Your email (optional)",
    emailHint: "Only if you would like a reply.",
    notes: "Anything else (optional)",
    submit: "Send proposal",
    sending: "Sending…",
    successTitle: "Thank you!",
    successBody:
      "Your proposal has been saved for review. If it is accepted, it will be added to the atlas — with alt text and a transcript.",
    back: "Back to cultures",
    another: "Suggest another culture",
    error: "Please check the highlighted fields.",
    serverError: "Something went wrong. Please try again.",
    required: "required",
    types: {
      Food: "Food",
      Dance: "Dance",
      Art: "Art",
      Language: "Language",
      Other: "Other",
    },
  },
  id: {
    name: "Nama budaya atau tradisi",
    nameHint: "mis. Randai, Gamelan, Hari Kematian",
    country: "Negara",
    countryHint: "Di mana tradisi ini dipraktikkan?",
    type: "Jenis",
    typeHint: "Pilih kategori",
    description: "Deskripsi singkat",
    descriptionHint: "Minimal 20 karakter. Apa yang membuatnya bermakna?",
    altText: "Deskripsi gambar (alt text)",
    altTextHint:
      "Wajib — jelaskan foto sebenarnya untuk pembaca layar (minimal 20 karakter).",
    imageUrl: "URL gambar (opsional)",
    imageCredit: "Kredit gambar (opsional)",
    sourceUrl: "Tautan sumber (opsional)",
    email: "Email Anda (opsional)",
    emailHint: "Hanya jika Anda ingin dibalas.",
    notes: "Lainnya (opsional)",
    submit: "Kirim usulan",
    sending: "Mengirim…",
    successTitle: "Terima kasih!",
    successBody:
      "Usulan Anda tersimpan untuk ditinjau. Jika diterima, budayanya akan ditambahkan ke atlas — lengkap dengan alt text dan transkrip.",
    back: "Kembali ke budaya",
    another: "Usulkan budaya lain",
    error: "Mohon periksa kolom yang ditandai.",
    serverError: "Ada gangguan. Silakan coba lagi.",
    required: "wajib",
    types: {
      Food: "Kuliner",
      Dance: "Tari",
      Art: "Seni",
      Language: "Bahasa",
      Other: "Lainnya",
    },
  },
} as const;

type FieldName =
  | "name"
  | "country"
  | "type"
  | "description"
  | "altText"
  | "imageUrl"
  | "imageCredit"
  | "sourceUrl"
  | "submitterEmail"
  | "notes";

const EMPTY: Record<FieldName, string> = {
  name: "",
  country: "",
  type: "",
  description: "",
  altText: "",
  imageUrl: "",
  imageCredit: "",
  sourceUrl: "",
  submitterEmail: "",
  notes: "",
};

export function ContributeForm() {
  const { language } = useLanguage();
  const copy = COPY[language];
  const [values, setValues] = React.useState<Record<FieldName, string>>(EMPTY);
  const [invalid, setInvalid] = React.useState<string[]>([]);
  const [status, setStatus] = React.useState<
    "idle" | "sending" | "success" | "error"
  >("idle");
  const [serverError, setServerError] = React.useState("");

  function update(field: FieldName, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setInvalid((current) => current.filter((name) => name !== field));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setServerError("");
    setInvalid([]);

    try {
      const response = await fetch("/api/contribute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, language }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        invalid?: string[];
      };

      if (!response.ok || !data.ok) {
        setInvalid(data.invalid ?? []);
        setServerError(data.error ?? copy.serverError);
        setStatus("error");
        return;
      }
      setStatus("success");
    } catch {
      setServerError(copy.serverError);
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div
        role="status"
        className="rounded-lg border border-border bg-muted/40 p-8 text-center"
      >
        <Check
          aria-hidden="true"
          className="mx-auto size-8 text-primary motion-reduce:animate-none"
        />
        <h2 className="mt-4 text-xl font-semibold tracking-tight">
          {copy.successTitle}
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
          {copy.successBody}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild variant="outline">
            <Link href="/cultures">{copy.back}</Link>
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setValues(EMPTY);
              setStatus("idle");
            }}
          >
            {copy.another}
          </Button>
        </div>
      </div>
    );
  }

  const inputClass = (field: FieldName) =>
    [
      "h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground",
      "placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2",
      "focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
      invalid.includes(field) ? "border-destructive" : "",
    ].join(" ");

  const labelClass =
    "mb-2 block text-xs font-medium uppercase tracking-widest text-foreground";
  const hintClass = "mt-1.5 block text-xs text-muted-foreground";

  function errorFor(field: FieldName) {
    if (!invalid.includes(field)) return null;
    return (
      <p role="alert" className="mt-1.5 text-xs text-destructive">
        {copy.error}
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-8" noValidate>
      {/* Honeypot — hidden from users, tempting for bots. */}
      <div aria-hidden="true" className="sr-only">
        <label htmlFor="contribute-website">Website</label>
        <input
          id="contribute-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="contribute-name">
            {copy.name} <span className="text-destructive">*</span>
          </label>
          <input
            id="contribute-name"
            required
            minLength={3}
            maxLength={120}
            value={values.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder={copy.nameHint}
            aria-invalid={invalid.includes("name")}
            className={inputClass("name")}
          />
          {errorFor("name")}
        </div>

        <div>
          <label className={labelClass} htmlFor="contribute-country">
            {copy.country} <span className="text-destructive">*</span>
          </label>
          <input
            id="contribute-country"
            required
            minLength={2}
            maxLength={80}
            value={values.country}
            onChange={(event) => update("country", event.target.value)}
            placeholder={copy.countryHint}
            aria-invalid={invalid.includes("country")}
            className={inputClass("country")}
          />
          {errorFor("country")}
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="contribute-type">
          {copy.type} <span className="text-destructive">*</span>
        </label>
        <select
          id="contribute-type"
          required
          value={values.type}
          onChange={(event) => update("type", event.target.value)}
          aria-invalid={invalid.includes("type")}
          className={inputClass("type")}
        >
          <option value="">{copy.typeHint}</option>
          {Object.entries(copy.types).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {errorFor("type")}
      </div>

      <div>
        <label className={labelClass} htmlFor="contribute-description">
          {copy.description} <span className="text-destructive">*</span>
        </label>
        <textarea
          id="contribute-description"
          required
          minLength={20}
          maxLength={1500}
          rows={4}
          value={values.description}
          onChange={(event) => update("description", event.target.value)}
          placeholder={copy.descriptionHint}
          aria-describedby="contribute-description-hint"
          aria-invalid={invalid.includes("description")}
          className={`${inputClass("description")} h-auto py-3`}
        />
        <span id="contribute-description-hint" className={hintClass}>
          {copy.descriptionHint}
        </span>
        {errorFor("description")}
      </div>

      <div>
        <label className={labelClass} htmlFor="contribute-alt">
          {copy.altText} <span className="text-destructive">*</span>
        </label>
        <textarea
          id="contribute-alt"
          required
          minLength={20}
          maxLength={800}
          rows={3}
          value={values.altText}
          onChange={(event) => update("altText", event.target.value)}
          placeholder={copy.altTextHint}
          aria-describedby="contribute-alt-hint"
          aria-invalid={invalid.includes("altText")}
          className={`${inputClass("altText")} h-auto py-3`}
        />
        <span id="contribute-alt-hint" className={hintClass}>
          {copy.altTextHint}
        </span>
        {errorFor("altText")}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="contribute-image-url">
            {copy.imageUrl}
          </label>
          <input
            id="contribute-image-url"
            type="url"
            maxLength={500}
            value={values.imageUrl}
            onChange={(event) => update("imageUrl", event.target.value)}
            aria-invalid={invalid.includes("imageUrl")}
            className={inputClass("imageUrl")}
          />
          {errorFor("imageUrl")}
        </div>
        <div>
          <label className={labelClass} htmlFor="contribute-image-credit">
            {copy.imageCredit}
          </label>
          <input
            id="contribute-image-credit"
            maxLength={200}
            value={values.imageCredit}
            onChange={(event) => update("imageCredit", event.target.value)}
            className={inputClass("imageCredit")}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="contribute-source-url">
            {copy.sourceUrl}
          </label>
          <input
            id="contribute-source-url"
            type="url"
            maxLength={500}
            value={values.sourceUrl}
            onChange={(event) => update("sourceUrl", event.target.value)}
            aria-invalid={invalid.includes("sourceUrl")}
            className={inputClass("sourceUrl")}
          />
          {errorFor("sourceUrl")}
        </div>
        <div>
          <label className={labelClass} htmlFor="contribute-email">
            {copy.email}
          </label>
          <input
            id="contribute-email"
            type="email"
            maxLength={200}
            value={values.submitterEmail}
            onChange={(event) => update("submitterEmail", event.target.value)}
            aria-describedby="contribute-email-hint"
            aria-invalid={invalid.includes("submitterEmail")}
            className={inputClass("submitterEmail")}
          />
          <span id="contribute-email-hint" className={hintClass}>
            {copy.emailHint}
          </span>
          {errorFor("submitterEmail")}
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="contribute-notes">
          {copy.notes}
        </label>
        <textarea
          id="contribute-notes"
          maxLength={1000}
          rows={3}
          value={values.notes}
          onChange={(event) => update("notes", event.target.value)}
          className={`${inputClass("notes")} h-auto py-3`}
        />
      </div>

      {status === "error" && serverError ? (
        <p role="alert" className="text-sm text-destructive">
          {serverError}
        </p>
      ) : null}

      <div>
        <Button type="submit" disabled={status === "sending"}>
          {status === "sending" ? (
            <>
              <Loader2
                aria-hidden="true"
                className="size-4 animate-spin motion-reduce:animate-none"
              />
              {copy.sending}
            </>
          ) : (
            copy.submit
          )}
        </Button>
      </div>
    </form>
  );
}
