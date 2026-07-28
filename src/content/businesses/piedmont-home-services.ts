import {
  REQUIRED_DISCLOSURE,
  type BusinessInput,
} from "@/lib/business-schema";

export const piedmontHomeServices = {
  slug: "piedmont-home-services",
  name: "Piedmont Home Services",
  shortName: "Piedmont",
  businessType: "contractor",
  industryPreset: "contractor-home-services",
  layoutPreset: "service-led",
  theme: "friendly",
  tagline: "A clearer path from project idea to next step.",
  description:
    "A fictional Cabarrus County home-services concept demonstrating straightforward services, process, coverage, and quote requests.",
  timeZone: "America/New_York",
  fictional: true,
  status: "ready",
  lastUpdated: "2026-07-28",
  studioVisibility: "listed",
  enabled: true,
  disclosure: REQUIRED_DISCLOSURE,
  brand: { wordmark: "text", typographyPreset: "friendly" },
  contact: {
    phone: "+17045550164",
    displayPhone: "(704) 555-0164",
    email: "projects@piedmonthomeservices.example",
    primaryLabel: "Project desk",
  },
  hours: {
    serviceMode: "on-site",
    walkIns: "unavailable",
    temporaryNotice:
      "Sample office hours; on-site scheduling requires confirmation.",
    days: [
      { day: "Monday", status: "open", periods: [{ open: "08:00", close: "17:00" }] },
      { day: "Tuesday", status: "open", periods: [{ open: "08:00", close: "17:00" }] },
      { day: "Wednesday", status: "open", periods: [{ open: "08:00", close: "17:00" }] },
      { day: "Thursday", status: "open", periods: [{ open: "08:00", close: "17:00" }] },
      { day: "Friday", status: "open", periods: [{ open: "08:00", close: "16:00" }] },
      { day: "Saturday", status: "closed", periods: [] },
      { day: "Sunday", status: "closed", periods: [] },
    ],
  },
  hero: {
    eyebrow: "Fictional Cabarrus County contractor concept",
    heading: "Plan the project with fewer unknowns.",
    text: "Start with a clear service overview, a simple process, and a no-pressure sample quote request.",
    image: "/businesses/piedmont-home-services/hero.svg",
    imageAlt:
      "Original labelled sample illustration of a Carolina home and project tools",
    primaryAction: "quote",
    secondaryAction: "call",
    trustNote:
      "No licensing, insurance, bonding, financing, or warranty claims are made.",
    badge: "Concept Demo",
  },
  actions: {
    quote: {
      kind: "quote",
      label: "Request a quote",
      href: "#inquiry",
      treatment: "primary",
      desktop: true,
      mobile: true,
    },
    call: {
      kind: "call",
      label: "Call",
      href: "tel:+17045550164",
      desktop: true,
      mobile: true,
    },
    email: {
      kind: "email",
      label: "Email project desk",
      href: "mailto:projects@piedmonthomeservices.example",
      mobile: false,
    },
  },
  form: {
    mode: "demo",
    purpose: "request-quote",
    heading: "Preview a project request",
    description:
      "Describe a sample project and preferred timing. Nothing is transmitted or stored.",
    submitLabel: "Preview quote request",
  },
  services: {
    heading: "Sample home services",
    intro:
      "Scope and availability are representative and require owner verification.",
    categories: [
      {
        id: "home-projects",
        name: "Home projects",
        services: [
          {
            name: "Interior updates",
            shortDescription:
              "A sample path for trim, fixtures, paint touch-ups, and finish work.",
            quoteRequired: true,
            featured: true,
            action: "quote",
          },
          {
            name: "Exterior upkeep",
            shortDescription:
              "Representative small-project planning for exterior maintenance.",
            quoteRequired: true,
            featured: true,
            action: "quote",
          },
          {
            name: "Punch-list help",
            shortDescription:
              "Combine several owner-verified small tasks into one project conversation.",
            quoteRequired: true,
            featured: true,
            action: "quote",
          },
          {
            name: "Project consultation",
            shortDescription:
              "Discuss scope, access, materials, and an appropriate next step.",
            quoteRequired: true,
            action: "quote",
          },
        ],
      },
    ],
  },
  contractor: {},
  common: {
    projects: [
      {
        src: "/businesses/piedmont-home-services/hero.svg",
        alt: "Original abstract home-project placeholder",
        caption: "Project placeholder — not completed client work",
        sample: true,
      },
    ],
    process: [
      {
        title: "Share the project",
        text: "Describe the goal, location, and preferred timing.",
      },
      {
        title: "Clarify the scope",
        text: "Review sample questions about access, materials, and constraints.",
      },
      {
        title: "Choose the next step",
        text: "A real provider would confirm an appropriate visit or estimate.",
      },
    ],
    whyChooseUs: [
      {
        icon: "clipboard",
        title: "Clear scope first",
        text: "The concept leads with practical project questions.",
      },
      {
        icon: "map",
        title: "Local-service focus",
        text: "Coverage is explained before a visitor requests a quote.",
      },
    ],
    serviceArea: {
      heading: "A fictional Cabarrus County service area",
      text: "Sample coverage includes Concord, Kannapolis, Harrisburg, and nearby communities; every area requires confirmation.",
      cities: ["Concord", "Kannapolis", "Harrisburg"],
      travelRadius: "Sample radius: approximately 20 miles",
      mapImage: "/businesses/piedmont-home-services/hero.svg",
      mapImageAlt: "Original abstract sample service-area composition",
    },
    faqs: [
      {
        question: "Is Piedmont Home Services a real contractor?",
        answer:
          "No. The name, services, contact information, and coverage are fictional.",
      },
      {
        question: "Is the business licensed or insured?",
        answer:
          "No such claim is made. Those details must be independently verified.",
      },
      {
        question: "Does the form deliver a quote request?",
        answer:
          "No. It creates only an on-page demonstration confirmation.",
      },
    ],
    finalCta: {
      heading: "Turn the project list into a clear first conversation.",
      text: "Preview a simple quote-request experience.",
      primaryAction: "quote",
      secondaryAction: "call",
    },
  },
  sections: {
    order: [
      "featured",
      "services",
      "service-details",
      "projects",
      "process",
      "why-us",
      "service-area",
      "inquiry",
      "faqs",
      "final-cta",
    ],
  },
  footer: {
    note:
      "No license, insurance, bonding, financing, warranty, or completed-project claim is made.",
  },
} satisfies BusinessInput;

export default piedmontHomeServices;
