"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Award,
  ArrowRight,
  Save,
  CheckCircle2,
  AlertCircle,
  Globe,
  FileText,
  Image as ImageIcon,
} from "lucide-react";
import { FormLabelWithHelp } from "@/components/ui";
import { R2ImageUploader } from "@/components/admin/R2ImageUploader";
import { createSlug } from "@/lib/slug";

export default function AdminNewBrandPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [countryOfOrigin, setCountryOfOrigin] = useState("");
  const [description, setDescription] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [isFeatured, setIsFeatured] = useState(true);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!slug) {
      const generated = createSlug(val);
      if (generated) setSlug(generated);
    }
  };

  const handleAddBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isUploadingImage) return;

    if (!name.trim()) {
      setFeedback({
        type: "error",
        message: "يرجى إدخال اسم العلامة التجارية",
      });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/brands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          slug: slug.trim(),
          logoUrl: logoUrl.trim(),
          description: description.trim(),
          countryOfOrigin: countryOfOrigin.trim(),
          isFeatured,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "فشل في إضافة العلامة التجارية");
      }

      setFeedback({
        type: "success",
        message:
          data.message || "تم حفظ العلامة التجارية بنجاح في قاعدة البيانات!",
      });

      setTimeout(() => {
        router.push("/admin/brands");
      }, 800);
    } catch (err: any) {
      setFeedback({
        type: "error",
        message: err.message || "حدث خطأ أثناء حفظ العلامة التجارية",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-4xl mx-auto w-full">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <Link
              href="/admin"
              className="hover:text-brand-deep transition-colors"
            >
              لوحة التحكم
            </Link>
            <span>/</span>
            <Link
              href="/admin/brands"
              className="hover:text-brand-deep transition-colors"
            >
              العلامات التجارية والمخابر
            </Link>
            <span>/</span>
            <span className="text-slate-800 font-semibold">
              إضافة علامة تجارية جديدة
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-deep text-white flex items-center justify-center shadow-md shadow-brand-deep/20">
              <Award className="w-5 h-5" />
            </div>
            إضافة علامة تجارية جديدة
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            أدخل بيانات العلامة التجارية، بلد المنشأ، والشعار الرسمي لعرضها في
            المتجر.
          </p>
        </div>

        <Link
          href="/admin/brands"
          className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors inline-flex items-center gap-1.5 shadow-xs"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للعلامات التجارية</span>
        </Link>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-2xl border text-xs sm:text-sm flex items-start gap-3 transition-all ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          )}
          <div className="flex-1 font-bold">{feedback.message}</div>
        </div>
      )}

      <form onSubmit={handleAddBrand} className="space-y-8">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <h2 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <Globe className="w-4 h-4 text-brand-teal" />
            البيانات الأساسية للعلامة التجارية
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <FormLabelWithHelp
                label="اسم العلامة التجارية (الماركة)"
                htmlFor="newBrandName"
                required
                badge="إجباري"
                helpText="الاسم الرسمي المعتمد للماركة أو المخبر المصنع (مثال: La Roche-Posay أو CeraVe)."
              />
              <input
                id="newBrandName"
                type="text"
                required
                placeholder="مثال: La Roche-Posay"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-bold"
              />
            </div>

            <div>
              <FormLabelWithHelp
                label="الرابط الدائم (Slug)"
                htmlFor="newBrandSlug"
                badge="عربي أو لاتيني"
                helpText="المعرف الفريد في رابط صفحة العلامة التجارية (مثال: la-roche-posay أو بودشيش). يتم توليده تلقائياً من الاسم."
              />
              <input
                id="newBrandSlug"
                type="text"
                placeholder="la-roche-posay"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-mono"
              />
            </div>

            <div>
              <FormLabelWithHelp
                label="بلد المنشأ والمقر"
                htmlFor="newBrandCountry"
                required
                badge="إجباري"
                helpText="الدولة المصنعة أو مقر المخبر الأصلي (مثال: فرنسا، إسبانيا، ألمانيا، الجزائر)."
              />
              <input
                id="newBrandCountry"
                type="text"
                required
                placeholder="مثال: فرنسا (France)"
                value={countryOfOrigin}
                onChange={(e) => setCountryOfOrigin(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-medium"
              />
            </div>

            <div>
              <FormLabelWithHelp
                label="التمييز في الصفحة الرئيسية"
                htmlFor="newBrandFeatured"
                helpText="عند تفعيل هذا الخيار تظهر العلامة التجارية ضمن الماركات البارزة والموصى بها في المتجر."
              />
              <label
                htmlFor="newBrandFeatured"
                className="flex items-center gap-3 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer hover:bg-slate-100/70 transition-colors"
              >
                <input
                  id="newBrandFeatured"
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 accent-brand-deep rounded"
                />
                <span className="text-xs sm:text-sm font-bold text-slate-800">
                  إدراج كعلامة تجارية مميزة (Featured Brand)
                </span>
              </label>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-5">
          <h2 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-brand-teal" />
            شعار العلامة التجارية (Logo)
          </h2>

          <div>
            <FormLabelWithHelp
              label="شعار العلامة التجارية (Logo - اختياري)"
              badge="R2"
              helpText="يمكنك رفع شعار الماركة عبر Cloudflare R2 أو إدخال رابط مباشر بصيغة PNG أو WebP أو SVG."
            />
            <R2ImageUploader
              currentImageUrl={logoUrl}
              onUploaded={(url) => setLogoUrl(url)}
              onUploadingChange={setIsUploadingImage}
              folder="brands"
              label={name || "شعار الماركة"}
            />
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-5">
          <h2 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <FileText className="w-4 h-4 text-brand-teal" />
            النبذة التعريفية
          </h2>

          <div>
            <FormLabelWithHelp
              label="نبذة عن العلامة التجارية"
              htmlFor="newBrandDesc"
              helpText="فقرة توضيحية عن تاريخ الماركة وتخصصها في العناية والصحة، تظهر في صفحة العلامة التجارية للزبائن."
            />
            <textarea
              id="newBrandDesc"
              rows={4}
              placeholder="مخبر متخصص في إنتاج مستحضرات العناية بالبشرة الحساسة..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-medium leading-relaxed"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/admin/brands"
            className="px-5 py-3 rounded-2xl border border-slate-200 bg-white text-slate-700 font-bold text-xs sm:text-sm hover:bg-slate-50 transition-colors"
          >
            إلغاء والعودة
          </Link>
          <button
            type="submit"
            disabled={isSubmitting || isUploadingImage}
            className="px-8 py-3 rounded-2xl bg-linear-to-r from-brand-deep via-brand-teal to-brand-green text-white font-black text-xs sm:text-sm shadow-lg shadow-brand-deep/20 hover:opacity-95 disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer transition-all"
          >
            {isUploadingImage ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>
              {isSubmitting
                ? "جاري الحفظ..."
                : isUploadingImage
                ? "جاري رفع الشعار..."
                : "حفظ وإضافة العلامة التجارية"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}

