import React, { useEffect, useState } from 'react';
import {
  X,
  Save,
  Plus,
  Trash2,
  Building2,
  MapPin,
  LayoutTemplate,
  FileText,
  Calculator,
  Images,
  PhoneCall,
  Inbox,
  Lock,
  CheckCircle2,
  RotateCcw,
  Download,
  Tag,
  LogOut,
  Home,
  Megaphone,
} from 'lucide-react';
import {
  FlatListing,
  GalleryItem,
  LeadRecord,
  NewsItem,
  Project,
  ProjectStatus,
  ProjectType,
  ServiceItem,
  SiteContent,
  TestimonialItem,
} from '../types';
import { MediaUploadField } from './MediaUploadField';

interface AdminPanelProps {
  isOpen: boolean;
  content: SiteContent;
  onSaveContent: (next: SiteContent, token: string) => Promise<void>;
  onResetContent: (token: string) => Promise<void>;
  onClose: () => void;
}

type AdminSection =
  | 'projects'
  | 'flats'
  | 'news'
  | 'areas'
  | 'general'
  | 'about'
  | 'services-estimator'
  | 'jv-gallery'
  | 'contact-footer'
  | 'leads';

const NAV_ITEMS: { id: AdminSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'projects', label: 'প্রজেক্ট ও অফার', icon: Building2 },
  { id: 'flats', label: 'ফ্ল্যাট ফর সেল', icon: Home },
  { id: 'news', label: 'জরুরি নিউজ ও আপডেট', icon: Megaphone },
  { id: 'areas', label: 'এলাকা / এরিয়া', icon: MapPin },
  { id: 'general', label: 'ব্র্যান্ড ও হিরো', icon: LayoutTemplate },
  { id: 'about', label: 'আমাদের সম্পর্কে', icon: FileText },
  { id: 'services-estimator', label: 'সার্ভিস ও প্রাইস গাইড', icon: Calculator },
  { id: 'jv-gallery', label: 'JV, গ্যালারি ও মতামত', icon: Images },
  { id: 'contact-footer', label: 'অফিস, যোগাযোগ ও ফুটার', icon: PhoneCall },
  { id: 'leads', label: 'গ্রাহক ইনবক্স (Leads)', icon: Inbox },
];

export const AdminPanel: React.FC<AdminPanelProps> = ({
  isOpen,
  content,
  onSaveContent,
  onResetContent,
  onClose,
}) => {
  const [token, setToken] = useState<string>('');
  const [authStatus, setAuthStatus] = useState<{ configuredViaEnv: boolean; claimed: boolean } | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeSection, setActiveSection] = useState<AdminSection>('projects');
  const [draft, setDraft] = useState<SiteContent>(content);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(content.projects[0]?.id || '');
  const [newAreaName, setNewAreaName] = useState('');

  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(false);

  useEffect(() => {
    setDraft(structuredClone(content));
    if (content.projects.length > 0 && !content.projects.some((p) => p.id === selectedProjectId)) {
      setSelectedProjectId(content.projects[0].id);
    }
  }, [content, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((data: { configuredViaEnv: boolean; claimed: boolean }) => setAuthStatus(data))
      .catch(() => setAuthStatus({ configuredViaEnv: false, claimed: false }));
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const fetchLeads = async (activeToken: string) => {
    if (!activeToken) return;
    setLeadsLoading(true);
    try {
      const res = await fetch('/api/leads', {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (res.ok) {
        const data = (await res.json()) as { leads: LeadRecord[] };
        setLeads(data.leads || []);
      }
    } catch {
      // ignore network error
    } finally {
      setLeadsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && token && activeSection === 'leads') {
      fetchLeads(token);
    }
  }, [isOpen, token, activeSection]);

  if (!isOpen) return null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    const endpoint = authStatus && !authStatus.claimed ? '/api/admin/claim' : '/api/admin/login';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'প্রবেশ ব্যর্থ হয়েছে।');
        return;
      }
      setToken(data.token);
      setPasscodeInput('');
      setAuthStatus((prev) => (prev ? { ...prev, claimed: true } : { configuredViaEnv: false, claimed: true }));
    } catch {
      setAuthError('সার্ভারের সাথে সংযোগ করা যায়নি।');
    } finally {
      setAuthLoading(false);
    }
  };

  const handlePublishUpdates = async () => {
    setSaving(true);
    setSaveError(null);
    setSaveFeedback(null);
    try {
      await onSaveContent(draft, token);
      setSaveFeedback('সাইটের সকল পরিবর্তন সফলভাবে সেভ ও আপডেট হয়েছে!');
      setTimeout(() => setSaveFeedback(null), 4000);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'আপডেট সেভ করা যায়নি।');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefault = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      await onResetContent(token);
      setSaveFeedback('ডিফল্ট চাঁদপুর ও মতলব কনটেন্ট ফিরিয়ে আনা হয়েছে।');
      setTimeout(() => setSaveFeedback(null), 4000);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'রিসেট ব্যর্থ হয়েছে।');
    } finally {
      setSaving(false);
    }
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `chowdhury-builders-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // --- Project Helpers ---
  const selectedProject =
    draft.projects.find((p) => p.id === selectedProjectId) || draft.projects[0];

  const updateSelectedProject = (updater: (prev: Project) => Project) => {
    if (!selectedProject) return;
    setDraft((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === selectedProject.id ? updater(p) : p)),
    }));
  };

  const handleAddProject = () => {
    const id = `cb-proj-${Date.now()}`;
    const defaultArea = draft.areas[0] || 'মতলব দক্ষিণ (মতলব বাজার)';
    const newProject: Project = {
      id,
      nameBn: 'চৌধুরী নতুন প্রজেক্ট',
      nameEn: 'Chowdhury New Project',
      locationBn: `${defaultArea}, চাঁদপুর`,
      areaKey: defaultArea,
      status: 'Upcoming',
      statusBn: 'আসন্ন',
      type: 'Residential Apartment',
      typeBn: 'আবাসিক অ্যাপার্টমেন্ট',
      landArea: '৮ কাঠা',
      buildingHeight: 'G + ৭ তলা',
      floorsCount: 7,
      apartmentSizes: '১,৪০০ – ১,৮০০ বর্গফুট',
      handoverTimeline: 'ডিসেম্বর ২০২৮',
      approvalRef: 'POURO/2026/NEW',
      overview: 'আধুনিক স্থাপত্যশৈলী ও নিরাপদ স্ট্রাকচারে নির্মিতব্য নতুন আবাসিক প্রকল্প।',
      highlights: ['দক্ষিণমুখী খোলা প্লট ও পর্যাপ্ত আলো-বাতাস', 'লিফট, জেনারেটর ও ২৪/৭ সিসিটিভি'],
      offer: {
        active: true,
        titleBn: 'উদ্বোধনী বুকিং অফার',
        discountText: '৪% বিশেষ ছাড়',
        description: 'প্রাথমিক বুকিংয়ে বিশেষ ছাড় ও সহজ কিস্তি সুবিধা।',
        validUntil: 'সীমিত সময়ের জন্য',
      },
      units: [
        {
          typeLabel: 'টাইপ-এ (৩ বেড)',
          sizeSqFt: 1450,
          bedrooms: 3,
          bathrooms: 3,
          balconies: 2,
          facing: 'দক্ষিণমুখী',
          parking: '১টি গ্রাউন্ড পার্কিং',
          availability: 'বুকিং চলছে',
        },
      ],
      specifications: [
        { category: 'Structure', categoryBn: 'স্ট্রাকচার ও ফাউন্ডেশন', detail: 'BNBC-2020 অনুযায়ী আরসিসি ফ্রেম।' },
        { category: 'Tiles', categoryBn: 'টাইলস ও ফিনিশিং', detail: 'RAK / DBL প্রিমিয়াম টাইলস।' },
        { category: 'Lift', categoryBn: 'লিফট', detail: '৮-জন ধারণক্ষমতার প্যাসেঞ্জার লিফট।' },
      ],
      progressOverall: 10,
      progressStages: [
        { stage: 'Piling', stageBn: 'মাটি পরীক্ষা ও নকশা', percentage: 100, status: 'completed', note: 'সম্পন্ন' },
        { stage: 'Foundation', stageBn: 'পাইলিং ও ফাউন্ডেশন', percentage: 20, status: 'active', note: 'প্রক্রিয়াধীন' },
        { stage: 'Superstructure', stageBn: 'সুপারস্ট্রাকচার', percentage: 0, status: 'pending', note: 'পরিকল্পনাধীন' },
        { stage: 'Finishing', stageBn: 'ফিনিশিং', percentage: 0, status: 'pending', note: 'পরিকল্পনাধীন' },
        { stage: 'Handover', stageBn: 'হস্তান্তর', percentage: 0, status: 'pending', note: 'ডিসেম্বর ২০২৮' },
      ],
      visualVariant: 'matlab-crest',
      accentTone: '#0B235E',
    };
    setDraft((prev) => ({ ...prev, projects: [newProject, ...prev.projects] }));
    setSelectedProjectId(id);
  };

  const handleDeleteProject = (id: string) => {
    setDraft((prev) => {
      const remaining = prev.projects.filter((p) => p.id !== id);
      if (selectedProjectId === id && remaining.length > 0) {
        setSelectedProjectId(remaining[0].id);
      }
      return { ...prev, projects: remaining };
    });
  };

  // --- Area Helpers ---
  const handleAddArea = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newAreaName.trim();
    if (!trimmed || draft.areas.includes(trimmed)) return;
    setDraft((prev) => ({ ...prev, areas: [...prev.areas, trimmed] }));
    setNewAreaName('');
  };

  const handleRemoveArea = (areaToRemove: string) => {
    setDraft((prev) => ({
      ...prev,
      areas: prev.areas.filter((a) => a !== areaToRemove),
    }));
  };

  // --- Lead Helpers ---
  const handleLeadStatusChange = async (id: string, status: LeadRecord['status']) => {
    try {
      const res = await fetch(`/api/leads/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
      }
    } catch {
      // ignore
    }
  };

  const handleDeleteLead = async (id: string) => {
    try {
      const res = await fetch(`/api/leads/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setLeads((prev) => prev.filter((l) => l.id !== id));
      }
    } catch {
      // ignore
    }
  };

  const STATUS_BN_MAP: Record<ProjectStatus, string> = {
    Ongoing: 'চলমান',
    Upcoming: 'আসন্ন',
    Completed: 'সম্পন্ন',
  };

  const TYPE_BN_MAP: Record<ProjectType, string> = {
    'Residential Apartment': 'আবাসিক অ্যাপার্টমেন্ট',
    Commercial: 'কমার্শিয়াল',
    'Duplex & Land': 'ডুপ্লেক্স ও ল্যান্ড',
  };

  // Render Auth Gate if not logged in
  if (!token) {
    const needsSetup = authStatus && !authStatus.claimed && !authStatus.configuredViaEnv;
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4"
        role="dialog"
        aria-modal="true"
        aria-label="এডমিন প্যানেল প্রবেশ"
      >
        <div className="w-full max-w-md bg-white rounded-xl border border-[#D3E4FA] shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#D3E4FA] bg-[#0B235E] text-white">
            <div className="flex items-center gap-2.5">
              <Lock className="w-5 h-5 text-[#F6A45D]" aria-hidden="true" />
              <h2 className="text-base font-bold">
                {needsSetup ? 'এডমিন পাসকোড সেটআপ (প্রথমবার)' : 'চৌধুরী বিল্ডার্স — এডমিন লগইন'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
              aria-label="বন্ধ করুন"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="p-6 space-y-4">
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {needsSetup
                ? 'এই প্রথমবার আপনি এডমিন প্যানেল খুলছেন। আপনার সাইট নিরাপদ রাখতে কমপক্ষে ৬ অক্ষরের একটি নিজস্ব এডমিন পাসকোড সেট করুন।'
                : 'ওয়েবসাইটের প্রজেক্ট, অফার, এলাকা, অফিস তথ্য ও গ্রাহক ইনবক্স পরিচালনা করতে আপনার এডমিন পাসকোড দিন।'}
            </p>

            <div>
              <label htmlFor="admin-passcode" className="block text-xs font-semibold text-slate-700 mb-1.5">
                {needsSetup ? 'নতুন এডমিন পাসকোড (কমপক্ষে ৬ অক্ষর)' : 'এডমিন পাসকোড'}
              </label>
              <input
                id="admin-passcode"
                type="password"
                required
                minLength={needsSetup ? 6 : 1}
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="••••••••"
                autoFocus
                className="w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-[#0B235E]"
              />
            </div>

            {authError && (
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 text-sm font-semibold text-white bg-[#0B235E] hover:bg-[#044494] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {authLoading
                ? 'যাচাই করা হচ্ছে...'
                : needsSetup
                  ? 'পাসকোড সেট করে এডমিনে প্রবেশ করুন'
                  : 'এডমিন প্যানেলে প্রবেশ করুন'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#EFF6FF] flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="চৌধুরী বিল্ডার্স এডমিন প্যানেল"
    >
      {/* Top Admin Breadcrumb & Publish Action Bar */}
      <header className="h-16 bg-[#0B235E] text-white px-4 sm:px-6 flex items-center justify-between gap-4 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-base sm:text-lg font-bold truncate">চৌধুরী বিল্ডার্স — এডমিন সিএমএস</span>
          <span className="hidden md:inline text-xs text-slate-300">
            / {NAV_ITEMS.find((i) => i.id === activeSection)?.label}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={handleExportBackup}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 hover:text-white border border-white/20 rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>ব্যাকআপ</span>
          </button>

          <button
            type="button"
            onClick={handleResetDefault}
            disabled={saving}
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 hover:text-white border border-white/20 rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>ডিফল্ট রিসেট</span>
          </button>

          <button
            type="button"
            onClick={handlePublishUpdates}
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-[#0B235E] bg-[#F6A45D] hover:bg-[#eb9246] disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>{saving ? 'আপডেট হচ্ছে...' : 'সাইট আপডেট ও সেভ করুন'}</span>
          </button>

          <button
            type="button"
            onClick={() => setToken('')}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-white/20 text-slate-200 hover:text-white cursor-pointer"
            aria-label="লগআউট"
            title="লগআউট"
          >
            <LogOut className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">ওয়েবসাইটে ফিরুন</span>
          </button>
        </div>
      </header>

      {/* Feedback Banner */}
      {(saveFeedback || saveError) && (
        <div
          className={`px-6 py-2.5 text-xs sm:text-sm font-semibold flex items-center gap-2 shrink-0 ${
            saveError ? 'bg-red-50 text-red-800 border-b border-red-200' : 'bg-emerald-50 text-emerald-800 border-b border-emerald-200'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{saveError || saveFeedback}</span>
        </div>
      )}

      {/* Main Workspace: Sidebar + Content Viewport */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Sidebar Navigation */}
        <aside className="lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-[#D3E4FA] p-3 flex lg:flex-col gap-1 overflow-x-auto shrink-0">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0B235E] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Scrollable Editor Canvas */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-5xl mx-auto space-y-6">
            {/* 1. PROJECTS & OFFERS CMS */}
            {activeSection === 'projects' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#0B235E]">
                      প্রজেক্ট ও পোস্ট ম্যানেজমেন্ট ({draft.projects.length}টি)
                    </h3>
                    <p className="text-xs text-slate-600">
                      নতুন প্রজেক্ট যোগ করুন, তথ্য এডিট করুন এবং প্রতিটি পোস্টে অফার চালু বা বন্ধ করুন।
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddProject}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B235E] hover:bg-[#044494] rounded-lg cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-[#F6A45D]" aria-hidden="true" />
                    <span>নতুন প্রজেক্ট / পোস্ট যোগ করুন</span>
                  </button>
                </div>

                {/* Project Selector Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {draft.projects.map((proj) => {
                    const isSel = proj.id === selectedProject?.id;
                    return (
                      <div
                        key={proj.id}
                        className={`p-3.5 rounded-xl border transition-colors flex items-start justify-between gap-2 ${
                          isSel
                            ? 'bg-white border-[#0B235E] ring-1 ring-[#0B235E]'
                            : 'bg-white border-[#D3E4FA] hover:border-slate-300'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedProjectId(proj.id)}
                          className="text-left flex-1 min-w-0 cursor-pointer"
                        >
                          <p className="text-sm font-bold text-[#0B235E] truncate">{proj.nameBn}</p>
                          <p className="text-xs text-slate-500 truncate">
                            {proj.statusBn} · {proj.areaKey}
                          </p>
                          {proj.offer?.active && (
                            <p className="text-[11px] font-semibold text-[#C24E14] mt-1 inline-flex items-center gap-1">
                              <Tag className="w-3 h-3" aria-hidden="true" />
                              অফার চালু: {proj.offer.discountText}
                            </p>
                          )}
                        </button>
                        {draft.projects.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleDeleteProject(proj.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded-md cursor-pointer"
                            aria-label={`${proj.nameBn} মুছুন`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Selected Project Editor */}
                {selectedProject && (
                  <div className="bg-white border border-[#D3E4FA] rounded-xl p-6 space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#D3E4FA]">
                      <h4 className="text-base font-bold text-[#0B235E]">
                        এডিট করছেন: {selectedProject.nameBn}
                      </h4>
                      <span className="text-xs text-slate-500 font-mono-tabular">
                        ID: {selectedProject.id}
                      </span>
                    </div>

                    {/* Basic Fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          প্রজেক্টের নাম (বাংলা)
                        </label>
                        <input
                          type="text"
                          value={selectedProject.nameBn}
                          onChange={(e) =>
                            updateSelectedProject((p) => ({ ...p, nameBn: e.target.value }))
                          }
                          className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Project Name (English)
                        </label>
                        <input
                          type="text"
                          value={selectedProject.nameEn}
                          onChange={(e) =>
                            updateSelectedProject((p) => ({ ...p, nameEn: e.target.value }))
                          }
                          className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          এলাকা নির্বাচন (Area)
                        </label>
                        <select
                          value={selectedProject.areaKey}
                          onChange={(e) =>
                            updateSelectedProject((p) => ({ ...p, areaKey: e.target.value }))
                          }
                          className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm bg-white"
                        >
                          {draft.areas.map((a) => (
                            <option key={a} value={a}>
                              {a}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          পূর্ণ ঠিকানা (Location)
                        </label>
                        <input
                          type="text"
                          value={selectedProject.locationBn}
                          onChange={(e) =>
                            updateSelectedProject((p) => ({ ...p, locationBn: e.target.value }))
                          }
                          className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          অবস্থা (Status)
                        </label>
                        <select
                          value={selectedProject.status}
                          onChange={(e) => {
                            const status = e.target.value as ProjectStatus;
                            updateSelectedProject((p) => ({
                              ...p,
                              status,
                              statusBn: STATUS_BN_MAP[status],
                            }));
                          }}
                          className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm bg-white"
                        >
                          <option value="Ongoing">চলমান (Ongoing)</option>
                          <option value="Upcoming">আসন্ন (Upcoming)</option>
                          <option value="Completed">সম্পন্ন (Completed)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          ধরন (Type)
                        </label>
                        <select
                          value={selectedProject.type}
                          onChange={(e) => {
                            const type = e.target.value as ProjectType;
                            updateSelectedProject((p) => ({
                              ...p,
                              type,
                              typeBn: TYPE_BN_MAP[type],
                            }));
                          }}
                          className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm bg-white"
                        >
                          <option value="Residential Apartment">আবাসিক অ্যাপার্টমেন্ট</option>
                          <option value="Commercial">কমার্শিয়াল</option>
                          <option value="Duplex & Land">ডুপ্লেক্স ও ল্যান্ড</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          জমির পরিমাণ
                        </label>
                        <input
                          type="text"
                          value={selectedProject.landArea}
                          onChange={(e) =>
                            updateSelectedProject((p) => ({ ...p, landArea: e.target.value }))
                          }
                          className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          ভবনের উচ্চতা
                        </label>
                        <input
                          type="text"
                          value={selectedProject.buildingHeight}
                          onChange={(e) =>
                            updateSelectedProject((p) => ({ ...p, buildingHeight: e.target.value }))
                          }
                          className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          ফ্ল্যাটের আয়তন
                        </label>
                        <input
                          type="text"
                          value={selectedProject.apartmentSizes}
                          onChange={(e) =>
                            updateSelectedProject((p) => ({ ...p, apartmentSizes: e.target.value }))
                          }
                          className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          হস্তান্তর সময় ও অগ্রগতি (%)
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={selectedProject.handoverTimeline}
                            onChange={(e) =>
                              updateSelectedProject((p) => ({
                                ...p,
                                handoverTimeline: e.target.value,
                              }))
                            }
                            className="flex-1 h-10 px-3 border border-slate-300 rounded-lg text-sm"
                          />
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={selectedProject.progressOverall}
                            onChange={(e) =>
                              updateSelectedProject((p) => ({
                                ...p,
                                progressOverall: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                              }))
                            }
                            className="w-20 h-10 px-2 border border-slate-300 rounded-lg text-sm font-mono-tabular text-right"
                            title="নির্মাণ অগ্রগতি %"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Overview & Highlights */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        প্রজেক্টের বিস্তারিত বিবরণ
                      </label>
                      <textarea
                        rows={3}
                        value={selectedProject.overview}
                        onChange={(e) =>
                          updateSelectedProject((p) => ({ ...p, overview: e.target.value }))
                        }
                        className="w-full p-3 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        প্রধান বৈশিষ্ট্যসমূহ (প্রতি লাইনে একটি করে লিখুন)
                      </label>
                      <textarea
                        rows={3}
                        value={selectedProject.highlights.join('\n')}
                        onChange={(e) =>
                          updateSelectedProject((p) => ({
                            ...p,
                            highlights: e.target.value
                              .split('\n')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          }))
                        }
                        className="w-full p-3 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>

                    {/* MEDIA & PLAN UPLOAD FOR THIS PROJECT */}
                    <div className="p-5 bg-white border border-[#D3E4FA] rounded-xl space-y-4">
                      <div>
                        <h5 className="text-sm font-bold text-[#0B235E]">
                          প্রজেক্টের ছবি, ভিডিও, ফ্লোর প্ল্যান ও ব্রোশিওর আপলোড (কম্পিউটার থেকে)
                        </h5>
                        <p className="text-xs text-slate-500 mt-0.5">
                          নিজের কম্পিউটার থেকে সরাসরি ফাইল আপলোড করুন। আপলোড না করলে ডিফল্ট আর্কিটেকচারাল ডিজাইন দেখাবে।
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <MediaUploadField
                          label="প্রজেক্টের ছবি (Elevation Photo)"
                          helperText="JPG, PNG বা WebP (সর্বোচ্চ ১৫ MB)"
                          kind="image"
                          value={selectedProject.imageUrl}
                          token={token}
                          onChange={(url) =>
                            updateSelectedProject((p) => ({ ...p, imageUrl: url || undefined }))
                          }
                        />
                        <MediaUploadField
                          label="প্রজেক্ট ভিডিও (Walkthrough Video)"
                          helperText="MP4, WebM বা MOV (সর্বোচ্চ ৪০ MB)"
                          kind="video"
                          value={selectedProject.videoUrl}
                          token={token}
                          onChange={(url) =>
                            updateSelectedProject((p) => ({ ...p, videoUrl: url || undefined }))
                          }
                        />
                        <MediaUploadField
                          label="ফ্লোর প্ল্যান (ছবি বা PDF)"
                          helperText="JPG, PNG, WebP অথবা PDF ফাইল"
                          kind="plan"
                          value={selectedProject.floorPlanUrl}
                          token={token}
                          onChange={(url) =>
                            updateSelectedProject((p) => ({ ...p, floorPlanUrl: url || undefined }))
                          }
                        />
                        <MediaUploadField
                          label="প্রজেক্ট ব্রোশিওর (PDF বা ছবি)"
                          helperText="কাস্টমার ডাউনলোড বাটনে ক্লিক করলে এই ফাইল নামবে"
                          kind="plan"
                          value={selectedProject.brochureUrl}
                          token={token}
                          onChange={(url) =>
                            updateSelectedProject((p) => ({ ...p, brochureUrl: url || undefined }))
                          }
                        />
                      </div>
                    </div>

                    {/* OFFER SYSTEM EDITOR FOR THIS PROJECT */}
                    <div className="p-5 bg-[#FFF4EC] border border-[#F6A45D] rounded-xl space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Tag className="w-4 h-4 text-[#C24E14]" aria-hidden="true" />
                          <h5 className="text-sm font-bold text-[#0B235E]">
                            এই পোস্ট/প্রজেক্টের অফার সিস্টেম (Offer Settings)
                          </h5>
                        </div>
                        <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0B235E] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(selectedProject.offer?.active)}
                            onChange={(e) =>
                              updateSelectedProject((p) => ({
                                ...p,
                                offer: {
                                  active: e.target.checked,
                                  titleBn: p.offer?.titleBn || 'বিশেষ বুকিং অফার',
                                  discountText: p.offer?.discountText || '৫% বিশেষ ছাড়',
                                  description: p.offer?.description || '',
                                  validUntil: p.offer?.validUntil || 'সীমিত সময়ের জন্য',
                                },
                              }))
                            }
                            className="w-4 h-4 accent-[#0B235E]"
                          />
                          <span>অফার চালু করুন</span>
                        </label>
                      </div>

                      {selectedProject.offer?.active && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              অফারের শিরোনাম
                            </label>
                            <input
                              type="text"
                              value={selectedProject.offer.titleBn}
                              onChange={(e) =>
                                updateSelectedProject((p) => ({
                                  ...p,
                                  offer: { ...p.offer!, titleBn: e.target.value },
                                }))
                              }
                              placeholder="যেমন: প্রারম্ভিক বুকিং অফার"
                              className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              ছাড় / অফার ব্যাজ টেক্সট
                            </label>
                            <input
                              type="text"
                              value={selectedProject.offer.discountText}
                              onChange={(e) =>
                                updateSelectedProject((p) => ({
                                  ...p,
                                  offer: { ...p.offer!, discountText: e.target.value },
                                }))
                              }
                              placeholder="যেমন: ৫% ছাড় অথবা ফ্রি পার্কিং"
                              className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              অফারের মেয়াদ
                            </label>
                            <input
                              type="text"
                              value={selectedProject.offer.validUntil}
                              onChange={(e) =>
                                updateSelectedProject((p) => ({
                                  ...p,
                                  offer: { ...p.offer!, validUntil: e.target.value },
                                }))
                              }
                              placeholder="যেমন: ৩১ ডিসেম্বর ২০২৬ পর্যন্ত"
                              className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              অফার বিবরণ
                            </label>
                            <input
                              type="text"
                              value={selectedProject.offer.description}
                              onChange={(e) =>
                                updateSelectedProject((p) => ({
                                  ...p,
                                  offer: { ...p.offer!, description: e.target.value },
                                }))
                              }
                              placeholder="অফারের বিস্তারিত শর্ত..."
                              className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* FLATS FOR SALE CMS */}
            {activeSection === 'flats' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#0B235E]">
                      ফ্ল্যাট ফর সেল ম্যানেজমেন্ট ({draft.flatsForSale.length}টি)
                    </h3>
                    <p className="text-xs text-slate-600">
                      নতুন বিক্রয়যোগ্য ফ্ল্যাট যোগ করুন, মূল্য, সাইজ, অবস্থা (রেডি/নির্মাণাধীন) এবং অফার এডিট করুন।
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const defaultArea = draft.areas[0] || 'মতলব দক্ষিণ (মতলব বাজার)';
                      const newFlat: FlatListing = {
                        id: `flat-${Date.now()}`,
                        titleBn: '৩ বেডরুম আধুনিক ফ্ল্যাট (৩য় তলা)',
                        projectNameBn: draft.projects[0]?.nameBn || 'মতলব এন এ এম টাওয়ার',
                        areaKey: defaultArea,
                        locationBn: `${defaultArea}, চাঁদপুর`,
                        floorLabel: '৩য় তলা (2A)',
                        sizeSqFt: 1450,
                        bedrooms: 3,
                        bathrooms: 3,
                        balconies: 2,
                        facing: 'দক্ষিণমুখী',
                        parking: '১টি গ্রাউন্ড পার্কিং',
                        priceText: '৳ ৬৫.০০ লক্ষ',
                        pricePerSqFtText: '৳ ৪,৪৮০ / বর্গফুট',
                        readiness: 'Under Construction',
                        availability: 'Available',
                        offerText: 'সীমিত সময়ের বুকিং ছাড়',
                        highlights: ['প্রশস্ত লিভিং ও ডাইনিং', 'লিফট, জেনারেটর ও ২৪/৭ সিসিটিভি'],
                        visualVariant: 'matlab-crest',
                      };
                      setDraft((p) => ({ ...p, flatsForSale: [newFlat, ...p.flatsForSale] }));
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B235E] hover:bg-[#044494] rounded-lg cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-[#F6A45D]" aria-hidden="true" />
                    <span>নতুন ফ্ল্যাট যোগ করুন</span>
                  </button>
                </div>

                {draft.flatsForSale.map((flat, idx) => (
                  <div key={flat.id} className="bg-white border border-[#D3E4FA] rounded-xl p-5 space-y-4">
                    <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
                      <span className="text-sm font-bold text-[#0B235E]">
                        #{idx + 1} · {flat.titleBn}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((p) => ({
                            ...p,
                            flatsForSale: p.flatsForSale.filter((f) => f.id !== flat.id),
                          }))
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>মুছুন</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1">ফ্ল্যাটের শিরোনাম</label>
                        <input
                          type="text"
                          value={flat.titleBn}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              flatsForSale: p.flatsForSale.map((f) =>
                                f.id === flat.id ? { ...f, titleBn: e.target.value } : f,
                              ),
                            }))
                          }
                          className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">প্রজেক্টের নাম</label>
                        <input
                          type="text"
                          value={flat.projectNameBn}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              flatsForSale: p.flatsForSale.map((f) =>
                                f.id === flat.id ? { ...f, projectNameBn: e.target.value } : f,
                              ),
                            }))
                          }
                          className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">এলাকা</label>
                        <select
                          value={flat.areaKey}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              flatsForSale: p.flatsForSale.map((f) =>
                                f.id === flat.id ? { ...f, areaKey: e.target.value } : f,
                              ),
                            }))
                          }
                          className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm bg-white"
                        >
                          {draft.areas.map((a) => (
                            <option key={a} value={a}>
                              {a}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">তলা / ইউনিট</label>
                        <input
                          type="text"
                          value={flat.floorLabel}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              flatsForSale: p.flatsForSale.map((f) =>
                                f.id === flat.id ? { ...f, floorLabel: e.target.value } : f,
                              ),
                            }))
                          }
                          className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">আয়তন (বর্গফুট)</label>
                        <input
                          type="number"
                          value={flat.sizeSqFt}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              flatsForSale: p.flatsForSale.map((f) =>
                                f.id === flat.id ? { ...f, sizeSqFt: Number(e.target.value) || 0 } : f,
                              ),
                            }))
                          }
                          className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm font-mono-tabular"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">মোট মূল্য</label>
                        <input
                          type="text"
                          value={flat.priceText}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              flatsForSale: p.flatsForSale.map((f) =>
                                f.id === flat.id ? { ...f, priceText: e.target.value } : f,
                              ),
                            }))
                          }
                          className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">প্রতি বর্গফুট দর</label>
                        <input
                          type="text"
                          value={flat.pricePerSqFtText}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              flatsForSale: p.flatsForSale.map((f) =>
                                f.id === flat.id ? { ...f, pricePerSqFtText: e.target.value } : f,
                              ),
                            }))
                          }
                          className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">বেডরুম / বাথরুম</label>
                        <div className="flex gap-2">
                          <input
                            type="number"
                            value={flat.bedrooms}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                flatsForSale: p.flatsForSale.map((f) =>
                                  f.id === flat.id ? { ...f, bedrooms: Number(e.target.value) || 1 } : f,
                                ),
                              }))
                            }
                            className="w-1/2 h-10 px-2 border border-slate-300 rounded-lg text-sm font-mono-tabular"
                            title="বেডরুম"
                          />
                          <input
                            type="number"
                            value={flat.bathrooms}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                flatsForSale: p.flatsForSale.map((f) =>
                                  f.id === flat.id ? { ...f, bathrooms: Number(e.target.value) || 1 } : f,
                                ),
                              }))
                            }
                            className="w-1/2 h-10 px-2 border border-slate-300 rounded-lg text-sm font-mono-tabular"
                            title="বাথরুম"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">প্রস্তুতি (Readiness)</label>
                        <select
                          value={flat.readiness}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              flatsForSale: p.flatsForSale.map((f) =>
                                f.id === flat.id
                                  ? { ...f, readiness: e.target.value as FlatListing['readiness'] }
                                  : f,
                              ),
                            }))
                          }
                          className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm bg-white"
                        >
                          <option value="Ready">রেডি টু মুভ-ইন (Ready)</option>
                          <option value="Under Construction">নির্মাণাধীন (Under Construction)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">প্রাপ্যতা (Status)</label>
                        <select
                          value={flat.availability}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              flatsForSale: p.flatsForSale.map((f) =>
                                f.id === flat.id
                                  ? { ...f, availability: e.target.value as FlatListing['availability'] }
                                  : f,
                              ),
                            }))
                          }
                          className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm bg-white"
                        >
                          <option value="Available">বিক্রয়ের জন্য উপলব্ধ (Available)</option>
                          <option value="Reserved">রিজার্ভড (Reserved)</option>
                          <option value="Sold">বিক্রিত (Sold)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">অফার টেক্সট (ঐচ্ছিক)</label>
                        <input
                          type="text"
                          value={flat.offerText || ''}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              flatsForSale: p.flatsForSale.map((f) =>
                                f.id === flat.id ? { ...f, offerText: e.target.value } : f,
                              ),
                            }))
                          }
                          placeholder="যেমন: ৫% বুকিং ছাড়"
                          className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-3">
                      <MediaUploadField
                        label="ফ্ল্যাটের ছবি"
                        helperText="JPG, PNG বা WebP"
                        kind="image"
                        value={flat.imageUrl}
                        token={token}
                        onChange={(url) =>
                          setDraft((p) => ({
                            ...p,
                            flatsForSale: p.flatsForSale.map((f) =>
                              f.id === flat.id ? { ...f, imageUrl: url || undefined } : f,
                            ),
                          }))
                        }
                      />
                      <MediaUploadField
                        label="ফ্ল্যাটের ভিডিও"
                        helperText="MP4 / WebM (সর্বোচ্চ ৪০ MB)"
                        kind="video"
                        value={flat.videoUrl}
                        token={token}
                        onChange={(url) =>
                          setDraft((p) => ({
                            ...p,
                            flatsForSale: p.flatsForSale.map((f) =>
                              f.id === flat.id ? { ...f, videoUrl: url || undefined } : f,
                            ),
                          }))
                        }
                      />
                      <MediaUploadField
                        label="ফ্ল্যাটের ফ্লোর প্ল্যান (ছবি/PDF)"
                        helperText="JPG, PNG বা PDF"
                        kind="plan"
                        value={flat.floorPlanUrl}
                        token={token}
                        onChange={(url) =>
                          setDraft((p) => ({
                            ...p,
                            flatsForSale: p.flatsForSale.map((f) =>
                              f.id === flat.id ? { ...f, floorPlanUrl: url || undefined } : f,
                            ),
                          }))
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* URGENT NEWS & UPDATES CMS */}
            {activeSection === 'news' && (
              <div className="space-y-6">
                <div className="bg-white border border-[#D3E4FA] rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#0B235E]">উপরের জরুরি নিউজ ও আপডেট বার</h3>
                    <p className="text-xs text-slate-600">
                      ওয়েবসাইটের একদম উপরে জরুরি আপডেট, অফার বা নোটিশ কাস্টমারদের দেখাতে এখান থেকে নিয়ন্ত্রণ করুন।
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <label className="inline-flex items-center gap-2 text-sm font-bold text-[#0B235E] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draft.newsBarEnabled}
                        onChange={(e) =>
                          setDraft((p) => ({ ...p, newsBarEnabled: e.target.checked }))
                        }
                        className="w-4 h-4 accent-[#0B235E]"
                      />
                      <span>নিউজ বার চালু রাখুন</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        const newItem: NewsItem = {
                          id: `news-${Date.now()}`,
                          titleBn: 'জরুরি ঘোষণা: মতলব ও চাঁদপুর অফিসে নতুন বুকিং শুরু হয়েছে।',
                          detailsBn: 'বিস্তারিত তথ্যের জন্য আমাদের মতলব বা চাঁদপুর অফিসে যোগাযোগ করুন।',
                          dateBn: 'নতুন আপডেট',
                          urgent: true,
                          active: true,
                          linkHref: '#flats-for-sale',
                          linkLabel: 'ফ্ল্যাট দেখুন',
                        };
                        setDraft((p) => ({ ...p, newsItems: [newItem, ...p.newsItems] }));
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0B235E] hover:bg-[#044494] rounded-lg cursor-pointer"
                    >
                      <Plus className="w-4 h-4 text-[#F6A45D]" aria-hidden="true" />
                      <span>নতুন নিউজ যোগ করুন</span>
                    </button>
                  </div>
                </div>

                {draft.newsItems.map((item, idx) => (
                  <div key={item.id} className="bg-white border border-[#D3E4FA] rounded-xl p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                      <span className="text-xs font-bold text-[#C24E14]">নিউজ #{idx + 1}</span>
                      <div className="flex items-center gap-4">
                        <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={item.urgent}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                newsItems: p.newsItems.map((n) =>
                                  n.id === item.id ? { ...n, urgent: e.target.checked } : n,
                                ),
                              }))
                            }
                            className="w-4 h-4 accent-[#0B235E]"
                          />
                          <span>জরুরি চিহ্ন</span>
                        </label>
                        <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={item.active}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                newsItems: p.newsItems.map((n) =>
                                  n.id === item.id ? { ...n, active: e.target.checked } : n,
                                ),
                              }))
                            }
                            className="w-4 h-4 accent-[#0B235E]"
                          />
                          <span>প্রকাশিত (Active)</span>
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((p) => ({
                              ...p,
                              newsItems: p.newsItems.filter((n) => n.id !== item.id),
                            }))
                          }
                          className="text-red-600 hover:underline text-xs font-semibold cursor-pointer"
                        >
                          মুছুন
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          সংক্ষিপ্ত শিরোনাম (উপরের বারে দেখাবে)
                        </label>
                        <input
                          type="text"
                          value={item.titleBn}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              newsItems: p.newsItems.map((n) =>
                                n.id === item.id ? { ...n, titleBn: e.target.value } : n,
                              ),
                            }))
                          }
                          className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">তারিখ</label>
                        <input
                          type="text"
                          value={item.dateBn}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              newsItems: p.newsItems.map((n) =>
                                n.id === item.id ? { ...n, dateBn: e.target.value } : n,
                              ),
                            }))
                          }
                          className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-xs font-semibold text-slate-700 mb-1">বিস্তারিত আপডেট বিবরণ</label>
                        <textarea
                          rows={2}
                          value={item.detailsBn}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              newsItems: p.newsItems.map((n) =>
                                n.id === item.id ? { ...n, detailsBn: e.target.value } : n,
                              ),
                            }))
                          }
                          className="w-full p-2.5 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 2. AREAS MANAGER */}
            {activeSection === 'areas' && (
              <div className="bg-white border border-[#D3E4FA] rounded-xl p-6 space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-[#0B235E]">এলাকা / এরিয়া ম্যানেজমেন্ট</h3>
                  <p className="text-xs text-slate-600">
                    চাঁদপুর, মতলব বা নতুন যেকোনো এলাকা যোগ বা পরিবর্তন করুন। এখানে পরিবর্তন করলে হিরো সার্চ, ফিল্টার ও প্রজেক্ট এডিটরে সাথে সাথে আপডেট হবে।
                  </p>
                </div>

                <form onSubmit={handleAddArea} className="flex flex-wrap gap-3">
                  <input
                    type="text"
                    value={newAreaName}
                    onChange={(e) => setNewAreaName(e.target.value)}
                    placeholder="নতুন এলাকার নাম লিখুন (যেমন: ফরিদগঞ্জ, কচুয়া, শাহরাস্তি)"
                    className="flex-1 min-w-[220px] h-11 px-3 border border-slate-300 rounded-lg text-sm"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 h-11 text-sm font-semibold text-white bg-[#0B235E] hover:bg-[#044494] rounded-lg cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-[#F6A45D]" aria-hidden="true" />
                    <span>এলাকা যোগ করুন</span>
                  </button>
                </form>

                <div className="divide-y divide-[#D3E4FA] border border-[#D3E4FA] rounded-xl">
                  {draft.areas.map((area, index) => (
                    <div key={`${area}-${index}`} className="p-3.5 flex items-center justify-between gap-3">
                      <input
                        type="text"
                        value={area}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          setDraft((prev) => ({
                            ...prev,
                            areas: prev.areas.map((a, idx) => (idx === index ? nextVal : a)),
                          }));
                        }}
                        className="flex-1 h-9 px-3 border border-[#D3E4FA] rounded-lg text-sm font-medium"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveArea(area)}
                        disabled={draft.areas.length <= 1}
                        className="p-2 text-slate-500 hover:text-red-600 disabled:opacity-40 cursor-pointer"
                        aria-label={`${area} মুছুন`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. BRAND & HERO SETTINGS */}
            {activeSection === 'general' && (
              <div className="bg-white border border-[#D3E4FA] rounded-xl p-6 space-y-5">
                <h3 className="text-lg font-bold text-[#0B235E] pb-3 border-b border-[#D3E4FA]">
                  ব্র্যান্ড ও হিরো ব্যানার সেটিংস
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">প্রতিষ্ঠানের নাম (বাংলা)</label>
                    <input
                      type="text"
                      value={draft.brand.nameBn}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, brand: { ...p.brand, nameBn: e.target.value } }))
                      }
                      className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">ট্যাগলাইন</label>
                    <input
                      type="text"
                      value={draft.brand.taglineBn}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, brand: { ...p.brand, taglineBn: e.target.value } }))
                      }
                      className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">হিরো আইব্রো (উপরের ছোট লেখা)</label>
                    <input
                      type="text"
                      value={draft.hero.eyebrow}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, hero: { ...p.hero, eyebrow: e.target.value } }))
                      }
                      className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">হিরো প্রধান শিরোনাম</label>
                    <input
                      type="text"
                      value={draft.hero.headline}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, hero: { ...p.hero, headline: e.target.value } }))
                      }
                      className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">হিরো বিবরণ</label>
                    <textarea
                      rows={3}
                      value={draft.hero.subtext}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, hero: { ...p.hero, subtext: e.target.value } }))
                      }
                      className="w-full p-3 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">ফ্ল্যাগশিপ ছবির লোকেশন ক্যাপশন</label>
                    <input
                      type="text"
                      value={draft.hero.flagshipLocation}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, hero: { ...p.hero, flagshipLocation: e.target.value } }))
                      }
                      className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">ফ্ল্যাগশিপ ছবির প্রজেক্ট শিরোনাম</label>
                    <input
                      type="text"
                      value={draft.hero.flagshipTitle}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, hero: { ...p.hero, flagshipTitle: e.target.value } }))
                      }
                      className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-[#D3E4FA] grid grid-cols-1 md:grid-cols-3 gap-4">
                  <MediaUploadField
                    label="কোম্পানির লোগো (Logo)"
                    helperText="হেডার ও ফুটারের লোগো আপলোড করুন"
                    kind="image"
                    value={draft.brand.logoUrl}
                    token={token}
                    clearLabel="ডিফল্ট লোগো"
                    onChange={(url) =>
                      setDraft((p) => ({
                        ...p,
                        brand: {
                          ...p.brand,
                          logoUrl: url || '/assets/aistudio/IMG-20261130-WA0087_80747256.jpg',
                        },
                      }))
                    }
                  />
                  <MediaUploadField
                    label="হিরো ব্যানারের ছবি"
                    helperText="হোম পেজের প্রধান ভবনের ছবি"
                    kind="image"
                    value={draft.hero.flagshipImageUrl}
                    token={token}
                    onChange={(url) =>
                      setDraft((p) => ({
                        ...p,
                        hero: { ...p.hero, flagshipImageUrl: url || undefined },
                      }))
                    }
                  />
                  <MediaUploadField
                    label="হিরো ব্যানারের ভিডিও"
                    helperText="ঐচ্ছিক — আপলোড করলে ব্যানারে ভিডিও চলবে"
                    kind="video"
                    value={draft.hero.flagshipVideoUrl}
                    token={token}
                    onChange={(url) =>
                      setDraft((p) => ({
                        ...p,
                        hero: { ...p.hero, flagshipVideoUrl: url || undefined },
                      }))
                    }
                  />
                </div>
              </div>
            )}

            {/* 4. ABOUT & STATS */}
            {activeSection === 'about' && (
              <div className="bg-white border border-[#D3E4FA] rounded-xl p-6 space-y-5">
                <h3 className="text-lg font-bold text-[#0B235E] pb-3 border-b border-[#D3E4FA]">
                  আমাদের সম্পর্কে ও পরিসংখ্যান (Stats)
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">শিরোনাম</label>
                    <input
                      type="text"
                      value={draft.about.heading}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, about: { ...p.about, heading: e.target.value } }))
                      }
                      className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">প্রথম অনুচ্ছেদ</label>
                    <textarea
                      rows={3}
                      value={draft.about.storyParagraph1}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, about: { ...p.about, storyParagraph1: e.target.value } }))
                      }
                      className="w-full p-3 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">দ্বিতীয় অনুচ্ছেদ</label>
                    <textarea
                      rows={3}
                      value={draft.about.storyParagraph2}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, about: { ...p.about, storyParagraph2: e.target.value } }))
                      }
                      className="w-full p-3 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">লক্ষ্য (Mission)</label>
                      <textarea
                        rows={2}
                        value={draft.about.missionText}
                        onChange={(e) =>
                          setDraft((p) => ({ ...p, about: { ...p.about, missionText: e.target.value } }))
                        }
                        className="w-full p-3 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">ভিশন (Vision)</label>
                      <textarea
                        rows={2}
                        value={draft.about.visionText}
                        onChange={(e) =>
                          setDraft((p) => ({ ...p, about: { ...p.about, visionText: e.target.value } }))
                        }
                        className="w-full p-3 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#D3E4FA]">
                    <h4 className="text-sm font-bold text-[#0B235E] mb-3">সাফল্যের পরিসংখ্যান কাউন্টার</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {draft.about.stats.map((st, idx) => (
                        <div key={idx} className="p-3 border border-[#D3E4FA] rounded-lg space-y-2">
                          <input
                            type="text"
                            value={st.value}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                about: {
                                  ...p.about,
                                  stats: p.about.stats.map((item, i) =>
                                    i === idx ? { ...item, value: e.target.value } : item,
                                  ),
                                },
                              }))
                            }
                            placeholder="সংখ্যা (যেমন: ১৮+)"
                            className="w-full h-9 px-2.5 border border-slate-300 rounded text-sm font-bold"
                          />
                          <input
                            type="text"
                            value={st.label}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                about: {
                                  ...p.about,
                                  stats: p.about.stats.map((item, i) =>
                                    i === idx ? { ...item, label: e.target.value } : item,
                                  ),
                                },
                              }))
                            }
                            placeholder="শিরোনাম"
                            className="w-full h-9 px-2.5 border border-slate-300 rounded text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 5. SERVICES & COST ESTIMATOR */}
            {activeSection === 'services-estimator' && (
              <div className="space-y-6">
                <div className="bg-white border border-[#D3E4FA] rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-[#0B235E]">সার্ভিসসমূহ এডিট করুন</h3>
                    <button
                      type="button"
                      onClick={() => {
                        const newSrv: ServiceItem = {
                          id: `srv-${Date.now()}`,
                          number: `০${draft.services.length + 1}`,
                          titleBn: 'নতুন নির্মাণ সেবা',
                          titleEn: 'New Construction Service',
                          summary: 'সেবার বিস্তারিত বিবরণ এখানে লিখুন।',
                          deliverables: ['গুণগত মান পরীক্ষা', 'সময়মতো ডেলিভারি'],
                          timelineNote: 'আলোচনা সাপেক্ষে',
                        };
                        setDraft((p) => ({ ...p, services: [...p.services, newSrv] }));
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0B235E] rounded-lg cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>সেবা যোগ করুন</span>
                    </button>
                  </div>

                  {draft.services.map((srv, idx) => (
                    <div key={srv.id} className="p-4 border border-[#D3E4FA] rounded-xl space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#C24E14]">সেবা #{idx + 1}</span>
                        {draft.services.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((p) => ({
                                ...p,
                                services: p.services.filter((s) => s.id !== srv.id),
                              }))
                            }
                            className="text-xs text-red-600 hover:underline cursor-pointer"
                          >
                            মুছুন
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={srv.titleBn}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              services: p.services.map((s) =>
                                s.id === srv.id ? { ...s, titleBn: e.target.value } : s,
                              ),
                            }))
                          }
                          className="h-10 px-3 border border-slate-300 rounded-lg text-sm font-semibold"
                        />
                        <input
                          type="text"
                          value={srv.timelineNote}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              services: p.services.map((s) =>
                                s.id === srv.id ? { ...s, timelineNote: e.target.value } : s,
                              ),
                            }))
                          }
                          className="h-10 px-3 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={srv.summary}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            services: p.services.map((s) =>
                              s.id === srv.id ? { ...s, summary: e.target.value } : s,
                            ),
                          }))
                        }
                        className="w-full p-2.5 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                  ))}
                </div>

                {/* Estimator Rates */}
                <div className="bg-white border border-[#D3E4FA] rounded-xl p-6 space-y-4">
                  <h3 className="text-lg font-bold text-[#0B235E]">কস্ট এস্টিমেটর রেট ও ফি</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {draft.estimator.packages.map((pkg, idx) => (
                      <div key={pkg.id} className="p-4 border border-[#D3E4FA] rounded-xl space-y-2">
                        <p className="text-sm font-bold text-[#0B235E]">{pkg.nameBn} ({pkg.nameEn})</p>
                        <div>
                          <label className="text-[11px] text-slate-500">সর্বনিম্ন রেট (৳/বর্গফুট)</label>
                          <input
                            type="number"
                            value={pkg.minRate}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                estimator: {
                                  ...p.estimator,
                                  packages: p.estimator.packages.map((item, i) =>
                                    i === idx ? { ...item, minRate: Number(e.target.value) || 0 } : item,
                                  ),
                                },
                              }))
                            }
                            className="w-full h-9 px-2.5 border border-slate-300 rounded text-sm font-mono-tabular"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-slate-500">সর্বোচ্চ রেট (৳/বর্গফুট)</label>
                          <input
                            type="number"
                            value={pkg.maxRate}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                estimator: {
                                  ...p.estimator,
                                  packages: p.estimator.packages.map((item, i) =>
                                    i === idx ? { ...item, maxRate: Number(e.target.value) || 0 } : item,
                                  ),
                                },
                              }))
                            }
                            className="w-full h-9 px-2.5 border border-slate-300 rounded text-sm font-mono-tabular"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">কার পার্কিং ফি (৳)</label>
                      <input
                        type="number"
                        value={draft.estimator.parkingFee}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            estimator: { ...p.estimator, parkingFee: Number(e.target.value) || 0 },
                          }))
                        }
                        className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm font-mono-tabular"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">রুফটপ ও ইউটিলিটি ফি (৳)</label>
                      <input
                        type="number"
                        value={draft.estimator.utilityFee}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            estimator: { ...p.estimator, utilityFee: Number(e.target.value) || 0 },
                          }))
                        }
                        className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm font-mono-tabular"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 6. JV, GALLERY & TESTIMONIALS */}
            {activeSection === 'jv-gallery' && (
              <div className="space-y-6">
                <div className="bg-white border border-[#D3E4FA] rounded-xl p-6 space-y-4">
                  <h3 className="text-lg font-bold text-[#0B235E]">জয়েন্ট ভেঞ্চার সেকশন</h3>
                  <input
                    type="text"
                    value={draft.jointVenture.heading}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        jointVenture: { ...p.jointVenture, heading: e.target.value },
                      }))
                    }
                    className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm font-semibold"
                  />
                  <textarea
                    rows={2}
                    value={draft.jointVenture.subtext}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        jointVenture: { ...p.jointVenture, subtext: e.target.value },
                      }))
                    }
                    className="w-full p-3 border border-slate-300 rounded-lg text-sm"
                  />
                </div>

                {/* Gallery Items */}
                <div className="bg-white border border-[#D3E4FA] rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-[#0B235E]">গ্যালারি আইটেম</h3>
                    <button
                      type="button"
                      onClick={() => {
                        const item: GalleryItem = {
                          id: `gal-${Date.now()}`,
                          category: 'progress',
                          titleBn: 'নতুন সাইট অগ্রগতির ছবি',
                          projectBn: draft.projects[0]?.nameBn || 'চৌধুরী প্রজেক্ট',
                          locationBn: draft.areas[0] || 'মতলব দক্ষিণ',
                          dateBn: 'নতুন আপডেট',
                          caption: 'নির্মাণ কাজের সর্বশেষ অগ্রগতি।',
                          visualScene: 'progress-superstructure',
                        };
                        setDraft((p) => ({ ...p, gallery: [item, ...p.gallery] }));
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0B235E] rounded-lg cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>গ্যালারি পোস্ট যোগ করুন</span>
                    </button>
                  </div>

                  {draft.gallery.map((item) => (
                    <div key={item.id} className="p-4 border border-[#D3E4FA] rounded-xl space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                        <input
                          type="text"
                          value={item.titleBn}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              gallery: p.gallery.map((g) =>
                                g.id === item.id ? { ...g, titleBn: e.target.value } : g,
                              ),
                            }))
                          }
                          placeholder="শিরোনাম"
                          className="sm:col-span-5 h-9 px-2.5 border border-slate-300 rounded text-xs font-semibold"
                        />
                        <input
                          type="text"
                          value={item.projectBn}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              gallery: p.gallery.map((g) =>
                                g.id === item.id ? { ...g, projectBn: e.target.value } : g,
                              ),
                            }))
                          }
                          placeholder="প্রজেক্টের নাম"
                          className="sm:col-span-4 h-9 px-2.5 border border-slate-300 rounded text-xs"
                        />
                        <select
                          value={item.category}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              gallery: p.gallery.map((g) =>
                                g.id === item.id
                                  ? { ...g, category: e.target.value as GalleryItem['category'] }
                                  : g,
                              ),
                            }))
                          }
                          className="sm:col-span-2 h-9 px-2 border border-slate-300 rounded text-xs bg-white"
                        >
                          <option value="elevation">এলিভেশন</option>
                          <option value="progress">কাজের অগ্রগতি</option>
                          <option value="handover">হস্তান্তর</option>
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((p) => ({
                              ...p,
                              gallery: p.gallery.filter((g) => g.id !== item.id),
                            }))
                          }
                          className="sm:col-span-1 text-red-600 hover:bg-red-50 p-2 rounded justify-self-end cursor-pointer"
                          aria-label="মুছুন"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <input
                        type="text"
                        value={item.caption}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            gallery: p.gallery.map((g) =>
                              g.id === item.id ? { ...g, caption: e.target.value } : g,
                            ),
                          }))
                        }
                        placeholder="বিস্তারিত ক্যাপশন লিখুন..."
                        className="w-full h-9 px-2.5 border border-slate-300 rounded text-xs"
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <MediaUploadField
                          label="গ্যালারির ছবি"
                          helperText="JPG, PNG বা WebP"
                          kind="image"
                          value={item.imageUrl}
                          token={token}
                          onChange={(url) =>
                            setDraft((p) => ({
                              ...p,
                              gallery: p.gallery.map((g) =>
                                g.id === item.id ? { ...g, imageUrl: url || undefined } : g,
                              ),
                            }))
                          }
                        />
                        <MediaUploadField
                          label="গ্যালারির ভিডিও (ঐচ্ছিক)"
                          helperText="MP4, WebM বা MOV (সর্বোচ্চ ৪০ MB)"
                          kind="video"
                          value={item.videoUrl}
                          token={token}
                          onChange={(url) =>
                            setDraft((p) => ({
                              ...p,
                              gallery: p.gallery.map((g) =>
                                g.id === item.id
                                  ? {
                                      ...g,
                                      videoUrl: url || undefined,
                                      hasVideoWalkthrough: Boolean(url),
                                    }
                                  : g,
                              ),
                            }))
                          }
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Testimonials */}
                <div className="bg-white border border-[#D3E4FA] rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-[#0B235E]">গ্রাহকদের মতামত</h3>
                    <button
                      type="button"
                      onClick={() => {
                        const t: TestimonialItem = {
                          id: `test-${Date.now()}`,
                          name: 'নতুন গ্রাহকের নাম',
                          roleBn: 'ফ্ল্যাট ক্রেতা',
                          projectBn: draft.projects[0]?.nameBn || 'মতলব প্রজেক্ট',
                          beforeContext: 'প্রজেক্ট খোঁজার অভিজ্ঞতা।',
                          outcomeQuote: 'চৌধুরী বিল্ডার্সের কাজ ও ব্যবহারে আমি অত্যন্ত সন্তুষ্ট।',
                          handoverYear: '২০২৬',
                        };
                        setDraft((p) => ({ ...p, testimonials: [t, ...p.testimonials] }));
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0B235E] rounded-lg cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>মতামত যোগ করুন</span>
                    </button>
                  </div>

                  {draft.testimonials.map((t) => (
                    <div key={t.id} className="p-4 border border-[#D3E4FA] rounded-lg space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={t.name}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              testimonials: p.testimonials.map((item) =>
                                item.id === t.id ? { ...item, name: e.target.value } : item,
                              ),
                            }))
                          }
                          className="h-9 px-2.5 border border-slate-300 rounded text-sm font-semibold flex-1"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((p) => ({
                              ...p,
                              testimonials: p.testimonials.filter((item) => item.id !== t.id),
                            }))
                          }
                          className="text-red-600 p-2 cursor-pointer"
                          aria-label="মুছুন"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={t.outcomeQuote}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            testimonials: p.testimonials.map((item) =>
                              item.id === t.id ? { ...item, outcomeQuote: e.target.value } : item,
                            ),
                          }))
                        }
                        className="w-full p-2.5 border border-slate-300 rounded text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 7. CONTACT, OFFICES & FOOTER */}
            {activeSection === 'contact-footer' && (
              <div className="bg-white border border-[#D3E4FA] rounded-xl p-6 space-y-5">
                <h3 className="text-lg font-bold text-[#0B235E] pb-3 border-b border-[#D3E4FA]">
                  অফিস ঠিকানা (মতলব ও চাঁদপুর), যোগাযোগ ও ফুটার
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">হেড অফিস শিরোনাম</label>
                    <input
                      type="text"
                      value={draft.contact.headOfficeTitle}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          contact: { ...p.contact, headOfficeTitle: e.target.value },
                        }))
                      }
                      className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">হেড অফিস ঠিকানা</label>
                    <input
                      type="text"
                      value={draft.contact.headOfficeAddress}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          contact: { ...p.contact, headOfficeAddress: e.target.value },
                        }))
                      }
                      className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">শাখা অফিস শিরোনাম</label>
                    <input
                      type="text"
                      value={draft.contact.branchOfficeTitle}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          contact: { ...p.contact, branchOfficeTitle: e.target.value },
                        }))
                      }
                      className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">শাখা অফিস ঠিকানা</label>
                    <input
                      type="text"
                      value={draft.contact.branchOfficeAddress}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          contact: { ...p.contact, branchOfficeAddress: e.target.value },
                        }))
                      }
                      className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">হটলাইন নম্বর</label>
                    <input
                      type="text"
                      value={draft.contact.hotline}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          contact: { ...p.contact, hotline: e.target.value },
                        }))
                      }
                      className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">হোয়াটসঅ্যাপ নম্বর (কোডসহ)</label>
                    <input
                      type="text"
                      value={draft.contact.whatsappNumber}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          contact: { ...p.contact, whatsappNumber: e.target.value },
                        }))
                      }
                      className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">ইমেইল</label>
                    <input
                      type="email"
                      value={draft.contact.email}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          contact: { ...p.contact, email: e.target.value },
                        }))
                      }
                      className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">অফিস সময়সূচি</label>
                    <input
                      type="text"
                      value={draft.contact.workingHours}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          contact: { ...p.contact, workingHours: e.target.value },
                        }))
                      }
                      className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">ফুটার কপিরাইট লেখা</label>
                    <input
                      type="text"
                      value={draft.footer.copyright}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          footer: { ...p.footer, copyright: e.target.value },
                        }))
                      }
                      className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 8. LEADS INBOX */}
            {activeSection === 'leads' && (
              <div className="bg-white border border-[#D3E4FA] rounded-xl p-6 space-y-5">
                <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#D3E4FA]">
                  <div>
                    <h3 className="text-lg font-bold text-[#0B235E]">গ্রাহক ইনবক্স (Leads &amp; Proposals)</h3>
                    <p className="text-xs text-slate-600">
                      সাইট ভিজিট বুকিং, জমির জয়েন্ট ভেঞ্চার প্রস্তাব এবং যোগাযোগ ফর্মের সকল তথ্য এখানে জমা হয়।
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => fetchLeads(token)}
                    className="px-3.5 py-2 text-xs font-semibold text-[#0B235E] bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                  >
                    রিফ্রেশ করুন
                  </button>
                </div>

                {leadsLoading ? (
                  <p className="text-sm text-slate-500 py-8 text-center">তথ্য লোড হচ্ছে...</p>
                ) : leads.length === 0 ? (
                  <p className="text-sm text-slate-500 py-8 text-center">
                    এখনো কোনো গ্রাহক ইনকোয়ারি বা সাইট ভিজিট অনুরোধ আসেনি।
                  </p>
                ) : (
                  <div className="divide-y divide-[#D3E4FA] border border-[#D3E4FA] rounded-xl">
                    {leads.map((lead) => (
                      <div key={lead.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-mono-tabular font-semibold text-[#C24E14]">{lead.id}</span>
                            <span>·</span>
                            <span>{lead.source}</span>
                            <span>·</span>
                            <span className="font-mono-tabular">
                              {new Date(lead.createdAt).toLocaleDateString('bn-BD')}
                            </span>
                          </div>
                          <p className="text-sm font-bold text-[#0B235E]">
                            {lead.name} — <span className="font-mono-tabular">{lead.phone}</span>
                          </p>
                          {lead.projectOrTopic && (
                            <p className="text-xs font-medium text-slate-700">{lead.projectOrTopic}</p>
                          )}
                          {lead.message && <p className="text-xs text-slate-600">{lead.message}</p>}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            value={lead.status}
                            onChange={(e) =>
                              handleLeadStatusChange(lead.id, e.target.value as LeadRecord['status'])
                            }
                            aria-label="লিডের অবস্থা"
                            className="h-9 px-2.5 border border-slate-300 rounded-lg text-xs font-semibold bg-white"
                          >
                            <option value="new">নতুন</option>
                            <option value="contacted">যোগাযোগ হয়েছে</option>
                            <option value="closed">সম্পন্ন</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => handleDeleteLead(lead.id)}
                            className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                            aria-label="মুছুন"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
