import React, { useEffect, useState } from 'react';
import { DEFAULT_SITE_CONTENT } from './data/defaultContent';
import type { SiteContentBundle } from './types/content';
import { getRouteMeta, normalizeRoute, type AppRoute } from './utils/routing';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ServicesSection } from './components/ServicesSection';
import { WhyChooseSection } from './components/WhyChooseSection';
import { ProcessSection } from './components/ProcessSection';
import { ProjectsSection } from './components/ProjectsSection';
import { TrustCommitmentSection } from './components/TrustCommitmentSection';
import { FaqSection } from './components/FaqSection';
import { CtaBanner } from './components/CtaBanner';
import { AboutPage } from './components/AboutPage';
import { ContactPage } from './components/ContactPage';
import { PrivacyPolicyPage, TermsOfServicePage } from './components/LegalPages';
import { OwnerStudioPage } from './components/OwnerStudioPage';
import { WhatsAppWidget } from './components/WhatsAppWidget';
import { Footer } from './components/Footer';
import { SupportChatbot } from './components/SupportChatbot';

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    normalizeRoute(window.location.pathname),
  );
  const [content, setContent] = useState<SiteContentBundle>(DEFAULT_SITE_CONTENT);
  const [preselectedService, setPreselectedService] = useState<string>('');
  const [whatsAppModalOpen, setWhatsAppModalOpen] = useState(false);
  const [whatsAppTopic, setWhatsAppTopic] = useState<string | undefined>(undefined);

  useEffect(() => {
    fetch('/api/content')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.config) {
          setContent(data);
        }
      })
      .catch(() => {
        // Fallback already initialized to DEFAULT_SITE_CONTENT
      });
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(normalizeRoute(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const meta = getRouteMeta(route);
    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) {
      descEl.setAttribute('content', meta.description);
    }
  }, [route]);

  const navigate = (nextRoute: AppRoute, serviceContext?: string) => {
    if (serviceContext) {
      setPreselectedService(serviceContext);
    }
    if (window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openWhatsAppModal = (topic?: string) => {
    setWhatsAppTopic(topic);
    setWhatsAppModalOpen(true);
  };

  const activeServices = content.services.filter((service) => {
    if (!service.enabled) return false;
    if (service.slug === 'cctv-smart' && !content.config.enableCctvService) {
      return false;
    }
    return true;
  });

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar currentRoute={route} onNavigate={(r) => navigate(r)} />

      <main className="flex-1">
        {route === '/' && (
          <>
            <HeroSection
              onNavigate={(r) => navigate(r)}
              locationLabel={content.config.location}
            />
            <ServicesSection
              services={activeServices}
              whatsappNumber={content.config.whatsappNumber}
              compactHomeView
              onRequestService={(title) => navigate('/contact', title)}
              onViewAllServices={() => navigate('/services')}
            />
            <WhyChooseSection items={content.whyChoose} />
            <ProcessSection steps={content.processSteps} />
            <ProjectsSection
              projects={content.projects}
              compactHomeView
              onViewAllProjects={() => navigate('/projects')}
              onEnquireSimilar={(category) => navigate('/contact', category)}
            />
            <TrustCommitmentSection
              showTestimonials={content.config.showTestimonials}
              testimonials={content.testimonials}
              onRequestSupport={() => navigate('/contact')}
            />
            <FaqSection faqs={content.faqs} />
            <CtaBanner
              whatsappNumber={content.config.whatsappNumber}
              onRequestSupport={() => navigate('/contact')}
              onOpenWhatsAppFallback={() => openWhatsAppModal('general')}
            />
          </>
        )}

        {route === '/services' && (
          <>
            <section className="bg-[#0B1120] py-16 text-white">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <p className="text-sm font-semibold text-cyan-400">
                  IT Services · {content.config.location}
                </p>
                <h1 className="mt-3 max-w-3xl font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight">
                  Practical IT Solutions for Individuals, Offices, and Growing Businesses.
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
                  From urgent computer repairs and Wi-Fi installations to complete office IT
                  deployments, explore our service capabilities below.
                </p>
              </div>
            </section>
            <ServicesSection
              services={activeServices}
              whatsappNumber={content.config.whatsappNumber}
              onRequestService={(title) => navigate('/contact', title)}
            />
            <ProcessSection steps={content.processSteps} />
            <CtaBanner
              whatsappNumber={content.config.whatsappNumber}
              onRequestSupport={() => navigate('/contact')}
              onOpenWhatsAppFallback={() => openWhatsAppModal('general')}
            />
          </>
        )}

        {route === '/about' && (
          <>
            <AboutPage
              processSteps={content.processSteps}
              onNavigateContact={() => navigate('/contact')}
            />
            <WhyChooseSection items={content.whyChoose} />
            <CtaBanner
              whatsappNumber={content.config.whatsappNumber}
              onRequestSupport={() => navigate('/contact')}
              onOpenWhatsAppFallback={() => openWhatsAppModal('general')}
            />
          </>
        )}

        {route === '/projects' && (
          <>
            <section className="bg-[#0B1120] py-16 text-white">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <p className="text-sm font-semibold text-cyan-400">Projects &amp; Portfolio</p>
                <h1 className="mt-3 max-w-3xl font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight">
                  Technology Solutions in Action
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
                  Structured examples of computer repairs, laptop upgrades, office network
                  installations, and workstation deployments.
                </p>
              </div>
            </section>
            <ProjectsSection
              projects={content.projects}
              onEnquireSimilar={(category) => navigate('/contact', category)}
            />
            <CtaBanner
              whatsappNumber={content.config.whatsappNumber}
              onRequestSupport={() => navigate('/contact')}
              onOpenWhatsAppFallback={() => openWhatsAppModal('general')}
            />
          </>
        )}

        {route === '/contact' && (
          <ContactPage
            config={content.config}
            preselectedService={preselectedService}
            onOpenWhatsAppModal={(topic) => openWhatsAppModal(topic)}
          />
        )}

        {route === '/privacy' && (
          <PrivacyPolicyPage
            config={content.config}
            onNavigateContact={() => navigate('/contact')}
          />
        )}

        {route === '/terms' && (
          <TermsOfServicePage
            config={content.config}
            onNavigateContact={() => navigate('/contact')}
          />
        )}

        {route === '/manage' && (
          <OwnerStudioPage onContentUpdated={(bundle) => setContent(bundle)} />
        )}
      </main>

      <Footer
        config={content.config}
        services={activeServices}
        onNavigate={(r) => navigate(r)}
      />

      <WhatsAppWidget
        whatsappNumber={content.config.whatsappNumber}
        isModalOpen={whatsAppModalOpen}
        initialTopic={whatsAppTopic}
        onOpenModal={() => openWhatsAppModal('general')}
        onCloseModal={() => setWhatsAppModalOpen(false)}
        onNavigateContact={() => navigate('/contact')}
      />

      <SupportChatbot onNavigateContact={() => navigate('/contact')} />
    </div>
  );
}
