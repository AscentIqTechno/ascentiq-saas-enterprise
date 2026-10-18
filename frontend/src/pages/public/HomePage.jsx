import { usePublicConfig } from '../../hooks/usePublicConfig.js';
import Hero from '../../components/public/Hero.jsx';
import LogoCloud from '../../components/public/LogoCloud.jsx';
import FeatureBlocks from '../../components/public/FeatureBlocks.jsx';
import ProductGrid from '../../components/public/ProductGrid.jsx';
import HowItWorks from '../../components/public/HowItWorks.jsx';
import Testimonials from '../../components/public/Testimonials.jsx';
import PricingSection from '../../components/public/PricingSection.jsx';
import FAQSection from '../../components/public/FAQSection.jsx';
import CTASection from '../../components/public/CTASection.jsx';

export default function HomePage() {
  const { content, products, error } = usePublicConfig();

  if (error) {
    return (
      <div className="py-32 text-center bg-[#0a0a0a] min-h-screen">
        <p className="text-red-400 font-medium">{error}</p>
      </div>
    );
  }

  return (
    // Yahan bg-white hata kar #0a0a0a kar diya hai
    <div className="bg-[#0a0a0a] text-white min-h-screen">
      <Hero hero={content?.hero} brand={content?.brand} />
      <LogoCloud />
      <FeatureBlocks features={content?.features} />
      <ProductGrid categories={products} />
      <HowItWorks />
      <PricingSection />
      <Testimonials />
      <FAQSection faq={content?.faq} />
      <CTASection contact={content?.contact} />
    </div>
  );
}