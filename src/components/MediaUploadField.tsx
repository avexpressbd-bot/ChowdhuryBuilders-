import React, { useRef, useState } from 'react';
import { Upload, X, FileText, Image as ImageIcon, Film } from 'lucide-react';
import { UploadKind, getSafeMediaUrl, isPdfMediaUrl, isVideoMediaUrl, uploadMediaFile } from '../utils/media';

interface MediaUploadFieldProps {
  label: string;
  helperText?: string;
  kind: UploadKind;
  value?: string;
  token: string;
  onChange: (nextUrl: string) => void;
  clearLabel?: string;
}

export const MediaUploadField: React.FC<MediaUploadFieldProps> = ({
  label,
  helperText,
  kind,
  value,
  token,
  onChange,
  clearLabel = 'মুছুন',
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const accept =
    kind === 'video'
      ? 'video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov'
      : kind === 'plan'
        ? 'image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf'
        : 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp';

  const safeUrl = getSafeMediaUrl(value);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError(null);
    setUploading(true);
    try {
      const result = await uploadMediaFile(file, kind, token);
      onChange(result.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'আপলোড ব্যর্থ হয়েছে।');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-3.5 bg-[#EFF6FF] border border-[#D3E4FA] rounded-xl space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-bold text-[#0B235E] flex items-center gap-1.5">
            {kind === 'video' ? (
              <Film className="w-3.5 h-3.5 text-[#C24E14]" aria-hidden="true" />
            ) : kind === 'plan' ? (
              <FileText className="w-3.5 h-3.5 text-[#C24E14]" aria-hidden="true" />
            ) : (
              <ImageIcon className="w-3.5 h-3.5 text-[#C24E14]" aria-hidden="true" />
            )}
            <span>{label}</span>
          </p>
          {helperText && <p className="text-[11px] text-slate-500 mt-0.5">{helperText}</p>}
        </div>

        {safeUrl && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 hover:underline shrink-0 cursor-pointer"
          >
            <X className="w-3 h-3" aria-hidden="true" />
            <span>{clearLabel}</span>
          </button>
        )}
      </div>

      {/* Preview Box */}
      {safeUrl && (
        <div className="rounded-lg border border-[#D3E4FA] bg-white overflow-hidden">
          {kind === 'video' || isVideoMediaUrl(safeUrl) ? (
            <video
              src={safeUrl}
              controls
              playsInline
              className="w-full max-h-40 bg-black object-contain"
            />
          ) : isPdfMediaUrl(safeUrl) ? (
            <div className="px-3 py-2.5 flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B235E] truncate">
                <FileText className="w-4 h-4 text-[#B91C1C] shrink-0" aria-hidden="true" />
                <span className="truncate">আপলোডকৃত PDF ফাইল</span>
              </span>
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#C24E14] hover:underline shrink-0"
              >
                দেখুন
              </a>
            </div>
          ) : (
            <img
              src={safeUrl}
              alt={label}
              className="w-full h-32 object-cover bg-slate-100"
            />
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0B235E] hover:bg-[#044494] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5 text-[#F6A45D]" aria-hidden="true" />
          <span>
            {uploading
              ? 'আপলোড হচ্ছে...'
              : safeUrl
                ? 'কম্পিউটার থেকে পরিবর্তন করুন'
                : 'কম্পিউটার থেকে আপলোড করুন'}
          </span>
        </button>
      </div>

      {error && (
        <p className="text-[11px] font-medium text-red-700 bg-red-50 border border-red-200 rounded px-2.5 py-1.5">
          {error}
        </p>
      )}
    </div>
  );
};
