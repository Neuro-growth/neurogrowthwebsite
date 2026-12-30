import type { Role } from "./types";

export const careersPage = {
  hero: {
    eyebrow: "Careers",
    title: "Build AI that African businesses actually use.",
    intro:
      "We are a small engineering team in Nairobi. Everyone ships, talks to clients and owns their work end to end.",
  },
  valuesHead: {
    eyebrow: "How we work",
    title: "What working here is like.",
    aside: "The same principles we hold ourselves to with clients.",
  },
  lookingFor: {
    eyebrow: "Who we look for",
    title: "Skills matter. So does judgement.",
    items: [
      {
        num: "01",
        title: "You ship",
        body: "You can point to things you built that people use: products, tools, open source, client work.",
      },
      {
        num: "02",
        title: "You explain simply",
        body: "You can explain a technical trade-off to a business owner without jargon.",
      },
      {
        num: "03",
        title: "You know the context",
        body: "You understand how businesses here run: M-Pesa, WhatsApp, limited data and tight budgets.",
      },
    ],
  },
  rolesHead: {
    eyebrow: "Open roles",
    title: "Current openings.",
  },
  noRoles: {
    title: "No open roles right now.",
    body: "We still want to hear from strong engineers, designers and growth marketers. Send a short note and links to your work.",
  },
  apply: {
    subject: "Careers at NeuroGrowth", // TODO(client): confirm applications go to the main inbox
  },
  cta: {
    title: "Think you would fit?",
    intro: "Email us with what you have built and what you want to build next.",
  },
};

// Set `open: true` to list a role on /careers.
export const roles: Role[] = [];

export const openRoles = roles.filter((r) => r.open);
