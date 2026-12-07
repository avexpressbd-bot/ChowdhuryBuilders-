import React, { useMemo, useState } from 'react';
import { Calculator, CheckCircle2, Info, ArrowRight } from 'lucide-react';
import { SiteContent } from '../types';

interface CostEstimatorSectionProps {
  estimator: SiteContent['estimator'];
  onRequestEstimateQuote: (summaryText: string) => void;
}

const formatBDTCroreLakh = (amount: number): string => {
  if (amount >= 10000000) {
    const crore = (amount / 10000000).toFixed(2);
    return `৳ ${crore} কোটি`;
  }
  const lakh = (amount / 100000).toFixed(2);
  return `৳ ${lakh} লক্ষ`;
};

export const CostEstimatorSection: React.FC<CostEstimatorSectionProps> = ({
  estimator,
  onRequestEstimateQuote,
}) => {
  const [selectedPackage, setSelectedPackage] = useState<'Standard' | 'Premium' | 'Luxury'>('Premium');
  const [areaSqFt, setAreaSqFt] = useState<number>(1500);
  const [includeParking, setIncludeParking] = useState<boolean>(true);
  const [includeUtility, setIncludeUtility] = useState<boolean>(true);

  const pkg =
    estimator.packages.find((p) => p.id === selectedPackage) || estimator.packages[0];

  const calculation = useMemo(() => {
    const clampedArea = Math.min(Math.max(areaSqFt || 800, 800), 5000);
    const addOnTotal =
      (includeParking ? estimator.parkingFee : 0) +
      (includeUtility ? estimator.utilityFee : 0);

    const minTotal = clampedArea * pkg.minRate + addOnTotal;
    const maxTotal = clampedArea * pkg.maxRate + addOnTotal;
    const midTotal = Math.round((minTotal + maxTotal) / 2);

    return {
      clampedArea,
      addOnTotal,
      minTotal,
      maxTotal,
      booking20: Math.round(midTotal * 0.2),
      downPayment20: Math.round(midTotal * 0.2),
      monthly36: Math.round((midTotal * 0.5) / 36),
      handover10: Math.round(midTotal * 0.1),
    };
  }, [areaSqFt, includeParking, includeUtility, pkg, estimator.parkingFee, estimator.utilityFee]);

  const handleRequestQuote = () => {
    const addOns = [
      includeParking ? 'কার পার্কিং' : null,
      includeUtility ? 'রুফটপ ও ইউটিলিটি' : null,
    ]
      .filter(Boolean)
      .join(', ');

    const summary = `প্যাকেজ: ${pkg.nameBn} (${pkg.nameEn}), আয়তন: ${calculation.clampedArea} বর্গফুট${
      addOns ? `, সংযোজন: ${addOns}` : ''
    } — আনুমানিক বাজেট: ${formatBDTCroreLakh(calculation.minTotal)} – ${formatBDTCroreLakh(calculation.maxTotal)}`;

    onRequestEstimateQuote(summary);
  };

  return (
    <section id="cost-guide" className="bg-white border-b border-[#D3E4FA] py-12 sm:py-16 lg:py-24">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-8 sm:mb-12">
          <p className="text-sm sm:text-base font-semibold text-[#C24E14] mb-2">
            ফ্লোর ও প্রাইস গাইড · Interactive Floor Area &amp; Cost Estimator
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-[2.25rem] font-bold text-[#0B235E] leading-snug mb-3">
            {estimator.heading}
          </h2>
          <p className="text-base text-slate-600">{estimator.subtext}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-[#EFF6FF] border border-[#D3E4FA] rounded-xl p-5 sm:p-8 space-y-7 sm:space-y-8">
            <div>
              <label className="block text-base sm:text-sm font-bold text-[#0B235E] mb-3">
                ১. প্রজেক্ট / ফিনিশিং প্যাকেজ নির্বাচন করুন
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {estimator.packages.map((item) => {
                  const active = selectedPackage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedPackage(item.id)}
                      className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0B235E] text-white border-[#0B235E]'
                          : 'bg-white text-slate-900 border-[#D3E4FA] hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-base font-bold">{item.nameBn}</span>
                        <span
                          className={`text-sm sm:text-xs font-mono-tabular ${
                            active ? 'text-[#F6A45D]' : 'text-slate-500'
                          }`}
                        >
                          {item.nameEn}
                        </span>
                      </div>
                      <p
                        className={`text-sm sm:text-xs font-mono-tabular mb-2 ${
                          active ? 'text-slate-200' : 'text-[#C24E14] font-semibold'
                        }`}
                      >
                        ৳{item.minRate.toLocaleString()} – ৳{item.maxRate.toLocaleString()} / বর্গফুট
                      </p>
                      <p
                        className={`text-sm sm:text-xs leading-relaxed ${
                          active ? 'text-slate-300' : 'text-slate-600'
                        }`}
                      >
                        {item.summary}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-6 border-t border-[#D3E4FA]">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
                <label htmlFor="area-range" className="text-base sm:text-sm font-bold text-[#0B235E]">
                  ২. আনুমানিক ফ্লোর এরিয়া (বর্গফুট)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="area-number"
                    type="number"
                    min={800}
                    max={5000}
                    step={50}
                    value={areaSqFt}
                    onChange={(e) => setAreaSqFt(Number(e.target.value))}
                    aria-label="ফ্লোর এরিয়া বর্গফুটে লিখুন"
                    className="w-28 h-11 px-3 bg-white border border-slate-300 rounded-lg text-base font-bold text-[#0B235E] font-mono-tabular text-right focus:outline-none focus:border-[#0B235E]"
                  />
                  <span className="text-sm sm:text-xs font-semibold text-slate-600">বর্গফুট</span>
                </div>
              </div>

              <input
                id="area-range"
                type="range"
                min={800}
                max={4500}
                step={50}
                value={Math.min(Math.max(areaSqFt || 800, 800), 4500)}
                onChange={(e) => setAreaSqFt(Number(e.target.value))}
                className="w-full accent-[#0B235E] cursor-pointer h-3 sm:h-2 bg-slate-200 rounded-lg"
              />
              <div className="flex justify-between text-xs sm:text-xs text-slate-500 font-mono-tabular mt-2">
                <span>৮০০ বর্গফুট</span>
                <span>১,৮০০ বর্গফুট</span>
                <span>৩,০০০ বর্গফুট</span>
                <span>৪,৫০০ বর্গফুট</span>
              </div>
            </div>

            <div className="pt-6 border-t border-[#D3E4FA]">
              <p className="text-base sm:text-sm font-bold text-[#0B235E] mb-3">
                ৩. ঐচ্ছিক সংযোজন (Optional Add-ons)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-start gap-3 p-4 bg-white border border-[#D3E4FA] rounded-xl cursor-pointer hover:border-slate-300">
                  <input
                    type="checkbox"
                    checked={includeParking}
                    onChange={(e) => setIncludeParking(e.target.checked)}
                    className="mt-1 w-5 h-5 sm:w-4 sm:h-4 accent-[#0B235E]"
                  />
                  <div>
                    <span className="block text-base sm:text-sm font-semibold text-slate-900">
                      ডেডিকেটেড কার পার্কিং
                    </span>
                    <span className="block text-sm sm:text-xs text-slate-500 font-mono-tabular mt-0.5">
                      + ৳ {estimator.parkingFee.toLocaleString()} (১টি রিজার্ভড স্পট)
                    </span>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-4 bg-white border border-[#D3E4FA] rounded-xl cursor-pointer hover:border-slate-300">
                  <input
                    type="checkbox"
                    checked={includeUtility}
                    onChange={(e) => setIncludeUtility(e.target.checked)}
                    className="mt-1 w-5 h-5 sm:w-4 sm:h-4 accent-[#0B235E]"
                  />
                  <div>
                    <span className="block text-base sm:text-sm font-semibold text-slate-900">
                      রুফটপ, জেনারেটর ও ইউটিলিটি
                    </span>
                    <span className="block text-sm sm:text-xs text-slate-500 font-mono-tabular mt-0.5">
                      + ৳ {estimator.utilityFee.toLocaleString()} (গ্যাস/বিদ্যুৎ সংযোগসহ)
                    </span>
                  </div>
                </label>
              </div>
            </div>

            <div className="pt-5 border-t border-[#D3E4FA]">
              <p className="text-sm sm:text-xs font-semibold text-slate-600 mb-2.5">
                {pkg.nameBn} প্যাকেজে অন্তর্ভুক্ত মূল উপকরণ:
              </p>
              <div className="flex flex-wrap gap-x-5 gap-y-2.5">
                {pkg.specs.map((spec) => (
                  <span key={spec} className="inline-flex items-center gap-1.5 text-sm sm:text-xs text-slate-700">
                    <CheckCircle2 className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#C24E14] shrink-0" aria-hidden="true" />
                    {spec}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#0B235E] text-white rounded-xl p-5 sm:p-8 border border-[#0B235E]">
            <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-white/15">
              <Calculator className="w-5 h-5 text-[#F6A45D]" aria-hidden="true" />
              <h3 className="text-lg sm:text-base font-bold">আনুমানিক বাজেট ও কিস্তি সারসংক্ষেপ</h3>
            </div>

            <div className="mb-6">
              <p className="text-sm sm:text-xs text-slate-300 mb-1.5">
                সম্ভাব্য মোট মূল্য পরিসীমা ({calculation.clampedArea.toLocaleString()} বর্গফুট · {pkg.nameBn})
              </p>
              <p className="text-2xl sm:text-3xl font-bold text-[#F6A45D] font-mono-tabular">
                {formatBDTCroreLakh(calculation.minTotal)} – {formatBDTCroreLakh(calculation.maxTotal)}
              </p>
              <p className="text-sm sm:text-xs text-slate-300 font-mono-tabular mt-1.5">
                সর্বমোট: ৳{calculation.minTotal.toLocaleString()} – ৳{calculation.maxTotal.toLocaleString()}
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-lg p-4 mb-6">
              <p className="text-sm sm:text-xs font-semibold text-[#F6A45D] mb-3">
                সহজ কিস্তি পরিশোধ কাঠামো (গড় আনুমানিক)
              </p>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-300">বুকিং মানি (২০%)</dt>
                  <dd className="font-semibold font-mono-tabular">{formatBDTCroreLakh(calculation.booking20)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-300">ডাউন পেমেন্ট (২০%)</dt>
                  <dd className="font-semibold font-mono-tabular">{formatBDTCroreLakh(calculation.downPayment20)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-300">৩৬টি মাসিক কিস্তি (৫০%)</dt>
                  <dd className="font-semibold font-mono-tabular">
                    {formatBDTCroreLakh(calculation.monthly36)} / মাস
                  </dd>
                </div>
                <div className="flex justify-between gap-2 pt-2 border-t border-white/10">
                  <dt className="text-slate-300">হস্তান্তরকালীন (১০%)</dt>
                  <dd className="font-semibold font-mono-tabular">{formatBDTCroreLakh(calculation.handover10)}</dd>
                </div>
              </dl>
            </div>

            <button
              type="button"
              onClick={handleRequestQuote}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-base sm:text-sm font-semibold text-[#0B235E] bg-[#F6A45D] hover:bg-[#eb9246] rounded-lg transition-colors cursor-pointer mb-5"
            >
              <span>এই হিসাব অনুযায়ী বিস্তারিত কোটেশন নিন</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="flex items-start gap-2 text-sm sm:text-xs text-slate-300 leading-relaxed pt-4 border-t border-white/15">
              <Info className="w-4 h-4 text-[#F6A45D] shrink-0 mt-0.5" aria-hidden="true" />
              <p>{estimator.disclaimer}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
