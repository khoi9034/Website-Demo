import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RestaurantSite } from "@/components/restaurant/restaurant-site";
import { getRestaurant, getRestaurantSlugs } from "@/lib";

type DemoPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return getRestaurantSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: DemoPageProps): Promise<Metadata> {
  const restaurant = getRestaurant((await params).slug);

  if (!restaurant) {
    return {
      title: "Restaurant demo not found",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `${restaurant.name} | Unofficial website concept`,
    description: restaurant.description,
    icons: restaurant.favicon ? { icon: restaurant.favicon } : undefined,
    openGraph: {
      title: `${restaurant.name} | Unofficial website concept`,
      description: restaurant.description,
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
      title: `${restaurant.name} | Unofficial website concept`,
      description: restaurant.description,
      images: ["/og.jpg"],
    },
    robots: {
      index: false,
      follow: false,
      googleBot: { index: false, follow: false },
    },
  };
}

export default async function DemoPage({ params }: DemoPageProps) {
  const restaurant = getRestaurant((await params).slug);

  if (!restaurant) notFound();

  return <RestaurantSite restaurant={restaurant} />;
}
