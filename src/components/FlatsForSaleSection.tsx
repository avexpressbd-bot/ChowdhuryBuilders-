import React, { useEffect, useState } from 'react';
import {
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  Compass,
  Car,
  Tag,
  CheckCircle2,
  X,
  Send,
  RotateCcw,
  ExternalLink,
} from 'lucide-react';
import { FlatListing } from '../types';
import { ArchitecturalElevation, ArchitecturalFloorPlan } from './ArchitecturalVisuals';
import { getSafeMediaUrl, isPdfMediaUrl } from '../utils/media';

interface FlatsForSaleSectionProps {
  flats: FlatListing[];
  areas: string[];
}

export const FlatsForSaleSection: React.FC<FlatsForSaleSectionProps> = ({ flats, areas }) => {
  const [readinessFilter, setReadinessFilter] = useState<'All' | 'Ready' | 'Under Construction'>('All');
  const [areaFilter, setAreaFilter] = useState<string>('All');
  const [bedroomFilter, setBedroomFilter] = useState<string>('All');
  const [selectedFlat, setSelectedFlat] = useState<FlatListing | null>(null);

  // Booking modal state
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerNote, setBuyerNote] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setSubmitted(false);
    setFormError('');
    setBuyerNote('');
  }, [selectedFlat?.id]);

  useEffect(() => {
    if (!selectedFlat) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedFlat(null);
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [selectedFlat]);

  const filteredFlats = flats.filter((flat) => {
    const matchReadiness = readinessFilter === 'All' || flat.readiness === readinessFilter;
    const matchArea = areaFilter === 'All' || flat.areaKey === areaFilter;
    const matchBed =
      bedroomFilter === 'All' ||
      (bedroomFilter === '4+' ? flat.bedrooms >= 4 : flat.bedrooms === Number(bedroomFilter));
    return matchReadiness && matchArea && matchBed;
  });

  const hasFilter = readinessFilter !== 'All' || areaFilter !== 'All' || bedroomFilter !== 'All';

  const handleBookFlat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFlat) return;
    const cleanedPhone = buyerPhone.replace(/[\s-]/g, '');
    if (!buyerName.trim()) {
      setFormError('অনুগ্রহ করে আপনার নাম লিখুন।');
      return;
    }
    if (!/^(?:\+?88)?01[3-9]\d{8}$/.test(cleanedPhone)) {
      setFormError('সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।');
      return;
    }

    setFormError('');
    setSubmitting(true);
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'flat-sale',
          name: buyerName.trim(),
          phone: buyerPhone.trim(),
          projectOrTopic: `ফ্ল্যাট ফর সেল: ${selectedFlat.titleBn} (${selectedFlat.projectNameBn})`,
          message: buyerNote.trim() || `মূল্য: ${selectedFlat.priceText}, আয়তন: ${selectedFlat.sizeSqFt} বর্গফুট`,
          meta: {
            area: selectedFlat.areaKey,
            floor: selectedFlat.floorLabel,
            price: selectedFlat.priceText,
          },
        }),
      });
      setSubmitted(true);
    } catch {
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="flats-for-sale" className="bg-[#EFF6FF] border-b border-[#D3E4FA] py-12 sm:py-16 lg:py-24">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Filters */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-10">
          <div>
            <p className="text-sm sm:text-base font-semibold text-[#C24E14] mb-2">
              ফ্ল্যাট ফর সেল · Ready &amp; Ongoing Flats in Chandpur &amp; Matlab
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-[2.25rem] font-bold text-[#0B235E] leading-snug">
              বিক্রয়যোগ্য রেডি ও নির্মাণাধীন ফ্ল্যাটসমূহ
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
            <div
              className="inline-flex items-center p-1 bg-white rounded-lg border border-[#D3E4FA] overflow-x-auto no-scrollbar"
              role="tablist"
              aria-label="ফ্ল্যাটের অবস্থা"
            >
              {[
                { val: 'All', label: 'সব ফ্ল্যাট' },
                { val: 'Ready', label: 'রেডি ফ্ল্যাট' },
                { val: 'Under Construction', label: 'নির্মাণাধীন' },
              ].map((tab) => (
                <button
                  key={tab.val}
                  type="button"
                  role="tab"
                  aria-selected={readinessFilter === tab.val}
                  onClick={() =>
                    setReadinessFilter(tab.val as 'All' | 'Ready' | 'Under Construction')
                  }
                  className={`px-3.5 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    readinessFilter === tab.val
                      ? 'bg-[#0B235E] text-white'
                      : 'text-slate-700 hover:text-[#0B235E]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              aria-label="ফ্ল্যাট এলাকা"
              value={areaFilter}
              onChange={(e) => setAreaFilter(e.target.value)}
              className="h-11 px-3 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-800 focus:outline-none focus:border-[#0B235E]"
            >
              <option value="All">সব এলাকা</option>
              {areas.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>

            <select
              aria-label="বেডরুম সংখ্যা"
              value={bedroomFilter}
              onChange={(e) => setBedroomFilter(e.target.value)}
              className="h-11 px-3 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-800 focus:outline-none focus:border-[#0B235E]"
            >
              <option value="All">সব বেডরুম</option>
              <option value="2">২ বেডরুম</option>
              <option value="3">৩ বেডরুম</option>
              <option value="4+">৪+ বেডরুম / ডুপ্লেক্স</option>
            </select>

            {hasFilter && (
              <button
                type="button"
                onClick={() => {
                  setReadinessFilter('All');
                  setAreaFilter('All');
                  setBedroomFilter('All');
                }}
                className="inline-flex items-center justify-center gap-1.5 h-11 px-3.5 text-sm font-medium text-slate-700 bg-white border border-[#D3E4FA] rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>রিসেট</span>
              </button>
            )}
          </div>
        </div>

        {/* Flats Grid */}
        {filteredFlats.length === 0 ? (
          <div className="bg-white border border-[#D3E4FA] rounded-xl p-10 text-center">
            <h3 className="text-base font-bold text-[#0B235E] mb-2">
              নির্বাচিত ফিল্টারে কোনো ফ্ল্যাট পাওয়া যায়নি
            </h3>
            <p className="text-sm text-slate-600 mb-4">
              অন্য এলাকা অথবা বেডরুম সংখ্যা পরিবর্তন করে দেখুন।
            </p>
            <button
              type="button"
              onClick={() => {
                setReadinessFilter('All');
                setAreaFilter('All');
                setBedroomFilter('All');
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0B235E] rounded-lg cursor-pointer"
            >
              সব ফ্ল্যাট দেখুন
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {filteredFlats.map((flat) => {
              const isSold = flat.availability === 'Sold';
              const safeImage = getSafeMediaUrl(flat.imageUrl);
              return (
                <article
                  key={flat.id}
                  className="bg-white border border-[#D3E4FA] rounded-xl overflow-hidden flex flex-col sm:flex-row hover:border-[#0B235E]/40 transition-colors"
                >
                  {/* Visual Preview */}
                  <div className="sm:w-2/5 relative bg-slate-100 min-h-[200px]">
                    {safeImage ? (
                      <img
                        src={safeImage}
                        alt={flat.titleBn}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ArchitecturalElevation variant={flat.visualVariant} className="h-full" />
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-4 py-3 text-white">
                      <p className="text-xs sm:text-sm font-medium text-[#F6A45D]">{flat.floorLabel}</p>
                      <p className="text-xl font-bold font-mono-tabular">{flat.priceText}</p>
                      <p className="text-xs sm:text-sm text-slate-200 font-mono-tabular">
                        {flat.pricePerSqFtText}
                      </p>
                    </div>
                  </div>

                  {/* Listing Details */}
                  <div className="sm:w-3/5 p-5 sm:p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-sm font-semibold mb-1.5">
                        <span
                          className={
                            flat.readiness === 'Ready' ? 'text-emerald-800' : 'text-[#C24E14]'
                          }
                        >
                          {flat.readiness === 'Ready' ? 'রেডি টু মুভ-ইন' : 'নির্মাণাধীন'}
                        </span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span
                          className={
                            flat.availability === 'Available'
                              ? 'text-slate-700'
                              : flat.availability === 'Reserved'
                                ? 'text-amber-700'
                                : 'text-red-700'
                          }
                        >
                          {flat.availability === 'Available'
                            ? 'বিক্রয়ের জন্য উপলব্ধ'
                            : flat.availability === 'Reserved'
                              ? 'সাময়িক রিজার্ভড'
                              : 'বিক্রিত (Sold)'}
                        </span>
                      </div>

                      <h3 className="text-lg sm:text-xl font-bold text-[#0B235E] leading-snug mb-1.5">
                        {flat.titleBn}
                      </h3>
                      <p className="text-sm text-slate-600 inline-flex items-center gap-1 mb-3">
                        <MapPin className="w-4 h-4 text-[#C24E14] shrink-0" aria-hidden="true" />
                        <span>
                          {flat.projectNameBn} · {flat.areaKey}
                        </span>
                      </p>

                      {flat.offerText && (
                        <div className="mb-3 px-3 py-2 bg-[#FFF4EC] border border-[#F6A45D] rounded-md text-xs sm:text-sm font-semibold text-[#0B235E] flex items-center gap-1.5">
                          <Tag className="w-4 h-4 text-[#C24E14] shrink-0" aria-hidden="true" />
                          <span>{flat.offerText}</span>
                        </div>
                      )}

                      <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 py-3 border-y border-slate-100 text-sm mb-4">
                        <div>
                          <dt className="text-slate-500 text-xs sm:text-sm">আয়তন</dt>
                          <dd className="font-bold text-slate-900 font-mono-tabular">
                            {flat.sizeSqFt.toLocaleString()} ব.ফু.
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500 text-xs sm:text-sm">বেড / বাথ</dt>
                          <dd className="font-bold text-slate-900">
                            {flat.bedrooms} বেড · {flat.bathrooms} বাথ
                          </dd>
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                          <dt className="text-slate-500 text-xs sm:text-sm">ফেসিং</dt>
                          <dd className="font-bold text-slate-900">{flat.facing}</dd>
                        </div>
                      </dl>
                    </div>

                    <button
                      type="button"
                      disabled={isSold}
                      onClick={() => setSelectedFlat(flat)}
                      className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-base font-semibold rounded-lg transition-colors cursor-pointer ${
                        isSold
                          ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          : 'bg-[#0B235E] text-white hover:bg-[#044494]'
                      }`}
                    >
                      <Maximize2 className="w-4 h-4 text-[#F6A45D]" aria-hidden="true" />
                      <span>{isSold ? 'বিক্রয় সম্পন্ন' : 'বিস্তারিত ও ফ্ল্যাট বুকিং'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Flat Detail & Booking Modal */}
      {selectedFlat && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={selectedFlat.titleBn}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedFlat(null);
          }}
        >
          <div className="w-full max-w-4xl bg-white rounded-xl border border-[#D3E4FA] shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
            <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#D3E4FA]">
              <div>
                <p className="text-xs font-semibold text-[#C24E14]">
                  {selectedFlat.projectNameBn} · {selectedFlat.floorLabel} · {selectedFlat.areaKey}
                </p>
                <h3 className="text-xl font-bold text-[#0B235E]">{selectedFlat.titleBn}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFlat(null)}
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#D3E4FA] text-slate-600 hover:bg-slate-50 cursor-pointer"
                aria-label="বন্ধ করুন"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-7">
              <div className="lg:col-span-7 space-y-5">
                <div className="p-4 bg-[#EFF6FF] border border-[#D3E4FA] rounded-xl flex flex-wrap items-baseline justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500">নির্ধারিত মূল্য</p>
                    <p className="text-2xl font-bold text-[#0B235E] font-mono-tabular">
                      {selectedFlat.priceText}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">প্রতি বর্গফুট দর</p>
                    <p className="text-sm font-semibold text-slate-800 font-mono-tabular">
                      {selectedFlat.pricePerSqFtText}
                    </p>
                  </div>
                </div>

                {selectedFlat.offerText && (
                  <div className="p-3.5 bg-[#FFF4EC] border border-[#F6A45D] rounded-xl text-sm font-semibold text-[#0B235E] flex items-center gap-2">
                    <Tag className="w-4 h-4 text-[#C24E14] shrink-0" aria-hidden="true" />
                    <span>{selectedFlat.offerText}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 border border-[#D3E4FA] rounded-xl text-xs sm:text-sm">
                  <div className="flex items-center gap-2">
                    <BedDouble className="w-4 h-4 text-[#C24E14]" aria-hidden="true" />
                    <span>{selectedFlat.bedrooms} বেড · {selectedFlat.balconies} বারান্দা</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Bath className="w-4 h-4 text-[#C24E14]" aria-hidden="true" />
                    <span>{selectedFlat.bathrooms} বাথরুম</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-[#C24E14]" aria-hidden="true" />
                    <span>{selectedFlat.facing}</span>
                  </div>
                  <div className="flex items-center gap-2 col-span-2 sm:col-span-3">
                    <Car className="w-4 h-4 text-[#C24E14]" aria-hidden="true" />
                    <span>{selectedFlat.parking} · {selectedFlat.locationBn}</span>
                  </div>
                </div>

                <ul className="space-y-2">
                  {selectedFlat.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2 text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-[#C24E14] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                {getSafeMediaUrl(selectedFlat.videoUrl) && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold text-[#0B235E]">ফ্ল্যাট ভিডিও ট্যুর</p>
                    <video
                      src={getSafeMediaUrl(selectedFlat.videoUrl) || undefined}
                      poster={getSafeMediaUrl(selectedFlat.imageUrl) || undefined}
                      controls
                      playsInline
                      className="w-full rounded-xl border border-[#D3E4FA] bg-black aspect-video"
                    />
                  </div>
                )}

                {getSafeMediaUrl(selectedFlat.floorPlanUrl) ? (
                  <div className="space-y-2 border border-[#D3E4FA] rounded-xl p-4 bg-[#EFF6FF]">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#0B235E]">আপলোডকৃত ফ্লোর প্ল্যান</p>
                      <a
                        href={getSafeMediaUrl(selectedFlat.floorPlanUrl) || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#C24E14] hover:underline"
                      >
                        <span>পূর্ণ আকারে দেখুন</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                    {isPdfMediaUrl(selectedFlat.floorPlanUrl) ? (
                      <iframe
                        src={getSafeMediaUrl(selectedFlat.floorPlanUrl) || undefined}
                        title={`${selectedFlat.titleBn} ফ্লোর প্ল্যান`}
                        className="w-full h-[360px] rounded-lg border border-[#D3E4FA] bg-white"
                      />
                    ) : (
                      <img
                        src={getSafeMediaUrl(selectedFlat.floorPlanUrl) || undefined}
                        alt={`${selectedFlat.titleBn} ফ্লোর প্ল্যান`}
                        className="w-full max-h-[380px] object-contain rounded-lg border border-[#D3E4FA] bg-white"
                      />
                    )}
                  </div>
                ) : (
                  <ArchitecturalFloorPlan
                    projectName={`${selectedFlat.projectNameBn} (${selectedFlat.floorLabel})`}
                    sizeSqFt={selectedFlat.sizeSqFt}
                  />
                )}
              </div>

              {/* Direct Flat Booking Form */}
              <div className="lg:col-span-5">
                <div className="bg-[#EFF6FF] border border-[#D3E4FA] rounded-xl p-5">
                  <h4 className="text-base font-bold text-[#0B235E] mb-1">
                    এই ফ্ল্যাটটি বুকিং বা ভিজিট করুন
                  </h4>
                  <p className="text-xs text-slate-600 mb-4">
                    সরাসরি মালিক/কোম্পানির সাথে কথা বলে ফ্ল্যাট বুকিং নিশ্চিত করুন।
                  </p>

                  {submitted ? (
                    <div className="bg-white border border-emerald-200 rounded-xl p-5 text-center space-y-3">
                      <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" aria-hidden="true" />
                      <h5 className="text-base font-bold text-[#0B235E]">বুকিং অনুরোধ গৃহীত হয়েছে</h5>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        ধন্যবাদ <strong>{buyerName}</strong>। আমাদের মতলব/চাঁদপুর বিক্রয় প্রতিনিধি শীঘ্রই{' '}
                        <span className="font-mono-tabular">{buyerPhone}</span> নম্বরে যোগাযোগ করবেন।
                      </p>
                      <button
                        type="button"
                        onClick={() => setSelectedFlat(null)}
                        className="px-4 py-2 text-xs font-semibold text-white bg-[#0B235E] rounded-lg cursor-pointer"
                      >
                        সম্পন্ন করুন
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleBookFlat} className="space-y-3.5">
                      <div>
                        <label htmlFor="flat-name" className="block text-sm font-semibold text-slate-700 mb-1">
                          আপনার নাম *
                        </label>
                        <input
                          id="flat-name"
                          type="text"
                          required
                          value={buyerName}
                          onChange={(e) => setBuyerName(e.target.value)}
                          placeholder="পূর্ণ নাম লিখুন"
                          className="w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-base"
                        />
                      </div>
                      <div>
                        <label htmlFor="flat-phone" className="block text-sm font-semibold text-slate-700 mb-1">
                          মোবাইল নম্বর *
                        </label>
                        <input
                          id="flat-phone"
                          type="tel"
                          required
                          value={buyerPhone}
                          onChange={(e) => setBuyerPhone(e.target.value)}
                          placeholder="017XXXXXXXX"
                          className="w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-base font-mono-tabular"
                        />
                      </div>
                      <div>
                        <label htmlFor="flat-note" className="block text-sm font-semibold text-slate-700 mb-1">
                          জিজ্ঞাসা বা নোট (ঐচ্ছিক)
                        </label>
                        <textarea
                          id="flat-note"
                          rows={2}
                          value={buyerNote}
                          onChange={(e) => setBuyerNote(e.target.value)}
                          placeholder="কিস্তি, ব্যাংক লোন বা ভিজিটের সময় সম্পর্কে লিখুন..."
                          className="w-full p-3 bg-white border border-slate-300 rounded-lg text-base"
                        />
                      </div>

                      {formError && (
                        <p className="text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                          {formError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-3.5 text-base font-semibold text-white bg-[#0B235E] hover:bg-[#044494] disabled:opacity-60 rounded-lg cursor-pointer"
                      >
                        <Send className="w-4 h-4 text-[#F6A45D]" aria-hidden="true" />
                        <span>{submitting ? 'পাঠানো হচ্ছে...' : 'ফ্ল্যাট বুকিং অনুরোধ পাঠান'}</span>
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
