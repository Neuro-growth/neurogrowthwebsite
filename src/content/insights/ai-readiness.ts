import type { Article } from "./types";

export const aiReadinessArticle: Article = {
  slug: "is-your-business-ready-for-ai",
  title: "Is Your Business Ready for AI? A Seven-Point Checklist",
  excerpt:
    "Before you spend on AI, check seven things: a clear problem, usable data, connected tools, an owner, a budget for upkeep, a way to measure, and buy-in.",
  tag: "Guide",
  publishedAt: "2026-12-29T08:00:00+03:00",
  author: "NeuroGrowth Team",
  cover: {
    src: "/images/art/system-growth.webp",
    alt: "",
    width: 1200,
    height: 1100,
  },
  body: [
    {
      type: "p",
      text: "Most AI projects that disappoint do not fail because of the technology. They fail because the business was not set up to use it. Run through this checklist before you commit budget. If you can tick most of it, you are ready. If not, the gaps tell you what to fix first.",
    },
    { type: "h2", id: "clear-problem", text: "1. You can name the problem in one sentence" },
    {
      type: "p",
      text: "\"We want to use AI\" is not a problem. \"Our team spends three hours a day answering the same WhatsApp questions\" is. The clearer the problem, the easier it is to build the right thing and to know whether it worked.",
    },
    { type: "h2", id: "usable-data", text: "2. The data exists, somewhere" },
    {
      type: "p",
      text: "AI learns from and acts on your data: sales records, customer messages, M-Pesa statements, spreadsheets. It does not need to be perfect, but it needs to exist and be reachable. If key information lives only in people's heads, start by writing it down.",
    },
    { type: "h2", id: "connected-tools", text: "3. Your tools can be connected" },
    {
      type: "p",
      text: "Most modern platforms (WhatsApp Business, M-Pesa, HubSpot, Shopify, Google Analytics) can be connected through official APIs. If your core system has no way to get data in or out, factor that into the plan early.",
    },
    { type: "h2", id: "an-owner", text: "4. Someone owns it internally" },
    {
      type: "p",
      text: "Every system needs a person on your side who knows how the business works, answers questions during the build, and notices when something looks wrong. It does not need to be a technical person. It needs to be someone with time and authority.",
    },
    { type: "h2", id: "upkeep", text: "5. You have budgeted for upkeep" },
    {
      type: "p",
      text: "AI systems are not install-and-forget. Prices change, products change and customer questions change. Plan for ongoing monitoring and improvement, not just the initial build.",
    },
    { type: "h2", id: "measure", text: "6. You know what success looks like" },
    {
      type: "p",
      text: "Pick two or three numbers before you start: hours saved, response time, leads followed up, repeat purchases. Measure them now so you have a baseline to compare against later.",
    },
    { type: "h2", id: "buy-in", text: "7. Your team is on board" },
    {
      type: "p",
      text: "The people who will work alongside the system should understand what it does and why. Positioned well, automation removes the repetitive part of their job, not the job itself.",
    },
    {
      type: "callout",
      title: "Scored low?",
      text: "That is normal, and useful. Points 1, 2 and 6 matter most. Get those right and the rest can be worked out together.",
    },
    { type: "h2", id: "next-step", text: "Next step" },
    {
      type: "p",
      text: "If you ticked most of the list, you are ready for a scoped first project. [Book a call](/contact?topic=ai-strategy) and we will help you pick the one with the clearest return.",
    },
  ],
};
