import type { BusinessConfig, SectionId } from "./business-schema";
import { industryPresets } from "@/presets/industries";

const DEFAULT_LABELS: Record<SectionId, string> = {
  featured: "Featured",
  services: "Services",
  "service-details": "Service details",
  menu: "Menu",
  products: "Products",
  projects: "Projects",
  "before-after": "Before & after",
  gallery: "Gallery",
  process: "Process",
  "why-us": "Why choose us",
  story: "About",
  team: "Team",
  trust: "Trust & credentials",
  "service-area": "Service area",
  financing: "Financing & warranty",
  events: "Events",
  booking: "Book",
  inquiry: "Contact",
  hours: "Hours",
  location: "Location",
  faqs: "FAQ",
  "final-cta": "Next step",
};

function availableServices(business: BusinessConfig): boolean {
  if ("services" in business && business.services) {
    return business.services.categories.some((category) =>
      category.services.some((service) => service.available),
    );
  }
  if ("professional" in business && business.professional) {
    return business.professional.services.some(
      (service) => service.available,
    );
  }
  if ("fitness" in business && business.fitness) {
    return business.fitness.programs.some((program) => program.available);
  }
  if (
    "custom" in business &&
    business.custom.services?.categories.some((category) =>
      category.services.some((service) => service.available),
    )
  ) {
    return true;
  }
  return false;
}

export function getServiceDetailGroups(business: BusinessConfig) {
  const groups: { title: string; items: string[] }[] = [];
  if ("automotive" in business && business.automotive) {
    if (business.automotive.vehicleTypes?.length)
      groups.push({
        title: "Vehicle types",
        items: business.automotive.vehicleTypes,
      });
    if (business.automotive.specialties?.length)
      groups.push({
        title: "Specialties",
        items: business.automotive.specialties,
      });
    if (business.automotive.dropOffNote)
      groups.push({
        title: "Drop-off",
        items: [business.automotive.dropOffNote],
      });
  }
  if ("beauty" in business && business.beauty) {
    const policies = [
      ...(business.beauty.policies || []),
      ...(business.beauty.cancellationPolicy
        ? [business.beauty.cancellationPolicy]
        : []),
      ...(business.beauty.walkInInfo ? [business.beauty.walkInInfo] : []),
    ];
    if (policies.length) groups.push({ title: "Salon policies", items: policies });
    const productBrands = business.beauty.productBrands;
    const productBrandItems = Array.isArray(productBrands)
      ? productBrands
      : productBrands?.items;
    if (productBrandItems?.length)
      groups.push({
        title: Array.isArray(productBrands)
          ? "Sample product brands"
          : "Verified product brands",
        items: productBrandItems,
      });
  }
  if ("contractor" in business && business.contractor?.materials?.length)
    groups.push({
      title: "Materials and specialties",
      items: business.contractor.materials,
    });
  if ("repair" in business && business.repair?.turnaroundGuidance)
    groups.push({
      title: "Turnaround guidance",
      items: [business.repair.turnaroundGuidance],
    });
  if ("professional" in business && business.professional) {
    if (business.professional.expertise?.length)
      groups.push({
        title: "Areas of expertise",
        items: business.professional.expertise,
      });
    if (business.professional.languages?.length)
      groups.push({
        title: "Languages",
        items: business.professional.languages,
      });
    if (business.professional.disclaimer)
      groups.push({
        title: "Important information",
        items: [business.professional.disclaimer],
      });
  }
  if ("retail" in business && business.retail?.policies?.length)
    groups.push({ title: "Store policies", items: business.retail.policies });
  if ("fitness" in business && business.fitness) {
    if (business.fitness.classes?.length)
      groups.push({
        title: "Classes & schedule",
        items: business.fitness.classes.map(({ name, schedule, description }) =>
          [
            name,
            schedule ? `Schedule: ${schedule}` : undefined,
            description,
          ]
            .filter(Boolean)
            .join(" — "),
        ),
      });
    if (business.fitness.membership)
      groups.push({
        title: "Membership",
        items: [business.fitness.membership],
      });
  }
  return groups;
}

export function isSectionAvailable(
  business: BusinessConfig,
  section: SectionId,
): boolean {
  switch (section) {
    case "featured":
      if ("restaurant" in business && business.restaurant) {
        return business.restaurant.menu.categories.some((category) =>
          category.items.some((item) => item.featured && item.available),
        );
      }
      if ("retail" in business && business.retail) {
        return Boolean(
          business.retail.products?.some((product) => product.featured),
        );
      }
      return availableServices(business);
    case "services":
      return availableServices(business);
    case "service-details":
      return getServiceDetailGroups(business).length > 0;
    case "menu":
      return Boolean(
        "restaurant" in business &&
          business.restaurant?.menu.categories.some((category) =>
            category.items.some((item) => item.available),
          ),
      );
    case "products":
      return Boolean(
        "retail" in business && business.retail?.categories.length,
      );
    case "projects":
      return Boolean(business.common.projects?.length);
    case "before-after":
      return Boolean(business.common.beforeAfter?.length);
    case "gallery":
      return Boolean(business.common.gallery?.length);
    case "process":
      return Boolean(business.common.process?.length);
    case "why-us":
      return Boolean(
        business.common.whyChooseUs?.length ||
          business.common.highlights?.length,
      );
    case "story":
      return Boolean(business.common.story);
    case "team":
      return Boolean(business.common.team?.length);
    case "trust":
      return Boolean(
        business.common.trust?.claims?.length ||
          business.common.trust?.testimonials?.length,
      );
    case "service-area":
      return Boolean(business.common.serviceArea);
    case "financing":
      return Boolean(
        business.common.financing &&
          (business.fictional ||
            business.common.financing.verified === true),
      );
    case "events":
      return Boolean(
        "restaurant" in business &&
          (business.restaurant?.catering ||
            business.restaurant?.privateEvents ||
            business.restaurant?.reservations),
      );
    case "booking":
      return Boolean(
        business.form &&
          business.form.mode !== "hidden" &&
          [
            "book-appointment",
            "reservation-inquiry",
            "private-event-inquiry",
          ].includes(business.form.purpose),
      );
    case "inquiry":
      return Boolean(
        business.form &&
          business.form.mode !== "hidden" &&
          ![
            "book-appointment",
            "reservation-inquiry",
            "private-event-inquiry",
          ].includes(business.form.purpose),
      );
    case "hours":
      return Boolean(business.hours);
    case "location":
      return Boolean(business.contact.address);
    case "faqs":
      return Boolean(business.common.faqs?.length);
    case "final-cta":
      return Boolean(
        business.common.finalCta &&
          business.actions[business.common.finalCta.primaryAction],
      );
  }
}

export function resolveSectionIds(business: BusinessConfig): SectionId[] {
  const order =
    business.sections?.order ??
    industryPresets[business.industryPreset].sections;
  const hidden = new Set(business.sections?.hidden ?? []);
  const resolved = order.filter(
    (section) => !hidden.has(section) && isSectionAvailable(business, section),
  );
  if (!resolved.includes("final-cta")) return resolved;

  const content = business.common.finalCta;
  const hasVisibleAction = [
    content?.primaryAction,
    content?.secondaryAction,
  ].some((id) => {
    if (!id) return false;
    const action = business.actions[id];
    if (!action || (!action.desktop && !action.mobile)) return false;
    const target =
      typeof action.target === "string"
        ? action.target
        : action.href?.startsWith("#")
          ? (action.href.slice(1) as SectionId)
          : undefined;
    return !target || (target !== "final-cta" && resolved.includes(target));
  });
  return hasVisibleAction
    ? resolved
    : resolved.filter((section) => section !== "final-cta");
}

export function getSectionLabel(
  business: BusinessConfig,
  section: SectionId,
): string {
  return (
    business.sections?.navigation?.[section] ??
    industryPresets[business.industryPreset].navigation[section] ??
    DEFAULT_LABELS[section]
  );
}
