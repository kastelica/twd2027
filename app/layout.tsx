import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Thinking While Drinking",
  description:
    "Guided conversation nights in San Diego and Phoenix. One topic, a short video or prompt, and about 90 minutes of open talk.",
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
