import {
  REQUIRED_DISCLOSURE,
  type BusinessInput,
} from "@/lib/business-schema";

export const queenCityTaxAdvisory = {
  slug: "queen-city-tax-advisory",
  name: "Queen City Tax Advisory",
  shortName: "Queen City Tax",
  businessType: "tax-preparation",
  industryPreset: "professional-services",
  layoutPreset: "professional",
  theme: "precision",
  tagline: "A more organized start to tax season.",
  description:
    "A fictional Charlotte tax-preparation concept demonstrating clear service descriptions, process, FAQs, and consultation requests.",
  timeZone: "America/New_York",
  fictional: true,
  status: "ready",
  lastUpdated: "2026-07-28",
  studioVisibility: "listed",
  enabled: true,
  disclosure: REQUIRED_DISCLOSURE,
  brand: { wordmark: "text", typographyPreset: "contemporary" },
  contact: {
    phone: "+17045550109",
    displayPhone: "(704) 555-0109",
    email: "consult@queencitytax.example",
    address: {
      street: "310 Example Trade Street",
      city: "Charlotte",
      state: "NC",
      zip: "28202",
    },
    primaryLabel: "Consultation desk",
    accessibilityNote:
      "Sample office-access information requires owner confirmation.",
  },
  hours: {
    serviceMode: "appointment-only",
    walkIns: "unavailable",
    temporaryNotice:
      "Sample consultation hours; seasonal availability requires confirmation.",
    days: [
      { day: "Monday", status: "open", periods: [{ open: "09:00", close: "17:00" }] },
      { day: "Tuesday", status: "open", periods: [{ open: "09:00", close: "17:00" }] },
      { day: "Wednesday", status: "open", periods: [{ open: "09:00", close: "17:00" }] },
      { day: "Thursday", status: "open", periods: [{ open: "09:00", close: "17:00" }] },
      { day: "Friday", status: "open", periods: [{ open: "09:00", close: "15:00" }] },
      { day: "Saturday", status: "appointment-only", periods: [] },
      { day: "Sunday", status: "closed", periods: [] },
    ],
  },
  hero: {
    eyebrow: "Fictional Charlotte tax-service concept",
    heading: "Know what to gather. Know what happens next.",
    text: "A calm, professional starting point for preparation, organization, and a sample consultation request.",
    image: "/businesses/queen-city-tax-advisory/hero.svg",
    imageAlt:
      "Original labelled sample illustration of organized documents and a city grid",
    primaryAction: "consultation",
    secondaryAction: "call",
    trustNote:
      "No licenses, degrees, credentials, outcomes, or client results are claimed.",
    badge: "Concept Demo",
  },
  actions: {
    consultation: {
      kind: "consultation",
      label: "Request consultation",
      href: "#inquiry",
      treatment: "primary",
      desktop: true,
      mobile: true,
    },
    call: {
      kind: "call",
      label: "Call",
      href: "tel:+17045550109",
      desktop: true,
      mobile: true,
    },
    email: {
      kind: "email",
      label: "Email",
      href: "mailto:consult@queencitytax.example",
      mobile: false,
    },
  },
  form: {
    mode: "demo",
    purpose: "request-consultation",
    heading: "Preview a consultation request",
    description:
      "Share only fictional sample details. This demonstration sends and stores nothing.",
    submitLabel: "Preview request",
  },
  professional: {
    profile:
      "A fictional local advisory concept focused on organized preparation and plain-language next steps.",
    services: [
      {
        name: "Individual tax preparation",
        shortDescription:
          "A sample service description for organizing and preparing individual returns.",
        appointmentRequired: true,
        quoteRequired: true,
        featured: true,
        action: "consultation",
      },
      {
        name: "Small-business preparation",
        shortDescription:
          "A sample starting point for owner-provided business records and filing needs.",
        appointmentRequired: true,
        quoteRequired: true,
        featured: true,
        action: "consultation",
      },
      {
        name: "Document organization session",
        shortDescription:
          "A fictional consultation concept for clarifying what information may be needed.",
        appointmentRequired: true,
        featured: true,
        action: "consultation",
      },
    ],
    expertise: [
      "Sample individual preparation",
      "Sample small-business preparation",
      "Sample document organization",
    ],
    languages: ["English"],
    disclaimer:
      "Services are representative. No tax, legal, financial, or credential claim is made.",
  },
  common: {
    process: [
      {
        title: "Start with the situation",
        text: "Share the filing type and questions without private documents.",
      },
      {
        title: "Confirm the document list",
        text: "A real provider would identify records needed for the engagement.",
      },
      {
        title: "Schedule the next step",
        text: "Agree on scope, timing, and secure document handling before work.",
      },
    ],
    whyChooseUs: [
      {
        icon: "list-checks",
        title: "Organized first step",
        text: "The concept makes preparation feel understandable.",
      },
      {
        icon: "lock",
        title: "Privacy-aware language",
        text: "Visitors are not asked to submit sensitive tax records.",
      },
    ],
    faqs: [
      {
        question: "Is Queen City Tax Advisory a real firm?",
        answer:
          "No. The name, address, services, contact details, and imagery are fictional.",
      },
      {
        question: "Should private tax documents be submitted here?",
        answer:
          "No. This concept does not transmit or store information, and private documents should never be entered.",
      },
      {
        question: "Are professional credentials implied?",
        answer:
          "No. No license, degree, certification, or professional designation is claimed.",
      },
    ],
    finalCta: {
      heading: "Begin with a better-organized conversation.",
      text: "Preview a consultation path that protects clarity and trust.",
      primaryAction: "consultation",
      secondaryAction: "call",
    },
  },
  sections: {
    order: [
      "featured",
      "services",
      "service-details",
      "why-us",
      "process",
      "inquiry",
      "hours",
      "location",
      "faqs",
      "final-cta",
    ],
  },
  footer: {
    note:
      "No tax advice, credentials, client outcomes, or secure document service is provided.",
  },
} satisfies BusinessInput;

export default queenCityTaxAdvisory;
