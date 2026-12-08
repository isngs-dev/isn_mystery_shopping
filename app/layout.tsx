import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/constants";
import Providers from "@/components/ui/Providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: SITE.title,
  description: SITE.description,
  applicationName: SITE.name,
  alternates: { canonical: "/" },
  keywords: [
    "mystery shopping services",
    "mystery shopping company",
    "customer experience evaluation",
    "mystery shopper program",
    "service quality assessment",
    "competitive mystery shopping",
  ],
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.description,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#123B32",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-forest focus:px-4 focus:py-2 focus:text-ivory"
        >
          Skip to content
        </a>
        <Providers>{children}</Providers>
        {/* Chatbot widget. lazyOnload waits until the page is idle, so it doesn't slow the first paint. */}
        <Script
          src="https://chat.isngs.com/widget.js"
          data-client-key="pk_S8N0Pf6imunh652WCjMFpLSSGhjzaBBH"
          data-api-base="https://159-89-230-107.nip.io"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
