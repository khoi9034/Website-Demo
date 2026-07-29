import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { deploymentInfo } from "@/lib/deployment-info";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const description =
  "A reusable studio for creating configuration-driven local business website concepts.";

export const metadata: Metadata = {
  metadataBase: new URL(
    deploymentInfo.productionUrl ??
      deploymentInfo.currentUrl ??
      "http://localhost:3000",
  ),
  title: {
    default: "Local Business Demo Studio",
    template: "%s",
  },
  description,
  applicationName: "Local Business Demo Studio",
  openGraph: {
    title: "Local Business Demo Studio",
    description,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Local Business Demo Studio",
    description,
  },
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
