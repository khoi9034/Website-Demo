import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BusinessSite } from "@/components/business/business-site";
import { getBusiness, getBusinessSlugs } from "@/lib/businesses";

type DemoPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return getBusinessSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: DemoPageProps): Promise<Metadata> {
  const business = getBusiness((await params).slug);

  if (!business) {
    return {
      title: "Business demo not found",
      robots: { index: false, follow: false },
    };
  }

  const title = `${business.name} | Unofficial website concept`;
  return {
    title,
    description: business.description,
    icons: business.brand.favicon
      ? { icon: business.brand.favicon }
      : undefined,
    openGraph: {
      title,
      description: business.description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: business.description,
    },
    robots: {
      index: false,
      follow: false,
      googleBot: { index: false, follow: false },
    },
  };
}

export default async function DemoPage({ params }: DemoPageProps) {
  const business = getBusiness((await params).slug);
  if (!business) notFound();
  return <BusinessSite business={business} />;
}
