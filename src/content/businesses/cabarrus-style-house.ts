import {
  REQUIRED_DISCLOSURE,
  type BusinessInput,
} from "@/lib/business-schema";

export const cabarrusStyleHouse = {
  slug: "cabarrus-style-house",
  name: "Cabarrus Style House",
  shortName: "Style House",
  businessType: "formalwear",
  industryPreset: "retail-local-shop",
  layoutPreset: "storefront",
  theme: "editorial",
  tagline: "A fitting place for meaningful occasions.",
  description:
    "A fictional Concord formalwear and local-style concept featuring sample categories, editorial placeholders, and a fitting inquiry.",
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
    imageTreatment: "natural",
  },
  contact: {
    phone: "+17045550191",
    displayPhone: "(704) 555-0191",
    email: "visit@cabarrusstylehouse.example",
    address: {
      street: "156 Example Market Row",
      city: "Concord",
      state: "NC",
      zip: "28025",
    },
    primaryLabel: "Store",
    parkingNote: "Sample parking guidance requires store confirmation.",
  },
  hours: {
    serviceMode: "storefront",
    walkIns: "accepted",
    temporaryNotice:
      "Sample store hours and fitting availability require confirmation.",
    days: [
      { day: "Monday", status: "closed", periods: [] },
      { day: "Tuesday", status: "open", periods: [{ open: "10:00", close: "18:00" }] },
      { day: "Wednesday", status: "open", periods: [{ open: "10:00", close: "18:00" }] },
      { day: "Thursday", status: "open", periods: [{ open: "10:00", close: "19:00" }] },
      { day: "Friday", status: "open", periods: [{ open: "10:00", close: "19:00" }] },
      { day: "Saturday", status: "open", periods: [{ open: "10:00", close: "17:00" }] },
      { day: "Sunday", status: "open", periods: [{ open: "12:00", close: "16:00" }] },
    ],
  },
  hero: {
    eyebrow: "Fictional Concord formalwear concept",
    heading: "Find the look. Make time for the fitting.",
    text: "Explore sample style categories, then preview a simple fitting inquiry or plan a store visit.",
    image: "/businesses/cabarrus-style-house/hero.svg",
    imageAlt:
      "Original labelled editorial sample artwork of formalwear silhouettes",
    primaryAction: "visit",
    secondaryAction: "call",
    availabilityNote:
      "Every style and availability detail shown is a sample.",
    badge: "Concept Demo",
  },
  actions: {
    visit: {
      kind: "directions",
      label: "Plan a visit",
      href: "https://www.google.com/maps/search/?api=1&query=156+Example+Market+Row+Concord+NC+28025",
      treatment: "primary",
      desktop: true,
      mobile: true,
      external: "new-tab",
    },
    call: {
      kind: "call",
      label: "Call for availability",
      href: "tel:+17045550191",
      desktop: true,
      mobile: true,
    },
    fitting: {
      kind: "product-inquiry",
      label: "Ask about a fitting",
      href: "#inquiry",
      desktop: true,
      mobile: false,
    },
  },
  form: {
    mode: "demo",
    purpose: "product-inquiry",
    heading: "Preview a fitting inquiry",
    description:
      "Share a sample occasion and preferred timing. No inventory is reserved and nothing is sent.",
    submitLabel: "Preview inquiry",
  },
  retail: {
    categories: [
      {
        id: "celebration-dresses",
        name: "Celebration dresses",
        description:
          "Sample silhouettes for quinceañeras, galas, and milestone events.",
      },
      {
        id: "suits-tuxedos",
        name: "Suits & tuxedos",
        description:
          "Sample formal options for weddings, dances, and special occasions.",
      },
      {
        id: "finishing-touches",
        name: "Finishing touches",
        description: "Sample accessories and coordinated style direction.",
      },
    ],
    products: [
      {
        name: "Moonlight ballgown — sample",
        categoryId: "celebration-dresses",
        description:
          "A fictional full-skirt silhouette used only to demonstrate merchandising.",
        image: "/businesses/cabarrus-style-house/hero.svg",
        imageAlt: "Abstract sample ballgown silhouette",
        featured: true,
        sample: true,
        available: "unknown",
      },
      {
        name: "Modern black tuxedo — sample",
        categoryId: "suits-tuxedos",
        description:
          "A fictional tailored look; call-for-availability behavior is illustrative.",
        image: "/businesses/cabarrus-style-house/hero.svg",
        imageAlt: "Abstract sample tuxedo silhouette",
        featured: true,
        sample: true,
        available: "call",
      },
      {
        name: "Pearl evening accessories — sample",
        categoryId: "finishing-touches",
        description:
          "A fictional styling group with no inventory claim.",
        image: "/businesses/cabarrus-style-house/hero.svg",
        imageAlt: "Abstract sample accessory arrangement",
        sample: true,
        available: "unknown",
      },
    ],
    inventoryDisclaimer:
      "All products, styles, brands, prices, and availability are fictional samples. Call only after real inventory is verified.",
    policies: [
      "Sample fitting policy — replace with owner-approved guidance.",
      "Sample alteration timeline — verify before publication.",
    ],
  },
  common: {
    gallery: [
      {
        src: "/businesses/cabarrus-style-house/hero.svg",
        alt: "Original editorial sample formalwear composition",
        caption: "Sample product direction — not real inventory",
        sample: true,
      },
    ],
    story: {
      heading: "A local fitting-room experience, thoughtfully presented.",
      text: [
        "This fictional concept shows how occasionwear can be organized around the visitor’s moment, not an overwhelming inventory grid.",
        "Every product, image, policy, and availability statement remains a labelled sample.",
      ],
    },
    faqs: [
      {
        question: "Are these styles currently in stock?",
        answer:
          "No inventory is claimed. Every product is fictional and marked as a sample.",
      },
      {
        question: "Does the fitting form reserve an appointment?",
        answer:
          "No. It previews an inquiry without sending information or holding inventory.",
      },
      {
        question: "Are prices intentionally omitted?",
        answer:
          "Yes. Verified pricing should be added only after owner approval.",
      },
    ],
    finalCta: {
      heading: "Make the visit feel worth planning.",
      text: "Preview a clear path to directions, availability, and fitting questions.",
      primaryAction: "visit",
      secondaryAction: "call",
    },
  },
  sections: {
    order: [
      "products",
      "service-details",
      "featured",
      "gallery",
      "story",
      "inquiry",
      "hours",
      "location",
      "faqs",
      "final-cta",
    ],
  },
  footer: {
    note:
      "No real inventory, brand relationship, price, or fitting availability is represented.",
  },
} satisfies BusinessInput;

export default cabarrusStyleHouse;
