import {
  businessSchema,
  REQUIRED_DISCLOSURE,
  type BrandPalette,
  type BusinessConfig,
  type BusinessType,
  type LayoutPresetName,
  type NameStatus,
  type PaletteSource,
  type SectionId,
  type ThemeName,
} from "@/lib/business-schema";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

type Day = (typeof DAYS)[number];
type Schedule = Record<Day, readonly [string, string] | null>;
type Address = Readonly<{
  street: string;
  city: string;
  state: string;
  zip: string;
}>;
type SocialLink = Readonly<{
  platform: string;
  label: string;
  url: string;
}>;
type Content =
  | Readonly<{
      kind: "restaurant";
      cuisine: string;
      categories: readonly string[];
    }>
  | Readonly<{
      kind: "auto";
      categories: readonly string[];
      specialties?: readonly string[];
    }>
  | Readonly<{
      kind: "beauty";
      categories: readonly string[];
    }>
  | Readonly<{
      kind: "retail";
      categories: readonly string[];
    }>;

type ProspectDefinition = Readonly<{
  slug: string;
  name: string;
  shortName?: string;
  businessType: BusinessType;
  layoutPreset: LayoutPresetName;
  theme: ThemeName;
  tagline: string;
  description: string;
  heroHeading: string;
  heroText: string;
  primaryActionLabel: string;
  primaryTarget: "menu" | "services" | "products" | "inquiry" | "directions";
  secondaryTarget?: "call" | "work";
  mediaPack: string;
  mediaSubject: string;
  palette: BrandPalette;
  paletteSource: PaletteSource;
  content: Content;
  address?: Address;
  phone?: string;
  locationNote?: string;
  socials?: readonly SocialLink[];
  hours?: Readonly<{
    serviceMode: "storefront" | "mobile";
    schedule: Schedule;
  }>;
  positioning?: "new-site-concept" | "alternative-redesign";
  nameStatus?: NameStatus;
  typography: "classic" | "contemporary" | "editorial" | "technical" | "friendly";
  imageTreatment: "natural" | "soft" | "high-contrast" | "monochrome";
  accentTreatment: "solid" | "outline" | "underline";
  sections: readonly SectionId[];
}>;

function phoneHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return `tel:+${digits.length === 10 ? `1${digits}` : digits}`;
}

function directionsHref(address: Address): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${address.street}, ${address.city}, ${address.state} ${address.zip}`,
  )}`;
}

function buildHours(
  value: NonNullable<ProspectDefinition["hours"]>,
): NonNullable<BusinessConfig["hours"]> {
  return {
    serviceMode: value.serviceMode,
    showOpenStatus: false,
    temporaryNotice:
      "Published directory hours are shown for planning; call to confirm before visiting.",
    days: DAYS.map((day) => {
      const period = value.schedule[day];
      return period
        ? {
            day,
            status: "open" as const,
            periods: [{ open: period[0], close: period[1] }],
          }
        : { day, status: "closed" as const, periods: [] };
    }),
  };
}

function buildProspect(definition: ProspectDefinition): BusinessConfig {
  const heroImage = `/demo-placeholders/shared/${definition.mediaPack}/hero.svg`;
  const detailImage = `/demo-placeholders/shared/${definition.mediaPack}/detail.svg`;
  const featureImage = `/demo-placeholders/shared/${definition.mediaPack}/feature.svg`;
  const conceptImages = [heroImage, detailImage, featureImage] as const;
  const bookingLink =
    definition.content.kind === "beauty"
      ? definition.socials?.find(({ platform }) => platform === "Booking")
      : undefined;
  const contactSection =
    definition.content.kind === "beauty" ? "booking" : "inquiry";
  const actions: Record<string, unknown> = {
    inquire: {
      kind: "section",
      label:
        definition.primaryTarget === "inquiry"
          ? definition.primaryActionLabel
          : definition.content.kind === "restaurant"
          ? "Ask a question"
          : definition.content.kind === "retail"
            ? "Ask about availability"
            : definition.content.kind === "beauty"
              ? "Request an appointment"
              : definition.businessType === "specialty-automotive"
                ? "Request a project quote"
                : "Request an estimate",
      target: contactSection,
      treatment: "primary",
      desktop: true,
      mobile: true,
    },
  };

  if (definition.phone) {
    actions.call = {
      kind: "call",
      label:
        definition.businessType === "food-truck"
          ? "Call for today’s location"
          : definition.content.kind === "retail"
            ? "Call for availability"
            : "Call",
      href: phoneHref(definition.phone),
      treatment: "secondary",
      desktop: true,
      mobile: true,
    };
  }
  if (definition.address) {
    actions.directions = {
      kind: "directions",
      label:
        definition.primaryTarget === "directions"
          ? definition.primaryActionLabel
          : "Directions",
      href: directionsHref(definition.address),
      external: "new-tab",
      treatment:
        definition.primaryTarget === "directions" ? "primary" : "secondary",
      desktop: true,
      mobile: true,
    };
  }
  if (bookingLink) {
    actions.book = {
      kind: "book",
      label: "Book Appointment",
      href: bookingLink.url,
      icon: "calendar-days",
      external: "new-tab",
      treatment: "primary",
      desktop: true,
      mobile: true,
    };
  }
  if (
    definition.primaryTarget !== "directions" &&
    definition.primaryTarget !== "inquiry"
  ) {
    actions.primary = {
      kind: "section",
      label: definition.primaryActionLabel,
      target: definition.primaryTarget,
      treatment: "primary",
      desktop: true,
      mobile: true,
    };
  }
  if (
    definition.content.kind === "retail" &&
    definition.primaryTarget === "directions"
  ) {
    actions.browse = {
      kind: "section",
      label: "Browse Categories",
      target: "products",
      treatment: "secondary",
      desktop: true,
      mobile: true,
    };
  }
  if (definition.secondaryTarget === "work") {
    actions.work = {
      kind: "section",
      label: "View Sample Work",
      target: "projects",
      treatment: "secondary",
      desktop: true,
      mobile: true,
    };
  }

  const primaryAction =
    bookingLink
      ? "book"
      : definition.primaryTarget === "directions"
      ? "directions"
      : definition.primaryTarget === "inquiry"
        ? "inquire"
        : "primary";
  const secondaryAction =
    definition.secondaryTarget === "work"
      ? "work"
      : definition.secondaryTarget === "call" && definition.phone
        ? "call"
        : undefined;
  const inquiryPurpose =
    definition.content.kind === "restaurant"
      ? "general-contact"
      : definition.content.kind === "retail"
        ? "product-inquiry"
        : definition.content.kind === "beauty"
          ? "book-appointment"
          : definition.businessType === "specialty-automotive"
            ? "request-quote"
            : "request-estimate";
  const contact = {
    ...(definition.phone
      ? {
          phone: phoneHref(definition.phone).slice(4),
          displayPhone: definition.phone,
        }
      : {}),
    ...(definition.address ? { address: definition.address } : {}),
    ...(definition.socials?.length
      ? { socialLinks: [...definition.socials] }
      : {}),
    primaryLabel:
      definition.businessType === "food-truck"
        ? "Public contact"
        : definition.content.kind === "retail"
          ? "Store"
          : definition.content.kind === "restaurant"
            ? "Business"
            : "Service contact",
  };
  const common = {
    story: {
      eyebrow: "Proposed web direction",
      heading: "A clearer way to explore and make contact.",
      text: [
        `This unofficial concept presents ${definition.name} with a focused, mobile-friendly path to representative information and verified public contact details.`,
        "The words, categories, media, hours, and availability shown here remain samples or public-directory references until the owner approves them.",
      ],
      image: detailImage,
      imageAlt: `Sample concept image: abstract ${definition.mediaSubject} editorial composition`,
    },
    gallery: [
      {
        src: heroImage,
        alt: `Sample concept image: abstract ${definition.mediaSubject} hero composition`,
        caption: "Sample imagery — not a photo of this business or its offerings",
        sample: true,
      },
      {
        src: detailImage,
        alt: `Sample concept image: abstract ${definition.mediaSubject} detail composition`,
        caption: "Shared concept artwork for layout review",
        sample: true,
      },
      {
        src: featureImage,
        alt: `Sample concept image: editorial ${definition.mediaSubject} feature composition`,
        caption: "Reusable sample artwork for category storytelling",
        sample: true,
      },
    ],
    faqs: [
      {
        question: "Is this the business’s official website?",
        answer:
          "No. This is an unofficial concept prepared for owner discussion and approval.",
      },
      {
        question: "Are the displayed offerings and availability confirmed?",
        answer:
          "No. Categories are representative samples, and current details should be confirmed directly with the business.",
      },
      {
        question: "Does the inquiry form send a real message?",
        answer:
          "No. It demonstrates the proposed experience without sending or storing information.",
      },
    ],
    finalCta: {
      heading:
        bookingLink
          ? "Choose a time on the public booking page."
          : definition.content.kind === "restaurant"
          ? "Confirm today’s details directly."
          : definition.content.kind === "retail"
            ? "Check current availability directly."
            : "Start with a clear request.",
      text:
        bookingLink
          ? "Open the publicly listed booking page, or call the studio to confirm current availability."
          : definition.locationNote ||
            "Use the verified public contact details, or preview the no-send inquiry experience.",
      primaryAction:
        bookingLink
          ? "book"
          : definition.content.kind === "restaurant"
            ? primaryAction
            : "inquire",
      secondaryAction: definition.phone ? "call" : undefined,
    },
  };

  const base = {
    slug: definition.slug,
    name: definition.name,
    shortName: definition.shortName || definition.name,
    businessType: definition.businessType,
    layoutPreset: definition.layoutPreset,
    theme: definition.theme,
    tagline: definition.tagline,
    description: definition.description,
    timeZone: "America/New_York",
    fictional: false,
    status: "ready",
    lastUpdated: "2026-07-28",
    studioVisibility: "listed",
    enabled: true,
    conceptPositioning: definition.positioning || "new-site-concept",
    verificationStatus: "public-facts-owner-confirmation-required",
    nameStatus: definition.nameStatus || "public-listing",
    disclosure: REQUIRED_DISCLOSURE,
    brand: {
      wordmark: "text",
      typographyPreset: definition.typography,
      imageTreatment: definition.imageTreatment,
      accentTreatment: definition.accentTreatment,
      palette: definition.palette,
      paletteSource: definition.paletteSource,
    },
    contact,
    ...(definition.hours ? { hours: buildHours(definition.hours) } : {}),
    hero: {
      eyebrow:
        definition.positioning === "alternative-redesign"
          ? "Alternative website redesign concept"
          : "Unofficial website concept",
      heading: definition.heroHeading,
      text: definition.heroText,
      image: heroImage,
      imageAlt: `Sample concept image: abstract ${definition.mediaSubject} composition`,
      primaryAction,
      secondaryAction,
      trustNote:
        "No pricing, inventory, credentials, results, or availability is claimed.",
      announcement: "Sample content and shared concept media",
      availabilityNote:
        definition.locationNote ||
        "Hours and details require owner confirmation.",
      badge:
        definition.positioning === "alternative-redesign"
          ? "Existing-site redesign concept"
          : "Concept Demo",
    },
    actions,
    form: {
      mode: "demo",
      purpose: inquiryPurpose,
      heading:
        definition.content.kind === "restaurant"
          ? "Preview a contact inquiry"
          : definition.content.kind === "retail"
            ? "Preview an availability inquiry"
            : definition.content.kind === "beauty"
              ? "Preview an appointment request"
              : definition.businessType === "specialty-automotive"
                ? "Preview a project inquiry"
                : "Preview an estimate request",
      description:
        "This demonstration validates the form locally, then confirms that no message was sent or stored.",
      submitLabel: "Preview request",
    },
    sections: {
      order: definition.sections.flatMap((section): SectionId[] =>
        (definition.content.kind === "restaurant" && section === "menu") ||
        (definition.content.kind === "retail" && section === "products")
          ? ["featured", section]
          : [section],
      ),
      navigation: {
        menu: "Menu preview",
        services: "Services",
        products: "Categories",
        projects: "Sample work",
        inquiry:
          definition.content.kind === "auto"
            ? definition.businessType === "specialty-automotive"
              ? "Project quote"
              : "Estimate"
            : definition.content.kind === "beauty"
              ? "Appointment"
              : definition.businessType === "formalwear"
                ? "Fitting"
                : definition.content.kind === "retail"
                  ? "Availability"
                  : "Contact",
        booking: "Appointment",
        location: definition.businessType === "food-truck" ? "Location" : "Visit",
        faqs: "FAQ",
      },
      headings: {
        menu: "Sample menu presentation",
        featured:
          definition.content.kind === "restaurant"
            ? "A visual taste of the categories"
            : definition.content.kind === "retail"
              ? "Representative category highlights"
              : "A few highlights",
        services: "Representative service categories",
        products: "Sample product presentation",
        projects: "Sample project gallery",
        gallery: "Sample imagery",
        booking: "Request an appointment",
      },
      variants: {
        story: "surface",
        gallery:
          definition.imageTreatment === "high-contrast" ? "contrast" : "feature",
        inquiry: "surface",
        booking: "surface",
      },
    },
    common,
    footer: {
      note:
        "Unofficial concept. Public facts, sample content, and shared imagery require owner review.",
    },
  };

  const branch =
    definition.content.kind === "restaurant"
      ? {
          industryPreset: "restaurant-hospitality",
          restaurant: {
            cuisine: definition.content.cuisine,
            menu: {
              categories: definition.content.categories.map(
                (category, index) => ({
                  id: `sample-${index + 1}`,
                  name: category,
                  description:
                    "A proposed category for owner-approved menu content.",
                  items: [
                    {
                      name: category,
                      description:
                        "Representative layout only; dishes, ingredients, prices, and availability require owner approval.",
                      image: index < 3 ? conceptImages[index] : undefined,
                      imageAlt:
                        index < 3
                          ? `Sample concept image: abstract ${definition.mediaSubject} category composition`
                          : undefined,
                      featured: index < 3,
                    },
                  ],
                }),
              ),
            },
          },
        }
      : definition.content.kind === "retail"
        ? {
            industryPreset: "retail-local-shop",
            retail: {
              categories: definition.content.categories.map(
                (category, index) => ({
                  id: `sample-${index + 1}`,
                  name: category,
                  description:
                    "A proposed category for owner-approved store information.",
                }),
              ),
              products: definition.content.categories.map(
                (category, index) => ({
                  name: category,
                  categoryId: `sample-${index + 1}`,
                  description:
                    "Representative merchandising space; products, brands, prices, and stock are not claimed.",
                  image: index < 3 ? conceptImages[index] : undefined,
                  imageAlt:
                    index < 3
                      ? `Sample concept image: abstract ${definition.mediaSubject} product composition`
                      : undefined,
                  featured: index < 3,
                  sample: true,
                  available: "unknown",
                }),
              ),
              inventoryDisclaimer:
                "Sample product categories only. Inventory, brands, prices, promotions, and availability require direct owner confirmation.",
            },
          }
        : {
            industryPreset:
              definition.content.kind === "beauty"
                ? "beauty-wellness"
                : "auto-service",
            services: {
              heading: "Representative service categories",
              intro:
                "This proposed structure does not claim current services, pricing, credentials, or availability.",
              categories: definition.content.categories.map(
                (category, index) => ({
                  id: `sample-${index + 1}`,
                  name: category,
                  description:
                    "Representative category for owner review and confirmation.",
                  services: [
                    {
                      name: category,
                      shortDescription:
                        "Sample presentation only; scope and availability require direct confirmation.",
                      quoteRequired: true,
                      action: "inquire",
                    },
                  ],
                }),
              ),
            },
            ...(definition.content.kind === "auto"
              ? {
                  automotive: definition.content.specialties?.length
                    ? { specialties: [...definition.content.specialties] }
                    : {},
                }
              : { beauty: {} }),
          };

  if (definition.content.kind === "auto") {
    common.gallery = [];
    Object.assign(common, {
      projects: [
        {
          src: heroImage,
          alt: `Sample concept image: abstract ${definition.mediaSubject} project composition`,
          caption:
            "Sample project presentation — not completed customer work or a claimed result",
          sample: true,
        },
        {
          src: detailImage,
          alt: `Sample concept image: abstract ${definition.mediaSubject} detail composition`,
          caption: "Shared concept artwork for project-layout review",
          sample: true,
        },
        {
          src: featureImage,
          alt: `Sample concept image: editorial ${definition.mediaSubject} feature composition`,
          caption: "Reusable sample artwork for project storytelling",
          sample: true,
        },
      ],
      process: [
        {
          title: "Describe the request",
          text: "Share the concern or project goal in the demo inquiry.",
        },
        {
          title: "Confirm the scope",
          text: "The business would verify services, timing, and next steps.",
        },
        {
          title: "Approve before work",
          text: "No service, result, schedule, or price is implied by this concept.",
        },
      ],
    });
  }

  return businessSchema.parse({ ...base, ...branch });
}

const restaurantSections = [
  "menu",
  "gallery",
  "story",
  "inquiry",
  "hours",
  "location",
  "faqs",
  "final-cta",
] as const satisfies readonly SectionId[];
const mobileFoodSections = [
  "menu",
  "story",
  "gallery",
  "inquiry",
  "location",
  "faqs",
  "final-cta",
] as const satisfies readonly SectionId[];
const autoSections = [
  "services",
  "projects",
  "process",
  "inquiry",
  "hours",
  "location",
  "faqs",
  "final-cta",
] as const satisfies readonly SectionId[];
const retailSections = [
  "products",
  "gallery",
  "story",
  "inquiry",
  "hours",
  "location",
  "faqs",
  "final-cta",
] as const satisfies readonly SectionId[];

const definitions = [
  {
    slug: "sun-sing-express",
    name: "Sun Sing Express Chinese Food",
    businessType: "restaurant",
    layoutPreset: "hospitality",
    theme: "bold",
    tagline: "A clearer way to browse and plan your order.",
    description:
      "An unofficial Chinese takeout website concept using representative menu categories and verified public contact details.",
    heroHeading: "Find the category you want, then confirm today’s details.",
    heroText:
      "Browse a sample menu structure for a quick, mobile-friendly ordering conversation.",
    primaryActionLabel: "View Sample Menu",
    primaryTarget: "menu",
    secondaryTarget: "call",
    mediaPack: "food-chinese",
    mediaSubject: "Chinese takeout",
    palette: {
      primary: "#A51F24",
      secondary: "#D8A62B",
      accent: "#171717",
      surface: "#FFF3DB",
      text: "#171717",
    },
    paletteSource: "industry-fallback",
    content: {
      kind: "restaurant",
      cuisine: "Chinese",
      categories: [
        "Appetizers",
        "Rice",
        "Noodles",
        "Chicken",
        "Beef",
        "Seafood",
        "Combination plates",
      ],
    },
    address: {
      street: "886 Concord Pkwy N",
      city: "Concord",
      state: "NC",
      zip: "28027",
    },
    phone: "(704) 788-1982",
    hours: {
      serviceMode: "storefront",
      schedule: {
        Monday: null,
        Tuesday: ["11:00", "21:00"],
        Wednesday: ["11:00", "21:00"],
        Thursday: ["11:00", "21:00"],
        Friday: ["11:00", "21:00"],
        Saturday: ["12:00", "21:00"],
        Sunday: ["12:00", "21:00"],
      },
    },
    typography: "technical",
    imageTreatment: "high-contrast",
    accentTreatment: "solid",
    sections: restaurantSections,
  },
  {
    slug: "not-just-franks",
    name: "Not Just Franks",
    businessType: "restaurant",
    layoutPreset: "hospitality",
    theme: "heritage",
    tagline: "A friendly downtown menu, made easier to explore.",
    description:
      "An unofficial hot-dog and quick-service website concept with a warm heritage presentation.",
    heroHeading: "A simple menu path for a downtown lunch stop.",
    heroText:
      "Explore representative categories, then call or get directions using verified public details.",
    primaryActionLabel: "View Sample Menu",
    primaryTarget: "menu",
    secondaryTarget: "call",
    mediaPack: "food-american",
    mediaSubject: "hot-dog shop",
    palette: {
      primary: "#C82B2B",
      secondary: "#151515",
      accent: "#D9A520",
      surface: "#F3EBDD",
      text: "#171717",
    },
    paletteSource: "public-signage",
    content: {
      kind: "restaurant",
      cuisine: "Hot dogs and quick service",
      categories: ["Hot dogs", "Pretzels", "Combos", "Drinks"],
    },
    address: {
      street: "72 Union St S",
      city: "Concord",
      state: "NC",
      zip: "28025",
    },
    phone: "(704) 245-4563",
    socials: [
      {
        platform: "Facebook",
        label: "Business Facebook",
        url: "https://www.facebook.com/notjustfranks/",
      },
    ],
    hours: {
      serviceMode: "storefront",
      schedule: {
        Monday: ["11:00", "15:00"],
        Tuesday: ["11:00", "15:00"],
        Wednesday: ["11:00", "15:00"],
        Thursday: ["11:00", "15:00"],
        Friday: ["11:00", "15:00"],
        Saturday: null,
        Sunday: null,
      },
    },
    typography: "classic",
    imageTreatment: "natural",
    accentTreatment: "underline",
    sections: [
      "story",
      "menu",
      "gallery",
      "hours",
      "location",
      "inquiry",
      "faqs",
      "final-cta",
    ],
  },
  {
    slug: "s-and-i-ice-cream",
    name: "S & I Ice Cream",
    businessType: "cafe",
    layoutPreset: "hospitality",
    theme: "warm",
    tagline: "A cheerful way to preview the possibilities.",
    description:
      "An unofficial ice-cream shop concept with retro color, clear sample labels, and verified public contact details.",
    heroHeading: "Explore a sample flavor-board experience.",
    heroText:
      "See how current flavors, treats, and take-home options could be organized after owner confirmation.",
    primaryActionLabel: "Explore Sample Flavors",
    primaryTarget: "menu",
    secondaryTarget: "call",
    mediaPack: "food-dessert",
    mediaSubject: "ice-cream and dessert",
    palette: {
      primary: "#B74260",
      secondary: "#77B7D5",
      accent: "#5B382B",
      surface: "#FFF6E5",
      text: "#33251F",
    },
    paletteSource: "industry-fallback",
    content: {
      kind: "restaurant",
      cuisine: "Ice cream and frozen desserts",
      categories: [
        "Classic scoops",
        "Sundaes",
        "Shakes",
        "Seasonal flavor space",
      ],
    },
    address: {
      street: "587 Church St N",
      city: "Concord",
      state: "NC",
      zip: "28025",
    },
    phone: "(704) 784-5900",
    socials: [
      {
        platform: "Facebook",
        label: "Business Facebook",
        url: "https://www.facebook.com/SoftserveIcecream",
      },
    ],
    typography: "friendly",
    imageTreatment: "soft",
    accentTreatment: "outline",
    sections: [
      "gallery",
      "menu",
      "story",
      "location",
      "inquiry",
      "faqs",
      "final-cta",
    ],
  },
  {
    slug: "troutmans-bar-b-q",
    name: "Troutman’s Bar-B-Q",
    businessType: "restaurant",
    layoutPreset: "hospitality",
    theme: "heritage",
    tagline: "A straightforward barbecue menu and visit plan.",
    description:
      "An unofficial barbecue restaurant concept with traditional visual cues and representative menu groupings.",
    heroHeading: "Browse the barbecue menu structure before you visit.",
    heroText:
      "A heritage-led concept that keeps dishes, prices, methods, and history reserved for owner-approved content.",
    primaryActionLabel: "View Sample Menu",
    primaryTarget: "menu",
    secondaryTarget: "call",
    mediaPack: "food-bbq",
    mediaSubject: "barbecue smokehouse",
    palette: {
      primary: "#7B2424",
      secondary: "#6B4328",
      accent: "#24211E",
      surface: "#F1E2CC",
      text: "#24211E",
    },
    paletteSource: "public-signage",
    content: {
      kind: "restaurant",
      cuisine: "Barbecue and Southern comfort food",
      categories: ["Barbecue plates", "Sandwiches", "Sides", "Family meals"],
    },
    address: {
      street: "362 Church St N",
      city: "Concord",
      state: "NC",
      zip: "28025",
    },
    phone: "(704) 786-5213",
    typography: "classic",
    imageTreatment: "monochrome",
    accentTreatment: "underline",
    sections: restaurantSections,
  },
  {
    slug: "avenues-restaurant",
    name: "Avenue’s Restaurant",
    businessType: "restaurant",
    layoutPreset: "hospitality",
    theme: "warm",
    tagline: "A welcoming path from menu preview to visit.",
    description:
      "An unofficial neighborhood restaurant concept using broad meal categories and corroborated public contact details.",
    heroHeading: "Plan the meal with a clear, comfortable menu preview.",
    heroText:
      "Representative sections show how owner-approved dishes and details could be easy to find on any screen.",
    primaryActionLabel: "View Sample Menu",
    primaryTarget: "menu",
    secondaryTarget: "call",
    mediaPack: "food-american",
    mediaSubject: "neighborhood dining",
    palette: {
      primary: "#6F2738",
      secondary: "#C69A45",
      accent: "#2D211C",
      surface: "#F7ECDE",
      text: "#2D211C",
    },
    paletteSource: "industry-fallback",
    content: {
      kind: "restaurant",
      cuisine: "American comfort food",
      categories: ["Meal plates", "Sandwiches", "Sides", "Desserts"],
    },
    address: {
      street: "172 Cabarrus Ave W",
      city: "Concord",
      state: "NC",
      zip: "28025",
    },
    phone: "(704) 786-0111",
    hours: {
      serviceMode: "storefront",
      schedule: {
        Monday: null,
        Tuesday: null,
        Wednesday: null,
        Thursday: null,
        Friday: ["11:00", "19:30"],
        Saturday: ["11:00", "19:30"],
        Sunday: ["11:00", "17:00"],
      },
    },
    typography: "contemporary",
    imageTreatment: "natural",
    accentTreatment: "solid",
    sections: [
      "menu",
      "story",
      "hours",
      "gallery",
      "location",
      "inquiry",
      "faqs",
      "final-cta",
    ],
  },
  {
    slug: "odalys-panaderia-pasteleria",
    name: "Odalys Panaderia y Pasteleria",
    businessType: "bakery",
    layoutPreset: "hospitality",
    theme: "editorial",
    tagline: "A warm editorial concept for bakery discovery.",
    description:
      "An unofficial alternative website redesign concept for a bakery and pastry business with an existing public website.",
    heroHeading: "Give every bakery category room to feel inviting.",
    heroText:
      "A fresh editorial direction using original sample media—not a copy of the current site, catalog, logo, or photography.",
    primaryActionLabel: "Explore the Bakery",
    primaryTarget: "menu",
    secondaryTarget: "call",
    mediaPack: "food-bakery",
    mediaSubject: "bakery and pastry",
    palette: {
      primary: "#9B3D5B",
      secondary: "#C89B45",
      accent: "#4A3028",
      surface: "#FFF1DA",
      text: "#3A2923",
    },
    paletteSource: "public-signage",
    content: {
      kind: "restaurant",
      cuisine: "Bakery and pastries",
      categories: ["Breads", "Pastries", "Celebration cakes", "Drinks"],
    },
    address: {
      street: "1096 Concord Pkwy N",
      city: "Concord",
      state: "NC",
      zip: "28027",
    },
    phone: "(704) 784-1579",
    socials: [
      {
        platform: "Website",
        label: "Existing official website",
        url: "https://www.panaderiaodalys.com/",
      },
    ],
    hours: {
      serviceMode: "storefront",
      schedule: {
        Monday: ["07:00", "21:00"],
        Tuesday: ["07:00", "21:00"],
        Wednesday: ["07:00", "21:00"],
        Thursday: ["07:00", "21:00"],
        Friday: ["07:00", "21:00"],
        Saturday: ["07:00", "21:00"],
        Sunday: ["07:00", "21:00"],
      },
    },
    positioning: "alternative-redesign",
    typography: "editorial",
    imageTreatment: "soft",
    accentTreatment: "underline",
    sections: [
      "gallery",
      "menu",
      "story",
      "hours",
      "location",
      "inquiry",
      "faqs",
      "final-cta",
    ],
  },
  {
    slug: "tacos-dona-felix",
    name: "Tacos Doña Felix",
    businessType: "food-truck",
    layoutPreset: "hospitality",
    theme: "bold",
    tagline: "A mobile-first way to find the menu and make contact.",
    description:
      "An unofficial food-truck concept with representative taco categories and no implied permanent service location.",
    heroHeading: "See the menu concept, then confirm today’s stop.",
    heroText:
      "An energetic mobile presentation designed around a sample menu and a direct location-confirmation call.",
    primaryActionLabel: "View Sample Menu",
    primaryTarget: "menu",
    secondaryTarget: "call",
    mediaPack: "food-tacos",
    mediaSubject: "taco street-food",
    palette: {
      primary: "#B8431F",
      secondary: "#2D6B45",
      accent: "#1F2521",
      surface: "#FFF0D3",
      text: "#1F2521",
    },
    paletteSource: "industry-fallback",
    content: {
      kind: "restaurant",
      cuisine: "Mexican street food",
      categories: ["Tacos", "Plates", "Sides", "Drinks"],
    },
    phone: "(980) 777-0685",
    locationNote: "Call to confirm today’s location and hours.",
    socials: [
      {
        platform: "Facebook",
        label: "Business Facebook",
        url: "https://www.facebook.com/comidadona.felix/",
      },
      {
        platform: "Instagram",
        label: "Business Instagram",
        url: "https://www.instagram.com/tacos_donafelix/?hl=en",
      },
    ],
    typography: "friendly",
    imageTreatment: "high-contrast",
    accentTreatment: "solid",
    sections: mobileFoodSections,
  },
  {
    slug: "taqueria-el-gavilan-df",
    name: "Taqueria El Gavilan D.F.",
    businessType: "food-truck",
    layoutPreset: "hospitality",
    theme: "bold",
    tagline: "A high-contrast menu concept built for mobile visits.",
    description:
      "An unofficial taqueria food-truck concept that keeps changing location and hours behind direct confirmation.",
    heroHeading: "Start with the menu, then confirm where to find the truck.",
    heroText:
      "A clear street-food layout for representative categories, public contact, and owner-approved details.",
    primaryActionLabel: "View Sample Menu",
    primaryTarget: "menu",
    secondaryTarget: "call",
    mediaPack: "food-tacos",
    mediaSubject: "taqueria",
    palette: {
      primary: "#B7282E",
      secondary: "#D9A53B",
      accent: "#171717",
      surface: "#F5E6C5",
      text: "#171717",
    },
    paletteSource: "industry-fallback",
    content: {
      kind: "restaurant",
      cuisine: "Mexican street food",
      categories: ["Tacos", "Plates", "Sides", "Drinks"],
    },
    phone: "(704) 230-6330",
    locationNote: "Call to confirm today’s location and hours.",
    socials: [
      {
        platform: "Facebook",
        label: "Business Facebook",
        url: "https://www.facebook.com/p/Taqueria-El-Gavilan-DF-100063497201586/",
      },
    ],
    typography: "technical",
    imageTreatment: "high-contrast",
    accentTreatment: "outline",
    sections: [
      "menu",
      "gallery",
      "inquiry",
      "story",
      "faqs",
      "final-cta",
    ],
  },
  {
    slug: "picos-tacos",
    name: "Pico’s Tacos",
    businessType: "restaurant",
    layoutPreset: "hospitality",
    theme: "modern",
    tagline: "A compact menu concept for a convenient stop.",
    description:
      "An unofficial taco-counter concept using representative menu categories and a verified public location.",
    heroHeading: "Browse the categories before heading over.",
    heroText:
      "A modern, concise presentation for sample menu content, direct contact, and directions.",
    primaryActionLabel: "View Sample Menu",
    primaryTarget: "menu",
    secondaryTarget: "call",
    mediaPack: "food-tacos",
    mediaSubject: "taco counter",
    palette: {
      primary: "#C53E31",
      secondary: "#217873",
      accent: "#201E1B",
      surface: "#FFF2D2",
      text: "#201E1B",
    },
    paletteSource: "industry-fallback",
    content: {
      kind: "restaurant",
      cuisine: "Tacos and Mexican food",
      categories: ["Tacos", "Plates", "Sides", "Drinks"],
    },
    address: {
      street: "6886 Poplar Tent Rd",
      city: "Concord",
      state: "NC",
      zip: "28027",
    },
    phone: "(704) 712-2617",
    locationNote:
      "Confirm the exact counter location and current access before visiting.",
    hours: {
      serviceMode: "storefront",
      schedule: {
        Monday: ["10:00", "20:00"],
        Tuesday: ["10:00", "20:00"],
        Wednesday: ["10:00", "20:00"],
        Thursday: ["10:00", "20:00"],
        Friday: ["10:00", "20:00"],
        Saturday: ["10:00", "20:00"],
        Sunday: null,
      },
    },
    typography: "contemporary",
    imageTreatment: "natural",
    accentTreatment: "underline",
    sections: restaurantSections,
  },
  {
    slug: "uptown-grill-food-truck",
    name: "Uptown Grill Food Truck",
    businessType: "food-truck",
    layoutPreset: "hospitality",
    theme: "modern",
    tagline: "A mobile grill concept built around today’s location.",
    description:
      "An unofficial mobile-food concept using the requested public listing name while current naming and route details await owner confirmation.",
    heroHeading: "Preview the menu, then confirm today’s location.",
    heroText:
      "A crisp urban layout that directs visitors to representative categories and a live contact point.",
    primaryActionLabel: "View Sample Menu",
    primaryTarget: "menu",
    secondaryTarget: "call",
    mediaPack: "food-american",
    mediaSubject: "urban grill food-truck",
    palette: {
      primary: "#121212",
      secondary: "#D4A33A",
      accent: "#B92F2F",
      surface: "#F6F6F2",
      text: "#121212",
    },
    paletteSource: "industry-fallback",
    content: {
      kind: "restaurant",
      cuisine: "Mobile grill fare",
      categories: ["Grill plates", "Sandwiches", "Wings", "Drinks"],
    },
    phone: "(980) 202-9274",
    locationNote: "Call to confirm today’s location and hours.",
    nameStatus: "owner-confirmation-required",
    socials: [
      {
        platform: "Instagram",
        label: "Current business Instagram",
        url: "https://www.instagram.com/uptown_grill_beatz/",
      },
    ],
    typography: "technical",
    imageTreatment: "monochrome",
    accentTreatment: "solid",
    sections: [
      "gallery",
      "menu",
      "inquiry",
      "story",
      "faqs",
      "final-cta",
    ],
  },
  {
    slug: "el-nito-auto-repair",
    name: "El Nito Auto Repair",
    businessType: "auto-repair",
    layoutPreset: "service-led",
    theme: "industrial",
    tagline: "A direct path from vehicle concern to estimate request.",
    description:
      "An unofficial auto-repair concept with representative service categories and no credential or warranty claims.",
    heroHeading: "Describe the concern and request the right next step.",
    heroText:
      "Explore sample service groupings, then preview a clear estimate inquiry or call the verified public number.",
    primaryActionLabel: "Request an Estimate",
    primaryTarget: "inquiry",
    secondaryTarget: "call",
    mediaPack: "automotive",
    mediaSubject: "automotive service",
    palette: {
      primary: "#151515",
      secondary: "#C62B2B",
      accent: "#9CA5AB",
      surface: "#F4F5F5",
      text: "#171717",
    },
    paletteSource: "industry-fallback",
    content: {
      kind: "auto",
      categories: [
        "Diagnostics",
        "Routine maintenance",
        "Brake service",
        "Suspension",
        "General repair",
      ],
    },
    address: {
      street: "484 Church St N",
      city: "Concord",
      state: "NC",
      zip: "28025",
    },
    phone: "(704) 340-8014",
    locationNote:
      "Confirm the exact entrance, services, and hours directly with the shop.",
    typography: "technical",
    imageTreatment: "high-contrast",
    accentTreatment: "solid",
    sections: autoSections,
  },
  {
    slug: "fno-race-cars-powder-coating",
    name: "FNO Race Cars / Custom Powder Coating by FNO",
    shortName: "FNO Race Cars",
    businessType: "specialty-automotive",
    layoutPreset: "portfolio-led",
    theme: "industrial",
    tagline: "A project-led concept for custom automotive inquiries.",
    description:
      "An unofficial custom automotive, race-car, and powder-coating concept using only representative project media.",
    heroHeading: "Show the project direction, then make quoting simple.",
    heroText:
      "A portfolio-led concept for custom automotive and powder-coating inquiries without invented results or credentials.",
    primaryActionLabel: "Request a Project Quote",
    primaryTarget: "inquiry",
    secondaryTarget: "work",
    mediaPack: "automotive",
    mediaSubject: "custom automotive and powder coating",
    palette: {
      primary: "#101114",
      secondary: "#1676C5",
      accent: "#F06B25",
      surface: "#F2F4F5",
      text: "#15171A",
    },
    paletteSource: "industry-fallback",
    content: {
      kind: "auto",
      categories: [
        "Custom automotive work",
        "Race-car work",
        "Powder-coating projects",
      ],
      specialties: [
        "Representative custom automotive inquiries",
        "Representative race-car project inquiries",
        "Representative powder-coating inquiries",
      ],
    },
    address: {
      street: "1026 Central Dr NW",
      city: "Concord",
      state: "NC",
      zip: "28027",
    },
    phone: "(704) 793-1811",
    socials: [
      {
        platform: "Facebook",
        label: "Business Facebook",
        url: "https://www.facebook.com/fnoracecars",
      },
    ],
    typography: "technical",
    imageTreatment: "monochrome",
    accentTreatment: "outline",
    sections: [
      "projects",
      "services",
      "process",
      "inquiry",
      "location",
      "faqs",
      "final-cta",
    ],
  },
  {
    slug: "brother-auto-repair",
    name: "Brother Auto Repair LLC",
    businessType: "auto-repair",
    layoutPreset: "service-led",
    theme: "precision",
    tagline: "A precise route from repair question to estimate request.",
    description:
      "An unofficial auto-repair concept using generic sample categories until the owner confirms actual services.",
    heroHeading: "Make the repair request easy to understand.",
    heroText:
      "A precise service-led concept with representative categories and a no-send estimate form.",
    primaryActionLabel: "Request an Estimate",
    primaryTarget: "inquiry",
    secondaryTarget: "call",
    mediaPack: "automotive",
    mediaSubject: "automotive repair",
    palette: {
      primary: "#172C4B",
      secondary: "#C53131",
      accent: "#A7B0B8",
      surface: "#F6F7F8",
      text: "#17202A",
    },
    paletteSource: "industry-fallback",
    content: {
      kind: "auto",
      categories: [
        "Diagnostics",
        "Routine maintenance",
        "Brake service",
        "Suspension",
        "General repair",
      ],
    },
    address: {
      street: "606 Church St N",
      city: "Concord",
      state: "NC",
      zip: "28025",
    },
    phone: "(704) 262-7672",
    socials: [
      {
        platform: "Facebook",
        label: "Business Facebook",
        url: "https://www.facebook.com/pages/category/Automotive-Repair-Shop/Brother-Auto-Repair-1817669068485936/",
      },
    ],
    hours: {
      serviceMode: "storefront",
      schedule: {
        Monday: ["09:00", "17:00"],
        Tuesday: ["09:00", "17:00"],
        Wednesday: ["09:00", "17:00"],
        Thursday: ["09:00", "17:00"],
        Friday: ["09:00", "17:00"],
        Saturday: null,
        Sunday: null,
      },
    },
    typography: "technical",
    imageTreatment: "natural",
    accentTreatment: "underline",
    sections: autoSections,
  },
  {
    slug: "quiceaneras-dresses",
    name: "Quiceaneras Dresses",
    businessType: "formalwear",
    layoutPreset: "storefront",
    theme: "luxury",
    tagline: "A fitting-focused concept for meaningful occasions.",
    description:
      "An unofficial formalwear concept that preserves the public listing spelling while the owner confirms the preferred name.",
    heroHeading: "Browse the style direction, then request a fitting.",
    heroText:
      "A refined storefront concept for sample formalwear categories without inventory, designer, price, or availability claims.",
    primaryActionLabel: "Request a Fitting",
    primaryTarget: "inquiry",
    secondaryTarget: "call",
    mediaPack: "formalwear",
    mediaSubject: "formalwear and fitting",
    palette: {
      primary: "#A52C69",
      secondary: "#4D2748",
      accent: "#D8BC83",
      surface: "#FFF8ED",
      text: "#34202F",
    },
    paletteSource: "industry-fallback",
    content: {
      kind: "retail",
      categories: ["Formalwear", "Quinceañera styles", "Prom styles", "Fittings"],
    },
    address: {
      street: "493 Concord Pkwy N, Suite B",
      city: "Concord",
      state: "NC",
      zip: "28027",
    },
    phone: "(704) 224-8627",
    nameStatus: "owner-confirmation-required",
    typography: "editorial",
    imageTreatment: "soft",
    accentTreatment: "outline",
    sections: retailSections,
  },
  {
    slug: "nine80-hair-studio",
    name: "Nine80 Hair Studio",
    businessType: "barbershop",
    layoutPreset: "portfolio-led",
    theme: "bold",
    tagline: "A portfolio-style concept with a clear appointment path.",
    description:
      "An unofficial hair-studio concept using representative service categories and shared abstract media.",
    heroHeading: "Lead with the visual direction, then make contact simple.",
    heroText:
      "A bold portfolio concept without invented team members, prices, services, or booking availability.",
    primaryActionLabel: "Request an Appointment",
    primaryTarget: "inquiry",
    secondaryTarget: "call",
    mediaPack: "hair-beauty",
    mediaSubject: "hair studio",
    palette: {
      primary: "#121212",
      secondary: "#1E6B55",
      accent: "#BFC5C8",
      surface: "#F5F5F2",
      text: "#171717",
    },
    paletteSource: "industry-fallback",
    content: {
      kind: "beauty",
      categories: [
        "Consultation",
        "Haircuts",
        "Fades and lineups",
        "Shaves and beard care",
        "Appointment requests",
      ],
    },
    address: {
      street: "50 Concord Commons Pl SW",
      city: "Concord",
      state: "NC",
      zip: "28027",
    },
    phone: "(980) 255-8167",
    socials: [
      {
        platform: "Booking",
        label: "Current Booksy profile",
        url: "https://booksy.com/en-us/620877_nine80-hair-studio_barber-shop_26503_concord",
      },
      {
        platform: "Facebook",
        label: "Business Facebook",
        url: "https://www.facebook.com/p/Nine80-HAIR-Studio-100066911937150/",
      },
    ],
    typography: "contemporary",
    imageTreatment: "monochrome",
    accentTreatment: "solid",
    sections: [
      "gallery",
      "services",
      "story",
      "booking",
      "location",
      "faqs",
      "final-cta",
    ],
  },
  {
    slug: "la-palma-supermarket",
    name: "La Palma Supermarket",
    businessType: "retail",
    layoutPreset: "storefront",
    theme: "friendly",
    tagline: "A high-visibility store concept for visit planning.",
    description:
      "An unofficial supermarket concept organized around representative departments, calls, and directions.",
    heroHeading: "Find the category, check availability, plan the visit.",
    heroText:
      "A friendly retail concept with sample departments and no invented specials, inventory, pricing, ordering, or delivery.",
    primaryActionLabel: "Visit the Store",
    primaryTarget: "directions",
    secondaryTarget: "call",
    mediaPack: "retail-market",
    mediaSubject: "neighborhood market",
    palette: {
      primary: "#C62828",
      secondary: "#2456A4",
      accent: "#2E7B46",
      surface: "#FAFAF7",
      text: "#202020",
    },
    paletteSource: "public-signage",
    content: {
      kind: "retail",
      categories: [
        "Produce",
        "Pantry",
        "Grocery essentials",
        "Store highlights",
      ],
    },
    address: {
      street: "505 Warren C. Coleman Blvd",
      city: "Concord",
      state: "NC",
      zip: "28025",
    },
    phone: "(704) 795-3685",
    hours: {
      serviceMode: "storefront",
      schedule: {
        Monday: ["09:00", "21:00"],
        Tuesday: ["09:00", "21:00"],
        Wednesday: ["09:00", "20:00"],
        Thursday: ["09:00", "21:00"],
        Friday: ["09:00", "21:00"],
        Saturday: ["09:00", "21:00"],
        Sunday: ["09:00", "21:00"],
      },
    },
    typography: "friendly",
    imageTreatment: "natural",
    accentTreatment: "solid",
    sections: [
      "products",
      "location",
      "gallery",
      "story",
      "inquiry",
      "faqs",
      "final-cta",
    ],
  },
  {
    slug: "the-beauty-depot",
    name: "The Beauty Depot",
    businessType: "beauty-supply",
    layoutPreset: "storefront",
    theme: "luxury",
    tagline: "A polished category-first concept for store discovery.",
    description:
      "An unofficial beauty-supply concept with sample categories and no brand, stock, price, or promotion claims.",
    heroHeading: "Explore the categories, then check the shelf directly.",
    heroText:
      "A category-led storefront concept designed around availability calls and clear directions.",
    primaryActionLabel: "Explore Product Categories",
    primaryTarget: "products",
    secondaryTarget: "call",
    mediaPack: "beauty-supply",
    mediaSubject: "beauty supply",
    palette: {
      primary: "#B91C1C",
      secondary: "#5A2A27",
      accent: "#C99A43",
      surface: "#FFF9F4",
      text: "#211A1A",
    },
    paletteSource: "public-signage",
    content: {
      kind: "retail",
      categories: [
        "Hair care",
        "Styling tools",
        "Beauty essentials",
        "Accessories",
      ],
    },
    address: {
      street: "7945 Lyles Ln NW",
      city: "Concord",
      state: "NC",
      zip: "28027",
    },
    phone: "(980) 335-2493",
    hours: {
      serviceMode: "storefront",
      schedule: {
        Monday: ["09:00", "21:00"],
        Tuesday: ["09:00", "21:00"],
        Wednesday: ["09:00", "21:00"],
        Thursday: ["09:00", "21:00"],
        Friday: ["09:00", "21:00"],
        Saturday: ["09:00", "21:00"],
        Sunday: ["10:00", "20:00"],
      },
    },
    typography: "editorial",
    imageTreatment: "soft",
    accentTreatment: "underline",
    sections: retailSections,
  },
  {
    slug: "b-and-k-beauty-5465",
    name: "B & K Beauty 5465",
    businessType: "beauty-supply",
    layoutPreset: "storefront",
    theme: "bold",
    tagline: "A bold, category-led concept for a faster store visit.",
    description:
      "An unofficial beauty-supply concept using representative categories and no inventory or checkout claims.",
    heroHeading: "See the category structure, then confirm availability.",
    heroText:
      "A high-contrast storefront concept for sample product discovery, calls, and directions.",
    primaryActionLabel: "Explore Product Categories",
    primaryTarget: "products",
    secondaryTarget: "call",
    mediaPack: "beauty-supply",
    mediaSubject: "beauty retail",
    palette: {
      primary: "#B5232A",
      secondary: "#5A3B2E",
      accent: "#E7C6A5",
      surface: "#FFF9F2",
      text: "#222126",
    },
    paletteSource: "public-signage",
    content: {
      kind: "retail",
      categories: [
        "Hair care",
        "Styling tools",
        "Beauty essentials",
        "Accessories",
      ],
    },
    address: {
      street: "25 Concord Commons Pl SW",
      city: "Concord",
      state: "NC",
      zip: "28027",
    },
    phone: "(704) 792-9315",
    nameStatus: "owner-confirmation-required",
    hours: {
      serviceMode: "storefront",
      schedule: {
        Monday: ["09:00", "20:00"],
        Tuesday: ["09:00", "20:00"],
        Wednesday: ["09:00", "20:00"],
        Thursday: ["09:00", "20:00"],
        Friday: ["09:00", "20:00"],
        Saturday: ["09:00", "20:00"],
        Sunday: ["13:00", "18:00"],
      },
    },
    typography: "friendly",
    imageTreatment: "high-contrast",
    accentTreatment: "outline",
    sections: [
      "gallery",
      "products",
      "location",
      "inquiry",
      "story",
      "faqs",
      "final-cta",
    ],
  },
] as const satisfies readonly ProspectDefinition[];

export const prospectBusinesses: ReadonlyMap<string, BusinessConfig> = new Map(
  definitions.map((definition) => [
    definition.slug,
    buildProspect(definition),
  ]),
);

export function prospectBusiness(slug: string): BusinessConfig {
  const business = prospectBusinesses.get(slug);
  if (!business) throw new Error(`Unknown prospect business: ${slug}`);
  return business;
}
