import type { FaqGroup } from "./types";
import { homeFaqs, servicesFaqs, pricingFaqs } from "./faqs";

export const faqPage = {
  hero: {
    eyebrow: "FAQ",
    title: "Questions, answered.",
    intro:
      "Everything business owners ask us before a first call: how we work, what we build, who owns it and how billing works.",
  },
  cta: {
    title: "Still have a question?",
    intro:
      "Ask us directly. A real person on the team replies, usually the same working day.", // TODO(client): confirm reply time
    primary: { label: "Book a call", href: "/contact" },
  },
};

export const faqGroups: FaqGroup[] = [
  { id: "general", title: "Working with us", items: homeFaqs },
  { id: "services", title: "Services and delivery", items: servicesFaqs },
  { id: "pricing", title: "Pricing and billing", items: pricingFaqs },
];
