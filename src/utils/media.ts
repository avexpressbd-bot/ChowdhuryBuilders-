export type UploadKind = 'image' | 'video' | 'plan';

export function getSafeMediaUrl(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith('/api/uploads/') ||
    trimmed.startsWith('/assets/') ||
    trimmed === '/favicon-192.png'
  ) {
    return trimmed;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return null;
}

export function isPdfMediaUrl(url?: string): boolean {
  if (!url) return false;
  return /\.pdf(?:$|\?)/i.test(url.trim());
}

export function isVideoMediaUrl(url?: string): boolean {
  if (!url) return false;
  return /\.(?:mp4|webm|mov)(?:$|\?)/i.test(url.trim());
}

export async function uploadMediaFile(
  file: File,
  kind: UploadKind,
  token: string,
): Promise<{ url: string; ext: string; size: number }> {
  const maxMb = kind === 'video' ? 40 : 15;
  if (file.size > maxMb * 1024 * 1024) {
    throw new Error(`ফাইলের আকার সর্বোচ্চ ${maxMb} মেগাবাইটের মধ্যে হতে হবে।`);
  }

  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/octet-stream',
      'X-Upload-Kind': kind,
      'X-Original-Name': encodeURIComponent(file.name),
    },
    body: file,
  });

  const data = (await res.json().catch(() => ({}))) as {
    url?: string;
    ext?: string;
    size?: number;
    error?: string;
  };

  if (!res.ok || !data.url) {
    throw new Error(data.error || 'ফাইল আপলোড করা যায়নি।');
  }

  return {
    url: data.url,
    ext: data.ext || '',
    size: data.size || file.size,
  };
}
