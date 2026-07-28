import type { Metadata } from "next";
import { StudioDashboard } from "@/components/studio/studio-dashboard";
import { restaurants } from "@/lib/restaurants";

export const metadata: Metadata = {
  title: "Restaurant Demo Studio",
  description:
    "Internal workspace for creating and reviewing restaurant website concepts.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function StudioPage() {
  return <StudioDashboard restaurants={restaurants} />;
}
