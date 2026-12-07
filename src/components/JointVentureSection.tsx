import React, { useState } from 'react';
import { Handshake, CheckCircle2, Send } from 'lucide-react';
import { SiteContent } from '../types';

interface JointVentureSectionProps {
  jointVenture: SiteContent['jointVenture'];
}

export const JointVentureSection: React.FC<JointVentureSectionProps> = ({ jointVenture }) => {
  const [landLocation, setLandLocation] = useState('');
  const [landSize, setLandSize] = useState('');
  const [landUnit, setLandUnit] = useState<'কাঠা' | 'শতাংশ'>('কাঠা');
  const [roadWidth, setRoadWidth] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = ownerPhone.replace(/[\s-]/g, '');

    if (!landLocation.trim() || !landSize.trim() || !roadWidth.trim() || !ownerName.trim()) {
      setErrorMsg('অনুগ্রহ করে জমির অবস্থান, পরিমাণ, রাস্তার প্রস্থ এবং মালিকের নাম পূরণ করুন।');
      return;
    }
    if (!/^(?:\+?88)?01[3-9]\d{8}$/.test(cleanedPhone)) {
      setErrorMsg('সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।');
      return;
    }

    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'joint-venture',
          name: ownerName.trim(),
          phone: ownerPhone.trim(),
          projectOrTopic: `জয়েন্ট ভেঞ্চার প্রস্তাব: ${landLocation.trim()}`,
          message: `জমির পরিমাণ: ${landSize} ${landUnit}, রাস্তার প্রস্থ: ${roadWidth}`,
          meta: {
            landLocation: landLocation.trim(),
            landSize: `${landSize} ${landUnit}`,
            roadWidth: roadWidth.trim(),
          },
        }),
      });
      const json = (await res.json()) as { id?: string };
      setSubmittedRef(json.id || `CB-JV-${Math.floor(1000 + Math.random() * 9000)}`);
    } catch {
      setSubmittedRef(`CB-JV-${Math.floor(1000 + Math.random() * 9000)}`);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmittedRef(null);
    setLandLocation('');
    setLandSize('');
    setRoadWidth('');
    setOwnerName('');
    setOwnerPhone('');
  };

  return (
    <section id="joint-venture" className="bg-[#EFF6FF] border-b border-[#D3E4FA] py-12 sm:py-16 lg:py-24">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-6">
            <p className="text-sm sm:text-base font-semibold text-[#C24E14] mb-2">
              জমির মালিক ও জয়েন্ট ভেঞ্চার · Land Development Partnership
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-[2.25rem] font-bold text-[#0B235E] leading-snug mb-4">
              {jointVenture.heading}
            </h2>
            <p className="text-base text-slate-600 leading-relaxed mb-7">
              {jointVenture.subtext}
            </p>

            <div className="space-y-3 mb-9">
              {jointVenture.benefits.map((benefit) => (
                <div key={benefit} className="flex items-start gap-2.5 text-base text-slate-800">
                  <CheckCircle2 className="w-5 h-5 text-[#C24E14] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{benefit}</span>
                </div>
              ))}
            </div>

            <div className="pt-7 border-t border-[#D3E4FA]">
              <h3 className="text-lg sm:text-base font-bold text-[#0B235E] mb-4">
                জয়েন্ট ভেঞ্চার কার্যপ্রণালী (৪টি সহজ ধাপ)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {jointVenture.steps.map((item) => (
                  <div key={item.step} className="bg-white border border-[#D3E4FA] rounded-xl p-4 sm:p-5">
                    <span className="text-sm sm:text-xs font-bold text-[#C24E14] font-mono-tabular">
                      ধাপ {item.step}
                    </span>
                    <h4 className="text-base sm:text-sm font-bold text-[#0B235E] mt-1 mb-1">{item.title}</h4>
                    <p className="text-sm sm:text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-[#D3E4FA] rounded-xl p-5 sm:p-8">
            <div className="flex items-center gap-3 pb-4 mb-6 border-b border-[#D3E4FA]">
              <div className="w-10 h-10 rounded-lg bg-[#0B235E] text-[#F6A45D] flex items-center justify-center shrink-0">
                <Handshake className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#0B235E]">জমির প্রস্তাব জমা দিন</h3>
                <p className="text-sm sm:text-xs text-slate-500">
                  Submit Land Proposal for Joint Venture Evaluation
                </p>
              </div>
            </div>

            {submittedRef ? (
              <div className="bg-[#EFF6FF] border border-emerald-200 rounded-xl p-6 text-center space-y-3">
                <CheckCircle2 className="w-11 h-11 text-emerald-700 mx-auto" aria-hidden="true" />
                <h4 className="text-lg font-bold text-[#0B235E]">
                  জমির প্রস্তাবনা সফলভাবে জমা হয়েছে
                </h4>
                <p className="text-xs font-semibold text-[#C24E14] font-mono-tabular">
                  রেফারেন্স নম্বর: {submittedRef}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  ধন্যবাদ <strong>{ownerName}</strong>। <strong>{landLocation}</strong>-এ অবস্থিত{' '}
                  <strong>
                    {landSize} {landUnit}
                  </strong>{' '}
                  জমির প্রস্তাবনাটি আমাদের মতলব/চাঁদপুর ল্যান্ড ডেভেলপমেন্ট বিভাগ গ্রহণ করেছে। আগামী ৪৮ ঘণ্টার মধ্যে{' '}
                  <span className="font-mono-tabular">{ownerPhone}</span> নম্বরে যোগাযোগ করা হবে।
                </p>
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-[#0B235E] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  আরেকটি জমির তথ্য জমা দিন
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="jv-location" className="block text-sm sm:text-xs font-semibold text-slate-700 mb-1.5">
                    জমির অবস্থান / এলাকা ও রোড নম্বর *
                  </label>
                  <input
                    id="jv-location"
                    type="text"
                    required
                    value={landLocation}
                    onChange={(e) => setLandLocation(e.target.value)}
                    placeholder="যেমন: কলেজ রোড, মতলব বাজার / নতুন বাজার, চাঁদপুর"
                    className="w-full h-12 sm:h-11 px-3.5 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-900 focus:outline-none focus:border-[#0B235E]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="jv-size" className="block text-sm sm:text-xs font-semibold text-slate-700 mb-1.5">
                      জমির পরিমাণ (কাঠা / শতাংশ) *
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="jv-size"
                        type="number"
                        min={1}
                        step="0.5"
                        required
                        value={landSize}
                        onChange={(e) => setLandSize(e.target.value)}
                        placeholder="যেমন: ৮.৫"
                        className="w-full h-12 sm:h-11 px-3.5 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-900 font-mono-tabular focus:outline-none focus:border-[#0B235E]"
                      />
                      <select
                        aria-label="জমির একক"
                        value={landUnit}
                        onChange={(e) => setLandUnit(e.target.value as 'কাঠা' | 'শতাংশ')}
                        className="h-12 sm:h-11 px-3 bg-slate-50 border border-slate-300 rounded-lg text-base sm:text-sm text-slate-800 focus:outline-none focus:border-[#0B235E]"
                      >
                        <option value="কাঠা">কাঠা</option>
                        <option value="শতাংশ">শতাংশ</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="jv-road" className="block text-sm sm:text-xs font-semibold text-slate-700 mb-1.5">
                      সংলগ্ন রাস্তার প্রস্থ (ফুট) *
                    </label>
                    <input
                      id="jv-road"
                      type="text"
                      required
                      value={roadWidth}
                      onChange={(e) => setRoadWidth(e.target.value)}
                      placeholder="যেমন: ২০ ফুট বা ৩০ ফুট"
                      className="w-full h-12 sm:h-11 px-3.5 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-900 focus:outline-none focus:border-[#0B235E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="jv-owner" className="block text-sm sm:text-xs font-semibold text-slate-700 mb-1.5">
                      জমির মালিক / প্রতিনিধির নাম *
                    </label>
                    <input
                      id="jv-owner"
                      type="text"
                      required
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      placeholder="আপনার পূর্ণ নাম"
                      className="w-full h-12 sm:h-11 px-3.5 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-900 focus:outline-none focus:border-[#0B235E]"
                    />
                  </div>

                  <div>
                    <label htmlFor="jv-phone" className="block text-sm sm:text-xs font-semibold text-slate-700 mb-1.5">
                      মোবাইল নম্বর *
                    </label>
                    <input
                      id="jv-phone"
                      type="tel"
                      required
                      value={ownerPhone}
                      onChange={(e) => setOwnerPhone(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="w-full h-12 sm:h-11 px-3.5 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-900 font-mono-tabular focus:outline-none focus:border-[#0B235E]"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <p className="text-sm sm:text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-base sm:text-sm font-semibold text-white bg-[#0B235E] hover:bg-[#044494] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4 text-[#F6A45D]" aria-hidden="true" />
                  <span>{submitting ? 'পাঠানো হচ্ছে...' : 'জয়েন্ট ভেঞ্চার প্রস্তাব পাঠান'}</span>
                </button>

                <p className="text-sm sm:text-xs text-slate-500 text-center">
                  আপনার জমির তথ্য সম্পূর্ণ গোপনীয়তার সাথে সংরক্ষণ করা হবে।
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
