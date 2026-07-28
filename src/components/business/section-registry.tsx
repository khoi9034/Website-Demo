import type { ReactNode } from "react";
import type { SectionId } from "@/lib/business-schema";
import type { BusinessSectionProps } from "@/components/business/section-types";
import {
  FeaturedSection,
  MenuSection,
  ProductsSection,
  ServiceDetailsSection,
  ServicesSection,
} from "@/components/sections/catalog-sections";
import {
  FaqSection,
  FinalCtaSection,
  FinancingSection,
  GallerySection,
  HoursSection,
  LocationSection,
  ProcessSection,
  ProjectsSection,
  ServiceAreaSection,
  StorySection,
  TeamSection,
  TrustSection,
  WhyUsSection,
} from "@/components/sections/shared-sections";
import {
  BeforeAfterSection,
  BookingSection,
  EventsSection,
  InquirySection,
} from "@/components/sections/specialized-sections";

type SectionRenderer = (props: BusinessSectionProps) => ReactNode;

export const sectionRegistry = {
  featured: FeaturedSection,
  services: ServicesSection,
  "service-details": ServiceDetailsSection,
  menu: MenuSection,
  products: ProductsSection,
  projects: ProjectsSection,
  "before-after": BeforeAfterSection,
  gallery: GallerySection,
  process: ProcessSection,
  "why-us": WhyUsSection,
  story: StorySection,
  team: TeamSection,
  trust: TrustSection,
  "service-area": ServiceAreaSection,
  financing: FinancingSection,
  events: EventsSection,
  booking: BookingSection,
  inquiry: InquirySection,
  hours: HoursSection,
  location: LocationSection,
  faqs: FaqSection,
  "final-cta": FinalCtaSection,
} satisfies Record<SectionId, SectionRenderer>;

export function renderBusinessSection(
  section: SectionId,
  props: BusinessSectionProps,
) {
  const Section = sectionRegistry[section];
  return <Section {...props} />;
}
