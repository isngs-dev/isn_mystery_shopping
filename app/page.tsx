import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileStickyCTA from "@/components/layout/MobileStickyCTA";
import HeroSection from "@/components/sections/HeroSection";
import WhyMysteryShopping from "@/components/sections/WhyMysteryShopping";
import ServicesSection from "@/components/sections/ServicesSection";
import ProcessSection from "@/components/sections/ProcessSection";
import WhyIntelliShop from "@/components/sections/WhyIntelliShop";
import IndustriesSection from "@/components/sections/IndustriesSection";
import FinalCTA from "@/components/sections/FinalCTA";
import FAQSection from "@/components/sections/FAQSection";
import { structuredData } from "@/lib/seo";

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData()).replace(/</g, "\u003c") }}
      />
      <Header />
      <main id="main">
        <HeroSection />
        <WhyMysteryShopping />
        <ServicesSection />
        <ProcessSection />
        <WhyIntelliShop />
        <IndustriesSection />
        <FinalCTA />
        <FAQSection />
      </main>
      <Footer />
      <MobileStickyCTA />
    </>
  );
}
