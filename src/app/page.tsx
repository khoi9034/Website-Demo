import type { Metadata } from "next";
import { StudioDashboard } from "@/components/studio/studio-dashboard";
import { listedBusinesses } from "@/lib/businesses";

export const metadata: Metadata = {
  title: "Local Business Demo Studio",
  description:
    "Internal workspace for creating and reviewing local business website concepts.",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function StudioPage() {
  return <StudioDashboard businesses={listedBusinesses} />;
}
