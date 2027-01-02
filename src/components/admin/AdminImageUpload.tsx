import { useRef, useState } from 'react';
import { Check, Copy, ImageIcon, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { uploadMediaToCloudinary } from '@/src/lib/cms-store';
import { isCloudinaryUrl } from '@/src/lib/media-resolver';
import { safeHref } from '@/src/lib/seo-engine';
import { cn } from '@/src/lib/utils';

interface AdminImageUploadProps {
  label: string;
  folder: 'portfolio' | 'case-studies' | 'blogs' | 'seo-og' | 'projects' | 'de-cpm' | 'profile';
  value: string;
  onChange: (url: string) => void;
  cloudinaryConfigured?: boolean;
  helperText?: string;
}

const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
const MAX_BYTES = 10 * 1024 * 1024;

function formatBytes(bytes?: number): string {
  if (!bytes || !Number.isFinite(bytes)) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read selected file.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.readAsDataURL(file);
  });
}

export function AdminImageUpload({
  label,
  folder,
  value,
  onChange,
  cloudinaryConfigured,
  helperText,
}: AdminImageUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState<{ width?: number; height?: number; bytes?: number } | null>(null);
  const [copied, setCopied] = useState(false);

  const previewUrl = safeHref(value);

  const processFile = async (file: File) => {
    setError(null);
    if (!ACCEPTED_TYPES.includes(file.type.toLowerCase())) {
      setError('Upload a JPEG, PNG, WebP, GIF, or AVIF image.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('Image exceeds the 10 MB upload limit.');
      return;
    }

    setUploading(true);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const uploaded = await uploadMediaToCloudinary({
        dataUrl,
        folder,
        fileName: file.name,
      });
      onChange(uploaded.url);
      setMeta({ width: uploaded.width, height: uploaded.height, bytes: uploaded.bytes });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleCopy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">
          {label}
        </span>
        {cloudinaryConfigured === false && (
          <span className="text-[10.5px] font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
            Cloudinary secrets not set
          </span>
        )}
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!uploading) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (uploading) return;
          const file = e.dataTransfer.files?.[0];
          if (file) void processFile(file);
        }}
        className={cn(
          'rounded-md border border-dashed p-4 transition-colors bg-slate-50',
          dragging ? 'border-slate-900 bg-slate-100' : 'border-slate-300',
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(',')}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void processFile(file);
          }}
        />

        {previewUrl ? (
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-28 h-20 rounded border border-slate-200 bg-white overflow-hidden shrink-0 flex items-center justify-center">
              <img
                src={previewUrl}
                alt={label}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                <span
                  className={cn(
                    'inline-flex items-center gap-1 font-medium',
                    isCloudinaryUrl(value) ? 'text-emerald-700' : 'text-slate-600',
                  )}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  {isCloudinaryUrl(value)
                    ? `Stored in Cloudinary (${folder})`
                    : 'Local or external URL'}
                </span>
                {meta?.width && meta?.height && (
                  <span className="font-mono">{meta.width}x{meta.height}</span>
                )}
                {meta?.bytes && <span className="font-mono">{formatBytes(meta.bytes)}</span>}
              </div>

              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  readOnly
                  value={value}
                  aria-label="Uploaded image URL"
                  className="flex-1 min-w-0 h-8 px-2.5 rounded border border-slate-200 bg-white text-[11px] font-mono text-slate-600"
                />
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded border border-slate-200 bg-white text-[11px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => inputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded bg-slate-900 text-white text-[11px] font-medium hover:bg-slate-800 cursor-pointer disabled:opacity-50"
                >
                  {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <UploadCloud className="w-3 h-3" />}
                  {uploading ? 'Uploading...' : 'Replace Image'}
                </button>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => {
                    onChange('');
                    setMeta(null);
                    setError(null);
                  }}
                  className="inline-flex items-center gap-1 h-7 px-2.5 rounded border border-slate-200 bg-white text-[11px] font-medium text-rose-700 hover:bg-rose-50 hover:border-rose-200 cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-3 h-3" />
                  Remove
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-left">
              <div className="w-10 h-10 rounded-md border border-slate-200 bg-white flex items-center justify-center shrink-0">
                {uploading ? (
                  <Loader2 className="w-4 h-4 text-slate-700 animate-spin" />
                ) : (
                  <UploadCloud className="w-4 h-4 text-slate-600" />
                )}
              </div>
              <div>
                <p className="text-xs font-medium text-slate-900">
                  {uploading ? 'Uploading securely to Cloudinary...' : 'Drag an image here or choose a file'}
                </p>
                <p className="text-[11px] text-slate-500">
                  {helperText || 'JPEG, PNG, WebP, GIF, or AVIF up to 10 MB. Stored directly in Cloudinary.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer disabled:opacity-50 shrink-0"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              {uploading ? 'Uploading...' : 'Upload Image'}
            </button>
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded px-2.5 py-1.5">
          {error}
        </p>
      )}
    </div>
  );
}
