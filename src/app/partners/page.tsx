import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { SectionHead } from "@/components/ui/section-head";
import { Tag } from "@/components/ui/tag";
import { Button } from "@/components/ui/button";
import { NumberedList } from "@/components/blocks/numbered-list";
import { CtaBand } from "@/components/blocks/cta-band";
import { partnersPage, partnerTools } from "@/content";

export const metadata: Metadata = {
  title: "Integrations & Partners",
  description:
    "NeuroGrowth Tech builds AI systems on M-Pesa, WhatsApp Business, HubSpot, Shopify, Google Analytics and Meta Ads, connected through official APIs you own.",
  alternates: { canonical: "/partners" },
};

export default function PartnersPage() {
  return (
    <>
      {/* 1. Page Hero */}
      <PageHero
        breadcrumbs={[{ label: "Integrations" }]}
        eyebrow={partnersPage.hero.eyebrow}
        title={partnersPage.hero.title}
        intro={partnersPage.hero.intro}
        image="/images/art/system-data.webp"
      />

      {/* 2. Tool grid */}
      <section className="section-y container-site">
        <SectionHead
          eyebrow={partnersPage.toolsHead.eyebrow}
          title={partnersPage.toolsHead.title}
          aside={partnersPage.toolsHead.aside}
        />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {partnerTools.map((tool) => (
            <li
              key={tool.name}
              className="flex flex-col rounded-card border border-line bg-white p-6 lg:p-8"
            >
              <Tag>{tool.category}</Tag>
              <h3 className="t-h3 mt-4 text-ink">{tool.name}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{tool.body}</p>
              <div className="mt-6 border-t border-line pt-5">
                <div className="text-[13px] font-medium text-ink-3">What we build with it</div>
                <ul className="mt-3 grid gap-2 text-[14.5px] text-ink">
                  {tool.builds.map((b) => (
                    <li key={b} className="flex gap-2.5">
                      <span aria-hidden="true" className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-deep" />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. How integrations work */}
      <section className="section-y bg-white">
        <div className="container-site">
          <SectionHead
            eyebrow={partnersPage.approach.eyebrow}
            title={partnersPage.approach.title}
          />
          <NumberedList items={partnersPage.approach.items} />
        </div>
      </section>

      {/* 4. Partner with us */}
      <section className="section-y container-site">
        <SectionHead
          className="mb-0 sm:mb-0 lg:mb-0"
          eyebrow={partnersPage.partnerCta.eyebrow}
          title={partnersPage.partnerCta.title}
          aside={
            <>
              {partnersPage.partnerCta.body}
              {/* SectionHead wraps the aside in a <p>, so only inline elements here */}
              <span className="mt-6 block">
                <Button variant="ink" href="/contact?topic=general">
                  Talk partnerships
                </Button>
              </span>
            </>
          }
        />
      </section>

      {/* 5. CTA Band */}
      <div className="section-y pt-0 pb-3">
        <CtaBand
          eyebrow="Get started"
          title={partnersPage.cta.title}
          intro={partnersPage.cta.intro}
          primary={partnersPage.cta.primary}
          showWhatsApp
        />
      </div>
    </>
  );
}
