/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { DEFAULT_SITE_CONTENT } from './seed/defaultSiteContent';
import { Project, ProjectFilterState, ProjectStatus, SiteContent } from './types';
import { TopNewsBar } from './components/TopNewsBar';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ProjectsSection } from './components/ProjectsSection';
import { FlatsForSaleSection } from './components/FlatsForSaleSection';
import { ProjectModal } from './components/ProjectModal';
import { ServicesSection } from './components/ServicesSection';
import { CostEstimatorSection } from './components/CostEstimatorSection';
import { JointVentureSection } from './components/JointVentureSection';
import { GallerySection } from './components/GallerySection';
import { ContactSection } from './components/ContactSection';
import { SiteVisitModal } from './components/SiteVisitModal';
import { Footer } from './components/Footer';
import { AdminPanel } from './components/AdminPanel';
import { OfflineIndicator } from './components/OfflineIndicator';
import { MobileBottomBar } from './components/MobileBottomBar';

export default function App() {
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);

  const [filters, setFilters] = useState<ProjectFilterState>({
    status: 'All',
    type: 'All',
    area: 'All',
  });

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [siteVisitOpen, setSiteVisitOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  const [contactTopic, setContactTopic] = useState(DEFAULT_SITE_CONTENT.projects[0].nameBn);
  const [contactMessage, setContactMessage] = useState('');

  useEffect(() => {
    if (window.location.hash === '#admin') {
      setAdminOpen(true);
    }
    fetch('/api/site-content')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { content?: Partial<SiteContent> | null } | null) => {
        const saved = data?.content;
        if (saved) {
          setSiteContent((prev) => ({
            ...prev,
            ...saved,
            brand: { ...prev.brand, ...saved.brand },
            hero: { ...prev.hero, ...saved.hero },
            about: { ...prev.about, ...saved.about },
            estimator: { ...prev.estimator, ...saved.estimator },
            jointVenture: { ...prev.jointVenture, ...saved.jointVenture },
            contact: { ...prev.contact, ...saved.contact },
            footer: { ...prev.footer, ...saved.footer },
            newsItems: Array.isArray(saved.newsItems) ? saved.newsItems : prev.newsItems,
            flatsForSale: Array.isArray(saved.flatsForSale) ? saved.flatsForSale : prev.flatsForSale,
          }));
        }
      })
      .catch(() => {
        // Fallback smoothly to default content
      });
  }, []);

  const handleSaveContent = async (next: SiteContent, token: string) => {
    const res = await fetch('/api/site-content', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ content: next }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      throw new Error(data.error || 'সাইট আপডেট করা যায়নি।');
    }
    setSiteContent(next);
  };

  const handleResetContent = async (token: string) => {
    const res = await fetch('/api/site-content', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      throw new Error(data.error || 'রিসেট করা যায়নি।');
    }
    setSiteContent(DEFAULT_SITE_CONTENT);
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleHeroSearch = () => {
    scrollToSection('projects');
  };

  const handleSelectService = (serviceTitle: string) => {
    setContactTopic(serviceTitle);
    setContactMessage(`আমি "${serviceTitle}" সেবা সম্পর্কে বিস্তারিত জানতে চাই।`);
    scrollToSection('contact');
  };

  const handleRequestEstimateQuote = (summaryText: string) => {
    setContactTopic('ফ্লোর ও প্রাইস গাইড কোটেশন');
    setContactMessage(`আমার নির্বাচিত বিবরণ অনুযায়ী বিস্তারিত কোটেশন পাঠাবেন:\n${summaryText}`);
    scrollToSection('contact');
  };

  const handleFooterFilterByStatus = (status: 'All' | ProjectStatus) => {
    setFilters({ status, type: 'All', area: 'All' });
    scrollToSection('projects');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <TopNewsBar
        enabled={siteContent.newsBarEnabled}
        newsItems={siteContent.newsItems}
      />

      <Navbar
        brand={siteContent.brand}
        onBookSiteVisit={() => setSiteVisitOpen(true)}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <main className="flex-1">
        <HeroSection
          brand={siteContent.brand}
          hero={siteContent.hero}
          contact={siteContent.contact}
          areas={siteContent.areas}
          filters={filters}
          onChangeFilters={setFilters}
          onSearchProjects={handleHeroSearch}
          onBookSiteVisit={() => setSiteVisitOpen(true)}
        />

        <AboutSection about={siteContent.about} />

        <ProjectsSection
          projects={siteContent.projects}
          areas={siteContent.areas}
          filters={filters}
          onChangeFilters={setFilters}
          onSelectProject={(project) => setSelectedProject(project)}
        />

        <FlatsForSaleSection
          flats={siteContent.flatsForSale}
          areas={siteContent.areas}
        />

        <ServicesSection
          services={siteContent.services}
          onSelectService={handleSelectService}
        />

        <CostEstimatorSection
          estimator={siteContent.estimator}
          onRequestEstimateQuote={handleRequestEstimateQuote}
        />

        <JointVentureSection jointVenture={siteContent.jointVenture} />

        <GallerySection
          gallery={siteContent.gallery}
          testimonials={siteContent.testimonials}
        />

        <ContactSection
          contact={siteContent.contact}
          projects={siteContent.projects}
          services={siteContent.services}
          preselectedTopic={contactTopic}
          prefilledMessage={contactMessage}
        />
      </main>

      <Footer
        brand={siteContent.brand}
        contact={siteContent.contact}
        footer={siteContent.footer}
        onFilterByStatus={handleFooterFilterByStatus}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <ProjectModal
        project={selectedProject}
        contact={siteContent.contact}
        onClose={() => setSelectedProject(null)}
      />

      <SiteVisitModal
        isOpen={siteVisitOpen}
        projects={siteContent.projects}
        onClose={() => setSiteVisitOpen(false)}
      />

      <AdminPanel
        isOpen={adminOpen}
        content={siteContent}
        onSaveContent={handleSaveContent}
        onResetContent={handleResetContent}
        onClose={() => setAdminOpen(false)}
      />

      <OfflineIndicator />

      <MobileBottomBar
        contact={siteContent.contact}
        onBookSiteVisit={() => setSiteVisitOpen(true)}
      />
    </div>
  );
}
