import { useState } from 'react';
import { ClientWorksSection } from './components/ClientWorksSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ReviewsSection } from './components/ReviewsSection';
import { ServicesSection } from './components/ServicesSection';
import { PROJECT_TYPE_OPTIONS } from './data/business';

export default function App() {
  const [selectedProjectType, setSelectedProjectType] = useState<string>(
    PROJECT_TYPE_OPTIONS[0],
  );

  const scrollToContact = (projectType?: string) => {
    if (projectType) {
      setSelectedProjectType(projectType);
    }
    const el = document.getElementById('contact');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F5F0E8] font-sans">
      <Header onBookClick={() => scrollToContact()} />

      <main>
        <HeroSection onBookClick={() => scrollToContact()} />
        <ServicesSection onSelectService={(type) => scrollToContact(type)} />
        <ClientWorksSection />
        <ReviewsSection />
        <ContactSection
          selectedProjectType={selectedProjectType}
          onProjectTypeChange={setSelectedProjectType}
        />
      </main>

      <Footer />
    </div>
  );
}
