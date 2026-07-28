import {
  REQUIRED_DISCLOSURE,
  type BusinessInput,
} from "@/lib/business-schema";

export const lotusTable = {
  slug: "lotus-table",
  name: "Lotus Table",
  shortName: "Lotus Table",
  businessType: "restaurant",
  industryPreset: "restaurant-hospitality",
  layoutPreset: "hospitality",
  theme: "heritage",
  tagline: "Vietnamese cooking, gathered with care.",
  description:
    "A fictional Charlotte restaurant concept celebrating bright herbs, slow broths, and the generosity of a shared table.",
  establishedYear: 2026,
  timeZone: "America/New_York",
  fictional: true,
  status: "ready",
  lastUpdated: "2026-07-28",
  studioVisibility: "listed",
  enabled: true,
  disclosure: REQUIRED_DISCLOSURE,
  brand: {
    wordmark: "text",
    typographyPreset: "classic",
    imageTreatment: "natural",
  },
  contact: {
    phone: "+17045550147",
    displayPhone: "(704) 555-0147",
    email: "hello@lotustable.example",
    address: {
      street: "418 Example Garden Lane",
      city: "Charlotte",
      state: "NC",
      zip: "28202",
    },
    primaryLabel: "Dining room",
    parkingNote: "Sample parking details require owner confirmation.",
    accessibilityNote:
      "Accessibility details are examples and require owner confirmation.",
  },
  hours: {
    serviceMode: "storefront",
    walkIns: "limited",
    holidayNotice: "Sample hours; verify holiday service before publication.",
    days: [
      { day: "Monday", status: "closed", periods: [] },
      {
        day: "Tuesday",
        status: "open",
        periods: [{ open: "11:30", close: "21:00" }],
      },
      {
        day: "Wednesday",
        status: "open",
        periods: [{ open: "11:30", close: "21:00" }],
      },
      {
        day: "Thursday",
        status: "open",
        periods: [{ open: "11:30", close: "21:00" }],
      },
      {
        day: "Friday",
        status: "open",
        periods: [{ open: "11:30", close: "22:00" }],
      },
      {
        day: "Saturday",
        status: "open",
        periods: [{ open: "12:00", close: "22:00" }],
      },
      {
        day: "Sunday",
        status: "open",
        periods: [{ open: "12:00", close: "20:00" }],
      },
    ],
  },
  hero: {
    eyebrow: "Fictional Vietnamese dining concept",
    heading: "A generous table, rooted in Vietnamese flavor.",
    text: "Fragrant broths, market herbs, and shareable plates meet a warm Charlotte welcome.",
    image: "/businesses/lotus-table/hero.svg",
    imageAlt:
      "Original abstract sample artwork of bowls, herbs, and a shared table",
    primaryAction: "order",
    secondaryAction: "call",
    announcement:
      "Concept demo — no real orders or reservations are accepted.",
    badge: "Concept Demo",
  },
  actions: {
    order: {
      kind: "order",
      label: "View sample menu",
      href: "#menu",
      treatment: "primary",
      desktop: true,
      mobile: true,
      ariaLabel: "View the fictional Lotus Table sample menu",
    },
    call: {
      kind: "call",
      label: "Call",
      href: "tel:+17045550147",
      treatment: "secondary",
      desktop: true,
      mobile: true,
    },
    directions: {
      kind: "directions",
      label: "Directions",
      href: "https://www.google.com/maps/search/?api=1&query=418+Example+Garden+Lane+Charlotte+NC+28202",
      external: "new-tab",
      mobile: false,
    },
    catering: {
      kind: "catering",
      label: "Plan catering",
      href: "#inquiry",
      treatment: "primary",
      mobile: false,
    },
  },
  form: {
    mode: "demo",
    purpose: "catering-inquiry",
    heading: "Preview a catering inquiry",
    description:
      "This demonstration prepares a local confirmation and sends nothing.",
    submitLabel: "Preview inquiry",
  },
  restaurant: {
    cuisine: "Vietnamese",
    priceRange: "$$",
    menu: {
      categories: [
        {
          id: "small-plates",
          name: "Small plates",
          description: "Fresh, crisp, and made for sharing.",
          items: [
            {
              name: "Lotus Stem Salad",
              description:
                "Lotus stem, herbs, pickled carrot, peanut, and lime dressing.",
              price: "$12 sample",
              dietary: ["Vegan", "Gluten-aware"],
              featured: true,
            },
            {
              name: "Crispy Rice Cakes",
              description:
                "Golden rice cakes, scallion oil, mushroom relish, and chile.",
              price: "$11 sample",
              dietary: ["Vegetarian"],
              spicy: true,
              featured: true,
            },
            {
              name: "Lemongrass Chicken Skewers",
              description:
                "Charred chicken, cucumber, herbs, and tamarind glaze.",
              price: "$14 sample",
              featured: true,
            },
          ],
        },
        {
          id: "bowls-noodles",
          name: "Bowls & noodles",
          description: "Comforting bowls layered with garden herbs.",
          items: [
            {
              name: "Twelve-Hour Pho",
              description:
                "Aromatic beef broth, rice noodles, brisket, onion, and herbs.",
              price: "$18 sample",
              featured: true,
            },
            {
              name: "Turmeric Noodle Bowl",
              description:
                "Turmeric noodles, roasted mushrooms, greens, and ginger broth.",
              price: "$17 sample",
              dietary: ["Vegan"],
              featured: true,
            },
            {
              name: "Saigon Pork Rice Bowl",
              description:
                "Caramelized pork, broken rice, cucumber, pickles, and scallion oil.",
              price: "$19 sample",
              featured: true,
            },
          ],
        },
        {
          id: "from-the-table",
          name: "From the table",
          description: "Larger plates and a sweet finish.",
          items: [
            {
              name: "Clay Pot Market Fish",
              description:
                "Sample market fish with caramel, black pepper, and coconut.",
              price: "$26 sample",
              featured: true,
            },
            {
              name: "Coconut Pandan Custard",
              description:
                "Silken pandan custard, coconut cream, and sesame brittle.",
              price: "$9 sample",
              dietary: ["Vegetarian"],
            },
          ],
        },
      ],
    },
    catering: {
      eyebrow: "Gather well",
      heading: "Vietnamese flavors for the whole room.",
      text: "Preview catering for office lunches, family celebrations, and community gatherings.",
      action: "catering",
    },
    privateEvents: {
      heading: "Make the table your own.",
      text: "A fictional semi-private dining concept for small celebrations.",
      action: "catering",
    },
  },
  common: {
    story: {
      eyebrow: "The idea",
      heading: "Tradition remembered, hospitality made new.",
      text: [
        "Lotus Table is a fictional concept inspired by the rhythm of Vietnamese family meals: many dishes, fresh herbs, and an open invitation to share.",
        "Every menu item, price, business detail, and visual is representative and requires owner review.",
      ],
      image: "/businesses/lotus-table/hero.svg",
      imageAlt: "Original abstract sample artwork for Lotus Table",
    },
    highlights: [
      {
        icon: "leaf",
        title: "Market-led cooking",
        text: "A sample menu direction built around peak produce and fresh herbs.",
      },
      {
        icon: "users",
        title: "Built for sharing",
        text: "Family-style plates make ordinary dinners feel generous.",
      },
      {
        icon: "heart",
        title: "Warm hospitality",
        text: "A concept centered on clear, attentive service.",
      },
    ],
    gallery: [
      {
        src: "/businesses/lotus-table/hero.svg",
        alt: "Original abstract Lotus Table sample composition",
        caption: "Sample visual direction — not actual food photography",
        sample: true,
      },
    ],
    faqs: [
      {
        question: "Is Lotus Table a real restaurant?",
        answer:
          "No. Its name, address, menu, prices, contact details, and imagery are fictional.",
      },
      {
        question: "Does this concept accept orders?",
        answer:
          "No. All actions are demonstrations until verified services are connected.",
      },
      {
        question: "Are dietary labels confirmed?",
        answer:
          "No. An owner must verify ingredients, preparation, and cross-contact guidance.",
      },
    ],
    finalCta: {
      heading: "Come share a sample table.",
      text: "See how a clear next step can turn a restaurant story into a visit.",
      primaryAction: "order",
      secondaryAction: "call",
    },
  },
  sections: {
    order: [
      "featured",
      "menu",
      "story",
      "why-us",
      "gallery",
      "events",
      "inquiry",
      "hours",
      "location",
      "faqs",
      "final-cta",
    ],
    navigation: { inquiry: "Catering", location: "Visit" },
  },
  footer: {
    note: "All business details, menu items, prices, and visuals are fictional.",
    languages: ["English", "Vietnamese"],
  },
} satisfies BusinessInput;

export default lotusTable;
