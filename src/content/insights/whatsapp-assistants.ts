import type { Article } from "./types";

export const whatsappAssistantsArticle: Article = {
  slug: "whatsapp-ai-assistants",
  title: "WhatsApp AI Assistants: A Practical Guide for Kenyan Businesses",
  excerpt:
    "What a WhatsApp AI assistant can and cannot do for your business, what it takes to set one up properly, and how to tell whether it is working.",
  tag: "Practical",
  publishedAt: "2026-12-29T09:00:00+03:00",
  author: "NeuroGrowth Team",
  cover: {
    src: "/images/art/system-customer.webp",
    alt: "",
    width: 1200,
    height: 1100,
  },
  body: [
    {
      type: "p",
      text: "For most Kenyan businesses, WhatsApp is already the front desk. Customers ask about prices, stock, delivery and opening hours there, often late at night, and expect a fast answer. An AI assistant on your WhatsApp Business number can handle a large share of those conversations so your team can focus on the ones that need a person.",
    },
    { type: "h2", id: "what-it-can-do", text: "What a WhatsApp assistant can do" },
    {
      type: "ul",
      items: [
        "Answer repeat questions (prices, hours, locations, delivery areas) instantly, at any hour.",
        "Take structured requests such as orders, bookings and quotes, and pass them to your team or system.",
        "Qualify leads by asking a few questions before handing a serious buyer to a salesperson.",
        "Send follow-ups and reminders to customers who have opted in.",
        "Reply in the language the customer writes in, including Swahili and English.",
      ],
    },
    { type: "h2", id: "what-it-cannot-do", text: "What it should not do" },
    {
      type: "p",
      text: "A good assistant knows its limits. It should not guess at prices it has not been given, promise delivery dates your team cannot keep, or handle complaints that need judgement. The most important feature is a clean **handover to a human**: the customer should never be stuck talking to a bot that cannot help.",
    },
    {
      type: "callout",
      title: "Rule of thumb",
      text: "Automate the questions your team answers the same way every day. Keep people on anything involving money disputes, complaints or exceptions.",
    },
    { type: "h2", id: "what-setup-involves", text: "What a proper setup involves" },
    {
      type: "ol",
      items: [
        "Use the official WhatsApp Business Platform, connected to your own business account, so you keep ownership of the number and the conversations.",
        "Collect the facts the assistant needs: price lists, policies, FAQs and the details customers ask about most.",
        "Decide the handover rules: which topics go to which person, and during which hours.",
        "Connect the systems that matter, such as M-Pesa for payments or your CRM for leads, so the assistant can act, not just reply.",
        "Test it with real past conversations before going live, then review transcripts weekly for the first month.",
      ],
    },
    { type: "h2", id: "measuring-it", text: "How to tell whether it is working" },
    {
      type: "p",
      text: "Track a few numbers from the start: how many conversations the assistant resolves on its own, how long customers wait for a first reply, how many conversations are handed to your team, and how many turn into orders or bookings. If handovers stay high after the first few weeks, the assistant is missing information, and that is usually quick to fix.",
    },
    { type: "h2", id: "privacy", text: "Privacy and consent" },
    {
      type: "p",
      text: "Customer conversations contain personal data, so they fall under Kenya's Data Protection Act, 2019. Only message people who have contacted you or opted in, tell customers they are talking to an automated assistant, and make sure conversation data is stored securely and used only for serving the customer.",
    },
    { type: "h2", id: "getting-started", text: "Getting started" },
    {
      type: "p",
      text: "Start small. Pick the ten questions your team answers most often and automate those first. Once that works, add orders, bookings or payments. If you want help scoping it, [book a call](/contact?topic=customer-intelligence) and we will tell you what we would build for your business.",
    },
  ],
};
