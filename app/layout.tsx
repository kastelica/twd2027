import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Thinking While Drinking",
  description:
    "Guided conversation nights in San Diego and Phoenix. Thursday evenings and Sunday afternoons. One topic and a short video.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
