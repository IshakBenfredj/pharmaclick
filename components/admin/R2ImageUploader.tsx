'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import {
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  X,
  FileImage,
  Loader2,
  ExternalLink,
} from 'lucide-react';

interface R2ImageUploaderProps {
  currentImageUrl?: string;
  onUploaded: (url: string) => void;
  onUploadingChange?: (isUploading: boolean) => void;
  folder?: string;
  label?: string;
}

const discardR2Images = (urls: string[]) => {
  const valid = urls.filter((u) => u && typeof u === 'string' && u.startsWith('http'));
  if (valid.length === 0) return;
  try {
    fetch('/api/upload/discard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ urls: valid }),
      keepalive: true,
    }).catch(() => {});
  } catch (err) {
    console.warn('Failed to discard R2 images:', err);
  }
};

export function R2ImageUploader({
  currentImageUrl = '',
  onUploaded,
  onUploadingChange,
  folder = 'products',
  label = 'صورة المستحضر',
}: R2ImageUploaderProps) {
  const [previewUrl, setPreviewUrl] = useState<string>(currentImageUrl);
  const [manualUrl, setManualUrl] = useState<string>(currentImageUrl);
  const [mode, setMode] = useState<'upload' | 'manual'>('upload');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  React.useEffect(() => {
    onUploadingChange?.(isUploading);
  }, [isUploading, onUploadingChange]);

  const newlyUploadedUrlsRef = useRef<string[]>([]);

  React.useEffect(() => {
    setPreviewUrl(currentImageUrl || '');
    setManualUrl(currentImageUrl || '');
  }, [currentImageUrl]);

  // Discard uncommitted R2 uploads when leaving the form without saving
  React.useEffect(() => {
    return () => {
      if (newlyUploadedUrlsRef.current.length > 0) {
        discardR2Images(newlyUploadedUrlsRef.current);
      }
    };
  }, []);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadFileToR2(file);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    await uploadFileToR2(file);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const uploadFileToR2 = async (file: File) => {
    setIsUploading(true);
    setUploadProgress(20);
    setStatusMessage(null);

    const MAX_SIZE = 25 * 1024 * 1024;
    const allowedExts = ['jpg', 'jpeg', 'png', 'webp', 'svg', 'gif', 'avif', 'jfif'];
    const ext = file.name.split('.').pop()?.toLowerCase() || '';

    if (!allowedExts.includes(ext)) {
      setIsUploading(false);
      setStatusMessage({
        type: 'error',
        text: `امتداد الملف غير مدعوم (.${ext}). يرجى اختيار صورة بصيغة JPG أو PNG أو WEBP أو SVG فقط.`,
      });
      return;
    }

    if (file.size > MAX_SIZE) {
      setIsUploading(false);
      setStatusMessage({
        type: 'error',
        text: `حجم الصورة (${(file.size / (1024 * 1024)).toFixed(1)} ميجابايت) يتجاوز الحد الأقصى المسموح به (25 ميجابايت).`,
      });
      return;
    }

    try {
      setUploadProgress(45);

      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);

      const res = await fetch('/api/upload/presigned-url', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || !data.success || !data.publicUrl) {
        throw new Error(data.message || 'فشل رفع الصورة إلى Cloudflare R2');
      }

      if (previewUrl && newlyUploadedUrlsRef.current.includes(previewUrl)) {
        discardR2Images([previewUrl]);
        newlyUploadedUrlsRef.current = newlyUploadedUrlsRef.current.filter((u) => u !== previewUrl);
      }

      setUploadProgress(100);
      setPreviewUrl(data.publicUrl);
      setManualUrl(data.publicUrl);
      newlyUploadedUrlsRef.current.push(data.publicUrl);
      onUploaded(data.publicUrl);
      setStatusMessage({
        type: 'success',
        text: 'تم رفع الصورة بنجاح إلى Cloudflare R2 وحفظ الرابط العام!',
      });
    } catch (err: any) {
      console.error('Upload error:', err);
      setStatusMessage({
        type: 'error',
        text: err.message || 'حدث خطأ أثناء رفع الصورة إلى Cloudflare R2',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleManualApply = () => {
    if (manualUrl.trim()) {
      setPreviewUrl(manualUrl.trim());
      onUploaded(manualUrl.trim());
      setStatusMessage({
        type: 'success',
        text: 'تم تحديث رابط الصورة بنجاح!',
      });
    }
  };

  const handleClear = () => {
    if (previewUrl && newlyUploadedUrlsRef.current.includes(previewUrl)) {
      discardR2Images([previewUrl]);
      newlyUploadedUrlsRef.current = newlyUploadedUrlsRef.current.filter((u) => u !== previewUrl);
    }
    setPreviewUrl('');
    setManualUrl('');
    onUploaded('');
    setStatusMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
        <span>طريقة تعيين الصورة:</span>
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              mode === 'upload'
                ? 'bg-white text-brand-deep shadow-xs font-black'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            رفع ملف عبر R2
          </button>
          <button
            type="button"
            onClick={() => setMode('manual')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              mode === 'manual'
                ? 'bg-white text-brand-deep shadow-xs font-black'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            رابط مباشر (URL)
          </button>
        </div>
      </div>

      {mode === 'upload' ? (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onClick={() => !isUploading && fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-3xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3 ${
            isUploading
              ? 'bg-brand-turquoise/5 border-brand-teal/40'
              : 'border-slate-300 hover:border-brand-teal bg-slate-50/50 hover:bg-slate-50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif,image/avif"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="w-14 h-14 rounded-2xl bg-white shadow-xs border border-slate-200 text-brand-teal flex items-center justify-center">
            {isUploading ? (
              <Loader2 className="w-7 h-7 text-brand-teal animate-spin" />
            ) : (
              <UploadCloud className="w-7 h-7 text-brand-teal" />
            )}
          </div>

          <div>
            <h4 className="font-extrabold text-sm text-slate-800">
              {isUploading ? 'جاري رفع الصورة إلى التخزين السحابي R2...' : 'اسحب الصورة هنا أو اضغط للاختيار'}
            </h4>
            <p className="text-xs text-slate-400 mt-1">
              يدعم PNG, JPG, WebP, SVG حتى 10 ميغابايت (رفع مباشر ومؤمّن إلى Cloudflare R2)
            </p>
          </div>

          {isUploading && (
            <div className="w-full max-w-xs bg-slate-200 rounded-full h-2 overflow-hidden mt-2">
              <div
                className="bg-brand-teal h-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}
        </div>
      ) : (
        <div className="flex gap-2">
          <input
            type="text"
            dir="ltr"
            placeholder="https://... أو /products/name.png"
            value={manualUrl}
            onChange={(e) => setManualUrl(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
          <button
            type="button"
            onClick={handleManualApply}
            className="px-4 py-2.5 rounded-xl bg-brand-deep text-white text-xs font-bold hover:bg-brand-teal transition-colors"
          >
            تطبيق
          </button>
        </div>
      )}

      {statusMessage && (
        <div
          className={`p-3 rounded-2xl border text-xs flex items-start gap-2.5 ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : statusMessage.type === 'info'
              ? 'bg-teal-50 border-teal-200 text-brand-deep'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {statusMessage.type === 'success' && (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          )}
          {statusMessage.type === 'info' && (
            <FileImage className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
          )}
          {statusMessage.type === 'error' && (
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          )}
          <span className="flex-1 font-medium">{statusMessage.text}</span>
        </div>
      )}

      {previewUrl && (
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-200 relative shrink-0 overflow-hidden flex items-center justify-center p-1">
              <Image
                src={previewUrl}
                alt={label}
                fill
                unoptimized
                sizes="64px"
                className="object-contain p-0.5"
              />
            </div>

            <div className="min-w-0">
              <span className="text-[11px] font-bold text-slate-400 block">معاينة الصورة المعتمدة:</span>
              <p className="text-xs font-mono text-slate-700 truncate max-w-sm sm:max-w-md" dir="ltr">
                {previewUrl}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={previewUrl}
              target="_blank"
              rel="noreferrer"
              className="p-2 rounded-xl text-slate-400 hover:text-brand-deep hover:bg-slate-50"
              title="فتح الرابط في نافذة جديدة"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={handleClear}
              className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50"
              title="حذف الصورة"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
