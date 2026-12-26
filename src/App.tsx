import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HeroSection } from './components/sections/HeroSection';
import { AboutSection } from './components/sections/AboutSection';
import { ServicesSection } from './components/sections/ServicesSection';
import { CatalogSection } from './components/sections/CatalogSection';
import { WhyMeSection } from './components/sections/WhyMeSection';
import { ProcessSection } from './components/sections/ProcessSection';
import { ReviewsSection } from './components/sections/ReviewsSection';
import { ContactSection } from './components/sections/ContactSection';
import { TelegramAdminApp } from './components/tg-app/TelegramAdminApp';
import {
  getDefaultSiteContent,
  loadLiveSiteContent,
} from './services/contentStore';
import type {
  City,
  InquiryContext,
  Property,
  ServiceOption,
  SiteContent,
} from './types/property';

function checkIsTgAppRoute(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.hash.startsWith('#tg-app') ||
    new URLSearchParams(window.location.search).get('tg-app') === '1'
  );
}

export function App() {
  const [isTgApp, setIsTgApp] = useState<boolean>(checkIsTgAppRoute);
  const [siteContent, setSiteContent] = useState<SiteContent>(getDefaultSiteContent);
  const [loadingContent, setLoadingContent] = useState(true);
  const [inquiryContext, setInquiryContext] = useState<InquiryContext | null>(null);

  useEffect(() => {
    const onHashChange = () => setIsTgApp(checkIsTgAppRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    let active = true;
    loadLiveSiteContent()
      .then((loaded) => {
        if (active) {
          setSiteContent(loaded);
          setLoadingContent(false);
        }
      })
      .catch(() => {
        if (active) setLoadingContent(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleOpenContact = useCallback(
    (ctx?: Omit<InquiryContext, 'requestId'>) => {
      if (ctx) {
        setInquiryContext({ ...ctx, requestId: Date.now() });
      }
      scrollToSection('contacts');
    },
    [scrollToSection]
  );

  const handleSelectService = useCallback(
    (service: ServiceOption) => {
      handleOpenContact({
        service,
        note: `Здравствуйте! Интересует услуга: «${service}».`,
      });
    },
    [handleOpenContact]
  );

  const handleRequestViewing = useCallback(
    (property: Property) => {
      handleOpenContact({
        city: property.city,
        propertyTitle: property.title,
        service:
          property.dealType === 'rent'
            ? 'Аренда недвижимости'
            : 'Покупка недвижимости',
      });
    },
    [handleOpenContact]
  );

  const handleRequestCustomSearch = useCallback(
    (city?: City) => {
      handleOpenContact({
        city: city ?? 'Казань',
        service: 'Подбор объекта под запрос',
        note: city
          ? `Нужен индивидуальный подбор недвижимости в городе ${city}.`
          : 'Нужен индивидуальный подбор недвижимости под мои требования.',
      });
    },
    [handleOpenContact]
  );

  if (isTgApp) {
    return (
      <MotionConfig reducedMotion="user">
        <TelegramAdminApp
          initialContent={siteContent}
          onContentChange={setSiteContent}
          onExit={() => {
            window.location.hash = '';
            setIsTgApp(false);
          }}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F6F3EE] text-[#16181A]">
        <Navbar onContactClick={() => handleOpenContact()} />

        <main>
          <HeroSection
            profile={siteContent.profile}
            onSelectCatalog={() => scrollToSection('catalog')}
            onContactClick={() => handleOpenContact()}
          />
          <AboutSection profile={siteContent.profile} />
          <ServicesSection onSelectService={handleSelectService} />
          <CatalogSection
            properties={siteContent.properties}
            loading={loadingContent}
            telegramUsername={siteContent.profile.telegramUsername}
            onRequestViewing={handleRequestViewing}
            onRequestCustomSearch={handleRequestCustomSearch}
          />
          <WhyMeSection />
          <ProcessSection />
          <ReviewsSection />
          <ContactSection
            profile={siteContent.profile}
            inquiryContext={inquiryContext}
          />
        </main>

        <Footer profile={siteContent.profile} />
      </div>
    </MotionConfig>
  );
}

export default App;
