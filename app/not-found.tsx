import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { T } from "@/components/ui/T";

export default function NotFound() {
  return (
    <div className="container flex flex-col items-center gap-4 py-24 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Compass className="size-8" aria-hidden="true" />
      </span>
      <h1 className="text-3xl font-extrabold tracking-tight">
        <T en="Page not found" id="Halaman tidak ditemukan" />
      </h1>
      <p className="max-w-md text-muted-foreground">
        <T
          en="The culture or page you’re looking for doesn’t exist. Let’s get you back to exploring."
          id="Budaya atau halaman yang Anda cari tidak ditemukan. Mari kembali ke dunia budaya."
        />
      </p>
      <Button asChild>
        <Link href="/">
          <T en="Back to home" id="Kembali ke beranda" />
        </Link>
      </Button>
    </div>
  );
}
