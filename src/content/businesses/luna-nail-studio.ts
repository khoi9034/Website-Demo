import {
  REQUIRED_DISCLOSURE,
  type BusinessInput,
} from "@/lib/business-schema";

export const lunaNailStudio = {
  slug: "luna-nail-studio",
  name: "Luna Nail Studio",
  shortName: "Luna",
  businessType: "nail-salon",
  industryPreset: "beauty-wellness",
  layoutPreset: "portfolio-led",
  theme: "luxury",
  tagline: "Thoughtful care, finished beautifully.",
  description:
    "A fictional Concord nail-studio concept pairing a calm booking experience with clearly labelled sample services and style direction.",
  timeZone: "America/New_York",
  fictional: true,
  status: "ready",
  lastUpdated: "2026-07-28",
  studioVisibility: "listed",
  enabled: true,
  disclosure: REQUIRED_DISCLOSURE,
  brand: {
    wordmark: "text",
    typographyPreset: "editorial",
    imageTreatment: "soft",
  },
  contact: {
    phone: "+17045550136",
    displayPhone: "(704) 555-0136",
    email: "hello@lunanailstudio.example",
    address: {
      street: "84 Example Union Street",
      city: "Concord",
      state: "NC",
      zip: "28025",
    },
  },
  hours: {
    serviceMode: "appointment-only",
    walkIns: "limited",
    temporaryNotice: "Sample schedule; verify booking and walk-in policies.",
    days: [
      { day: "Monday", status: "closed", periods: [] },
      { day: "Tuesday", status: "open", periods: [{ open: "10:00", close: "19:00" }] },
      { day: "Wednesday", status: "open", periods: [{ open: "10:00", close: "19:00" }] },
      { day: "Thursday", status: "open", periods: [{ open: "10:00", close: "19:00" }] },
      { day: "Friday", status: "open", periods: [{ open: "10:00", close: "19:00" }] },
      { day: "Saturday", status: "open", periods: [{ open: "09:00", close: "17:00" }] },
      { day: "Sunday", status: "closed", periods: [] },
    ],
  },
  hero: {
    eyebrow: "Fictional nail-studio concept",
    heading: "A little time for yourself, styled your way.",
    text: "Explore sample services, visual direction, and a polished appointment-request experience.",
    image: "/businesses/luna-nail-studio/hero.svg",
    imageAlt:
      "Original labelled sample artwork with abstract manicure color swatches",
    primaryAction: "book",
    secondaryAction: "call",
    badge: "Concept Demo",
  },
  actions: {
    book: {
      kind: "book",
      label: "Book a sample visit",
      href: "#booking",
      treatment: "primary",
      desktop: true,
      mobile: true,
    },
    call: {
      kind: "call",
      label: "Call",
      href: "tel:+17045550136",
      desktop: true,
      mobile: true,
    },
    directions: {
      kind: "directions",
      label: "Directions",
      href: "https://www.google.com/maps/search/?api=1&query=84+Example+Union+Street+Concord+NC+28025",
      external: "new-tab",
      mobile: false,
    },
  },
  form: {
    mode: "demo",
    purpose: "book-appointment",
    heading: "Preview an appointment request",
    description:
      "Choose a sample service and preferred time. No appointment is created.",
    submitLabel: "Preview request",
  },
  services: {
    heading: "Sample services",
    intro:
      "Starting prices and timing are examples only and require owner approval.",
    categories: [
      {
        id: "nail-care",
        name: "Nail care",
        services: [
          {
            name: "Signature manicure",
            shortDescription:
              "A sample shape, care, and polish service.",
            startingPrice: "From $32 sample",
            duration: "About 45 minutes sample",
            appointmentRequired: true,
            featured: true,
            action: "book",
          },
          {
            name: "Gel manicure",
            shortDescription:
              "A fictional gel-color service with careful preparation.",
            startingPrice: "From $45 sample",
            duration: "About 60 minutes sample",
            appointmentRequired: true,
            featured: true,
            action: "book",
          },
          {
            name: "Studio pedicure",
            shortDescription:
              "A sample care ritual with finish options.",
            startingPrice: "From $48 sample",
            duration: "About 60 minutes sample",
            appointmentRequired: true,
            action: "book",
          },
        ],
      },
      {
        id: "art-enhancements",
        name: "Art & enhancements",
        services: [
          {
            name: "Simple nail art",
            shortDescription:
              "Sample accent art priced after style selection.",
            startingPrice: "From $8 sample",
            appointmentRequired: true,
            quoteRequired: true,
            featured: true,
            action: "book",
          },
        ],
      },
    ],
  },
  beauty: {
    policies: [
      "Sample policy: arrive with existing product details.",
      "Sample policy: final pricing depends on selected service and design.",
    ],
    cancellationPolicy:
      "Fictional placeholder policy — replace only with owner-approved terms.",
    walkInInfo:
      "Sample walk-in guidance: availability is not guaranteed; call first.",
  },
  common: {
    gallery: [
      {
        src: "/businesses/luna-nail-studio/hero.svg",
        alt: "Original abstract sample nail-style palette",
        caption: "Style direction only — not client work",
        sample: true,
      },
      {
        src: "/businesses/luna-nail-studio/style-study-01.svg",
        alt: "Original plum and blush abstract sample nail-style study",
        caption: "Fictional color study — not client work",
        sample: true,
      },
      {
        src: "/businesses/luna-nail-studio/style-study-02.svg",
        alt: "Original sage and pearl abstract sample nail-style study",
        caption: "Fictional finish study — not client work",
        sample: true,
      },
    ],
    team: [
      {
        name: "Maya Chen — fictional",
        role: "Sample nail artist",
        bio: "A clearly fictional profile included to demonstrate team presentation.",
        specialties: ["Minimal line art", "Soft color stories"],
        image: "/businesses/luna-nail-studio/hero.svg",
        imageAlt: "Abstract sample portrait placeholder",
        sample: true,
      },
      {
        name: "Sofia Reyes — fictional",
        role: "Sample nail artist",
        bio: "A clearly fictional profile; no real credentials are implied.",
        specialties: ["Classic finishes", "Event styling"],
        image: "/businesses/luna-nail-studio/hero.svg",
        imageAlt: "Abstract sample portrait placeholder",
        sample: true,
      },
    ],
    faqs: [
      {
        question: "Are the prices and appointment times real?",
        answer:
          "No. They are labelled samples and require owner verification.",
      },
      {
        question: "Does this form create a booking?",
        answer:
          "No. It demonstrates the experience without sending or storing information.",
      },
      {
        question: "Are the team members real?",
        answer:
          "No. Both profiles are fictional samples and clearly labelled.",
      },
    ],
    finalCta: {
      heading: "Find a style that feels like you.",
      text: "Preview a calm path from inspiration to appointment request.",
      primaryAction: "book",
      secondaryAction: "call",
    },
  },
  sections: {
    order: [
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
  },
  footer: {
    note:
      "Services, prices, policies, team profiles, and imagery are fictional samples.",
  },
} satisfies BusinessInput;

export default lunaNailStudio;
