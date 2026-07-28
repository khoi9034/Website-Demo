import {
  REQUIRED_DISCLOSURE,
  type BusinessInput,
} from "@/lib/business-schema";

export const concordAutoLab = {
  slug: "concord-auto-lab",
  name: "Concord Auto Lab",
  shortName: "Auto Lab",
  businessType: "auto-repair",
  industryPreset: "auto-service",
  layoutPreset: "service-led",
  theme: "industrial",
  tagline: "Clear answers for the road ahead.",
  description:
    "A fictional Concord automotive-service concept focused on understandable diagnostics and practical maintenance.",
  timeZone: "America/New_York",
  fictional: true,
  status: "ready",
  lastUpdated: "2026-07-28",
  studioVisibility: "listed",
  enabled: true,
  disclosure: REQUIRED_DISCLOSURE,
  brand: { wordmark: "text", typographyPreset: "technical" },
  contact: {
    phone: "+17045550182",
    displayPhone: "(704) 555-0182",
    email: "service@concordautolab.example",
    address: {
      street: "227 Example Commerce Drive",
      city: "Concord",
      state: "NC",
      zip: "28025",
    },
    primaryLabel: "Service desk",
    accessibilityNote:
      "Sample accessibility information requires owner confirmation.",
  },
  hours: {
    serviceMode: "storefront",
    walkIns: "limited",
    temporaryNotice: "Sample shop hours — verify before publication.",
    days: [
      { day: "Monday", status: "open", periods: [{ open: "08:00", close: "17:30" }] },
      { day: "Tuesday", status: "open", periods: [{ open: "08:00", close: "17:30" }] },
      { day: "Wednesday", status: "open", periods: [{ open: "08:00", close: "17:30" }] },
      { day: "Thursday", status: "open", periods: [{ open: "08:00", close: "17:30" }] },
      { day: "Friday", status: "open", periods: [{ open: "08:00", close: "17:30" }] },
      { day: "Saturday", status: "appointment-only", periods: [] },
      { day: "Sunday", status: "closed", periods: [] },
    ],
  },
  hero: {
    eyebrow: "Fictional Concord auto-service concept",
    heading: "Understand the issue. Choose the right next step.",
    text: "A calm, service-led experience for diagnostics, maintenance, brakes, and suspension checks.",
    image: "/businesses/concord-auto-lab/hero.svg",
    imageAlt:
      "Original labelled sample illustration of a vehicle in a diagnostic bay",
    primaryAction: "estimate",
    secondaryAction: "call",
    trustNote: "No certifications, warranties, or guarantees are claimed.",
    badge: "Concept Demo",
  },
  actions: {
    estimate: {
      kind: "estimate",
      label: "Request estimate",
      href: "#inquiry",
      treatment: "primary",
      desktop: true,
      mobile: true,
    },
    call: {
      kind: "call",
      label: "Call service desk",
      href: "tel:+17045550182",
      desktop: true,
      mobile: true,
    },
    directions: {
      kind: "directions",
      label: "Get directions",
      href: "https://www.google.com/maps/search/?api=1&query=227+Example+Commerce+Drive+Concord+NC+28025",
      external: "new-tab",
      mobile: false,
    },
  },
  form: {
    mode: "demo",
    purpose: "request-estimate",
    heading: "Preview an estimate request",
    description:
      "Share sample vehicle and service details. This concept stores and sends nothing.",
    submitLabel: "Preview request",
  },
  services: {
    heading: "Practical service, clearly explained",
    intro:
      "Every service below is fictional sample content and requires owner verification.",
    categories: [
      {
        id: "diagnostics",
        name: "Diagnostics",
        services: [
          {
            name: "Diagnostic evaluation",
            shortDescription:
              "A structured starting point for warning lights and drivability concerns.",
            quoteRequired: true,
            featured: true,
            action: "estimate",
          },
        ],
      },
      {
        id: "maintenance-repair",
        name: "Maintenance & repair",
        services: [
          {
            name: "Brake service",
            shortDescription:
              "Sample inspection and service pathway for braking concerns.",
            quoteRequired: true,
            featured: true,
            action: "estimate",
          },
          {
            name: "Preventive maintenance",
            shortDescription:
              "A concept for owner-verified fluid, filter, and mileage services.",
            quoteRequired: true,
            featured: true,
            action: "estimate",
          },
          {
            name: "Suspension inspection",
            shortDescription:
              "A sample inspection path for ride, noise, and handling concerns.",
            quoteRequired: true,
            featured: true,
            action: "estimate",
          },
        ],
      },
    ],
  },
  automotive: {
    vehicleTypes: ["Passenger cars", "Light trucks", "Crossovers"],
    dropOffNote:
      "Sample drop-off guidance; confirm keys, timing, and after-hours procedures.",
  },
  common: {
    beforeAfter: [
      {
        before: {
          alt: "Neutral sample before-service vehicle placeholder",
          caption: "Sample before view",
          sample: true,
        },
        after: {
          alt: "Neutral sample after-service vehicle placeholder",
          caption: "Sample after view",
          sample: true,
        },
        caption:
          "Interactive layout example only — this does not depict completed customer work.",
      },
    ],
    projects: [
      {
        src: "/businesses/concord-auto-lab/hero.svg",
        alt: "Original sample vehicle-service composition",
        caption: "Project placeholder — not a completed customer repair",
        sample: true,
      },
    ],
    process: [
      { title: "Describe the concern", text: "Share symptoms and timing." },
      { title: "Review the findings", text: "See a clear sample explanation." },
      { title: "Approve the next step", text: "No work is implied without approval." },
    ],
    whyChooseUs: [
      {
        icon: "message-circle",
        title: "Plain-language updates",
        text: "The concept prioritizes understandable explanations.",
      },
      {
        icon: "clipboard-check",
        title: "Approval before work",
        text: "A sample workflow centered on informed decisions.",
      },
    ],
    faqs: [
      {
        question: "Is Concord Auto Lab a real shop?",
        answer:
          "No. The name, address, services, contact details, and imagery are fictional.",
      },
      {
        question: "Does this page provide a real estimate?",
        answer:
          "No. The form only previews how an estimate request could work.",
      },
      {
        question: "Are certifications or warranties included?",
        answer:
          "No. None are shown because they have not been verified.",
      },
    ],
    finalCta: {
      heading: "Start with a clear description.",
      text: "Preview a low-friction path from concern to estimate request.",
      primaryAction: "estimate",
      secondaryAction: "call",
    },
  },
  sections: {
    order: [
      "featured",
      "services",
      "service-details",
      "before-after",
      "projects",
      "process",
      "why-us",
      "inquiry",
      "hours",
      "location",
      "faqs",
      "final-cta",
    ],
  },
  footer: {
    note:
      "Services and project imagery are representative; no credentials or warranties are claimed.",
  },
} satisfies BusinessInput;

export default concordAutoLab;
