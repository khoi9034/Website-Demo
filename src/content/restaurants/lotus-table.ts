import { restaurantSchema } from "@/lib/restaurant-schema";

export const lotusTable = restaurantSchema.parse({
  slug: "lotus-table",
  name: "Lotus Table",
  shortName: "Lotus Table",
  cuisine: "Vietnamese",
  tagline: "Vietnamese cooking, gathered with care.",
  description:
    "A fictional Charlotte restaurant concept celebrating bright herbs, slow broths, and the generosity of a shared table.",
  establishedYear: 2026,
  priceRange: "$$",
  status: "ready",
  updatedAt: "2026-07-28",
  theme: "heritage",
  sample: true,
  bilingual: true,
  disclosure:
    "Unofficial website concept prepared for discussion. Content and imagery require owner approval before publication.",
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
    parkingNote:
      "Sample parking note: a fictional lot is shown behind the dining room.",
    serviceArea: "Sample catering service within the Charlotte area.",
  },
  actions: {
    order: { label: "Order online", href: "#menu" },
    reserve: { label: "Reserve a table", href: "#reservations" },
    catering: { label: "Plan catering", href: "#catering" },
    call: { label: "Call", href: "tel:+17045550147" },
    directions: {
      label: "Directions",
      href: "https://www.google.com/maps/search/?api=1&query=418+Example+Garden+Lane+Charlotte+NC+28202",
    },
    social: [],
  },
  hours: {
    days: [
      { day: "Monday", periods: [], closed: true },
      { day: "Tuesday", periods: [{ open: "11:30 AM", close: "9:00 PM" }] },
      { day: "Wednesday", periods: [{ open: "11:30 AM", close: "9:00 PM" }] },
      { day: "Thursday", periods: [{ open: "11:30 AM", close: "9:00 PM" }] },
      { day: "Friday", periods: [{ open: "11:30 AM", close: "10:00 PM" }] },
      { day: "Saturday", periods: [{ open: "12:00 PM", close: "10:00 PM" }] },
      { day: "Sunday", periods: [{ open: "12:00 PM", close: "8:00 PM" }] },
    ],
    notice: "Sample hours only. Confirm current hours before publication.",
    showOpenToday: true,
  },
  hero: {
    eyebrow: "A fictional Vietnamese dining concept",
    heading: "A generous table, rooted in Vietnamese flavor.",
    text: "Fragrant broths, market herbs, and shareable plates meet a warm Charlotte welcome.",
    imageAlt:
      "Illustrated sample composition evoking a Vietnamese family-style meal",
    primary: "reserve",
    secondary: "order",
    announcement: "Fictional sample restaurant — no orders or reservations are accepted.",
  },
  menu: {
    categories: [
      {
        id: "small-plates",
        name: "Small plates",
        description: "Fresh, crisp, and made for passing around.",
        items: [
          {
            name: "Lotus Stem Salad",
            description:
              "Crunchy lotus stem, herbs, pickled carrot, toasted peanut, and lime dressing.",
            price: "$12",
            dietary: ["Vegan", "Gluten-aware"],
            featured: true,
          },
          {
            name: "Crispy Rice Cakes",
            description:
              "Golden rice cakes with scallion oil, mushroom relish, and fresh chile.",
            price: "$11",
            dietary: ["Vegetarian"],
            spicy: true,
            featured: true,
          },
          {
            name: "Lemongrass Chicken Skewers",
            description:
              "Charred chicken, cucumber, herbs, and a bright tamarind glaze.",
            price: "$14",
            featured: true,
          },
        ],
      },
      {
        id: "bowls-and-noodles",
        name: "Bowls & noodles",
        description: "Comforting bowls layered with herbs and house-made flavor.",
        items: [
          {
            name: "Twelve-Hour Pho",
            description:
              "Aromatic beef broth, rice noodles, tender brisket, onion, and garden herbs.",
            price: "$18",
            featured: true,
          },
          {
            name: "Turmeric Noodle Bowl",
            description:
              "Turmeric noodles, roasted mushrooms, greens, sesame, and ginger broth.",
            price: "$17",
            dietary: ["Vegan"],
            featured: true,
          },
          {
            name: "Saigon Pork Rice Bowl",
            description:
              "Caramelized pork, broken rice, cucumber, pickles, and scallion oil.",
            price: "$19",
            featured: true,
          },
        ],
      },
      {
        id: "from-the-table",
        name: "From the table",
        description: "Larger plates and a sweet finish for sharing.",
        items: [
          {
            name: "Clay Pot Market Fish",
            description:
              "Sample market fish braised with caramel, black pepper, and young coconut.",
            price: "$26",
            featured: true,
          },
          {
            name: "Five-Spice Short Rib",
            description:
              "Slow-cooked beef, charred cabbage, star anise jus, and crispy shallot.",
            price: "$29",
            featured: true,
          },
          {
            name: "Coconut Pandan Custard",
            description:
              "Silken pandan custard with coconut cream and sesame brittle.",
            price: "$9",
            dietary: ["Vegetarian"],
          },
        ],
      },
    ],
    fullMenuUrl: "#menu",
    fullMenuLabel: "Explore the sample menu",
  },
  story: {
    eyebrow: "The idea",
    heading: "Tradition remembered, hospitality made new.",
    text: [
      "Lotus Table is a fictional concept inspired by the rhythm of Vietnamese family meals: many dishes, fresh herbs, and an open invitation to share.",
      "The sample menu pairs familiar foundations with seasonal Carolina produce. Every detail is representative and requires owner review before use.",
    ],
    imageAlt:
      "Abstract sample illustration of herbs, bowls, and a communal dining table",
  },
  highlights: [
    {
      icon: "leaf",
      title: "Market-led cooking",
      text: "Sample menus flex with peak produce and the herbs that define each dish.",
    },
    {
      icon: "gathering",
      title: "Built for sharing",
      text: "Family-style plates make weeknight dinners and celebrations feel generous.",
    },
    {
      icon: "service",
      title: "Warm, attentive service",
      text: "A fictional hospitality approach centered on clarity, care, and welcome.",
    },
  ],
  gallery: [
    {
      alt: "Abstract sample artwork suggesting a colorful Vietnamese shared meal",
      caption: "Sample visual direction",
    },
    {
      alt: "Abstract sample artwork suggesting fresh herbs and citrus",
      caption: "Ingredient study",
    },
    {
      alt: "Abstract sample artwork suggesting a warm dining room",
      caption: "Dining atmosphere",
    },
    {
      alt: "Abstract sample artwork suggesting bowls arranged for sharing",
      caption: "Around the table",
    },
  ],
  catering: {
    eyebrow: "Gather well",
    heading: "Vietnamese flavors for the whole room.",
    text: "Use this demonstration form to preview catering inquiries for office lunches, family celebrations, and community gatherings.",
    action: "catering",
  },
  privateEvents: {
    eyebrow: "Private gatherings",
    heading: "Make the table your own.",
    text: "A fictional semi-private dining experience for small celebrations and shared menus.",
    action: "catering",
  },
  reservations: {
    eyebrow: "Plan your visit",
    heading: "Save a place at Lotus Table.",
    text: "This sample reservation action stays on the concept page and does not create a real booking.",
    action: "reserve",
  },
  location: {
    heading: "A fictional address in Charlotte",
    text: "This example location is for layout demonstration only and is not a real restaurant.",
  },
  faqs: [
    {
      question: "Is Lotus Table a real restaurant?",
      answer:
        "No. Lotus Table, its address, menu, contact details, and imagery are fictional sample content.",
    },
    {
      question: "Can dietary needs be accommodated?",
      answer:
        "The labels shown are examples. A restaurant owner must verify ingredients, preparation, and cross-contact guidance.",
    },
    {
      question: "Does this site accept reservations or orders?",
      answer:
        "No. All actions are demonstrations until an owner approves and connects verified services.",
    },
    {
      question: "Is catering available?",
      answer:
        "Catering details are representative. Use the demo inquiry to preview the experience without sending a message.",
    },
  ],
  finalCta: {
    heading: "Come share a sample table.",
    text: "Preview how a clear next step can turn a beautiful restaurant story into a visit.",
    primary: "reserve",
    secondary: "call",
  },
  form: {
    mode: "demo",
    subject: "Lotus Table catering inquiry",
  },
  footer: {
    note: "All business details, menu items, and visuals are fictional.",
  },
  order: [
    "featured",
    "menu",
    "story",
    "highlights",
    "gallery",
    "catering",
    "privateEvents",
    "reservations",
    "location",
    "faqs",
    "finalCta",
  ],
});

export default lotusTable;
