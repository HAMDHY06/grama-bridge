import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://grama-bridge.lk";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Grama-Bridge · Voice-First Trilingual Civic Assistant (Sri Lanka)",
    template: "%s · Grama-Bridge",
  },
  description:
    "Speak in Sinhala, Tamil, Singlish, or Tanglish—or snap a government notice—to generate ready-to-print letters, document checklists, and voice readback for any Sri Lankan public office or Divisional Secretariat.",
  keywords: [
    "Sri Lanka public service letter",
    "Sri Lanka government digitalisation",
    "Sinhala AI civic assistant",
    "Tamil AI civic assistant",
    "Residence certificate Sri Lanka",
    "Samurdhi Aswesuma appeal letter",
    "Divisional Secretariat Sri Lanka",
    "Municipal Council Sri Lanka",
    "Digital Demon Team",
  ],
  authors: [{ name: "Digital Demon Team" }],
  creator: "Digital Demon Team",
  openGraph: {
    type: "website",
    locale: "en_LK",
    url: siteUrl,
    siteName: "Grama-Bridge",
    title: "Grama-Bridge · Voice-First Trilingual Civic Assistant",
    description:
      "Turn spoken Sinhala, Tamil, Singlish, or Tanglish—or a photo of a government notice—into a ready-to-print Sri Lankan official letter and checklist.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Grama-Bridge · Sri Lanka Trilingual Civic AI",
    description:
      "Voice-first official letter drafter, document cross-checker, and checklist for Sri Lankan citizens.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Grama-Bridge",
    applicationCategory: "GovernmentApplication",
    operatingSystem: "Web",
    inLanguage: ["en", "si", "ta"],
    description:
      "Voice-first trilingual AI civic assistant for Sri Lankan citizens preparing requests for Divisional Secretariats, local councils, and public offices.",
    creator: {
      "@type": "Organization",
      name: "Digital Demon Team",
    },
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-slate-50 text-slate-900"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
