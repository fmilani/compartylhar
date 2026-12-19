import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { Toaster } from "@/components/toaster";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const mono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "compartylhar", template: "%s · compartylhar" },
  description:
    "Liste as despesas da festa, chame a galera e cada um paga só o que consumiu.",
};

export const viewport: Viewport = {
  width: "device-width",
  themeColor: "#f2ebdd",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${bricolage.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="mx-auto flex min-h-full w-full max-w-5xl flex-col px-4 font-sans text-ink sm:px-6">
        <header className="flex items-center justify-between gap-4 py-5">
          <Link href="/" aria-label="compartylhar, início">
            <Logo />
          </Link>
          <Link href="/" className="btn-paper px-4! py-1.5! text-sm">
            + Nova festa
          </Link>
        </header>
        <main className="flex flex-1 flex-col pb-12">{children}</main>
        <footer className="flex justify-center border-t-2 border-dashed border-ink/20 py-5 text-sm text-muted">
          <p>
            Feito com ❤️ por{" "}
            <a
              href="https://www.felipem.co"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-ink underline decoration-coral decoration-2 underline-offset-2 hover:decoration-ink"
            >
              felipem.co
            </a>
          </p>
        </footer>
        <Toaster />
      </body>
    </html>
  );
}
