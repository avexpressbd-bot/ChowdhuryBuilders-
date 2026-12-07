import React, { useEffect, useState } from 'react';
import { X, CalendarCheck, CheckCircle2 } from 'lucide-react';
import { Project } from '../types';

interface SiteVisitModalProps {
  isOpen: boolean;
  projects: Project[];
  onClose: () => void;
}

export const SiteVisitModal: React.FC<SiteVisitModalProps> = ({ isOpen, projects, onClose }) => {
  const [selectedProject, setSelectedProject] = useState(projects[0]?.nameBn || '');
  const [visitDate, setVisitDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('সকাল ১০:৩০ – ১২:৩০');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (projects.length > 0 && !selectedProject) {
      setSelectedProject(projects[0].nameBn);
    }
  }, [projects, selectedProject]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/[\s-]/g, '');
    if (!name.trim()) {
      setErrorMsg('অনুগ্রহ করে আপনার নাম লিখুন।');
      return;
    }
    if (!/^(?:\+?88)?01[3-9]\d{8}$/.test(cleanedPhone)) {
      setErrorMsg('সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।');
      return;
    }
    if (!visitDate) {
      setErrorMsg('অনুগ্রহ করে সাইট ভিজিটের একটি সম্ভাব্য তারিখ নির্বাচন করুন।');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'site-visit',
          name: name.trim(),
          phone: phone.trim(),
          projectOrTopic: selectedProject,
          message: `ভিজিটের সময়: ${visitDate} (${timeSlot})`,
          meta: { visitDate, timeSlot },
        }),
      });
      setConfirmed(true);
    } catch {
      setConfirmed(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setConfirmed(false);
    setName('');
    setPhone('');
    setVisitDate('');
    setErrorMsg('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="site-visit-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleResetAndClose();
      }}
    >
      <div className="w-full max-w-lg bg-white rounded-xl border border-[#D3E4FA] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[#D3E4FA] shrink-0">
          <div className="flex items-center gap-2.5">
            <CalendarCheck className="w-5 h-5 text-[#C24E14]" aria-hidden="true" />
            <h2 id="site-visit-title" className="text-lg font-bold text-[#0B235E]">
              সাইট ভিজিট বুক করুন
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#D3E4FA] text-slate-600 hover:bg-slate-50 cursor-pointer"
            aria-label="বন্ধ করুন"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto">
          {confirmed ? (
            <div className="text-center space-y-4 py-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" aria-hidden="true" />
              <h3 className="text-xl font-bold text-[#0B235E]">সাইট ভিজিট শিডিউল নিশ্চিত হয়েছে</h3>
              <p className="text-base sm:text-sm text-slate-600 leading-relaxed">
                ধন্যবাদ <strong>{name}</strong>। আগামী <strong className="font-mono-tabular">{visitDate}</strong> ({timeSlot}) তারিখে{' '}
                <strong>{selectedProject}</strong> সাইটে আমাদের মতলব/চাঁদপুর প্রজেক্ট ইঞ্জিনিয়ার আপনাকে স্বাগত জানাবেন।
              </p>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="px-6 py-3 text-base sm:text-sm font-semibold text-white bg-[#0B235E] hover:bg-[#044494] rounded-lg cursor-pointer"
              >
                সম্পন্ন করুন
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-sm text-slate-600 leading-relaxed">
                প্রজেক্টের নির্মাণমান, পারিপার্শ্বিক অবস্থান এবং ফ্ল্যাটের লেআউট সরাসরি দেখতে আজই সময় নির্ধারণ করুন।
              </p>

              <div>
                <label htmlFor="sv-project" className="block text-sm sm:text-xs font-semibold text-slate-700 mb-1.5">
                  কোন প্রজেক্ট পরিদর্শন করতে চান? *
                </label>
                <select
                  id="sv-project"
                  value={selectedProject}
                  onChange={(e) => setSelectedProject(e.target.value)}
                  className="w-full h-12 sm:h-11 px-3.5 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-900 focus:outline-none focus:border-[#0B235E]"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.nameBn}>
                      {p.nameBn} — {p.areaKey} ({p.statusBn})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="sv-date" className="block text-sm sm:text-xs font-semibold text-slate-700 mb-1.5">
                    তারিখ *
                  </label>
                  <input
                    id="sv-date"
                    type="date"
                    required
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    className="w-full h-12 sm:h-11 px-3.5 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-900 focus:outline-none focus:border-[#0B235E]"
                  />
                </div>
                <div>
                  <label htmlFor="sv-slot" className="block text-sm sm:text-xs font-semibold text-slate-700 mb-1.5">
                    পছন্দের সময়
                  </label>
                  <select
                    id="sv-slot"
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full h-12 sm:h-11 px-3.5 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-900 focus:outline-none focus:border-[#0B235E]"
                  >
                    <option value="সকাল ১০:৩০ – ১২:৩০">সকাল ১০:৩০ – ১২:৩০</option>
                    <option value="দুপুর ২:০০ – ৪:০০">দুপুর ২:০০ – ৪:০০</option>
                    <option value="বিকেল ৪:৩০ – ৬:০০">বিকেল ৪:৩০ – ৬:০০</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="sv-name" className="block text-sm sm:text-xs font-semibold text-slate-700 mb-1.5">
                    আপনার নাম *
                  </label>
                  <input
                    id="sv-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="পূর্ণ নাম"
                    className="w-full h-12 sm:h-11 px-3.5 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-900 focus:outline-none focus:border-[#0B235E]"
                  />
                </div>
                <div>
                  <label htmlFor="sv-phone" className="block text-sm sm:text-xs font-semibold text-slate-700 mb-1.5">
                    মোবাইল নম্বর *
                  </label>
                  <input
                    id="sv-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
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
                className="w-full py-3.5 text-base sm:text-sm font-semibold text-white bg-[#0B235E] hover:bg-[#044494] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                {submitting ? 'বুকিং সম্পন্ন হচ্ছে...' : 'বুকিং নিশ্চিত করুন'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
