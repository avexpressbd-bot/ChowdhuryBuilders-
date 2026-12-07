import React, { useState } from 'react';
import { Menu, X, CalendarCheck, Shield } from 'lucide-react';
import { SiteContent } from '../types';
import { getSafeMediaUrl } from '../utils/media';
import { PWAInstallButton } from './PWAInstallButton';

interface NavbarProps {
  brand: SiteContent['brand'];
  onBookSiteVisit: () => void;
  onOpenAdmin: () => void;
}

const NAV_LINKS = [
  { href: '#home', label: 'হোম' },
  { href: '#about', label: 'আমাদের সম্পর্কে' },
  { href: '#projects', label: 'প্রজেক্টসমূহ' },
  { href: '#flats-for-sale', label: 'ফ্ল্যাট ফর সেল' },
  { href: '#services', label: 'সার্ভিসসমূহ' },
  { href: '#cost-guide', label: 'প্রাইস গাইড' },
  { href: '#gallery', label: 'গ্যালারি' },
  { href: '#contact', label: 'যোগাযোগ' },
];

export const Navbar: React.FC<NavbarProps> = ({ brand, onBookSiteVisit, onOpenAdmin }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const rawLogoSrc = getSafeMediaUrl(brand.logoUrl);
  const logoSrc =
    !rawLogoSrc || rawLogoSrc === '/assets/aistudio/IMG-20261130-WA0087_80747256.jpg'
      ? '/favicon-192.png'
      : rawLogoSrc;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#D3E4FA]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-[68px] lg:h-20 flex items-center justify-between gap-3 sm:gap-4">
        {/* Zone 1: Brand Logo & Wordmark */}
        <a
          href="#home"
          className="flex items-center gap-2.5 sm:gap-3 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B235E] rounded-md"
        >
          <div className="w-10 h-10 lg:w-11 lg:h-11 rounded-md overflow-hidden border border-[#D3E4FA] bg-[#FBF9F2] shrink-0">
            <img
              src={logoSrc}
              alt={`${brand.nameBn} লোগো`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>
          <span className="text-[19px] sm:text-xl font-bold tracking-tight text-[#0B235E] whitespace-nowrap shrink-0">
            {brand.nameBn}
          </span>
        </a>

        {/* Zone 2: Single-Line Navigation Links */}
        <nav className="hidden xl:flex items-center gap-5 text-sm font-medium text-slate-700" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 text-slate-700 hover:text-[#0B235E] transition-colors duration-150 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[1.5px] after:bg-[#E06D2B] hover:after:w-full after:transition-all after:duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B235E] rounded-sm"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1 py-1 text-slate-600 hover:text-[#0B235E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5 text-[#C24E14]" aria-hidden="true" />
            <span>লগইন</span>
          </button>
        </nav>

        {/* Zone 3: Primary CTA */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <PWAInstallButton variant="navbar" />

          <button
            type="button"
            onClick={onBookSiteVisit}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B235E] hover:bg-[#044494] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B235E]"
          >
            <CalendarCheck className="w-4 h-4 text-[#F6A45D]" aria-hidden="true" />
            <span>সাইট ভিজিট বুক করুন</span>
          </button>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="xl:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#D3E4FA] text-slate-700 hover:bg-slate-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0B235E]"
            aria-label={mobileMenuOpen ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-[#D3E4FA] bg-white">
          <nav className="max-w-[1320px] mx-auto px-4 py-4 flex flex-col gap-1" aria-label="Mobile">
            <p className="px-3 pb-2.5 text-sm font-semibold text-[#C24E14] border-b border-slate-100">
              {brand.taglineBn} · {brand.nameEn}
            </p>
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-3 text-[17px] font-semibold text-slate-800 hover:bg-slate-50 hover:text-[#0B235E] rounded-lg transition-colors"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="px-3 py-3 text-[17px] font-semibold text-[#0B235E] hover:bg-slate-50 rounded-lg transition-colors text-left inline-flex items-center gap-2 cursor-pointer"
            >
              <Shield className="w-4 h-4 text-[#C24E14]" aria-hidden="true" />
              <span>লগইন</span>
            </button>
            <div className="pt-3 mt-2 border-t border-slate-100 space-y-2.5">
              <PWAInstallButton variant="drawer" onAfterClick={() => setMobileMenuOpen(false)} />
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onBookSiteVisit();
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3.5 text-base font-semibold text-white bg-[#0B235E] hover:bg-[#044494] rounded-lg transition-colors cursor-pointer"
              >
                <CalendarCheck className="w-5 h-5 text-[#F6A45D]" aria-hidden="true" />
                <span>সাইট ভিজিট বুক করুন</span>
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
