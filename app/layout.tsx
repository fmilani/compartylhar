import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import Link from "next/link";
import { Toaster } from "@/components/toaster";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
});

const ogImage =
  "https://og-image.vercel.app/com**party**lhar.jpeg?theme=dark&md=1&fontSize=100px&images=https%3A%2F%2Fassets.vercel.com%2Fimage%2Fupload%2Ffront%2Fassets%2Fdesign%2Fnextjs-white-logo.svg&widths=&heights=";

export const metadata: Metadata = {
  metadataBase: new URL("https://compartylhar.app"),
  title: "comPARTYlhar",
  description: "Faça as contas da sua festa com facilidade",
  openGraph: { type: "website", url: "/", images: ogImage },
  twitter: { card: "summary_large_image", images: ogImage },
};

export const viewport: Viewport = {
  width: "device-width",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${nunito.variable} h-full antialiased`}>
      <body className="mx-auto flex min-h-full w-full max-w-4xl flex-col bg-gray-100 px-4 font-sans text-gray-700/87">
        <header className="mt-8 flex items-center rounded-xl bg-white p-4 text-lg font-bold drop-shadow-sm">
          <Link href="/party" className="text-2xl">
            com<span className="brand-text">party</span>lhar
          </Link>
        </header>
        <main className="flex flex-1 flex-col">{children}</main>
        <footer className="mt-4 flex flex-col items-center justify-center gap-2 border-t border-gray-200 p-4">
          <a
            href="https://www.github.com/fmilani"
            target="_blank"
            rel="noopener noreferrer nofollow"
          >
            Feito com ❤️ por fmilani
          </a>
          <a
            href="https://www.behance.net/cmls"
            target="_blank"
            rel="noopener noreferrer nofollow"
          >
            Design ✨ por cmls
          </a>
        </footer>
        <Toaster />
      </body>
    </html>
  );
}
