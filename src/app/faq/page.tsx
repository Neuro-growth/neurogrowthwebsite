import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { FaqBlock } from "@/components/blocks/faq-block";
import { CtaBand } from "@/components/blocks/cta-band";
import { faqGroups, faqPage, waLink } from "@/content";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers to common questions about working with NeuroGrowth Tech: AI services, delivery timelines, integrations, data privacy, ownership, pricing and billing.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  return (
    <>
      {/* 1. Page Hero */}
      <PageHero
        breadcrumbs={[{ label: "FAQ" }]}
        eyebrow={faqPage.hero.eyebrow}
        title={faqPage.hero.title}
        intro={faqPage.hero.intro}
      />

      {/* 2. Topic index */}
      <nav aria-label="FAQ topics" className="container-site pt-10">
        <ul className="flex flex-wrap gap-2">
          {faqGroups.map((group) => (
            <li key={group.id}>
              <a
                href={`#${group.id}`}
                className="inline-flex h-11 items-center rounded-full border border-line bg-white px-5 text-[14.5px] font-medium text-ink transition-colors hover:bg-mist"
              >
                {group.title}
                <span className="ml-2 text-ink-3 tabular-nums">{group.items.length}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* 3. Grouped questions. Schema is off: these questions are already marked up on their own pages. */}
      {faqGroups.map((group, idx) => (
        <FaqBlock
          key={group.id}
          id={group.id}
          eyebrow={`${String(idx + 1).padStart(2, "0")} / ${String(faqGroups.length).padStart(2, "0")}`}
          title={group.title}
          items={group.items}
          background={idx % 2 === 0 ? "mist" : "white"}
          schema={false}
          aside={
            idx === faqGroups.length - 1 ? (
              <p className="text-[15.5px] text-ink-2 leading-relaxed">
                Something else?{" "}
                <a
                  href={waLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-deep underline underline-offset-4 hover:text-navy transition-colors font-medium"
                >
                  Message us on WhatsApp.
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </p>
            ) : undefined
          }
        />
      ))}

      {/* 4. CTA Band */}
      <div className="section-y pt-0 pb-3">
        <CtaBand
          eyebrow="Get in touch"
          title={faqPage.cta.title}
          intro={faqPage.cta.intro}
          primary={faqPage.cta.primary}
          showWhatsApp
        />
      </div>
    </>
  );
}
