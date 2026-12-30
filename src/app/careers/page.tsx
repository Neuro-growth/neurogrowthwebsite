import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { SectionHead } from "@/components/ui/section-head";
import { Tag } from "@/components/ui/tag";
import { Button } from "@/components/ui/button";
import { NumberedList } from "@/components/blocks/numbered-list";
import { careersPage, openRoles, companyValues, site } from "@/content";

export const metadata: Metadata = {
  title: "Careers",
  description:
    "Join NeuroGrowth Tech, a small AI engineering team in Nairobi building automation, chatbots and prediction systems for African businesses.",
  alternates: { canonical: "/careers" },
};

export default function CareersPage() {
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(careersPage.apply.subject)}`;

  return (
    <>
      {/* 1. Page Hero */}
      <PageHero
        breadcrumbs={[{ label: "Careers" }]}
        eyebrow={careersPage.hero.eyebrow}
        title={careersPage.hero.title}
        intro={careersPage.hero.intro}
        image="/images/art/approach.webp"
        actions={
          <Button variant="white" dot href="#roles">
            See open roles
          </Button>
        }
      />

      {/* 2. How we work */}
      <section className="section-y container-site">
        <SectionHead
          eyebrow={careersPage.valuesHead.eyebrow}
          title={careersPage.valuesHead.title}
          aside={careersPage.valuesHead.aside}
        />
        <NumberedList items={companyValues} />
      </section>

      {/* 3. Who we look for */}
      <section className="section-y bg-white">
        <div className="container-site">
          <SectionHead
            eyebrow={careersPage.lookingFor.eyebrow}
            title={careersPage.lookingFor.title}
          />
          <NumberedList items={careersPage.lookingFor.items} />
        </div>
      </section>

      {/* 4. Open roles */}
      <section id="roles" className="section-y container-site scroll-mt-24">
        <SectionHead
          eyebrow={careersPage.rolesHead.eyebrow}
          title={careersPage.rolesHead.title}
        />

        {openRoles.length > 0 ? (
          <ul className="divide-y divide-line border-y border-line">
            {openRoles.map((role) => (
              <li key={role.slug} className="grid grid-cols-12 gap-x-6 gap-y-3 py-8">
                <div className="col-span-12 lg:col-span-5">
                  <h3 className="t-h3 text-ink">{role.title}</h3>
                  <div className="mt-3 flex flex-wrap gap-4">
                    <Tag>{role.type}</Tag>
                    <Tag>{role.location}</Tag>
                  </div>
                </div>
                <p className="col-span-12 lg:col-span-5 text-[15.5px] leading-relaxed text-ink-2">
                  {role.summary}
                </p>
                <div className="col-span-12 lg:col-span-2 lg:text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    href={`mailto:${site.email}?subject=${encodeURIComponent(`Application: ${role.title}`)}`}
                  >
                    Apply
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-card border border-line bg-white p-8 lg:p-12">
            <h3 className="t-h3 text-ink">{careersPage.noRoles.title}</h3>
            <p className="mt-3 max-w-[60ch] text-[15.5px] leading-relaxed text-ink-2">
              {careersPage.noRoles.body}
            </p>
            <div className="mt-6">
              <Button variant="ink" href={mailto}>
                <Mail size={16} aria-hidden="true" />
                {site.email}
              </Button>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
