import React, { useState } from 'react';
import { Facebook, Linkedin, Youtube, X, Shield } from 'lucide-react';
import { ProjectStatus, SiteContent } from '../types';
import { getSafeMediaUrl } from '../utils/media';
import { PWAInstallButton } from './PWAInstallButton';

interface FooterProps {
  brand: SiteContent['brand'];
  contact: SiteContent['contact'];
  footer: SiteContent['footer'];
  onFilterByStatus: (status: 'All' | ProjectStatus) => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  brand,
  contact,
  footer,
  onFilterByStatus,
  onOpenAdmin,
}) => {
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const rawLogoSrc = getSafeMediaUrl(brand.logoUrl);
  const logoSrc =
    !rawLogoSrc || rawLogoSrc === '/assets/aistudio/IMG-20261130-WA0087_80747256.jpg'
      ? '/favicon-192.png'
      : rawLogoSrc;

  return (
    <footer className="bg-gradient-to-b from-[#0B235E] via-[#0A2054] to-[#081C4A] text-slate-200 pt-12 sm:pt-14 pb-24 md:pb-8 border-t border-[#1D4ED8]/30">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10 pb-10 sm:pb-12 border-b border-white/10">
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-md overflow-hidden border border-white/20 bg-[#FBF9F2] shrink-0">
                <img
                  src={logoSrc}
                  alt={`${brand.nameBn} লোগো`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <p className="text-lg font-bold text-white">{brand.nameBn}</p>
                <p className="text-sm sm:text-xs text-[#F6A45D]">{brand.taglineBn}</p>
              </div>
            </div>
            <p className="text-base sm:text-sm text-slate-300 sm:text-slate-400 leading-relaxed max-w-sm">
              {footer.summary}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#contact"
                aria-label="ফেসবুক পেজ"
                className="w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center text-slate-300 hover:text-white hover:border-[#F6A45D] transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="#contact"
                aria-label="লিংকডইন প্রোফাইল"
                className="w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center text-slate-300 hover:text-white hover:border-[#F6A45D] transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="#gallery"
                aria-label="ইউটিউব প্রগ্রেস গ্যালারি"
                className="w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center text-slate-300 hover:text-white hover:border-[#F6A45D] transition-colors"
              >
                <Youtube className="w-4 h-4" />
              </a>
              <PWAInstallButton variant="footer" />
            </div>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-base sm:text-sm font-bold text-white mb-4">দ্রুত লিংক</h3>
            <ul className="space-y-3 sm:space-y-2.5 text-base sm:text-sm">
              <li><a href="#home" className="hover:text-[#F6A45D] transition-colors">হোম</a></li>
              <li><a href="#about" className="hover:text-[#F6A45D] transition-colors">আমাদের সম্পর্কে</a></li>
              <li><a href="#flats-for-sale" className="hover:text-[#F6A45D] transition-colors">ফ্ল্যাট ফর সেল</a></li>
              <li><a href="#services" className="hover:text-[#F6A45D] transition-colors">সার্ভিসসমূহ</a></li>
              <li><a href="#cost-guide" className="hover:text-[#F6A45D] transition-colors">ফ্লোর ও প্রাইস গাইড</a></li>
              <li><a href="#gallery" className="hover:text-[#F6A45D] transition-colors">গ্যালারি ও মতামত</a></li>
              <li><a href="#contact" className="hover:text-[#F6A45D] transition-colors">যোগাযোগ</a></li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-base sm:text-sm font-bold text-white mb-4">প্রজেক্ট ক্যাটাগরি</h3>
            <ul className="space-y-3 sm:space-y-2.5 text-base sm:text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onFilterByStatus('Ongoing')}
                  className="hover:text-[#F6A45D] transition-colors cursor-pointer text-left"
                >
                  চলমান প্রজেক্ট
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onFilterByStatus('Upcoming')}
                  className="hover:text-[#F6A45D] transition-colors cursor-pointer text-left"
                >
                  আসন্ন প্রজেক্ট
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onFilterByStatus('Completed')}
                  className="hover:text-[#F6A45D] transition-colors cursor-pointer text-left"
                >
                  সম্পন্ন প্রজেক্ট
                </button>
              </li>
              <li>
                <a href="#joint-venture" className="hover:text-[#F6A45D] transition-colors">
                  জয়েন্ট ভেঞ্চার
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-base sm:text-sm font-bold text-white mb-4">মতলব ও চাঁদপুর অফিস</h3>
            <div className="space-y-2 text-base sm:text-sm text-slate-300 sm:text-slate-400">
              <p className="text-white sm:text-slate-300 font-medium">{contact.headOfficeTitle}:</p>
              <p className="text-sm sm:text-xs leading-relaxed">{contact.headOfficeAddress}</p>
              <p className="text-white sm:text-slate-300 font-medium pt-1">{contact.branchOfficeTitle}:</p>
              <p className="text-sm sm:text-xs leading-relaxed">{contact.branchOfficeAddress}</p>
              <p className="font-mono-tabular text-slate-100 pt-1">{contact.hotline}</p>
              <p className="text-sm sm:text-xs">{contact.email}</p>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm sm:text-xs text-slate-300 sm:text-slate-400 text-center sm:text-left">
          <p>{footer.copyright}</p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 text-[#F6A45D] hover:text-white cursor-pointer py-1"
            >
              <Shield className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
              <span>লগইন</span>
            </button>
            <button
              type="button"
              onClick={() => setLegalModalOpen(true)}
              className="hover:text-white underline cursor-pointer py-1"
            >
              গোপনীয়তা নীতি ও আইনি বিজ্ঞপ্তি
            </button>
          </div>
        </div>
      </div>

      {legalModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="গোপনীয়তা নীতি ও আইনি বিজ্ঞপ্তি"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLegalModalOpen(false);
          }}
        >
          <div className="w-full max-w-lg bg-white text-slate-800 rounded-xl border border-[#D3E4FA] shadow-xl p-6">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#D3E4FA]">
              <h3 className="text-base font-bold text-[#0B235E]">গোপনীয়তা নীতি ও আইনি বিজ্ঞপ্তি</h3>
              <button
                type="button"
                onClick={() => setLegalModalOpen(false)}
                className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[#D3E4FA] text-slate-600 hover:bg-slate-50 cursor-pointer"
                aria-label="বন্ধ করুন"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
              <p>{footer.legalNotice}</p>
              <p>
                সাইট ভিজিট বুকিং, জমির প্রস্তাবনা এবং যোগাযোগ ফর্মে প্রদত্ত আপনার নাম, ফোন নম্বর ও ইমেইল কেবল আপনাকে সেবা প্রদানের উদ্দেশ্যে সংরক্ষিত হয় এবং কোনো তৃতীয় পক্ষের সাথে শেয়ার করা হয় না।
              </p>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
