import { z } from "zod";

export const themeNames = [
  "heritage",
  "modern",
  "warm",
  "bold",
  "minimal",
] as const;

export const actionIds = [
  "order",
  "reserve",
  "catering",
  "call",
  "directions",
] as const;

export type ActionId = (typeof actionIds)[number];

const optionalText = z.string().trim().min(1).optional();
const image = z
  .string()
  .trim()
  .regex(/^\/[a-zA-Z0-9/_.-]+$/, "Images must use a local public path.")
  .optional();
const actionId = z.enum(actionIds);
const actionHref = z
  .string()
  .trim()
  .refine(
    (value) => {
      if (/^#[a-zA-Z0-9_-]+$/.test(value)) return true;
      if (/^tel:\+?[0-9(). -]+$/.test(value)) return true;
      if (/^mailto:[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) return true;
      try {
        return ["http:", "https:"].includes(new URL(value).protocol);
      } catch {
        return false;
      }
    },
    "Actions must use https, http, tel, mailto, or an in-page anchor.",
  );
const safeColor = z
  .string()
  .trim()
  .regex(
    /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\([\d\s.,%/-]+\))$/i,
    "Theme colors must be hex, rgb(a), or hsl(a) values.",
  )
  .optional();
const safeFont = z
  .string()
  .trim()
  .max(120)
  .regex(/^[a-zA-Z0-9\s"',-]+$/, "Theme font stacks contain unsafe characters.")
  .optional();
const sectionId = z.enum([
  "featured",
  "menu",
  "story",
  "highlights",
  "gallery",
  "testimonials",
  "catering",
  "privateEvents",
  "reservations",
  "location",
  "faqs",
  "finalCta",
]);

const action = z
  .object({
    label: z.string().trim().min(1),
    href: actionHref,
    hidden: z.boolean().optional(),
  })
  .strict();

const themeOverrides = z
  .object({
    "--restaurant-paper": safeColor,
    "--restaurant-surface": safeColor,
    "--restaurant-ink": safeColor,
    "--restaurant-muted": safeColor,
    "--restaurant-accent": safeColor,
    "--restaurant-accent-strong": safeColor,
    "--restaurant-accent-contrast": safeColor,
    "--restaurant-border": safeColor,
    "--restaurant-display-font": safeFont,
  })
  .strict();

const hoursDay = z
  .object({
    day: z.enum([
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ]),
    periods: z
      .array(
        z
          .object({
            open: z
              .string()
              .trim()
              .regex(
                /^(?:(?:0?\d|1[0-2]):[0-5]\d\s?(?:AM|PM)|(?:[01]\d|2[0-3]):[0-5]\d)$/i,
              ),
            close: z
              .string()
              .trim()
              .regex(
                /^(?:(?:0?\d|1[0-2]):[0-5]\d\s?(?:AM|PM)|(?:[01]\d|2[0-3]):[0-5]\d)$/i,
              ),
          })
          .strict(),
      )
      .default([]),
    closed: z.boolean().optional(),
  })
  .strict();

const eventSection = z
  .object({
    eyebrow: optionalText,
    heading: z.string().trim().min(1),
    text: z.string().trim().min(1),
    action: actionId.optional(),
  })
  .strict();

export const restaurantSchema = z
  .object({
    slug: z
      .string()
      .max(64)
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug must contain lowercase letters, numbers, and single hyphens.",
      ),
    name: z.string().trim().min(1),
    shortName: z.string().trim().min(1),
    cuisine: z.string().trim().min(1),
    tagline: optionalText,
    description: z.string().trim().min(1),
    establishedYear: z.number().int().min(1000).max(9999).optional(),
    priceRange: optionalText,
    logo: image,
    favicon: image,
    status: z.enum([
      "draft",
      "ready",
      "contacted",
      "interested",
      "rejected",
      "converted",
    ]),
    updatedAt: z.iso.date(),
    theme: z.enum(themeNames),
    themeOverrides: themeOverrides.optional(),
    sample: z.boolean().default(false),
    bilingual: z.boolean().default(false),
    disclosure: z.string().trim().min(1),
    contact: z
      .object({
        phone: optionalText,
        displayPhone: optionalText,
        email: z.email().optional(),
        address: z
          .object({
            street: z.string().trim().min(1),
            city: z.string().trim().min(1),
            state: z.string().trim().min(1),
            zip: z.string().trim().min(1),
          })
          .strict()
          .optional(),
        parkingNote: optionalText,
        serviceArea: optionalText,
      })
      .strict(),
    actions: z
      .object({
        order: action.optional(),
        reserve: action.optional(),
        catering: action.optional(),
        call: action.optional(),
        directions: action.optional(),
        social: z
          .array(
            z
              .object({
                platform: z.string().trim().min(1),
                label: z.string().trim().min(1),
                url: z.url().refine((url) => /^https?:\/\//.test(url)),
                hidden: z.boolean().optional(),
              })
              .strict(),
          )
          .optional(),
      })
      .strict(),
    hours: z
      .object({
        days: z
          .array(hoursDay)
          .length(7)
          .refine(
            (days) => new Set(days.map(({ day }) => day)).size === 7,
            "Hours must include each day exactly once.",
          ),
        notice: optionalText,
        showOpenToday: z.boolean().default(true),
      })
      .strict(),
    hero: z
      .object({
        eyebrow: optionalText,
        heading: z.string().trim().min(1),
        text: optionalText,
        image,
        imageAlt: optionalText,
        primary: actionId.optional(),
        secondary: actionId.optional(),
        announcement: optionalText,
      })
      .strict(),
    menu: z
      .object({
        categories: z.array(
          z
            .object({
              id: z
                .string()
                .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
              name: z.string().trim().min(1),
              description: optionalText,
              items: z.array(
                z
                  .object({
                    name: z.string().trim().min(1),
                    description: optionalText,
                    price: optionalText,
                    image,
                    imageAlt: optionalText,
                    dietary: z.array(z.string().trim().min(1)).optional(),
                    spicy: z.boolean().optional(),
                    featured: z.boolean().optional(),
                    available: z.boolean().optional(),
                  })
                  .strict(),
              ),
            })
            .strict(),
        ),
        fullMenuUrl: actionHref.optional(),
        fullMenuLabel: optionalText,
      })
      .strict()
      .optional(),
    story: z
      .object({
        eyebrow: optionalText,
        heading: z.string().trim().min(1),
        text: z.array(z.string().trim().min(1)).min(1),
        image,
        imageAlt: optionalText,
      })
      .strict()
      .optional(),
    highlights: z
      .array(
        z
          .object({
            icon: z.enum([
              "leaf",
              "gathering",
              "sparkle",
              "service",
              "dining",
              "star",
            ]),
            title: z.string().trim().min(1),
            text: z.string().trim().min(1),
          })
          .strict(),
      )
      .optional(),
    gallery: z
      .array(
        z
          .object({
            src: image,
            alt: z.string().trim().min(1),
            caption: optionalText,
          })
          .strict(),
      )
      .optional(),
    testimonials: z
      .array(
        z
          .object({
            quote: z.string().trim().min(1),
            author: z.string().trim().min(1),
            attribution: optionalText,
            approved: z.boolean(),
          })
          .strict(),
      )
      .optional(),
    catering: eventSection.optional(),
    privateEvents: eventSection.optional(),
    reservations: eventSection.optional(),
    location: z
      .object({
        heading: optionalText,
        text: optionalText,
      })
      .strict()
      .optional(),
    faqs: z
      .array(
        z
          .object({
            question: z.string().trim().min(1),
            answer: z.string().trim().min(1),
          })
          .strict(),
      )
      .optional(),
    finalCta: z
      .object({
        heading: z.string().trim().min(1),
        text: z.string().trim().min(1),
        primary: actionId,
        secondary: actionId.optional(),
      })
      .strict()
      .optional(),
    form: z
      .object({
        mode: z.enum(["hidden", "demo", "mailto"]),
        recipientEmail: z.email().optional(),
        subject: optionalText,
      })
      .strict()
      .optional(),
    footer: z
      .object({
        note: optionalText,
      })
      .strict(),
    visibility: z
      .object({
        featured: z.boolean().optional(),
        menu: z.boolean().optional(),
        story: z.boolean().optional(),
        highlights: z.boolean().optional(),
        gallery: z.boolean().optional(),
        testimonials: z.boolean().optional(),
        catering: z.boolean().optional(),
        privateEvents: z.boolean().optional(),
        reservations: z.boolean().optional(),
        location: z.boolean().optional(),
        faqs: z.boolean().optional(),
        finalCta: z.boolean().optional(),
      })
      .strict()
      .optional(),
    order: z.array(sectionId).optional(),
  })
  .strict();

export type RestaurantConfig = z.infer<typeof restaurantSchema>;
export type RestaurantInput = z.input<typeof restaurantSchema>;
export type ThemeName = RestaurantConfig["theme"];
export type ThemeOverrides = RestaurantConfig["themeOverrides"];
