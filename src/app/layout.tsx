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

const vercelHost =
  process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const description =
  "A reusable studio for creating configuration-driven restaurant website concepts.";

export const metadata: Metadata = {
  metadataBase: new URL(
    vercelHost ? `https://${vercelHost}` : "http://localhost:3000",
  ),
  title: {
    default: "Restaurant Demo Studio",
    template: "%s",
  },
  description,
  applicationName: "Restaurant Demo Studio",
  openGraph: {
    title: "Restaurant Demo Studio",
    description,
    type: "website",
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "Restaurant Demo Studio — Build once. Personalize quickly.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Restaurant Demo Studio",
    description,
    images: ["/og.jpg"],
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
