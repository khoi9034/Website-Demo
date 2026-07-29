import { z } from "zod";
import {
  isSafeActionHref,
  isSafeHttpUrl,
  isSafeLocalPath,
} from "./urls";

export const REQUIRED_DISCLOSURE =
  "Unofficial website concept prepared for discussion. Content, services, pricing, imagery, credentials, and business details require owner approval before publication.";

export const businessTypes = [
  "restaurant",
  "bakery",
  "cafe",
  "food-truck",
  "auto-repair",
  "auto-detailing",
  "body-shop",
  "tire-shop",
  "specialty-automotive",
  "hair-salon",
  "nail-salon",
  "barbershop",
  "spa",
  "beauty-supply",
  "clothing",
  "formalwear",
  "alterations",
  "shoe-repair",
  "dry-cleaning",
  "contractor",
  "landscaping",
  "painting",
  "roofing",
  "flooring",
  "remodeling",
  "cleaning",
  "hvac",
  "plumbing",
  "electrical",
  "handyman",
  "retail",
  "realtor",
  "insurance",
  "tax-preparation",
  "consulting",
  "photography",
  "event-planning",
  "fitness",
  "dance",
  "martial-arts",
  "other",
] as const;

export const industryPresetNames = [
  "restaurant-hospitality",
  "auto-service",
  "beauty-wellness",
  "contractor-home-services",
  "retail-local-shop",
  "repair-alterations",
  "professional-services",
  "fitness-instruction",
  "custom-local-business",
] as const;

export const layoutPresetNames = [
  "hospitality",
  "service-led",
  "portfolio-led",
  "storefront",
  "professional",
  "program-led",
] as const;

export const themeNames = [
  "heritage",
  "warm",
  "modern",
  "bold",
  "industrial",
  "precision",
  "luxury",
  "editorial",
  "friendly",
  "minimal",
] as const;

export const businessStatuses = [
  "draft",
  "ready",
  "contacted",
  "meeting-scheduled",
  "interested",
  "revision-requested",
  "proposal-sent",
  "converted",
  "rejected",
  "archived",
] as const;

export const studioVisibilities = ["listed", "unlisted"] as const;

export const conceptPositionings = [
  "new-site-concept",
  "alternative-redesign",
] as const;

export const verificationStatuses = [
  "public-facts-owner-confirmation-required",
  "owner-confirmed",
] as const;

export const paletteSources = [
  "public-signage",
  "existing-public-branding",
  "industry-fallback",
  "owner-confirmed",
] as const;

export const nameStatuses = [
  "public-listing",
  "owner-confirmation-required",
] as const;

export const sectionIds = [
  "featured",
  "services",
  "service-details",
  "menu",
  "products",
  "projects",
  "before-after",
  "gallery",
  "process",
  "why-us",
  "story",
  "team",
  "trust",
  "service-area",
  "financing",
  "events",
  "booking",
  "inquiry",
  "hours",
  "location",
  "faqs",
  "final-cta",
] as const;

export const actionKinds = [
  "call",
  "text",
  "email",
  "directions",
  "order",
  "reserve",
  "catering",
  "book",
  "quote",
  "estimate",
  "consultation",
  "product-inquiry",
  "external-store",
  "view-menu",
  "download-menu",
  "view-gallery",
  "section",
] as const;

export const formPurposes = [
  "general-contact",
  "request-callback",
  "request-quote",
  "request-estimate",
  "book-appointment",
  "request-consultation",
  "product-inquiry",
  "catering-inquiry",
  "private-event-inquiry",
  "reservation-inquiry",
  "request-service",
] as const;

const httpUrlSchema = z
  .string()
  .trim()
  .refine(isSafeHttpUrl, "URL must use a safe HTTP or HTTPS address.");
const actionHrefSchema = z
  .string()
  .trim()
  .refine(
    isSafeActionHref,
    "Action must use HTTP, HTTPS, tel, sms, mailto, a safe local path, or a valid section anchor.",
  );
const localImagePathSchema = z
  .string()
  .trim()
  .refine(
    isSafeLocalPath,
    "Images must use a traversal-safe local public path.",
  );

const optionalText = z.string().trim().min(1).optional();
const slug = z
  .string()
  .max(64)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must contain lowercase letters, numbers, and single hyphens.",
  );
const identifier = z
  .string()
  .max(64)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const image = localImagePathSchema.optional();
const safeColor = z
  .string()
  .trim()
  .regex(
    /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\([\d\s.,%/-]+\))$/i,
    "Theme colors must be hex, rgb(a), or hsl(a) values.",
  )
  .optional();
const safeHexColor = z
  .string()
  .trim()
  .regex(/^#[\da-f]{6}$/i, "Brand palette colors must use six-digit hex.");

export const brandPaletteSchema = z
  .object({
    primary: safeHexColor,
    secondary: safeHexColor,
    accent: safeHexColor,
    surface: safeHexColor,
    text: safeHexColor,
  })
  .strict();
const safeFont = z
  .string()
  .trim()
  .max(120)
  .regex(/^[a-zA-Z0-9\s"',-]+$/, "Font stacks contain unsafe characters.")
  .optional();
const safeLength = z
  .string()
  .trim()
  .regex(/^\d+(?:\.\d+)?(?:px|rem|em)$/, "Use a safe CSS length.")
  .optional();

export const themeOverridesSchema = z
  .object({
    "--site-paper": safeColor,
    "--site-surface": safeColor,
    "--site-ink": safeColor,
    "--site-muted": safeColor,
    "--site-accent": safeColor,
    "--site-accent-strong": safeColor,
    "--site-accent-contrast": safeColor,
    "--site-border": safeColor,
    "--site-display-font": safeFont,
    "--site-body-font": safeFont,
    "--site-radius": safeLength,
    "--site-section-space": safeLength,
  })
  .strict();

const socialLinkSchema = z
  .object({
    platform: z.string().trim().min(1),
    label: z.string().trim().min(1),
    url: httpUrlSchema,
  })
  .strict();

const addressSchema = z
  .object({
    street: z.string().trim().min(1),
    city: z.string().trim().min(1),
    state: z.string().trim().min(1),
    zip: z.string().trim().min(1),
  })
  .strict();

const timeSchema = z
  .string()
  .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, "Times must use 24-hour HH:mm.");

const periodSchema = z
  .object({ open: timeSchema, close: timeSchema })
  .strict()
  .refine(({ open, close }) => open !== close, "Open and close must differ.");

const dayNames = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

const hoursDaySchema = z
  .object({
    day: z.enum(dayNames),
    status: z.enum(["open", "closed", "appointment-only"]),
    periods: z.array(periodSchema).default([]),
  })
  .strict()
  .superRefine(({ status, periods }, context) => {
    if (status === "open" && periods.length === 0) {
      context.addIssue({
        code: "custom",
        path: ["periods"],
        message: "Open days require at least one period.",
      });
    }
    if (status !== "open" && periods.length > 0) {
      context.addIssue({
        code: "custom",
        path: ["periods"],
        message: "Closed and appointment-only days cannot contain periods.",
      });
    }
  });

export const hoursSchema = z
  .object({
    days: z
      .array(hoursDaySchema)
      .length(7)
      .refine(
        (days) => new Set(days.map(({ day }) => day)).size === 7,
        "Hours must include every day exactly once.",
      ),
    serviceMode: z.enum([
      "storefront",
      "mobile",
      "on-site",
      "remote",
      "appointment-only",
    ]),
    walkIns: z.enum(["accepted", "limited", "unavailable"]).optional(),
    holidayNotice: optionalText,
    temporaryNotice: optionalText,
    emergencyServiceNote: z
      .union([
        z.string().trim().min(1),
        z
          .object({
            text: z.string().trim().min(1),
            verified: z.literal(true),
          })
          .strict(),
      ])
      .optional(),
    showOpenStatus: z.boolean().default(true),
  })
  .strict();

const urlActionKinds = [
  "call",
  "text",
  "email",
  "directions",
  "order",
  "reserve",
  "catering",
  "book",
  "quote",
  "estimate",
  "consultation",
  "product-inquiry",
  "external-store",
  "view-menu",
  "download-menu",
  "view-gallery",
] as const;

const actionBase = {
  label: z.string().trim().min(1),
  icon: optionalText,
  treatment: z.enum(["primary", "secondary", "text"]).default("secondary"),
  desktop: z.boolean().default(true),
  mobile: z.boolean().default(true),
  external: z.enum(["auto", "same-tab", "new-tab"]).default("auto"),
  ariaLabel: optionalText,
};

const urlActionSchema = z
  .object({
    ...actionBase,
    kind: z.enum(urlActionKinds),
    href: actionHrefSchema,
    target: z.never().optional(),
  })
  .strict();

const sectionActionSchema = z
  .object({
    ...actionBase,
    kind: z.literal("section"),
    href: z.never().optional(),
    target: z.enum(sectionIds),
  })
  .strict();

export const actionSchema = z
  .union([sectionActionSchema, urlActionSchema])
  .superRefine((action, context) => {
    if (typeof action.href !== "string") return;
    const href = action.href;
    const sectionTarget = href.startsWith("#")
      ? href.slice(1)
      : undefined;
    const knownSection =
      sectionTarget &&
      sectionIds.includes(sectionTarget as (typeof sectionIds)[number]);
    const webOrSection = isSafeHttpUrl(href) || Boolean(knownSection);
    const compatible =
      action.kind === "call"
        ? href.startsWith("tel:")
        : action.kind === "text"
          ? href.startsWith("sms:")
          : action.kind === "email"
            ? href.startsWith("mailto:")
            : ["directions", "external-store"].includes(action.kind)
              ? isSafeHttpUrl(href)
              : action.kind === "download-menu"
                ? isSafeHttpUrl(href) ||
                  (isSafeLocalPath(href) &&
                    href.toLowerCase().endsWith(".pdf"))
                : action.kind === "view-menu"
                  ? webOrSection || isSafeLocalPath(href)
                  : webOrSection;

    if (!compatible) {
      context.addIssue({
        code: "custom",
        path: ["href"],
        message: `Action href is incompatible with kind "${action.kind}".`,
      });
    }
    if (
      action.external === "new-tab" &&
      !isSafeHttpUrl(href) &&
      !isSafeLocalPath(href)
    ) {
      context.addIssue({
        code: "custom",
        path: ["external"],
        message: "Only HTTP(S) or safe local actions may open in a new tab.",
      });
    }
  });

const actionsSchema = z.record(identifier, actionSchema).default({});

const formBase = {
  purpose: z.enum(formPurposes),
  heading: optionalText,
  description: optionalText,
  submitLabel: optionalText,
};

export const formSchema = z.discriminatedUnion("mode", [
  z.object({ ...formBase, mode: z.literal("hidden") }).strict(),
  z.object({ ...formBase, mode: z.literal("demo") }).strict(),
  z
    .object({
      ...formBase,
      mode: z.literal("mailto"),
      recipientEmail: z.email(),
      subject: optionalText,
    })
    .strict(),
  z
    .object({
      ...formBase,
      mode: z.literal("external"),
      url: httpUrlSchema,
      label: z.string().trim().min(1),
    })
    .strict(),
]);

const mediaSchema = z
  .object({
    src: image,
    alt: z.string().trim().min(1),
    caption: optionalText,
    sample: z.boolean().default(false),
  })
  .strict();

const faqSchema = z
  .object({
    question: z.string().trim().min(1),
    answer: z.string().trim().min(1),
  })
  .strict();

const calloutSchema = z
  .object({
    eyebrow: optionalText,
    heading: z.string().trim().min(1),
    text: z.string().trim().min(1),
    action: identifier.optional(),
    verified: z.literal(true).optional(),
  })
  .strict();

const storySchema = z
  .object({
    eyebrow: optionalText,
    heading: z.string().trim().min(1),
    text: z.array(z.string().trim().min(1)).min(1),
    image,
    imageAlt: optionalText,
  })
  .strict();

const highlightSchema = z
  .object({
    icon: optionalText,
    title: z.string().trim().min(1),
    text: z.string().trim().min(1),
  })
  .strict();

const processStepSchema = z
  .object({
    title: z.string().trim().min(1),
    text: z.string().trim().min(1),
  })
  .strict();

const teamMemberSchema = z
  .object({
    name: z.string().trim().min(1),
    role: z.string().trim().min(1),
    bio: optionalText,
    specialties: z.array(z.string().trim().min(1)).optional(),
    image,
    imageAlt: optionalText,
    sample: z.boolean().default(false),
  })
  .strict();

const verifiedClaimSchema = z
  .object({
    label: z.string().trim().min(1),
    detail: optionalText,
    verified: z.literal(true),
  })
  .strict();

const approvedTestimonialSchema = z
  .object({
    quote: z.string().trim().min(1),
    author: z.string().trim().min(1),
    attribution: optionalText,
    approved: z.literal(true),
  })
  .strict();

const commonContentSchema = z
  .object({
    story: storySchema.optional(),
    highlights: z.array(highlightSchema).optional(),
    gallery: z.array(mediaSchema).optional(),
    projects: z.array(mediaSchema).optional(),
    beforeAfter: z
      .array(
        z
          .object({
            before: mediaSchema,
            after: mediaSchema,
            caption: optionalText,
          })
          .strict(),
      )
      .optional(),
    process: z.array(processStepSchema).optional(),
    whyChooseUs: z.array(highlightSchema).optional(),
    team: z.array(teamMemberSchema).optional(),
    serviceArea: z
      .object({
        heading: z.string().trim().min(1),
        text: z.string().trim().min(1),
        cities: z.array(z.string().trim().min(1)).optional(),
        zipCodes: z.array(z.string().trim().min(1)).optional(),
        travelRadius: optionalText,
        mapImage: image,
        mapImageAlt: optionalText,
      })
      .strict()
      .optional(),
    trust: z
      .object({
        claims: z.array(verifiedClaimSchema).optional(),
        testimonials: z.array(approvedTestimonialSchema).optional(),
      })
      .strict()
      .optional(),
    financing: calloutSchema.optional(),
    faqs: z.array(faqSchema).optional(),
    finalCta: z
      .object({
        heading: z.string().trim().min(1),
        text: z.string().trim().min(1),
        primaryAction: identifier,
        secondaryAction: identifier.optional(),
      })
      .strict()
      .optional(),
  })
  .strict()
  .default({});

const serviceItemSchema = z
  .object({
    name: z.string().trim().min(1),
    shortDescription: optionalText,
    description: optionalText,
    startingPrice: optionalText,
    priceRange: optionalText,
    duration: optionalText,
    quoteRequired: z.boolean().optional(),
    appointmentRequired: z.boolean().optional(),
    featured: z.boolean().optional(),
    available: z.boolean().default(true),
    action: identifier.optional(),
    disclaimer: optionalText,
  })
  .strict();

const servicesSchema = z
  .object({
    heading: optionalText,
    intro: optionalText,
    categories: z
      .array(
        z
          .object({
            id: identifier,
            name: z.string().trim().min(1),
            description: optionalText,
            services: z.array(serviceItemSchema).min(1),
          })
          .strict(),
      )
      .min(1),
  })
  .strict();

const menuItemSchema = z
  .object({
    name: z.string().trim().min(1),
    description: optionalText,
    price: optionalText,
    image,
    imageAlt: optionalText,
    dietary: z.array(z.string().trim().min(1)).optional(),
    spicy: z.boolean().optional(),
    featured: z.boolean().optional(),
    available: z.boolean().default(true),
  })
  .strict();

const restaurantContentSchema = z
  .object({
    cuisine: z.string().trim().min(1),
    priceRange: optionalText,
    menu: z
      .object({
        categories: z
          .array(
            z
              .object({
                id: identifier,
                name: z.string().trim().min(1),
                description: optionalText,
                items: z.array(menuItemSchema).min(1),
              })
              .strict(),
          )
          .min(1),
        menuPdf: localImagePathSchema.optional(),
        externalMenuUrl: httpUrlSchema.optional(),
      })
      .strict(),
    catering: calloutSchema.optional(),
    privateEvents: calloutSchema.optional(),
    reservations: calloutSchema.optional(),
  })
  .strict();

const retailContentSchema = z
  .object({
    categories: z
      .array(
        z
          .object({
            id: identifier,
            name: z.string().trim().min(1),
            description: optionalText,
          })
          .strict(),
      )
      .min(1),
    products: z
      .array(
        z
          .object({
            name: z.string().trim().min(1),
            categoryId: identifier,
            description: optionalText,
            price: optionalText,
            image,
            imageAlt: optionalText,
            featured: z.boolean().optional(),
            sample: z.boolean().default(false),
            available: z.enum(["available", "call", "unknown"]).default("unknown"),
          })
          .strict(),
      )
      .optional(),
    featuredBrands: z.array(z.string().trim().min(1)).optional(),
    promotion: optionalText,
    inventoryDisclaimer: z.string().trim().min(1),
    policies: z.array(z.string().trim().min(1)).optional(),
  })
  .strict();

const professionalContentSchema = z
  .object({
    profile: optionalText,
    services: z.array(serviceItemSchema).min(1),
    expertise: z.array(z.string().trim().min(1)).optional(),
    languages: z.array(z.string().trim().min(1)).optional(),
    disclaimer: optionalText,
  })
  .strict();

const fitnessContentSchema = z
  .object({
    programs: z.array(serviceItemSchema).min(1),
    classes: z
      .array(
        z
          .object({
            name: z.string().trim().min(1),
            schedule: optionalText,
            description: optionalText,
          })
          .strict(),
      )
      .optional(),
    membership: optionalText,
  })
  .strict();

const sectionOptionsSchema = z
  .object({
    order: z
      .array(z.enum(sectionIds))
      .refine(
        (ids) => new Set(ids).size === ids.length,
        "Section order cannot contain duplicates.",
      )
      .optional(),
    hidden: z
      .array(z.enum(sectionIds))
      .refine(
        (ids) => new Set(ids).size === ids.length,
        "Hidden sections cannot contain duplicates.",
      )
      .optional(),
    navigation: z
      .partialRecord(z.enum(sectionIds), z.string().trim().min(1))
      .optional(),
    headings: z
      .partialRecord(z.enum(sectionIds), z.string().trim().min(1))
      .optional(),
    variants: z
      .partialRecord(
        z.enum(sectionIds),
        z.enum(["default", "surface", "contrast", "compact", "feature"]),
      )
      .optional(),
  })
  .strict();

const baseShape = {
  slug,
  name: z.string().trim().min(1),
  shortName: z.string().trim().min(1),
  layoutPreset: z.enum(layoutPresetNames),
  theme: z.enum(themeNames),
  tagline: optionalText,
  description: z.string().trim().min(1),
  establishedYear: z
    .union([
      z.number().int().min(1000).max(9999),
      z
        .object({
          value: z.number().int().min(1000).max(9999),
          verified: z.literal(true),
        })
        .strict(),
    ])
    .optional(),
  timeZone: z
    .string()
    .trim()
    .refine((timeZone) => {
      try {
        new Intl.DateTimeFormat("en-US", { timeZone }).format();
        return true;
      } catch {
        return false;
      }
    }, "Use a valid IANA time zone."),
  fictional: z.boolean(),
  status: z.enum(businessStatuses),
  lastUpdated: z.iso.date(),
  studioVisibility: z.enum(studioVisibilities),
  enabled: z.boolean(),
  conceptPositioning: z.enum(conceptPositionings).optional(),
  verificationStatus: z.enum(verificationStatuses).optional(),
  nameStatus: z.enum(nameStatuses).optional(),
  disclosure: z.literal(REQUIRED_DISCLOSURE),
  brand: z
    .object({
      logo: image,
      favicon: image,
      wordmark: z.enum(["text", "logo", "both"]).default("text"),
      accentTreatment: z
        .enum(["solid", "outline", "underline"])
        .optional(),
      themeOverrides: themeOverridesSchema.optional(),
      typographyPreset: z
        .enum(["classic", "contemporary", "editorial", "technical", "friendly"])
        .optional(),
      imageTreatment: z
        .enum(["natural", "soft", "high-contrast", "monochrome"])
        .optional(),
      palette: brandPaletteSchema.optional(),
      paletteSource: z.enum(paletteSources).optional(),
    })
    .strict()
    .default({ wordmark: "text" }),
  contact: z
    .object({
      displayPhone: optionalText,
      phone: z
        .string()
        .trim()
        .regex(/^\+?[0-9(). -]{7,}$/)
        .optional(),
      email: z.email().optional(),
      address: addressSchema.optional(),
      primaryLabel: optionalText,
      socialLinks: z.array(socialLinkSchema).optional(),
      parkingNote: optionalText,
      accessibilityNote: optionalText,
    })
    .strict(),
  hours: hoursSchema.optional(),
  hero: z
    .object({
      eyebrow: optionalText,
      heading: z.string().trim().min(1),
      text: optionalText,
      image,
      imageAlt: optionalText,
      primaryAction: identifier.optional(),
      secondaryAction: identifier.optional(),
      trustNote: optionalText,
      announcement: optionalText,
      promotion: optionalText,
      availabilityNote: optionalText,
      badge: optionalText,
    })
    .strict(),
  actions: actionsSchema,
  form: formSchema.optional(),
  sections: sectionOptionsSchema.optional(),
  common: commonContentSchema,
  footer: z
    .object({
      note: optionalText,
      languages: z.array(z.string().trim().min(1)).optional(),
    })
    .strict()
    .default({}),
};

const restaurantBusinessSchema = z
  .object({
    ...baseShape,
    businessType: z.enum(["restaurant", "bakery", "cafe", "food-truck"]),
    industryPreset: z.literal("restaurant-hospitality"),
    restaurant: restaurantContentSchema.optional(),
  })
  .strict();

const autoBusinessSchema = z
  .object({
    ...baseShape,
    businessType: z.enum([
      "auto-repair",
      "auto-detailing",
      "body-shop",
      "tire-shop",
      "specialty-automotive",
    ]),
    industryPreset: z.literal("auto-service"),
    services: servicesSchema.optional(),
    automotive: z
      .object({
        vehicleTypes: z.array(z.string().trim().min(1)).optional(),
        dropOffNote: optionalText,
        specialties: z.array(z.string().trim().min(1)).optional(),
      })
      .strict()
      .optional(),
  })
  .strict();

const beautyBusinessSchema = z
  .object({
    ...baseShape,
    businessType: z.enum(["hair-salon", "nail-salon", "barbershop", "spa"]),
    industryPreset: z.literal("beauty-wellness"),
    services: servicesSchema.optional(),
    beauty: z
      .object({
        policies: z.array(z.string().trim().min(1)).optional(),
        cancellationPolicy: optionalText,
        walkInInfo: optionalText,
        productBrands: z
          .union([
            z.array(z.string().trim().min(1)).min(1),
            z
              .object({
                items: z.array(z.string().trim().min(1)).min(1),
                verified: z.literal(true),
              })
              .strict(),
          ])
          .optional(),
      })
      .strict()
      .optional(),
  })
  .strict();

const contractorBusinessSchema = z
  .object({
    ...baseShape,
    businessType: z.enum([
      "contractor",
      "landscaping",
      "painting",
      "roofing",
      "flooring",
      "remodeling",
      "cleaning",
      "hvac",
      "plumbing",
      "electrical",
      "handyman",
    ]),
    industryPreset: z.literal("contractor-home-services"),
    services: servicesSchema.optional(),
    contractor: z
      .object({
        materials: z.array(z.string().trim().min(1)).optional(),
      })
      .strict()
      .optional(),
  })
  .strict();

const retailBusinessSchema = z
  .object({
    ...baseShape,
    businessType: z.enum(["beauty-supply", "clothing", "formalwear", "retail"]),
    industryPreset: z.literal("retail-local-shop"),
    retail: retailContentSchema.optional(),
  })
  .strict();

const repairBusinessSchema = z
  .object({
    ...baseShape,
    businessType: z.enum(["alterations", "shoe-repair", "dry-cleaning"]),
    industryPreset: z.literal("repair-alterations"),
    services: servicesSchema.optional(),
    repair: z
      .object({ turnaroundGuidance: optionalText })
      .strict()
      .optional(),
  })
  .strict();

const professionalBusinessSchema = z
  .object({
    ...baseShape,
    businessType: z.enum([
      "realtor",
      "insurance",
      "tax-preparation",
      "consulting",
      "photography",
      "event-planning",
    ]),
    industryPreset: z.literal("professional-services"),
    professional: professionalContentSchema.optional(),
  })
  .strict();

const fitnessBusinessSchema = z
  .object({
    ...baseShape,
    businessType: z.enum(["fitness", "dance", "martial-arts"]),
    industryPreset: z.literal("fitness-instruction"),
    fitness: fitnessContentSchema.optional(),
  })
  .strict();

const customBusinessSchema = z
  .object({
    ...baseShape,
    businessType: z.literal("other"),
    industryPreset: z.literal("custom-local-business"),
    custom: z
      .object({
        services: servicesSchema.optional(),
        note: optionalText,
      })
      .strict()
      .default({}),
  })
  .strict();

export const businessSchema = z
  .discriminatedUnion("industryPreset", [
    restaurantBusinessSchema,
    autoBusinessSchema,
    beautyBusinessSchema,
    contractorBusinessSchema,
    retailBusinessSchema,
    repairBusinessSchema,
    professionalBusinessSchema,
    fitnessBusinessSchema,
    customBusinessSchema,
  ])
  .superRefine((business, context) => {
    const references: { actionId?: string; path: (string | number)[] }[] = [
      {
        actionId: business.hero.primaryAction,
        path: ["hero", "primaryAction"],
      },
      {
        actionId: business.hero.secondaryAction,
        path: ["hero", "secondaryAction"],
      },
      {
        actionId: business.common.financing?.action,
        path: ["common", "financing", "action"],
      },
      {
        actionId: business.common.finalCta?.primaryAction,
        path: ["common", "finalCta", "primaryAction"],
      },
      {
        actionId: business.common.finalCta?.secondaryAction,
        path: ["common", "finalCta", "secondaryAction"],
      },
    ];

    if ("restaurant" in business && business.restaurant) {
      for (const key of [
        "catering",
        "privateEvents",
        "reservations",
      ] as const) {
        references.push({
          actionId: business.restaurant[key]?.action,
          path: ["restaurant", key, "action"],
        });
      }
    }

    const collectServices = (
      services:
        | {
            categories: {
              services: { action?: string }[];
            }[];
          }
        | undefined,
      prefix: (string | number)[],
    ) => {
      services?.categories.forEach((category, categoryIndex) => {
        category.services.forEach((service, serviceIndex) => {
          references.push({
            actionId: service.action,
            path: [
              ...prefix,
              "categories",
              categoryIndex,
              "services",
              serviceIndex,
              "action",
            ],
          });
        });
      });
    };

    if ("services" in business) {
      collectServices(business.services, ["services"]);
    }
    if ("custom" in business) {
      collectServices(business.custom.services, ["custom", "services"]);
    }
    if ("professional" in business && business.professional) {
      business.professional.services.forEach((service, index) => {
        references.push({
          actionId: service.action,
          path: ["professional", "services", index, "action"],
        });
      });
    }
    if ("fitness" in business && business.fitness) {
      business.fitness.programs.forEach((program, index) => {
        references.push({
          actionId: program.action,
          path: ["fitness", "programs", index, "action"],
        });
      });
    }

    for (const { actionId, path } of references) {
      if (!actionId) continue;
      if (!business.actions[actionId]) {
        context.addIssue({
          code: "custom",
          path,
          message: `Referenced action "${actionId}" is not configured.`,
        });
      }
    }

    const hidden = new Set(business.sections?.hidden ?? []);
    for (const [actionId, action] of Object.entries(business.actions)) {
      if (typeof action.target === "string" && hidden.has(action.target)) {
        context.addIssue({
          code: "custom",
          path: ["actions", actionId, "target"],
          message: `Action "${actionId}" targets a hidden section.`,
        });
      }
    }

    if (!business.fictional) {
      if (!business.conceptPositioning) {
        context.addIssue({
          code: "custom",
          path: ["conceptPositioning"],
          message: "Non-fictional concepts require a positioning.",
        });
      }
      if (!business.verificationStatus) {
        context.addIssue({
          code: "custom",
          path: ["verificationStatus"],
          message: "Non-fictional concepts require a verification status.",
        });
      }
      if (!business.brand.palette || !business.brand.paletteSource) {
        context.addIssue({
          code: "custom",
          path: ["brand"],
          message:
            "Non-fictional concepts require a validated palette and palette source.",
        });
      }
      if (typeof business.establishedYear === "number") {
        context.addIssue({
          code: "custom",
          path: ["establishedYear"],
          message:
            "Non-fictional established years must be explicitly verified.",
        });
      }
      if (typeof business.hours?.emergencyServiceNote === "string") {
        context.addIssue({
          code: "custom",
          path: ["hours", "emergencyServiceNote"],
          message:
            "Non-fictional emergency-service claims must be explicitly verified.",
        });
      }
      if (
        business.common.financing &&
        business.common.financing.verified !== true
      ) {
        context.addIssue({
          code: "custom",
          path: ["common", "financing", "verified"],
          message:
            "Non-fictional financing or warranty claims must be explicitly verified.",
        });
      }
      if (
        "beauty" in business &&
        Array.isArray(business.beauty?.productBrands)
      ) {
        context.addIssue({
          code: "custom",
          path: ["beauty", "productBrands"],
          message:
            "Non-fictional product brands must be explicitly verified.",
        });
      }
    }
  });

export type BusinessConfig = z.infer<typeof businessSchema>;
export type BusinessInput = z.input<typeof businessSchema>;
export type BusinessType = (typeof businessTypes)[number];
export type IndustryPresetName = (typeof industryPresetNames)[number];
export type LayoutPresetName = (typeof layoutPresetNames)[number];
export type ThemeName = (typeof themeNames)[number];
export type BusinessStatus = (typeof businessStatuses)[number];
export type StudioVisibility = (typeof studioVisibilities)[number];
export type ConceptPositioning = (typeof conceptPositionings)[number];
export type VerificationStatus = (typeof verificationStatuses)[number];
export type PaletteSource = (typeof paletteSources)[number];
export type NameStatus = (typeof nameStatuses)[number];
export type SectionId = (typeof sectionIds)[number];
export type ActionKind = (typeof actionKinds)[number];
export type FormPurpose = (typeof formPurposes)[number];
export type ActionConfig = z.infer<typeof actionSchema>;
export type FormConfig = z.infer<typeof formSchema>;
export type ThemeOverrides = z.infer<typeof themeOverridesSchema>;
export type BrandPalette = z.infer<typeof brandPaletteSchema>;
export type HoursConfig = z.infer<typeof hoursSchema>;
