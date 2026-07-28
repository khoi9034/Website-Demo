import {
  businessTypes,
  type BusinessType,
  type FormPurpose,
  type IndustryPresetName,
  type LayoutPresetName,
  type SectionId,
  type ThemeName,
} from "@/lib/business-schema";

export type PresetDefinition = {
  layoutPreset: LayoutPresetName;
  theme: ThemeName;
  sections: readonly SectionId[];
  navigation: Partial<Record<SectionId, string>>;
  recommendedActions: readonly string[];
  formPurpose: FormPurpose;
  gallery: "editorial" | "projects" | "portfolio" | "products" | "facility";
  mobileActions: readonly string[];
  recommendedTrust: readonly string[];
  wording: {
    offering: string;
    primaryAction: string;
    proof: string;
  };
  emptyState: {
    heading: string;
    text: string;
  };
};

export const industryPresets: Record<IndustryPresetName, PresetDefinition> = {
  "restaurant-hospitality": {
    layoutPreset: "hospitality",
    theme: "heritage",
    sections: [
      "featured",
      "menu",
      "story",
      "gallery",
      "events",
      "hours",
      "location",
      "faqs",
      "final-cta",
    ],
    navigation: {
      menu: "Menu",
      story: "Our story",
      gallery: "Gallery",
      events: "Gatherings",
      location: "Visit",
      faqs: "FAQ",
    },
    recommendedActions: ["order", "reserve", "call", "directions", "catering"],
    formPurpose: "catering-inquiry",
    gallery: "editorial",
    mobileActions: ["order", "call", "directions"],
    recommendedTrust: [
      "Owner-verified years in business",
      "Approved guest testimonials",
    ],
    wording: {
      offering: "menu selections",
      primaryAction: "Plan a visit",
      proof: "owner-approved hospitality details",
    },
    emptyState: {
      heading: "A welcoming first impression is ready.",
      text: "Add an approved menu, hours, or visit action to build out this hospitality concept.",
    },
  },
  "auto-service": {
    layoutPreset: "service-led",
    theme: "industrial",
    sections: [
      "featured",
      "services",
      "service-details",
      "before-after",
      "projects",
      "process",
      "inquiry",
      "hours",
      "location",
      "faqs",
      "final-cta",
    ],
    navigation: {
      services: "Services",
      projects: "Work",
      process: "Process",
      inquiry: "Estimate",
      location: "Visit",
      faqs: "FAQ",
    },
    recommendedActions: ["call", "estimate", "directions"],
    formPurpose: "request-estimate",
    gallery: "projects",
    mobileActions: ["call", "estimate"],
    recommendedTrust: [
      "Verified certifications",
      "Owner-approved warranty details",
    ],
    wording: {
      offering: "vehicle services",
      primaryAction: "Request an estimate",
      proof: "verified shop qualifications",
    },
    emptyState: {
      heading: "The service desk starts here.",
      text: "Add verified services or an estimate action to complete this automotive concept.",
    },
  },
  "beauty-wellness": {
    layoutPreset: "portfolio-led",
    theme: "luxury",
    sections: [
      "featured",
      "services",
      "service-details",
      "gallery",
      "team",
      "booking",
      "hours",
      "location",
      "faqs",
      "final-cta",
    ],
    navigation: {
      services: "Services",
      "service-details": "Policies",
      gallery: "Styles",
      booking: "Book",
      location: "Visit",
      faqs: "FAQ",
    },
    recommendedActions: ["book", "call", "directions"],
    formPurpose: "book-appointment",
    gallery: "portfolio",
    mobileActions: ["book", "call"],
    recommendedTrust: [
      "Approved team profiles",
      "Verified product or service details",
    ],
    wording: {
      offering: "beauty services",
      primaryAction: "Book an appointment",
      proof: "owner-approved team and policy details",
    },
    emptyState: {
      heading: "A calm booking experience is ready.",
      text: "Add approved services, styles, or booking details to complete this beauty concept.",
    },
  },
  "contractor-home-services": {
    layoutPreset: "service-led",
    theme: "friendly",
    sections: [
      "featured",
      "services",
      "service-details",
      "projects",
      "process",
      "service-area",
      "inquiry",
      "faqs",
      "final-cta",
    ],
    navigation: {
      services: "Services",
      projects: "Projects",
      process: "How it works",
      "service-area": "Service area",
      inquiry: "Quote",
      faqs: "FAQ",
    },
    recommendedActions: ["quote", "call"],
    formPurpose: "request-quote",
    gallery: "projects",
    mobileActions: ["quote", "call"],
    recommendedTrust: [
      "Verified licensing and insurance",
      "Approved completed-project results",
    ],
    wording: {
      offering: "home services",
      primaryAction: "Request a quote",
      proof: "verified coverage and qualifications",
    },
    emptyState: {
      heading: "A clear project conversation is ready.",
      text: "Add verified services, coverage, or project media to complete this home-services concept.",
    },
  },
  "retail-local-shop": {
    layoutPreset: "storefront",
    theme: "editorial",
    sections: [
      "featured",
      "products",
      "service-details",
      "gallery",
      "inquiry",
      "hours",
      "location",
      "faqs",
      "final-cta",
    ],
    navigation: {
      products: "Shop",
      "service-details": "Policies",
      gallery: "Lookbook",
      inquiry: "Fittings",
      location: "Visit",
      faqs: "FAQ",
    },
    recommendedActions: ["directions", "product-inquiry", "call", "external-store"],
    formPurpose: "product-inquiry",
    gallery: "products",
    mobileActions: ["directions", "call"],
    recommendedTrust: [
      "Owner-approved brands",
      "Verified inventory and store policies",
    ],
    wording: {
      offering: "product collections",
      primaryAction: "Plan a visit",
      proof: "owner-verified availability",
    },
    emptyState: {
      heading: "The storefront story is ready.",
      text: "Add approved products, hours, or visit details to complete this retail concept.",
    },
  },
  "repair-alterations": {
    layoutPreset: "service-led",
    theme: "modern",
    sections: [
      "services",
      "service-details",
      "projects",
      "process",
      "inquiry",
      "hours",
      "location",
      "faqs",
      "final-cta",
    ],
    navigation: {
      services: "Services",
      projects: "Work",
      process: "Process",
      inquiry: "Estimate",
      location: "Visit",
      faqs: "FAQ",
    },
    recommendedActions: ["estimate", "call", "directions"],
    formPurpose: "request-estimate",
    gallery: "projects",
    mobileActions: ["estimate", "call"],
    recommendedTrust: [
      "Verified turnaround guidance",
      "Approved repair examples",
    ],
    wording: {
      offering: "repair services",
      primaryAction: "Request an estimate",
      proof: "verified service and turnaround details",
    },
    emptyState: {
      heading: "A practical service path is ready.",
      text: "Add verified repairs, timing, or an estimate action to complete this concept.",
    },
  },
  "professional-services": {
    layoutPreset: "professional",
    theme: "precision",
    sections: [
      "featured",
      "services",
      "service-details",
      "story",
      "process",
      "team",
      "inquiry",
      "hours",
      "location",
      "faqs",
      "final-cta",
    ],
    navigation: {
      services: "Services",
      story: "About",
      process: "Process",
      team: "Team",
      inquiry: "Consultation",
      faqs: "FAQ",
    },
    recommendedActions: ["consultation", "call", "email"],
    formPurpose: "request-consultation",
    gallery: "editorial",
    mobileActions: ["consultation", "call"],
    recommendedTrust: [
      "Verified professional credentials",
      "Approved profile and service details",
    ],
    wording: {
      offering: "professional services",
      primaryAction: "Request a consultation",
      proof: "verified expertise and credentials",
    },
    emptyState: {
      heading: "A focused consultation path is ready.",
      text: "Add verified services, process, or contact details to complete this professional concept.",
    },
  },
  "fitness-instruction": {
    layoutPreset: "program-led",
    theme: "bold",
    sections: [
      "featured",
      "services",
      "service-details",
      "team",
      "gallery",
      "booking",
      "hours",
      "location",
      "faqs",
      "final-cta",
    ],
    navigation: {
      services: "Programs",
      team: "Instructors",
      gallery: "Facility",
      booking: "Start",
      location: "Visit",
      faqs: "FAQ",
    },
    recommendedActions: ["book", "call"],
    formPurpose: "book-appointment",
    gallery: "facility",
    mobileActions: ["book", "call"],
    recommendedTrust: [
      "Verified instructor credentials",
      "Owner-approved program details",
    ],
    wording: {
      offering: "programs and classes",
      primaryAction: "Book an introduction",
      proof: "verified instructors and schedules",
    },
    emptyState: {
      heading: "The first class starts with clarity.",
      text: "Add approved programs, schedules, or an introductory action to complete this concept.",
    },
  },
  "custom-local-business": {
    layoutPreset: "service-led",
    theme: "minimal",
    sections: [
      "featured",
      "services",
      "story",
      "gallery",
      "inquiry",
      "hours",
      "location",
      "faqs",
      "final-cta",
    ],
    navigation: {
      services: "Services",
      story: "About",
      gallery: "Gallery",
      inquiry: "Contact",
      location: "Visit",
      faqs: "FAQ",
    },
    recommendedActions: ["call", "email"],
    formPurpose: "general-contact",
    gallery: "editorial",
    mobileActions: ["call", "email"],
    recommendedTrust: ["Only explicitly verified business claims"],
    wording: {
      offering: "local services",
      primaryAction: "Get in touch",
      proof: "owner-approved business details",
    },
    emptyState: {
      heading: "The business introduction is ready.",
      text: "Add one verified offering and one clear contact action to complete this concept.",
    },
  },
};

const presetForType: Record<BusinessType, IndustryPresetName> = {
  restaurant: "restaurant-hospitality",
  bakery: "restaurant-hospitality",
  cafe: "restaurant-hospitality",
  "food-truck": "restaurant-hospitality",
  "auto-repair": "auto-service",
  "auto-detailing": "auto-service",
  "body-shop": "auto-service",
  "tire-shop": "auto-service",
  "specialty-automotive": "auto-service",
  "hair-salon": "beauty-wellness",
  "nail-salon": "beauty-wellness",
  barbershop: "beauty-wellness",
  spa: "beauty-wellness",
  "beauty-supply": "retail-local-shop",
  clothing: "retail-local-shop",
  formalwear: "retail-local-shop",
  alterations: "repair-alterations",
  "shoe-repair": "repair-alterations",
  "dry-cleaning": "repair-alterations",
  contractor: "contractor-home-services",
  landscaping: "contractor-home-services",
  painting: "contractor-home-services",
  roofing: "contractor-home-services",
  flooring: "contractor-home-services",
  remodeling: "contractor-home-services",
  cleaning: "contractor-home-services",
  hvac: "contractor-home-services",
  plumbing: "contractor-home-services",
  electrical: "contractor-home-services",
  handyman: "contractor-home-services",
  retail: "retail-local-shop",
  realtor: "professional-services",
  insurance: "professional-services",
  "tax-preparation": "professional-services",
  consulting: "professional-services",
  photography: "professional-services",
  "event-planning": "professional-services",
  fitness: "fitness-instruction",
  dance: "fitness-instruction",
  "martial-arts": "fitness-instruction",
  other: "custom-local-business",
};

export const businessTypeDefaults = Object.fromEntries(
  businessTypes.map((businessType) => {
    const industryPreset = presetForType[businessType];
    const preset = industryPresets[industryPreset];
    return [
      businessType,
      {
        industryPreset,
        layoutPreset: preset.layoutPreset,
        theme: preset.theme,
      },
    ];
  }),
) as Record<
  BusinessType,
  {
    industryPreset: IndustryPresetName;
    layoutPreset: LayoutPresetName;
    theme: ThemeName;
  }
>;

export function getBusinessTypeDefaults(businessType: BusinessType) {
  return businessTypeDefaults[businessType];
}

export function getIndustryPreset(industryPreset: IndustryPresetName) {
  return industryPresets[industryPreset];
}
