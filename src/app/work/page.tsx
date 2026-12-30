import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { SectionHead } from "@/components/ui/section-head";
import { Tag } from "@/components/ui/tag";
import { ArtImage } from "@/components/ui/art-image";
import { ProductLinkCard } from "@/components/blocks/product/product-link-card";
import { CtaBand } from "@/components/blocks/cta-band";
import { caseStudies, products, systems, workPage } from "@/content";

export const metadata: Metadata = {
  title: "Our Work",
  description:
    "AI systems NeuroGrowth Tech has built for African businesses and for ourselves: the problem, what we built and the results clients agreed to share.",
  alternates: { canonical: "/work" },
};

const systemName = (id: string) => systems.find((s) => s.id === id)?.name ?? id;

export default function WorkPage() {
  return (
    <>
      {/* 1. Page Hero */}
      <PageHero
        breadcrumbs={[{ label: "Work" }]}
        eyebrow={workPage.hero.eyebrow}
        title={workPage.hero.title}
        intro={workPage.hero.intro}
        image="/images/art/products.webp"
      />

      {/* 2. Client case studies */}
      <section className="section-y container-site">
        {caseStudies.length > 0 ? (
          <ul className="grid gap-x-6 gap-y-14 md:grid-cols-2">
            {caseStudies.map((cs) => (
              <li key={cs.slug}>
                <Link href={`/work/${cs.slug}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-media">
                    <ArtImage
                      src={cs.cover.src}
                      alt={cs.cover.alt}
                      fill
                      zoomOnHover
                      sizes="(min-width: 768px) 50vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="mt-6 flex flex-wrap gap-4">
                    <Tag>{cs.industry}</Tag>
                    {cs.systems.map((id) => (
                      <Tag key={id}>{systemName(id)}</Tag>
                    ))}
                  </div>
                  <h2 className="t-h3 mt-4 text-ink">{cs.title}</h2>
                  <p className="mt-2 text-[15.5px] leading-relaxed text-ink-2">{cs.summary}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-[15px] font-medium text-cyan-deep">
                    Read the case study
                    <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-card border border-line bg-white p-8 lg:p-12">
            <h2 className="t-h3 text-ink">{workPage.empty.title}</h2>
            <p className="mt-3 max-w-[60ch] text-[15.5px] leading-relaxed text-ink-2">
              {workPage.empty.body}
            </p>
          </div>
        )}
      </section>

      {/* 3. In-house products */}
      <section className="section-y bg-white">
        <div className="container-site">
          <SectionHead
            eyebrow={workPage.inHouse.eyebrow}
            title={workPage.inHouse.title}
            aside={workPage.inHouse.aside}
          />
          <div className="grid gap-6">
            {products.map((p) => (
              <ProductLinkCard key={p.slug} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. CTA Band */}
      <div className="section-y pt-3 pb-3">
        <CtaBand
          eyebrow="Get started"
          title={workPage.cta.title}
          intro={workPage.cta.intro}
          primary={workPage.cta.primary}
          showWhatsApp
        />
      </div>
    </>
  );
}
