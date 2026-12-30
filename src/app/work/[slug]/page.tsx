import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/site/page-hero";
import { SectionHead } from "@/components/ui/section-head";
import { StatRow } from "@/components/ui/stat-row";
import { ArtImage } from "@/components/ui/art-image";
import { NumberedList } from "@/components/blocks/numbered-list";
import { CtaBand } from "@/components/blocks/cta-band";
import { caseStudies, getCaseStudy, site, systems, verified } from "@/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cs = getCaseStudy(slug);
  if (!cs) return {};

  return {
    title: cs.title,
    description: cs.summary.slice(0, 160),
    alternates: { canonical: `/work/${slug}` },
    openGraph: {
      title: `${cs.title} | ${site.name}`,
      description: cs.summary.slice(0, 160),
      url: `/work/${slug}`,
      images: [{ url: cs.cover.src, width: cs.cover.width, height: cs.cover.height, alt: cs.cover.alt }],
    },
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cs = getCaseStudy(slug);
  if (!cs) notFound();

  const results = verified(cs.results);
  const systemNames = cs.systems.map((id) => systems.find((s) => s.id === id)?.name ?? id);

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site.url },
      { "@type": "ListItem", position: 2, name: "Work", item: `${site.url}/work` },
      { "@type": "ListItem", position: 3, name: cs.title, item: `${site.url}/work/${cs.slug}` },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* 1. Hero */}
      <PageHero
        breadcrumbs={[{ label: "Work", href: "/work" }, { label: cs.client }]}
        eyebrow={`${cs.industry} · ${systemNames.join(", ")}`}
        title={cs.title}
        intro={cs.summary}
        image={cs.cover.src}
      />

      {/* 2. Verified results */}
      {results.length > 0 && (
        <section className="container-site pt-[clamp(48px,6vw,80px)]">
          <StatRow stats={results} tone="light" />
        </section>
      )}

      {/* 3. Challenge */}
      <section className="section-y container-site">
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-media">
              <ArtImage src={cs.cover.src} alt={cs.cover.alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            </div>
          </div>
          <div className="col-span-12 lg:col-start-8 lg:col-span-5 self-center">
            <SectionHead className="mb-6 sm:mb-6 lg:mb-6" eyebrow="The challenge" title={`Where ${cs.client} was stuck.`} />
            <p className="text-[16px] leading-relaxed text-ink-2">{cs.challenge}</p>
          </div>
        </div>
      </section>

      {/* 4. Approach */}
      <section className="section-y bg-white">
        <div className="container-site">
          <SectionHead eyebrow="What we built" title="Our approach." />
          <NumberedList
            items={cs.approach.map((step, i) => ({ num: String(i + 1).padStart(2, "0"), ...step }))}
          />
        </div>
      </section>

      {/* 5. Outcome + quote */}
      <section className="section-y container-site">
        <SectionHead eyebrow="The outcome" title="What changed." aside={cs.outcome} />
        {cs.quote?.permission && (
          <figure className="border-t border-line pt-10">
            <blockquote className="t-h2-sm max-w-[28ch] text-ink">&ldquo;{cs.quote.text}&rdquo;</blockquote>
            <figcaption className="mt-6 text-[15px] text-ink-2">
              {cs.quote.name}, {cs.quote.role}
            </figcaption>
          </figure>
        )}
      </section>

      {/* 6. CTA */}
      <div className="section-y pt-0 pb-3">
        <CtaBand
          eyebrow="Get started"
          title="Have a similar problem?"
          intro="Tell us about it. We will tell you honestly whether AI is the right fix."
          primary={{ label: "Book a call", href: `/contact?topic=${cs.systems[0] ?? "general"}` }}
          showWhatsApp
        />
      </div>
    </>
  );
}
