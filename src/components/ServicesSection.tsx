import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { ServiceItem } from '../types';

interface ServicesSectionProps {
  services: ServiceItem[];
  onSelectService: (serviceTitle: string) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ services, onSelectService }) => {
  return (
    <section id="services" className="bg-[#EFF6FF] border-b border-[#D3E4FA] py-12 sm:py-16 lg:py-24">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-8 sm:mb-12">
          <p className="text-sm sm:text-base font-semibold text-[#C24E14] mb-2">
            সার্ভিসসমূহ · Engineering &amp; Development Capabilities
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-[2.25rem] font-bold text-[#0B235E] leading-snug mb-3">
            পরিকল্পনা ও স্থাপত্য থেকে চূড়ান্ত হস্তান্তর পর্যন্ত পূর্ণাঙ্গ নির্মাণ সেবা
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            একক পারিবারিক ভবন, বহুতল অ্যাপার্টমেন্ট, বাণিজ্যিক কমপ্লেক্স কিংবা জয়েন্ট ভেঞ্চার—প্রতিটি পর্যায়ে রয়েছে আমাদের অভিজ্ঞ প্রকৌশলী ও স্থপতিদের সরাসরি তদারকি।
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {services.map((service, index) => {
            const isWide = index % 3 === 0;
            return (
              <div
                key={service.id}
                className={`${
                  isWide ? 'lg:col-span-7' : 'lg:col-span-5'
                } bg-white border border-[#D3E4FA] rounded-xl p-6 sm:p-8 flex flex-col justify-between hover:border-[#0B235E]/40 transition-colors duration-150`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-4 pb-4 mb-5 border-b border-slate-100">
                    <span className="text-2xl font-bold text-[#C24E14] font-mono-tabular">
                      {service.number}.
                    </span>
                    <span className="text-sm font-medium text-slate-500">
                      {service.timelineNote}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-[#0B235E] mb-1">
                    {service.titleBn}
                  </h3>
                  <p className="text-sm font-medium text-slate-400 mb-4">{service.titleEn}</p>

                  <p className="text-base text-slate-600 leading-relaxed mb-6">
                    {service.summary}
                  </p>

                  <ul className="space-y-3 mb-7">
                    {service.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-base sm:text-sm text-slate-700">
                        <Check className="w-4 h-4 text-[#0B235E] shrink-0 mt-1 sm:mt-0.5" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onSelectService(service.titleBn)}
                    className="inline-flex items-center gap-2 py-1 text-base sm:text-sm font-semibold text-[#0B235E] hover:text-[#C24E14] transition-colors cursor-pointer"
                  >
                    <span>এই সেবার জন্য যোগাযোগ করুন</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
