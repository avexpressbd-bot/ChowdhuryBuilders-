import React, { useEffect, useState } from 'react';
import {
  X,
  Download,
  CheckCircle2,
  MapPin,
  Building2,
  BedDouble,
  Bath,
  Compass,
  Car,
  ShieldCheck,
  Send,
  Tag,
  ExternalLink,
} from 'lucide-react';
import { Project, SiteContent } from '../types';
import { ArchitecturalElevation, ArchitecturalFloorPlan } from './ArchitecturalVisuals';
import { getSafeMediaUrl, isPdfMediaUrl } from '../utils/media';

interface ProjectModalProps {
  project: Project | null;
  contact: SiteContent['contact'];
  onClose: () => void;
}

type ModalTab = 'overview' | 'floorplan' | 'specs' | 'progress';

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, contact, onClose }) => {
  const [activeTab, setActiveTab] = useState<ModalTab>('overview');
  const [selectedUnitIdx, setSelectedUnitIdx] = useState(0);
  const [brochureDownloaded, setBrochureDownloaded] = useState(false);

  const [visitorName, setVisitorName] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [visitorNote, setVisitorNote] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);

  useEffect(() => {
    setActiveTab('overview');
    setSelectedUnitIdx(0);
    setBrochureDownloaded(false);
    setFormSubmitted(false);
    setFormError('');
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [project, onClose]);

  if (!project) return null;

  const activeUnit = project.units[selectedUnitIdx] || project.units[0];
  const safeImageUrl = getSafeMediaUrl(project.imageUrl);
  const safeVideoUrl = getSafeMediaUrl(project.videoUrl);
  const safeFloorPlanUrl = getSafeMediaUrl(project.floorPlanUrl);
  const safeBrochureUrl = getSafeMediaUrl(project.brochureUrl);

  const handleDownloadBrochure = () => {
    if (safeBrochureUrl) {
      const link = document.createElement('a');
      link.href = safeBrochureUrl;
      link.download = `${project.id}-brochure${isPdfMediaUrl(safeBrochureUrl) ? '.pdf' : ''}`;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setBrochureDownloaded(true);
      return;
    }

    const content = [
      '============================================================',
      'চৌধুরী বিল্ডার্স (CHOWDHURY BUILDERS)',
      'বিশ্বস্ত নির্মাণ ও আধুনিক আবাসন · চাঁদপুর ও মতলব',
      '============================================================',
      `প্রজেক্টের নাম: ${project.nameBn} (${project.nameEn})`,
      `অবস্থান: ${project.locationBn}`,
      `অবস্থা: ${project.statusBn} · ধরন: ${project.typeBn}`,
      `জমির পরিমাণ: ${project.landArea}`,
      `ভবনের উচ্চতা: ${project.buildingHeight}`,
      `ফ্ল্যাটের আয়তন: ${project.apartmentSizes}`,
      `হস্তান্তর সময়: ${project.handoverTimeline}`,
      `অনুমোদন রেফারেন্স: ${project.approvalRef}`,
      project.offer?.active
        ? `\nচলমান অফার: ${project.offer.titleBn} — ${project.offer.discountText} (${project.offer.validUntil})\n${project.offer.description}`
        : '',
      '',
      'সংক্ষিপ্ত বিবরণ:',
      project.overview,
      '',
      'প্রধান বৈশিষ্ট্যসমূহ:',
      ...project.highlights.map((h, i) => `  ${i + 1}. ${h}`),
      '',
      'স্পেসিফিকেশন সারসংক্ষেপ:',
      ...project.specifications.map((s) => `  - ${s.categoryBn}: ${s.detail}`),
      '',
      `হেড অফিস: ${contact.headOfficeAddress}`,
      `শাখা অফিস: ${contact.branchOfficeAddress}`,
      `হটলাইন: ${contact.hotline} | ইমেইল: ${contact.email}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${project.id}-brochure.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setBrochureDownloaded(true);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = visitorPhone.replace(/[\s-]/g, '');
    if (!visitorName.trim()) {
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
          source: 'project-inquiry',
          name: visitorName.trim(),
          phone: visitorPhone.trim(),
          projectOrTopic: project.nameBn,
          message: visitorNote.trim(),
          meta: visitDate ? { visitDate } : undefined,
        }),
      });
      setFormSubmitted(true);
    } catch {
      setFormSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-5xl bg-white rounded-xl border border-[#D3E4FA] shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        <div className="flex items-start justify-between gap-4 px-5 sm:px-7 py-4 border-b border-[#D3E4FA] bg-white shrink-0">
          <div>
            <p className="text-sm sm:text-xs font-semibold text-[#C24E14]">
              {project.statusBn} · {project.typeBn} · {project.approvalRef}
            </p>
            <h2 id="project-modal-title" className="text-xl sm:text-2xl font-bold text-[#0B235E]">
              {project.nameBn}
            </h2>
            <p className="text-sm text-slate-600 inline-flex items-center gap-1 mt-0.5">
              <MapPin className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
              <span>{project.locationBn}</span>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadBrochure}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B235E] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{brochureDownloaded ? 'ব্রোশিওর ডাউনলোড হয়েছে' : 'ব্রোশিওর ডাউনলোড'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#D3E4FA] text-slate-600 hover:text-slate-900 hover:bg-slate-50 cursor-pointer"
              aria-label="প্রজেক্ট বিস্তারিত বন্ধ করুন"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto flex-1 p-4 sm:p-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-6">
              {project.offer?.active && (
                <div className="p-4 bg-[#FFF4EC] border border-[#F6A45D] rounded-xl">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <span className="inline-flex items-center gap-1.5 text-base sm:text-sm font-bold text-[#C24E14]">
                      <Tag className="w-4 h-4" aria-hidden="true" />
                      {project.offer.titleBn || 'বিশেষ অফার'}
                    </span>
                    <span className="text-base sm:text-sm font-bold text-[#0B235E]">
                      {project.offer.discountText}
                    </span>
                  </div>
                  {project.offer.description && (
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {project.offer.description}
                    </p>
                  )}
                  {project.offer.validUntil && (
                    <p className="text-sm sm:text-xs text-slate-500 mt-1.5">
                      অফারের মেয়াদ: {project.offer.validUntil}
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-[#D3E4FA] overflow-x-auto no-scrollbar">
                {[
                  { id: 'overview', label: 'সারসংক্ষেপ' },
                  { id: 'floorplan', label: 'ইউনিট ও ফ্লোর প্ল্যান' },
                  { id: 'specs', label: 'স্পেসিফিকেশন' },
                  { id: 'progress', label: 'নির্মাণ অগ্রগতি' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id as ModalTab)}
                    className={`px-3.5 py-2.5 sm:py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-white text-[#0B235E] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div className="aspect-[16/9] rounded-xl overflow-hidden border border-[#D3E4FA] bg-slate-100">
                    {safeImageUrl ? (
                      <img
                        src={safeImageUrl}
                        alt={project.nameBn}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ArchitecturalElevation variant={project.visualVariant} />
                    )}
                  </div>

                  {safeVideoUrl && (
                    <div className="space-y-2">
                      <p className="text-xs font-bold text-[#0B235E]">প্রজেক্ট ভিডিও ও সাইট ওয়াকথ্রু</p>
                      <video
                        src={safeVideoUrl}
                        poster={safeImageUrl || undefined}
                        controls
                        playsInline
                        className="w-full rounded-xl border border-[#D3E4FA] bg-black aspect-video"
                      />
                    </div>
                  )}

                  <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-[#EFF6FF] border border-[#D3E4FA] rounded-xl text-sm sm:text-xs">
                    <div>
                      <dt className="text-slate-500">জমির পরিমাণ</dt>
                      <dd className="font-bold text-slate-900 mt-1">{project.landArea}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">ভবনের উচ্চতা</dt>
                      <dd className="font-bold text-slate-900 mt-1 tabular-nums">{project.buildingHeight}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">আয়তন</dt>
                      <dd className="font-bold text-slate-900 mt-1 tabular-nums">{project.apartmentSizes}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">হস্তান্তর</dt>
                      <dd className="font-bold text-slate-900 mt-1">{project.handoverTimeline}</dd>
                    </div>
                  </dl>

                  <div>
                    <h3 className="text-lg sm:text-base font-bold text-[#0B235E] mb-2">আর্কিটেকচারাল পরিচিতি</h3>
                    <p className="text-base sm:text-sm text-slate-600 leading-relaxed">{project.overview}</p>
                  </div>

                  <div>
                    <h3 className="text-lg sm:text-base font-bold text-[#0B235E] mb-3">প্রধান বৈশিষ্ট্যসমূহ</h3>
                    <ul className="space-y-3 sm:space-y-2.5">
                      {project.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-base sm:text-sm text-slate-700">
                          <CheckCircle2 className="w-4 h-4 text-[#C24E14] shrink-0 mt-1 sm:mt-0.5" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {activeTab === 'floorplan' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap gap-2">
                    {project.units.map((unit, idx) => (
                      <button
                        key={unit.typeLabel}
                        type="button"
                        onClick={() => setSelectedUnitIdx(idx)}
                        className={`px-3.5 py-2.5 sm:py-2 text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                          selectedUnitIdx === idx
                            ? 'bg-[#0B235E] text-white border-[#0B235E]'
                            : 'bg-white text-slate-700 border-[#D3E4FA] hover:border-slate-300'
                        }`}
                      >
                        {unit.typeLabel} · {unit.sizeSqFt.toLocaleString()} বর্গফুট
                      </button>
                    ))}
                  </div>

                  {activeUnit && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 bg-[#EFF6FF] border border-[#D3E4FA] rounded-xl text-sm">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-[#C24E14] shrink-0" aria-hidden="true" />
                        <div>
                          <p className="text-xs text-slate-500">আয়তন</p>
                          <p className="font-semibold text-slate-900 tabular-nums">
                            {activeUnit.sizeSqFt.toLocaleString()} বর্গফুট
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <BedDouble className="w-4 h-4 text-[#C24E14] shrink-0" aria-hidden="true" />
                        <div>
                          <p className="text-xs text-slate-500">বেডরুম / বারান্দা</p>
                          <p className="font-semibold text-slate-900">
                            {activeUnit.bedrooms > 0 ? `${activeUnit.bedrooms} বেড` : 'ওপেন অফিস'} · {activeUnit.balconies} বারান্দা
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Bath className="w-4 h-4 text-[#C24E14] shrink-0" aria-hidden="true" />
                        <div>
                          <p className="text-xs text-slate-500">বাথরুম</p>
                          <p className="font-semibold text-slate-900">{activeUnit.bathrooms}টি</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Compass className="w-4 h-4 text-[#C24E14] shrink-0" aria-hidden="true" />
                        <div>
                          <p className="text-xs text-slate-500">ফেসিং</p>
                          <p className="font-semibold text-slate-900">{activeUnit.facing}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Car className="w-4 h-4 text-[#C24E14] shrink-0" aria-hidden="true" />
                        <div>
                          <p className="text-xs text-slate-500">পার্কিং</p>
                          <p className="font-semibold text-slate-900">{activeUnit.parking}</p>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">প্রাপ্যতা</p>
                        <p className="font-semibold text-emerald-800">{activeUnit.availability}</p>
                      </div>
                    </div>
                  )}

                  {safeFloorPlanUrl ? (
                    <div className="space-y-3 border border-[#D3E4FA] rounded-xl p-4 bg-[#EFF6FF]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs sm:text-sm font-bold text-[#0B235E]">
                          আপলোডকৃত ফ্লোর প্ল্যান ({project.nameBn})
                        </p>
                        <a
                          href={safeFloorPlanUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C24E14] hover:underline"
                        >
                          <span>পূর্ণ আকারে দেখুন / ডাউনলোড</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </div>
                      {isPdfMediaUrl(safeFloorPlanUrl) ? (
                        <iframe
                          src={safeFloorPlanUrl}
                          title={`${project.nameBn} ফ্লোর প্ল্যান`}
                          className="w-full h-[420px] rounded-lg border border-[#D3E4FA] bg-white"
                        />
                      ) : (
                        <img
                          src={safeFloorPlanUrl}
                          alt={`${project.nameBn} ফ্লোর প্ল্যান`}
                          className="w-full max-h-[460px] object-contain rounded-lg border border-[#D3E4FA] bg-white"
                        />
                      )}
                    </div>
                  ) : (
                    <ArchitecturalFloorPlan
                      projectName={`${project.nameBn} (${activeUnit?.typeLabel || ''})`}
                      sizeSqFt={activeUnit?.sizeSqFt || 1500}
                    />
                  )}
                </div>
              )}

              {activeTab === 'specs' && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500 pb-2">
                    <ShieldCheck className="w-4 h-4 text-[#C24E14]" aria-hidden="true" />
                    <span>স্ট্রাকচারাল, লিফট, জেনারেটর, অগ্নি-নিরাপত্তা ও সিকিউরিটি স্পেসিফিকেশন</span>
                  </div>
                  <div className="divide-y divide-[#D3E4FA] border border-[#D3E4FA] rounded-xl bg-white">
                    {project.specifications.map((spec) => (
                      <div key={spec.category} className="p-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4">
                        <div className="sm:col-span-4">
                          <p className="text-sm font-bold text-[#0B235E]">{spec.categoryBn}</p>
                          <p className="text-xs text-slate-400">{spec.category}</p>
                        </div>
                        <p className="sm:col-span-8 text-sm text-slate-700 leading-relaxed">
                          {spec.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'progress' && (
                <div className="space-y-5">
                  <div className="p-5 bg-[#EFF6FF] border border-[#D3E4FA] rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold text-[#0B235E]">সামগ্রিক নির্মাণ অগ্রগতি</span>
                      <span className="text-base font-bold text-[#0B235E] font-mono-tabular">
                        {project.progressOverall}%
                      </span>
                    </div>
                    <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0B235E] rounded-full transition-all duration-300"
                        style={{ width: `${project.progressOverall}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-500 mt-2">
                      নির্ধারিত হস্তান্তর: {project.handoverTimeline}
                    </p>
                  </div>

                  <div className="space-y-3">
                    {project.progressStages.map((stage) => (
                      <div key={stage.stage} className="p-4 border border-[#D3E4FA] rounded-xl bg-white">
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="text-sm font-semibold text-slate-900">{stage.stageBn}</span>
                          <span className="text-xs font-semibold font-mono-tabular text-[#0B235E]">
                            {stage.percentage}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-2">
                          <div
                            className={`h-full rounded-full ${
                              stage.status === 'completed'
                                ? 'bg-emerald-700'
                                : stage.status === 'active'
                                  ? 'bg-[#E06D2B]'
                                  : 'bg-slate-300'
                            }`}
                            style={{ width: `${stage.percentage}%` }}
                          />
                        </div>
                        <p className="text-xs text-slate-600">{stage.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleDownloadBrochure}
                className="sm:hidden w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-[#0B235E] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{brochureDownloaded ? 'ব্রোশিওর ডাউনলোড হয়েছে' : 'প্রজেক্ট ব্রোশিওর ডাউনলোড করুন'}</span>
              </button>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-[#EFF6FF] border border-[#D3E4FA] rounded-xl p-5 sm:p-6 sticky top-0">
                <h3 className="text-lg font-bold text-[#0B235E] mb-1">
                  সাইট ভিজিট বুক করুন / ইনকোয়ারি
                </h3>
                <p className="text-sm sm:text-xs text-slate-600 mb-5">
                  নির্বাচিত প্রজেক্ট: <strong className="text-slate-900">{project.nameBn}</strong>
                </p>

                {formSubmitted ? (
                  <div className="bg-white border border-emerald-200 rounded-xl p-5 text-center space-y-3">
                    <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" aria-hidden="true" />
                    <h4 className="text-base font-bold text-[#0B235E]">
                      আপনার অনুরোধ সফলভাবে গৃহীত হয়েছে
                    </h4>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      ধন্যবাদ <strong>{visitorName}</strong>। আমাদের মতলব/চাঁদপুর অফিস থেকে শীঘ্রই{' '}
                      <span className="font-mono-tabular">{visitorPhone}</span> নম্বরে যোগাযোগ করে{' '}
                      <strong>{project.nameBn}</strong> সাইট ভিজিটের সময় নিশ্চিত করা হবে।
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setFormSubmitted(false);
                        setVisitorName('');
                        setVisitorPhone('');
                        setVisitDate('');
                        setVisitorNote('');
                      }}
                      className="text-sm sm:text-xs font-semibold text-[#0B235E] underline cursor-pointer"
                    >
                      নতুন অনুরোধ পাঠান
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleBookingSubmit} className="space-y-4">
                    <div>
                      <label htmlFor="modal-project" className="block text-sm sm:text-xs font-semibold text-slate-700 mb-1">
                        আগ্রহী প্রজেক্ট
                      </label>
                      <input
                        id="modal-project"
                        type="text"
                        readOnly
                        value={project.nameBn}
                        className="w-full h-11 sm:h-10 px-3 bg-slate-100 border border-[#D3E4FA] rounded-lg text-base sm:text-sm font-medium text-slate-800"
                      />
                    </div>

                    <div>
                      <label htmlFor="modal-name" className="block text-sm sm:text-xs font-semibold text-slate-700 mb-1">
                        আপনার পূর্ণ নাম *
                      </label>
                      <input
                        id="modal-name"
                        type="text"
                        required
                        value={visitorName}
                        onChange={(e) => setVisitorName(e.target.value)}
                        placeholder="যেমন: মো. রাশেদুল ইসলাম"
                        className="w-full h-11 sm:h-10 px-3 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-900 focus:outline-none focus:border-[#0B235E]"
                      />
                    </div>

                    <div>
                      <label htmlFor="modal-phone" className="block text-sm sm:text-xs font-semibold text-slate-700 mb-1">
                        মোবাইল নম্বর *
                      </label>
                      <input
                        id="modal-phone"
                        type="tel"
                        required
                        value={visitorPhone}
                        onChange={(e) => setVisitorPhone(e.target.value)}
                        placeholder="017XXXXXXXX"
                        className="w-full h-11 sm:h-10 px-3 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-900 font-mono-tabular focus:outline-none focus:border-[#0B235E]"
                      />
                    </div>

                    <div>
                      <label htmlFor="modal-date" className="block text-sm sm:text-xs font-semibold text-slate-700 mb-1">
                        পছন্দের ভিজিট তারিখ (ঐচ্ছিক)
                      </label>
                      <input
                        id="modal-date"
                        type="date"
                        value={visitDate}
                        onChange={(e) => setVisitDate(e.target.value)}
                        className="w-full h-11 sm:h-10 px-3 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-900 focus:outline-none focus:border-[#0B235E]"
                      />
                    </div>

                    <div>
                      <label htmlFor="modal-note" className="block text-sm sm:text-xs font-semibold text-slate-700 mb-1">
                        পছন্দের ইউনিট বা প্রশ্ন
                      </label>
                      <textarea
                        id="modal-note"
                        rows={2}
                        value={visitorNote}
                        onChange={(e) => setVisitorNote(e.target.value)}
                        placeholder="ফ্ল্যাটের সাইজ, অফার বা মূল্য সম্পর্কে জানতে লিখুন..."
                        className="w-full p-3 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-900 focus:outline-none focus:border-[#0B235E]"
                      />
                    </div>

                    {formError && (
                      <p className="text-sm sm:text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                        {formError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-base sm:text-sm font-semibold text-white bg-[#0B235E] hover:bg-[#044494] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                    >
                      <Send className="w-4 h-4 text-[#F6A45D]" aria-hidden="true" />
                      <span>{submitting ? 'পাঠানো হচ্ছে...' : 'ভিজিট নিশ্চিত করুন'}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
