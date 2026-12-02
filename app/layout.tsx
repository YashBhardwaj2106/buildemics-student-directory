import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Buildemics — Student Network", template: "%s · Buildemics" },
  description: "Discover student researchers and builders working on ambitious real-world ideas.",
  keywords: ["student researchers", "Buildemics", "student projects", "young researchers", "student directory"],
  openGraph: {
    title: "Buildemics Student Network",
    description: "Curious students. Serious work. Discover the next generation of researchers and builders.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${inter.variable} ${manrope.variable}`}>{children}</body>
    </html>
  );
}
