import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MahitiMotion Studio — Documentary & 3D Reels Maker",
  description:
    "Create documentary-level Kannada explainer videos, 3D device mockups, and Reels with ElevenLabs voice sync, custom draggable text layers, and 4K export.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;500;600;700;800&family=Montserrat:wght@500;700;800&family=Noto+Sans+Kannada:wght@400;600;700;800&family=Playfair+Display:wght@600;700&family=Space+Grotesk:wght@500;700&family=Tiro+Kannada:ital@0;1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased bg-[#090a0f] text-gray-100">{children}</body>
    </html>
  );
}
