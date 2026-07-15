import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import StoreHydrator from "@/components/StoreHydrator";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Resume Shapeshifter — AI-Powered Resume Tailoring",
  description:
    "Tailor your resume to any job description in minutes using AI. Get a match score, gap analysis, and truthfulness-checked rewrites — instantly.",
  keywords: ["resume tailoring", "job description", "AI resume", "ATS", "career"],
  openGraph: {
    title: "Resume Shapeshifter — AI-Powered Resume Tailoring",
    description:
      "Paste your resume and a job description. Get AI rewrites, match score, gap analysis and PDF export in under a minute.",
    type: "website",
    siteName: "Resume Shapeshifter",
  },
  twitter: {
    card: "summary_large_image",
    title: "Resume Shapeshifter",
    description: "AI-powered resume tailoring with truthfulness guardrails.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} antialiased bg-white text-black min-h-screen`}
      >
        {/* EC-1.4.3: rehydrate Zustand persist on client only */}
        <StoreHydrator />
        {children}
      </body>
    </html>
  );
}
