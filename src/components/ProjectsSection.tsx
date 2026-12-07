import React, { useState } from 'react';
import { ArrowUpRight, MapPin, RotateCcw, CheckCircle2, Clock, Sparkles, Tag, Play } from 'lucide-react';
import { Project, ProjectFilterState, ProjectStatus, ProjectType } from '../types';
import { ArchitecturalElevation } from './ArchitecturalVisuals';
import { getSafeMediaUrl } from '../utils/media';

interface ProjectsSectionProps {
  projects: Project[];
  areas: string[];
  filters: ProjectFilterState;
  onChangeFilters: (next: ProjectFilterState) => void;
  onSelectProject: (project: Project) => void;
}

const STATUS_TABS: { value: 'All' | ProjectStatus; label: string }[] = [
  { value: 'All', label: 'সব প্রজেক্ট' },
  { value: 'Ongoing', label: 'চলমান' },
  { value: 'Upcoming', label: 'আসন্ন' },
  { value: 'Completed', label: 'সম্পন্ন' },
];

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  projects,
  areas,
  filters,
  onChangeFilters,
  onSelectProject,
}) => {
  const [onlyOffers, setOnlyOffers] = useState(false);

  const filteredProjects = projects.filter((project) => {
    const matchStatus = filters.status === 'All' || project.status === filters.status;
    const matchType = filters.type === 'All' || project.type === filters.type;
    const matchArea = filters.area === 'All' || project.areaKey === filters.area;
    const matchOffer = !onlyOffers || Boolean(project.offer?.active);
    return matchStatus && matchType && matchArea && matchOffer;
  });

  const hasActiveFilter =
    filters.status !== 'All' || filters.type !== 'All' || filters.area !== 'All' || onlyOffers;

  const resetFilters = () => {
    onChangeFilters({ status: 'All', type: 'All', area: 'All' });
    setOnlyOffers(false);
  };

  const renderStatusIcon = (status: ProjectStatus) => {
    if (status === 'Completed') return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />;
    if (status === 'Ongoing') return <Clock className="w-3.5 h-3.5 text-[#C24E14]" aria-hidden="true" />;
    return <Sparkles className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />;
  };

  return (
    <section id="projects" className="bg-white border-b border-[#D3E4FA] py-12 sm:py-16 lg:py-24">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-10">
          <div>
            <p className="text-sm sm:text-base font-semibold text-[#C24E14] mb-2">
              প্রজেক্টসমূহ · Our Portfolio (চাঁদপুর ও মতলব)
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-[2.25rem] font-bold text-[#0B235E] leading-snug">
              আমাদের চলমান, আসন্ন ও সম্পন্ন প্রজেক্টসমূহ
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
            <div
              className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-[#D3E4FA] overflow-x-auto no-scrollbar"
              role="tablist"
              aria-label="প্রজেক্টের অবস্থা অনুযায়ী ফিল্টার"
            >
              {STATUS_TABS.map((tab) => {
                const active = filters.status === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onChangeFilters({ ...filters, status: tab.value })}
                    className={`px-3.5 py-2.5 text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#0B235E] text-white'
                        : 'text-slate-700 hover:text-[#0B235E]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setOnlyOffers((prev) => !prev)}
              className={`inline-flex items-center justify-center gap-1.5 h-11 px-4 text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                onlyOffers
                  ? 'bg-[#C24E14] text-white border-[#C24E14]'
                  : 'bg-white text-slate-700 border-slate-300 hover:border-[#C24E14]'
              }`}
            >
              <Tag className="w-4 h-4" aria-hidden="true" />
              <span>বিশেষ অফার</span>
            </button>

            <select
              aria-label="প্রজেক্টের ধরন ফিল্টার"
              value={filters.type}
              onChange={(e) =>
                onChangeFilters({ ...filters, type: e.target.value as 'All' | ProjectType })
              }
              className="h-11 px-3 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-800 focus:outline-none focus:border-[#0B235E]"
            >
              <option value="All">সব ধরন</option>
              <option value="Residential Apartment">আবাসিক অ্যাপার্টমেন্ট</option>
              <option value="Commercial">কমার্শিয়াল</option>
              <option value="Duplex & Land">ডুপ্লেক্স ও ল্যান্ড</option>
            </select>

            <select
              aria-label="এলাকা ফিল্টার"
              value={filters.area}
              onChange={(e) => onChangeFilters({ ...filters, area: e.target.value })}
              className="h-11 px-3 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-800 focus:outline-none focus:border-[#0B235E]"
            >
              <option value="All">সব এলাকা</option>
              {areas.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center justify-center gap-1.5 h-11 px-3.5 text-sm font-medium text-slate-700 hover:text-[#0B235E] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>রিসেট</span>
              </button>
            )}
          </div>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="bg-[#EFF6FF] border border-[#D3E4FA] rounded-xl p-12 text-center">
            <h3 className="text-lg font-bold text-[#0B235E] mb-2">
              নির্বাচিত ফিল্টারে কোনো প্রজেক্ট পাওয়া যায়নি
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              অন্য এলাকা অথবা প্রজেক্টের ধরন নির্বাচন করে দেখুন অথবা সকল প্রজেক্ট প্রদর্শন করুন।
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B235E] hover:bg-[#044494] rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>সব প্রজেক্ট দেখুন</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProjects.map((project) => {
              const safeImage = getSafeMediaUrl(project.imageUrl);
              const safeVideo = getSafeMediaUrl(project.videoUrl);
              return (
              <article
                key={project.id}
                className="group bg-white border border-[#D3E4FA] rounded-xl overflow-hidden flex flex-col hover:border-[#0B235E]/40 transition-colors duration-200"
              >
                <button
                  type="button"
                  onClick={() => onSelectProject(project)}
                  className="relative aspect-[16/10] bg-slate-100 overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0B235E]"
                  aria-label={`${project.nameBn} বিস্তারিত দেখুন`}
                >
                  {safeImage ? (
                    <img
                      src={safeImage}
                      alt={project.nameBn}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <ArchitecturalElevation
                      variant={project.visualVariant}
                      className="transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  )}
                  {safeVideo && (
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#081C4A]/85 text-white text-xs font-semibold">
                      <Play className="w-3.5 h-3.5 text-[#F6A45D] fill-[#F6A45D]" aria-hidden="true" />
                      <span>ভিডিও</span>
                    </span>
                  )}
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs sm:text-sm text-white font-medium">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#F6A45D]" aria-hidden="true" />
                      {project.areaKey}
                    </span>
                    <span className="font-mono-tabular">অগ্রগতি: {project.progressOverall}%</span>
                  </div>
                </button>

                <div className="p-5 sm:p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-600 mb-2">
                    <span className="inline-flex items-center gap-1 text-slate-900">
                      {renderStatusIcon(project.status)}
                      {project.statusBn}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span>{project.typeBn}</span>
                  </div>

                  <h3 className="text-xl font-bold text-[#0B235E] mb-1">
                    {project.nameBn}
                  </h3>
                  <p className="text-sm text-slate-600 mb-4">{project.locationBn}</p>

                  {/* Active Project Offer Strip */}
                  {project.offer?.active && (
                    <div className="mb-4 px-3.5 py-2.5 bg-[#FFF4EC] border border-[#F6A45D] rounded-lg">
                      <div className="flex items-center justify-between gap-2 text-sm font-bold text-[#0B235E]">
                        <span className="inline-flex items-center gap-1.5 text-[#C24E14]">
                          <Tag className="w-4 h-4" aria-hidden="true" />
                          {project.offer.titleBn || 'বিশেষ অফার'}
                        </span>
                        <span className="text-[#0B235E]">{project.offer.discountText}</span>
                      </div>
                      {project.offer.validUntil && (
                        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                          মেয়াদ: {project.offer.validUntil}
                        </p>
                      )}
                    </div>
                  )}

                  <dl className="grid grid-cols-2 gap-x-4 gap-y-3 py-4 border-y border-slate-100 text-sm mb-5">
                    <div>
                      <dt className="text-slate-500 text-xs sm:text-sm">জমির পরিমাণ</dt>
                      <dd className="font-semibold text-slate-900 text-sm sm:text-base mt-0.5">{project.landArea}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 text-xs sm:text-sm">ভবনের উচ্চতা</dt>
                      <dd className="font-semibold text-slate-900 text-sm sm:text-base mt-0.5 tabular-nums">
                        {project.buildingHeight}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 text-xs sm:text-sm">ফ্ল্যাটের আয়তন</dt>
                      <dd className="font-semibold text-slate-900 text-sm sm:text-base mt-0.5 tabular-nums">
                        {project.apartmentSizes}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 text-xs sm:text-sm">হস্তান্তর সময়</dt>
                      <dd className="font-semibold text-slate-900 text-sm sm:text-base mt-0.5">
                        {project.handoverTimeline}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-auto">
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-base font-semibold text-[#0B235E] bg-slate-50 hover:bg-[#0B235E] hover:text-white border border-[#D3E4FA] hover:border-[#0B235E] rounded-lg transition-colors duration-150 cursor-pointer"
                    >
                      <span>বিস্তারিত ও ফ্লোর প্ল্যান দেখুন</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
