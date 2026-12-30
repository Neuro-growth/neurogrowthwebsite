import type { CaseStudy } from "./types";

export const workPage = {
  hero: {
    eyebrow: "Our work",
    title: "Systems we have built, and what they changed.",
    intro:
      "Client projects told plainly: the problem, what we built, and the numbers the client has agreed to share.",
  },
  inHouse: {
    eyebrow: "Built in-house",
    title: "Our own products, in production.",
    aside:
      "Before we build for clients, we build for ourselves. Both products are live and used by real people.",
  },
  empty: {
    title: "Client case studies are being written up.",
    body: "We only publish a project once the client has reviewed it and agreed to the numbers. Ask us on a call and we will walk you through relevant work.",
  },
  cta: {
    title: "Want results like these?",
    intro: "Tell us where your business loses time or revenue. We will tell you what we would build.",
    primary: { label: "Book a call", href: "/contact" },
  },
};

// Template for a client case study. Copy it, fill in real details and set
// `published: true` only after the client has approved the write-up.
const caseStudyDrafts: CaseStudy[] = [
  {
    slug: "example-retail-whatsapp-assistant",
    client: "TODO(client): client name or 'A Nairobi retailer'",
    industry: "Retail",
    systems: ["customer-intelligence"],
    title: "TODO(client): one-line result headline",
    summary: "TODO(client): two sentences on what was built and why.",
    challenge: "TODO(client): the problem, in the client's terms.",
    approach: [
      { title: "Audit", body: "TODO(client)" },
      { title: "Build", body: "TODO(client)" },
      { title: "Launch and tune", body: "TODO(client)" },
    ],
    outcome: "TODO(client): what changed for the business.",
    results: [{ value: "TODO", caption: "TODO(client)", verified: false }],
    cover: {
      src: "/images/art/system-customer.webp",
      alt: "",
      width: 1200,
      height: 1100,
    },
    publishedAt: "2026-12-29",
    published: false,
  },
];

export const caseStudies: CaseStudy[] = caseStudyDrafts
  .filter((c) => c.published)
  .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies.find((c) => c.slug === slug);
}
