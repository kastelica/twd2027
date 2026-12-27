import type { Metadata } from "next";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
});

const text = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-text",
});

const origin = siteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: {
    default: "Thinking While Drinking",
    template: "%s · Thinking While Drinking",
  },
  description:
    "Guided conversation nights in San Diego and Phoenix. Thursday evenings and Sunday afternoons. One topic and a short video.",
  referrer: "strict-origin-when-cross-origin",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: origin,
    siteName: "Thinking While Drinking",
    title: "Thinking While Drinking",
    description:
      "Guided conversation nights in San Diego and Phoenix. Thursday evenings and Sunday afternoons. One topic and a short video.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Thinking While Drinking",
    description:
      "Guided conversation nights in San Diego and Phoenix. Thursday evenings and Sunday afternoons. One topic and a short video.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${text.variable}`}>{children}</body>
    </html>
  );
}
