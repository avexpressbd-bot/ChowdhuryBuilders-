import React, { useState } from 'react';
import { Play, X, Maximize2, Quote } from 'lucide-react';
import { GalleryCategory, GalleryItem, TestimonialItem } from '../types';
import { GallerySceneVisual } from './ArchitecturalVisuals';
import { getSafeMediaUrl } from '../utils/media';

interface GallerySectionProps {
  gallery: GalleryItem[];
  testimonials: TestimonialItem[];
}

const TABS: { id: GalleryCategory; label: string }[] = [
  { id: 'elevation', label: 'এলিভেশন ও থ্রিডি ভিউ' },
  { id: 'progress', label: 'নির্মাণ কাজের অগ্রগতি' },
  { id: 'handover', label: 'হস্তান্তর মুহূর্ত' },
  { id: 'testimonials', label: 'গ্রাহকদের মতামত' },
];

export const GallerySection: React.FC<GallerySectionProps> = ({ gallery, testimonials }) => {
  const [activeTab, setActiveTab] = useState<GalleryCategory>('elevation');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const visibleItems = gallery.filter((item) => item.category === activeTab);

  return (
    <section id="gallery" className="bg-white border-b border-[#D3E4FA] py-12 sm:py-16 lg:py-24">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-10">
          <div>
            <p className="text-sm sm:text-base font-semibold text-[#C24E14] mb-2">
              গ্যালারি ও অগ্রগতি · Visual Progress &amp; Stories
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-[2.25rem] font-bold text-[#0B235E] leading-snug">
              স্থাপত্যশৈলী, সাইট প্রগ্রেস ও সন্তুষ্ট পরিবারসমূহ
            </h2>
          </div>

          <div
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-[#D3E4FA] overflow-x-auto no-scrollbar max-w-full"
            role="tablist"
            aria-label="গ্যালারি ক্যাটাগরি"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2.5 sm:py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0B235E] text-white'
                      : 'text-slate-600 hover:text-[#0B235E]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {activeTab === 'testimonials' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((item) => (
              <article
                key={item.id}
                className="bg-[#EFF6FF] border border-[#D3E4FA] rounded-xl p-6 sm:p-7 flex flex-col justify-between"
              >
                <div>
                  <Quote className="w-6 h-6 text-[#C24E14] mb-4" aria-hidden="true" />
                  <p className="text-sm sm:text-xs font-medium text-slate-500 mb-3 leading-relaxed">
                    {item.beforeContext}
                  </p>
                  <p className="text-base text-slate-800 leading-relaxed mb-6">
                    &ldquo;{item.outcomeQuote}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-[#D3E4FA]">
                  <h3 className="text-base sm:text-sm font-bold text-[#0B235E]">{item.name}</h3>
                  <p className="text-sm sm:text-xs text-slate-600 mt-0.5">{item.roleBn}</p>
                  <p className="text-sm sm:text-xs text-[#C24E14] font-medium mt-1">
                    {item.projectBn} · হস্তান্তর {item.handoverYear}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {visibleItems.map((item) => {
              const safeImage = getSafeMediaUrl(item.imageUrl);
              const hasVideo = Boolean(getSafeMediaUrl(item.videoUrl)) || item.hasVideoWalkthrough;
              return (
              <article
                key={item.id}
                className="group bg-white border border-[#D3E4FA] rounded-xl overflow-hidden flex flex-col hover:border-[#0B235E]/40 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setLightboxItem(item)}
                  className="relative aspect-[16/10] bg-slate-100 overflow-hidden text-left cursor-pointer"
                  aria-label={`${item.titleBn} বড় করে দেখুন`}
                >
                  {safeImage ? (
                    <img
                      src={safeImage}
                      alt={item.titleBn}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <GallerySceneVisual scene={item.visualScene} />
                  )}
                  <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/20 transition-colors flex items-center justify-center">
                    {hasVideo ? (
                      <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0B235E]/90 text-white text-xs font-semibold shadow-sm">
                        <Play className="w-3.5 h-3.5 text-[#F6A45D] fill-[#F6A45D]" aria-hidden="true" />
                        <span>
                          ভিডিও দেখুন {item.videoDuration ? `(${item.videoDuration})` : ''}
                        </span>
                      </span>
                    ) : (
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B235E]/90 text-white text-xs font-semibold">
                        <Maximize2 className="w-3.5 h-3.5 text-[#F6A45D]" aria-hidden="true" />
                        <span>বড় ভিউ দেখুন</span>
                      </span>
                    )}
                  </div>
                </button>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-sm sm:text-xs text-slate-500 mb-1.5">
                    <span className="font-medium text-[#C24E14]">{item.projectBn}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.dateBn}</span>
                  </div>
                  <h3 className="text-lg sm:text-base font-bold text-[#0B235E] mb-2">{item.titleBn}</h3>
                  <p className="text-base sm:text-sm text-slate-600 leading-relaxed mt-auto">{item.caption}</p>
                </div>
              </article>
              );
            })}
          </div>
        )}
      </div>

      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.titleBn}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxItem(null);
          }}
        >
          <div className="w-full max-w-3xl bg-white rounded-xl overflow-hidden border border-[#D3E4FA] shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#D3E4FA]">
              <div>
                <p className="text-xs font-semibold text-[#C24E14]">
                  {lightboxItem.projectBn} · {lightboxItem.locationBn}
                </p>
                <h3 className="text-lg font-bold text-[#0B235E]">{lightboxItem.titleBn}</h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#D3E4FA] text-slate-600 hover:bg-slate-50 cursor-pointer"
                aria-label="বন্ধ করুন"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="aspect-[16/10] bg-slate-950 relative">
              {getSafeMediaUrl(lightboxItem.videoUrl) ? (
                <video
                  src={getSafeMediaUrl(lightboxItem.videoUrl) || undefined}
                  poster={getSafeMediaUrl(lightboxItem.imageUrl) || undefined}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain bg-black"
                />
              ) : getSafeMediaUrl(lightboxItem.imageUrl) ? (
                <img
                  src={getSafeMediaUrl(lightboxItem.imageUrl) || undefined}
                  alt={lightboxItem.titleBn}
                  className="w-full h-full object-contain bg-slate-950"
                />
              ) : (
                <>
                  <GallerySceneVisual scene={lightboxItem.visualScene} />
                  {lightboxItem.hasVideoWalkthrough && (
                    <div className="absolute bottom-4 left-4 right-4 bg-[#081C4A]/90 text-white px-4 py-3 rounded-lg flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-medium">
                        ইঞ্জিনিয়ারিং সাইট ওয়ার্কথ্রু লগ · {lightboxItem.dateBn}
                      </span>
                      {lightboxItem.videoDuration && (
                        <span className="font-mono-tabular text-[#F6A45D]">
                          দৈর্ঘ্য: {lightboxItem.videoDuration} · গুণগত মান যাচাইকৃত
                        </span>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
            <div className="p-5 bg-[#EFF6FF] border-t border-[#D3E4FA]">
              <p className="text-sm text-slate-700 leading-relaxed">{lightboxItem.caption}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
