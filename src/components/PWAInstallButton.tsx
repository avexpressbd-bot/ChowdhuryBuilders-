import React, { useState } from 'react';
import { Download, Smartphone, X, Share } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'navbar' | 'drawer' | 'footer';
  onAfterClick?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'navbar',
  onAfterClick,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    await install();
    onAfterClick?.();
  };

  const handleIOSClick = () => {
    setShowIOSGuide(true);
  };

  if (!isInstallable && !isIOS) {
    return null;
  }

  const buttonClasses =
    variant === 'drawer'
      ? 'w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-[#C24E14] bg-[#FFF7ED] hover:bg-[#FFEDD5] border border-[#FED7AA] rounded-lg transition-colors cursor-pointer'
      : variant === 'footer'
        ? 'inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#C24E14] hover:bg-[#A63F0E] rounded-lg transition-colors cursor-pointer'
        : 'inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold text-[#C24E14] bg-[#FFF7ED] hover:bg-[#FFEDD5] border border-[#FED7AA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C24E14]';

  return (
    <>
      <button
        type="button"
        onClick={isInstallable ? handleInstallClick : handleIOSClick}
        className={buttonClasses}
        title="চৌধুরী বিল্ডার্স অ্যাপ ইনস্টল করুন"
      >
        {isInstallable ? (
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        ) : (
          <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
        )}
        <span>অ্যাপ ইনস্টল</span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-label="iPhone বা iPad-এ অ্যাপ ইনস্টল করার নিয়ম"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowIOSGuide(false);
          }}
        >
          <div className="w-full max-w-sm rounded-xl bg-white border border-[#D3E4FA] shadow-2xl overflow-hidden text-slate-800">
            <div className="flex items-center justify-between px-5 py-3.5 bg-[#0B235E] text-white">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[#F6A45D]" aria-hidden="true" />
                <h3 className="text-sm sm:text-base font-bold">iPhone / iPad-এ ইনস্টল</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-white hover:bg-white/15 cursor-pointer"
                aria-label="বন্ধ করুন"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-sm text-slate-600 leading-relaxed">
              <p>
                ১. Safari ব্রাউজারের নিচে বা উপরে থাকা{' '}
                <strong className="inline-flex items-center gap-1 text-[#0B235E]">
                  <Share className="w-3.5 h-3.5" aria-hidden="true" /> Share
                </strong>{' '}
                বাটনে ট্যাপ করুন।
              </p>
              <p>
                ২. একটু নিচে স্ক্রল করে{' '}
                <strong className="text-[#0B235E]">Add to Home Screen</strong> নির্বাচন করুন এবং{' '}
                <strong className="text-[#0B235E]">Add</strong> চাপুন।
              </p>
              <button
                type="button"
                onClick={() => {
                  setShowIOSGuide(false);
                  onAfterClick?.();
                }}
                className="mt-2 w-full rounded-lg bg-[#0B235E] hover:bg-[#044494] py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer"
              >
                বুঝেছি
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
