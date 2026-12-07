import React from 'react';
import {
  ArrowRight,
  Search,
  Building2,
  MapPin,
  Layers,
  ShieldCheck,
  Trees,
  Sparkles,
  Car,
  ShoppingBag,
  Phone,
  Globe,
} from 'lucide-react';
import { ProjectFilterState, ProjectStatus, ProjectType, SiteContent } from '../types';
import { getSafeMediaUrl } from '../utils/media';

interface HeroSectionProps {
  brand: SiteContent['brand'];
  hero: SiteContent['hero'];
  contact: SiteContent['contact'];
  areas: string[];
  filters: ProjectFilterState;
  onChangeFilters: (next: ProjectFilterState) => void;
  onSearchProjects: () => void;
  onBookSiteVisit: () => void;
}

const SunlitLuxuryTowerVisual: React.FC<{ brandNameEn: string; brandNameBn: string }> = ({
  brandNameEn,
  brandNameBn,
}) => (
  <svg
    viewBox="0 0 600 440"
    className="w-full h-full object-cover select-none"
    role="img"
    aria-label={`${brandNameBn} ফ্ল্যাগশিপ বহুতল ভবন`}
  >
    <defs>
      <linearGradient id="cb-poster-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#034494" />
        <stop offset="48%" stopColor="#0C6FD2" />
        <stop offset="100%" stopColor="#429CEB" />
      </linearGradient>
      <linearGradient id="cb-tower-sun" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#F5BA86" />
        <stop offset="60%" stopColor="#E69D63" />
        <stop offset="100%" stopColor="#C87A45" />
      </linearGradient>
      <linearGradient id="cb-tower-dark" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#1B2A38" />
        <stop offset="100%" stopColor="#0F1924" />
      </linearGradient>
      <linearGradient id="cb-side-warm" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#E38B59" />
        <stop offset="100%" stopColor="#B86238" />
      </linearGradient>
    </defs>

    {/* Royal Azure Sky */}
    <rect width="600" height="440" fill="url(#cb-poster-sky)" />

    {/* Subtle atmospheric glow behind tower */}
    <circle cx="300" cy="275" r="190" fill="#7CC4FA" opacity="0.18" />

    {/* Glowing Orbital Semicircular Arc + 5 Feature Nodes */}
    <path
      d="M 88 370 A 212 212 0 0 1 512 370"
      fill="none"
      stroke="#FFFFFF"
      strokeOpacity="0.82"
      strokeWidth="1.6"
    />
    <circle cx="105" cy="288" r="5" fill="#FFFFFF" />
    <circle cx="163" cy="208" r="5" fill="#FFFFFF" />
    <circle cx="300" cy="158" r="5" fill="#FFFFFF" />
    <circle cx="437" cy="208" r="5" fill="#FFFFFF" />
    <circle cx="495" cy="288" r="5" fill="#FFFFFF" />

    {/* Left Flanking Low-Rise Brick-Terracotta Building */}
    <g>
      <rect x="0" y="346" width="122" height="94" fill="url(#cb-side-warm)" />
      <rect x="0" y="341" width="126" height="6" fill="#F2B888" />
      {[0, 1, 2, 3].map((r) => (
        <g key={`lw-${r}`}>
          <rect x="10" y={356 + r * 20} width="26" height="12" fill="#233242" rx="1" />
          <rect x="48" y={356 + r * 20} width="26" height="12" fill="#233242" rx="1" />
          <rect x="86" y={356 + r * 20} width="24" height="12" fill="#233242" rx="1" />
        </g>
      ))}
    </g>

    {/* Left Mid-Back Residential Tower */}
    <g>
      <rect x="92" y="314" width="96" height="126" fill="#B75E3B" />
      <rect x="132" y="314" width="56" height="126" fill="#8C4329" />
      {[0, 1, 2, 3, 4].map((r) => (
        <g key={`lm-${r}`}>
          <rect x="102" y={326 + r * 20} width="20" height="11" fill="#F3C69F" opacity="0.85" />
          <rect x="142" y={326 + r * 20} width="22" height="11" fill="#1E2C3B" />
        </g>
      ))}
    </g>

    {/* Right Sunlit Secondary High-Rise */}
    <g>
      <rect x="442" y="256" width="126" height="184" fill="#E6AD80" />
      <rect x="526" y="256" width="42" height="184" fill="#B57B54" />
      <rect x="438" y="250" width="132" height="7" fill="#F8D2AE" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((r) => (
        <g key={`rt-${r}`}>
          <rect x="452" y={266 + r * 20} width="24" height="12" fill="#243445" />
          <rect x="486" y={266 + r * 20} width="26" height="12" fill="#243445" />
          <rect x="534" y={266 + r * 20} width="22" height="12" fill="#182533" />
        </g>
      ))}
    </g>

    {/* Flagship Center Chowdhury Builders Tower */}
    <g>
      {/* Left sunlit front wing */}
      <rect x="190" y="206" width="124" height="234" fill="url(#cb-tower-sun)" />
      {/* Right dark slate modern curtain wing */}
      <rect x="314" y="218" width="138" height="222" fill="url(#cb-tower-dark)" />
      {/* Architectural White-Gold Roof Crown + Chowdhury Builders Signboard */}
      <polygon points="186,206 314,192 456,218 456,232 314,210 186,216" fill="#E8ECEF" />
      <polygon points="314,196 442,216 442,235 314,217" fill="#FFFFFF" stroke="#0B235E" strokeWidth="1" />
      <text
        x="378"
        y="219"
        transform="rotate(8.8, 378, 219)"
        textAnchor="middle"
        fill="#0B235E"
        fontSize="10.5"
        fontWeight="700"
        letterSpacing="0.4"
      >
        {(brandNameEn || 'CHOWDHURY BUILDERS').toUpperCase().slice(0, 19)}
      </text>

      {/* Sunlit Front Balconies & Windows */}
      {Array.from({ length: 10 }).map((_, r) => (
        <g key={`cf-${r}`}>
          <rect x="200" y={224 + r * 20} width="46" height="13" fill="#202F3F" rx="1" />
          <rect x="256" y={224 + r * 20} width="48" height="13" fill="#2D4257" rx="1" />
          {/* Balcony horizontal rail */}
          <rect x="254" y={233 + r * 20} width="52" height="4" fill="#F8D4AF" />
          {/* Dark wing glass bays */}
          <rect x="324" y={234 + r * 19} width="32" height="12" fill="#82A9CE" fillOpacity="0.42" rx="1" />
          <rect x="364" y={234 + r * 19} width="32" height="12" fill="#82A9CE" fillOpacity="0.34" rx="1" />
          <rect x="404" y={234 + r * 19} width="32" height="12" fill="#82A9CE" fillOpacity="0.28" rx="1" />
        </g>
      ))}

      {/* Vertical Elevator Core Accent */}
      <rect x="310" y="210" width="6" height="230" fill="#F3BA83" />
    </g>

    {/* Lush Base Foliage */}
    <g fill="#164E27">
      <circle cx="24" cy="434" r="22" />
      <circle cx="66" cy="436" r="18" />
      <circle cx="145" cy="438" r="20" />
      <circle cx="495" cy="436" r="22" />
      <circle cx="545" cy="432" r="26" />
      <circle cx="585" cy="436" r="20" />
    </g>
    <g fill="#226B36">
      <circle cx="42" cy="438" r="16" />
      <circle cx="520" cy="438" r="17" />
      <circle cx="568" cy="438" r="18" />
    </g>
  </svg>
);

export const HeroSection: React.FC<HeroSectionProps> = ({
  brand,
  hero,
  contact,
  areas,
  filters,
  onChangeFilters,
  onSearchProjects,
  onBookSiteVisit,
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchProjects();
  };

  const safeHeroVideo = getSafeMediaUrl(hero.flagshipVideoUrl);
  const safeHeroImage = getSafeMediaUrl(hero.flagshipImageUrl);
  const hasCustomMedia = Boolean(safeHeroVideo || safeHeroImage);

  return (
    <section id="home" className="relative bg-gradient-to-b from-[#E8F3FF] via-[#F4F9FF] to-white border-b border-[#D3E4FA]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-10 sm:pt-10 sm:pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 flex flex-col justify-center py-1 sm:py-2">
            <p className="text-sm sm:text-base font-semibold text-[#C24E14] tracking-normal mb-2.5 sm:mb-3">
              {hero.eyebrow}
            </p>

            <h1 className="text-[clamp(1.95rem,5.2vw,3.35rem)] font-bold text-[#0B235E] leading-[1.22] tracking-tight mb-4 sm:mb-5 max-w-2xl">
              {hero.headline}
            </h1>

            <p className="text-[16.5px] sm:text-lg text-slate-600 leading-relaxed mb-6 sm:mb-8 max-w-xl">
              {hero.subtext}
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
              <a
                href="#projects"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-base font-semibold text-white bg-[#0B235E] hover:bg-[#044494] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B235E]"
              >
                <span>{hero.primaryCtaText}</span>
                <ArrowRight className="w-4 h-4 text-[#F6A45D]" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onBookSiteVisit}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 text-base font-semibold text-[#0B235E] bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B235E]"
              >
                <span>{hero.secondaryCtaText}</span>
              </button>
            </div>

            <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-[#D3E4FA] flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-700 font-medium">
              {hero.trustMarkers.map((marker, idx) => (
                <React.Fragment key={marker}>
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                  )}
                  <span>{marker}</span>
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Right Poster-Style Chowdhury Builders Architectural Hero Banner */}
          <div className="lg:col-span-6 flex items-center justify-center lg:justify-end">
            <div className="w-full max-w-[490px] flex flex-col rounded-xl overflow-hidden border border-[#0B3C82]/25 shadow-lg bg-[#044797]">
              <div className="relative aspect-[4/5] w-full overflow-hidden">
                {safeHeroVideo ? (
                  <video
                    src={safeHeroVideo}
                    poster={safeHeroImage || undefined}
                    controls
                    muted
                    loop
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : safeHeroImage ? (
                  <img
                    src={safeHeroImage}
                    alt={`${brand.nameBn} — ${hero.flagshipTitle}`}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <SunlitLuxuryTowerVisual brandNameEn={brand.nameEn} brandNameBn={brand.nameBn} />
                )}

                {/* Top Editorial Chowdhury Builders Header Overlay */}
                <div
                  className={`absolute inset-x-0 top-0 text-center px-4 pt-4 sm:pt-5 pb-4 pointer-events-none ${
                    hasCustomMedia ? 'bg-gradient-to-b from-[#044594]/50 via-[#044594]/15 to-transparent' : ''
                  }`}
                >
                  <p className="font-editorial-serif text-xl sm:text-2xl lg:text-[1.7rem] font-bold tracking-[0.07em] text-white uppercase drop-shadow-xs">
                    {brand.nameEn || 'CHOWDHURY BUILDERS'}
                  </p>
                  <p className="text-sm font-medium text-white/95 mt-0.5 drop-shadow-xs">
                    {brand.nameBn} · {brand.taglineBn}
                  </p>
                </div>

              {/* 5 Orbital Feature Icons matching the Blue-Sky Arc Composition (Default Banner) */}
              {!hasCustomMedia && (
                <div className="pointer-events-none absolute inset-0">
                  {/* Top Center: Kids Play Zone */}
                  <div className="absolute top-[19%] left-1/2 -translate-x-1/2 flex flex-col items-center text-white text-center w-28">
                    <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-white mb-1 drop-shadow-xs" aria-hidden="true" />
                    <span className="text-[10px] sm:text-xs font-semibold leading-tight drop-shadow-xs">
                      কিডস প্লে জোন
                    </span>
                  </div>

                  {/* Upper Left: Sky Garden */}
                  <div className="absolute top-[28%] left-[12%] sm:left-[15%] flex flex-col items-center text-white text-center w-24">
                    <Trees className="w-5 h-5 sm:w-6 sm:h-6 text-white mb-1 drop-shadow-xs" aria-hidden="true" />
                    <span className="text-[10px] sm:text-xs font-semibold leading-tight drop-shadow-xs">
                      ল্যান্ডস্কেপড গার্ডেন
                    </span>
                  </div>

                  {/* Upper Right: Multi-Level Parking */}
                  <div className="absolute top-[28%] right-[10%] sm:right-[13%] flex flex-col items-center text-white text-center w-24">
                    <Car className="w-5 h-5 sm:w-6 sm:h-6 text-white mb-1 drop-shadow-xs" aria-hidden="true" />
                    <span className="text-[10px] sm:text-xs font-semibold leading-tight drop-shadow-xs">
                      গ্রাউন্ড কার পার্কিং
                    </span>
                  </div>

                  {/* Mid Left: 24/7 Security */}
                  <div className="absolute top-[47%] left-[2%] sm:left-[4%] flex flex-col items-center text-white text-center w-20">
                    <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-white mb-1 drop-shadow-xs" aria-hidden="true" />
                    <span className="text-[10px] sm:text-xs font-semibold leading-tight drop-shadow-xs">
                      ২৪/৭ সিকিউরিটি
                    </span>
                  </div>

                  {/* Mid Right: Shopping & Mart */}
                  <div className="absolute top-[47%] right-[2%] sm:right-[4%] flex flex-col items-center text-white text-center w-22">
                    <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6 text-white mb-1 drop-shadow-xs" aria-hidden="true" />
                    <span className="text-[10px] sm:text-xs font-semibold leading-tight drop-shadow-xs">
                      মার্কেট ও সুবিধা
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Royal Navy Banner Footer Bar */}
            <div className="bg-gradient-to-r from-[#0B235E] via-[#133A8E] to-[#0B235E] px-4 sm:px-5 py-3.5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 border-t border-white/15">
              <div>
                <p className="text-sm font-bold tracking-wide text-white">
                  ২ বেড | ৩ বেড | ৪ বেড ও ডুপ্লেক্স
                </p>
                <p className="text-xs sm:text-sm text-[#F6A45D] font-medium mt-0.5">
                  {hero.flagshipTitle} · {hero.flagshipSize}
                </p>
              </div>

              <div className="sm:text-right space-y-1 text-sm">
                <a
                  href={`tel:${contact.hotline.replace(/[\s-]/g, '')}`}
                  className="inline-flex items-center gap-1.5 font-mono-tabular font-semibold text-white hover:text-[#F6A45D]"
                >
                  <Phone className="w-4 h-4 text-[#F6A45D]" aria-hidden="true" />
                  <span>{contact.hotline}</span>
                </a>
                <p className="flex sm:justify-end items-center gap-1.5 text-xs sm:text-sm text-slate-200">
                  <Globe className="w-3.5 h-3.5 text-[#F6A45D]" aria-hidden="true" />
                  <span>{brand.nameBn} · মতলব ও চাঁদপুর</span>
                </p>
              </div>
            </div>
            </div>
          </div>
        </div>

        {/* Full-Width Quick Project Search / Filter Bar */}
        <form
          onSubmit={handleSubmit}
          className="mt-8 sm:mt-10 bg-[#EFF6FF] border border-[#D3E4FA] rounded-xl p-4 sm:p-5"
          aria-label="প্রজেক্ট দ্রুত খুঁজুন"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div>
              <label htmlFor="hero-status" className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 mb-1.5">
                <Layers className="w-4 h-4 text-[#C24E14]" aria-hidden="true" />
                <span>প্রজেক্টের অবস্থা (Status)</span>
              </label>
              <select
                id="hero-status"
                value={filters.status}
                onChange={(e) =>
                  onChangeFilters({ ...filters, status: e.target.value as 'All' | ProjectStatus })
                }
                className="w-full h-12 px-3 bg-white border border-slate-300 rounded-lg text-base text-slate-900 focus:outline-none focus:border-[#0B235E]"
              >
                <option value="All">সবগুলো (All Status)</option>
                <option value="Ongoing">চলমান (Ongoing)</option>
                <option value="Upcoming">আসন্ন (Upcoming)</option>
                <option value="Completed">সম্পন্ন (Completed)</option>
              </select>
            </div>

            <div>
              <label htmlFor="hero-type" className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 mb-1.5">
                <Building2 className="w-4 h-4 text-[#C24E14]" aria-hidden="true" />
                <span>প্রজেক্টের ধরন (Type)</span>
              </label>
              <select
                id="hero-type"
                value={filters.type}
                onChange={(e) =>
                  onChangeFilters({ ...filters, type: e.target.value as 'All' | ProjectType })
                }
                className="w-full h-12 px-3 bg-white border border-slate-300 rounded-lg text-base text-slate-900 focus:outline-none focus:border-[#0B235E]"
              >
                <option value="All">সব ধরন (All Types)</option>
                <option value="Residential Apartment">আবাসিক অ্যাপার্টমেন্ট</option>
                <option value="Commercial">কমার্শিয়াল ভবন</option>
                <option value="Duplex & Land">ডুপ্লেক্স ও ল্যান্ড</option>
              </select>
            </div>

            <div>
              <label htmlFor="hero-area" className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 mb-1.5">
                <MapPin className="w-4 h-4 text-[#C24E14]" aria-hidden="true" />
                <span>অবস্থান / এলাকা (Location)</span>
              </label>
              <select
                id="hero-area"
                value={filters.area}
                onChange={(e) => onChangeFilters({ ...filters, area: e.target.value })}
                className="w-full h-12 px-3 bg-white border border-slate-300 rounded-lg text-base text-slate-900 focus:outline-none focus:border-[#0B235E]"
              >
                <option value="All">সব এলাকা (চাঁদপুর ও মতলব)</option>
                {areas.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <button
                type="submit"
                className="w-full h-12 inline-flex items-center justify-center gap-2 px-5 text-base font-semibold text-white bg-[#0B235E] hover:bg-[#044494] rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B235E]"
              >
                <Search className="w-4 h-4 text-[#F6A45D]" aria-hidden="true" />
                <span>প্রজেক্ট খুঁজুন</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};
