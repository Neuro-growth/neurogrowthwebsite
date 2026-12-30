import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { HomeHero } from "@/components/sections/home/home-hero";
import { StrandHero } from "@/components/sections/home/strand-hero";
import { SiteNav } from "@/components/site/site-nav";
import { AboutSection } from "@/components/sections/home/about-section";
import { SystemsSection } from "@/components/sections/home/systems-section";
import { home } from "@/content/home";

// Heavy below-fold sections — load lazily so they don't block initial render
const ProductsSection    = dynamic(() => import("@/components/sections/home/products-section").then(m => ({ default: m.ProductsSection })));
const ApproachSection    = dynamic(() => import("@/components/sections/home/approach-section").then(m => ({ default: m.ApproachSection })));
const TestimonialsSection= dynamic(() => import("@/components/sections/home/testimonials-section").then(m => ({ default: m.TestimonialsSection })));
const FaqSection         = dynamic(() => import("@/components/sections/home/faq-section").then(m => ({ default: m.FaqSection })));
const ContactSplit       = dynamic(() => import("@/components/blocks/contact-split").then(m => ({ default: m.ContactSplit })));

export const metadata: Metadata = {
  title: { absolute: "NeuroGrowth Tech — AI Systems for African Businesses" },
  description:
    "NeuroGrowth Tech is a Nairobi AI engineering studio building automation, chatbots and prediction systems for African businesses, wired into M-Pesa and WhatsApp.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      {/* 1. Home Hero. CSS shows the WebGL strand hero on capable desktops and the
          static hero everywhere else; StrandHero flips data-strands="off" if WebGL2
          or data-saver rules it out at runtime. */}
      <div data-strands="">
        <div className="strand-only">
          <StrandHero nav={<SiteNav />} />
        </div>
        <div className="strand-fallback">
          <HomeHero />
        </div>
      </div>

      {/* 2. About (id="about") */}
      <AboutSection />

      {/* 3. Systems, dark panel (id="services") */}
      <SystemsSection />

      {/* 4. Products showcase (id="products") */}
      <ProductsSection />

      {/* 5. Approach + integration rail (id="approach") */}
      <ApproachSection />

      {/* 6. Testimonials (id="testimonials") */}
      <TestimonialsSection />

      {/* 7. FAQ (id="faq") */}
      <FaqSection />

      {/* 8. Contact split (id="contact") */}
      <section id="contact" className="scroll-mt-24">
        <ContactSplit
          eyebrow={home.contact.eyebrow}
          title={home.contact.title}
          intro={home.contact.intro}
        />
      </section>
    </>
  );
}
