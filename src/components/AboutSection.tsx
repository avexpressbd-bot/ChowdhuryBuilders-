import React from 'react';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';
import { SiteContent } from '../types';

interface AboutSectionProps {
  about: SiteContent['about'];
}

export const AboutSection: React.FC<AboutSectionProps> = ({ about }) => {
  return (
    <section id="about" className="bg-[#EFF6FF] border-b border-[#D3E4FA] py-12 sm:py-16 lg:py-24">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-6">
            <p className="text-sm sm:text-base font-semibold text-[#C24E14] mb-2">
              আমাদের সম্পর্কে · Chowdhury Builders
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-[2.25rem] font-bold text-[#0B235E] leading-snug mb-4 sm:mb-5">
              {about.heading}
            </h2>
            <p className="text-base text-slate-700 leading-relaxed mb-4">
              {about.storyParagraph1}
            </p>
            <p className="text-base text-slate-700 leading-relaxed mb-7 sm:mb-8">
              {about.storyParagraph2}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 pt-6 border-t border-[#D3E4FA]">
              <div className="bg-white/70 sm:bg-transparent p-4 sm:p-0 rounded-xl border sm:border-0 border-[#D3E4FA]">
                <h3 className="text-base sm:text-lg font-bold text-[#0B235E] mb-1.5">{about.missionTitle}</h3>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{about.missionText}</p>
              </div>
              <div className="bg-white/70 sm:bg-transparent p-4 sm:p-0 rounded-xl border sm:border-0 border-[#D3E4FA]">
                <h3 className="text-base sm:text-lg font-bold text-[#0B235E] mb-1.5">{about.visionTitle}</h3>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{about.visionText}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-[#D3E4FA] rounded-xl p-5 sm:p-8 shadow-xs">
            <div className="flex items-center gap-3 pb-4 sm:pb-5 mb-5 sm:mb-6 border-b border-[#D3E4FA]">
              <div className="w-10 h-10 rounded-lg bg-[#0B235E] text-[#F6A45D] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#0B235E]">{about.assuranceTitle}</h3>
                <p className="text-xs sm:text-sm text-slate-500">{about.assuranceSub}</p>
              </div>
            </div>

            <div className="space-y-5">
              {about.qualityPillars.map((pillar) => (
                <div key={pillar.title} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#C24E14] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h4 className="text-base font-semibold text-slate-900 mb-1">
                      {pillar.title}
                    </h4>
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{pillar.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 sm:mt-14 pt-8 sm:pt-10 border-t border-[#D3E4FA] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6 lg:gap-8">
          {about.stats.map((stat) => (
            <div key={stat.label} className="bg-white border border-[#D3E4FA] rounded-xl p-4 sm:p-5 shadow-xs">
              <p className="text-2xl sm:text-3xl font-bold text-[#0B235E] tabular-nums mb-1">
                {stat.value}
              </p>
              <p className="text-sm sm:text-base font-semibold text-slate-900 mb-0.5">{stat.label}</p>
              <p className="text-xs sm:text-sm text-slate-500">{stat.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
