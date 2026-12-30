import type { PartnerTool } from "./types";

export const partnersPage = {
  hero: {
    eyebrow: "Integrations",
    title: "We build on the tools your business already runs on.",
    intro:
      "No rip-and-replace. Our systems plug into the payment, messaging, sales and ad platforms you use today.",
  },
  toolsHead: {
    eyebrow: "The stack",
    title: "What we connect, and what we build with it.",
    aside:
      "These are platforms we integrate with, not formal partnerships. If your tool is not listed, ask: most have an API we can work with.",
  },
  approach: {
    eyebrow: "How integrations work",
    title: "Connected properly, not bolted on.",
    items: [
      {
        num: "01",
        title: "Audit your stack",
        body: "We map every tool you use, where your data lives and where it gets copied by hand.",
      },
      {
        num: "02",
        title: "Use official APIs",
        body: "We connect through each platform's official API and your own accounts, so you keep ownership and access.",
      },
      {
        num: "03",
        title: "Hand over the keys",
        body: "Credentials, documentation and dashboards stay with you. Nothing is locked to us.",
      },
    ],
  },
  partnerCta: {
    eyebrow: "Partner with us",
    title: "Agencies, consultants and software vendors.",
    body: "If your clients need AI systems built and you would rather not build them in-house, talk to us about referral and white-label work.", // TODO(client): confirm partnership offer
  },
  cta: {
    title: "Not sure your tools will connect?",
    intro: "Send us your stack. We will tell you what is possible before you commit to anything.",
    primary: { label: "Book a call", href: "/contact" },
  },
};

export const partnerTools: PartnerTool[] = [
  {
    name: "M-Pesa",
    category: "Payments",
    body: "Collect, reconcile and act on mobile money payments without manual statement checks.",
    builds: ["Automatic payment reconciliation", "Payment-triggered follow-ups", "Revenue dashboards"],
  },
  {
    name: "WhatsApp Business",
    category: "Messaging",
    body: "Meet customers on the channel they already use, around the clock.",
    builds: ["AI support and sales assistants", "Order and booking flows", "Broadcast follow-ups"],
  },
  {
    name: "HubSpot",
    category: "CRM",
    body: "Keep every lead and conversation in one record, updated automatically.",
    builds: ["Lead capture and scoring", "Pipeline automation", "Sales alerts"],
  },
  {
    name: "Shopify",
    category: "E-commerce",
    body: "Turn store data into recommendations, recovery and repeat purchases.",
    builds: ["Abandoned-cart recovery", "Product recommendations", "Inventory alerts"],
  },
  {
    name: "Google Analytics",
    category: "Analytics",
    body: "See which channels bring customers who actually pay.",
    builds: ["Marketing analytics dashboards", "Conversion tracking", "Weekly performance reports"],
  },
  {
    name: "Meta Ads",
    category: "Advertising",
    body: "Spend ad budget on the audiences and creatives that convert.",
    builds: ["Campaign monitoring", "Budget and audience optimisation", "Ad performance alerts"],
  },
];
