import React, { useState } from 'react';
import { Megaphone, X, ArrowRight, BellRing } from 'lucide-react';
import { NewsItem } from '../types';

interface TopNewsBarProps {
  enabled: boolean;
  newsItems: NewsItem[];
}

const getSafeHref = (href?: string): string | null => {
  if (!href) return null;
  const trimmed = href.trim();
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return null;
};

export const TopNewsBar: React.FC<TopNewsBarProps> = ({ enabled, newsItems }) => {
  const activeNews = newsItems.filter((n) => n.active);
  const [allNewsOpen, setAllNewsOpen] = useState(false);

  if (!enabled || activeNews.length === 0) return null;

  const tickerItems =
    activeNews.length === 1
      ? [activeNews[0], activeNews[0], activeNews[0]]
      : activeNews.length === 2
        ? [...activeNews, ...activeNews]
        : activeNews;

  const renderTrackItems = (copyKey: string) => (
    <div className="flex items-center shrink-0">
      {tickerItems.map((item, idx) => (
        <span key={`${copyKey}-${item.id}-${idx}`} className="inline-flex items-center">
          <button
            type="button"
            onClick={() => setAllNewsOpen(true)}
            className="inline-flex items-center gap-2.5 text-[17px] sm:text-lg font-semibold text-white hover:text-[#FDE68A] transition-colors whitespace-nowrap px-4 cursor-pointer"
            title="বিস্তারিত পড়তে ক্লিক করুন"
          >
            {item.urgent && (
              <span className="text-xs sm:text-sm font-bold bg-white text-[#B91C1C] px-2 py-0.5 rounded">
                জরুরি
              </span>
            )}
            <span>{item.titleBn}</span>
          </button>
          <span aria-hidden="true" className="text-[#FDE68A] text-sm px-2 select-none">
            ◆
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <>
      <div className="bg-[#B91C1C] text-white border-b border-[#991B1B]">
        <div className="max-w-[1320px] mx-auto px-3 sm:px-6 lg:px-8 flex items-center gap-2 sm:gap-3">
          {/* Left Fixed News Label */}
          <div className="shrink-0 py-2.5 sm:py-3 pr-2 sm:pr-3 border-r border-white/20 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 bg-[#7F1D1D] text-[#FDE68A] px-2.5 py-1 rounded text-xs sm:text-sm font-bold whitespace-nowrap">
              <Megaphone className="w-4 h-4" aria-hidden="true" />
              <span>জরুরি নিউজ</span>
            </span>
          </div>

          {/* Continuous Smooth Scrolling Marquee */}
          <div
            className="cb-news-marquee-container flex-1 min-w-0 overflow-hidden py-2.5 sm:py-3"
            aria-label="চলমান জরুরি নিউজ"
          >
            <div className="cb-news-marquee">
              {renderTrackItems('track-a')}
              {renderTrackItems('track-b')}
            </div>
          </div>

          {/* Right Fixed All Updates Trigger */}
          <div className="shrink-0 py-2.5 sm:py-3 pl-2 border-l border-white/20">
            <button
              type="button"
              onClick={() => setAllNewsOpen(true)}
              className="text-xs sm:text-sm font-bold text-white bg-[#7F1D1D] hover:bg-[#681616] px-3 py-1.5 rounded transition-colors whitespace-nowrap cursor-pointer"
            >
              সব আপডেট
            </button>
          </div>
        </div>
      </div>

      {/* All Urgent News & Announcements Modal */}
      {allNewsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-label="জরুরি নিউজ ও ঘোষণা বোর্ড"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAllNewsOpen(false);
          }}
        >
          <div className="w-full max-w-2xl bg-white rounded-xl border border-[#D3E4FA] shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#991B1B] bg-[#B91C1C] text-white">
              <div className="flex items-center gap-2.5">
                <BellRing className="w-5 h-5 text-[#FDE68A]" aria-hidden="true" />
                <h2 className="text-base sm:text-lg font-bold">জরুরি আপডেট ও নিউজ বোর্ড</h2>
              </div>
              <button
                type="button"
                onClick={() => setAllNewsOpen(false)}
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-white hover:bg-white/15 cursor-pointer"
                aria-label="বন্ধ করুন"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              {activeNews.map((item) => {
                const safeItemHref = getSafeHref(item.linkHref);
                return (
                  <article
                    key={item.id}
                    className="p-5 rounded-xl border border-[#D3E4FA] bg-[#EFF6FF] space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span
                        className={`font-bold ${
                          item.urgent ? 'text-[#B91C1C]' : 'text-[#C24E14]'
                        }`}
                      >
                        {item.urgent ? 'জরুরি বিজ্ঞপ্তি' : 'নিয়মিত আপডেট'}
                      </span>
                      <span className="text-slate-500 font-mono-tabular">{item.dateBn}</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-[#0B235E]">{item.titleBn}</h3>
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      {item.detailsBn}
                    </p>
                    {safeItemHref && item.linkLabel && (
                      <div className="pt-1">
                        <a
                          href={safeItemHref}
                          onClick={() => setAllNewsOpen(false)}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B91C1C] hover:underline"
                        >
                          <span>{item.linkLabel}</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </a>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
