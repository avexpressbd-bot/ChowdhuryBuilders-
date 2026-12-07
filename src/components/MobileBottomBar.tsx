import React from 'react';
import { Building2, Home, Phone, MessageCircle, CalendarCheck } from 'lucide-react';
import { SiteContent } from '../types';

interface MobileBottomBarProps {
  contact: SiteContent['contact'];
  onBookSiteVisit: () => void;
}

export const MobileBottomBar: React.FC<MobileBottomBarProps> = ({
  contact,
  onBookSiteVisit,
}) => {
  const telHref = `tel:${contact.hotline.replace(/[\s-]/g, '')}`;
  const whatsappHref = `https://wa.me/${contact.whatsappNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
    'আসসালামু আলাইকুম, চৌধুরী বিল্ডার্সের প্রজেক্ট ও ফ্ল্যাট সম্পর্কে জানতে চাই।',
  )}`;

  return (
    <nav
      aria-label="মোবাইল দ্রুত নেভিগেশন"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#D3E4FA] shadow-[0_-6px_24px_rgba(11,35,94,0.1)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 items-stretch px-1 py-1.5">
        <a
          href="#projects"
          className="flex flex-col items-center justify-center gap-1 py-1.5 rounded-lg text-[#0B235E] active:bg-[#EFF6FF]"
        >
          <Building2 className="w-5 h-5 text-[#0B235E]" aria-hidden="true" />
          <span className="text-[12px] font-semibold leading-none">প্রজেক্ট</span>
        </a>

        <a
          href="#flats-for-sale"
          className="flex flex-col items-center justify-center gap-1 py-1.5 rounded-lg text-[#0B235E] active:bg-[#EFF6FF]"
        >
          <Home className="w-5 h-5 text-[#C24E14]" aria-hidden="true" />
          <span className="text-[12px] font-semibold leading-none">ফ্ল্যাট</span>
        </a>

        <a
          href={telHref}
          className="flex flex-col items-center justify-center gap-1 py-1.5 rounded-lg bg-[#0B235E] text-white mx-0.5 shadow-xs active:bg-[#044494]"
        >
          <Phone className="w-5 h-5 text-[#F6A45D]" aria-hidden="true" />
          <span className="text-[12px] font-bold leading-none">কল করুন</span>
        </a>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center gap-1 py-1.5 rounded-lg text-[#0F766E] active:bg-emerald-50"
        >
          <MessageCircle className="w-5 h-5 text-[#128C7E]" aria-hidden="true" />
          <span className="text-[12px] font-semibold leading-none">হোয়াটসঅ্যাপ</span>
        </a>

        <button
          type="button"
          onClick={onBookSiteVisit}
          className="flex flex-col items-center justify-center gap-1 py-1.5 rounded-lg text-[#0B235E] active:bg-[#EFF6FF] cursor-pointer"
        >
          <CalendarCheck className="w-5 h-5 text-[#C24E14]" aria-hidden="true" />
          <span className="text-[12px] font-semibold leading-none">ভিজিট</span>
        </button>
      </div>
    </nav>
  );
};
