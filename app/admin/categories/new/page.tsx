"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Layers,
  ArrowRight,
  Save,
  CheckCircle2,
  AlertCircle,
  FolderTree,
  FileText,
  Image as ImageIcon,
  Droplets,
  Scissors,
  Heart,
  ShoppingBag,
  ShieldCheck,
  Sun,
  Baby,
  Activity,
  Tag,
  Loader2,
} from "lucide-react";
import { FormLabelWithHelp } from "@/components/ui";
import { R2ImageUploader } from "@/components/admin/R2ImageUploader";
import { createSlug } from "@/lib/slug";

const CATEGORY_ICON_OPTIONS = [
  { id: "Droplets", label: "قطرات عناية وترطيب (Droplets)", Icon: Droplets },
  { id: "Scissors", label: "عناية بالشعر (Scissors)", Icon: Scissors },
  { id: "Heart", label: "صحة وفيتامينات (Heart)", Icon: Heart },
  { id: "Sun", label: "وقاية من الشمس (Sun)", Icon: Sun },
  { id: "Baby", label: "عناية بالطفل والأم (Baby)", Icon: Baby },
  { id: "Activity", label: "أجهزة ومستلزمات صحية (Activity)", Icon: Activity },
  { id: "ShoppingBag", label: "مستحضرات عامة (ShoppingBag)", Icon: ShoppingBag },
  { id: "ShieldCheck", label: "حماية وعناية متخصصة (ShieldCheck)", Icon: ShieldCheck },
  { id: "Tag", label: "عروض وتخفيضات (Tag)", Icon: Tag },
];

interface FlatCategoryOption {
  _id: string;
  nameAr: string;
  nameFr?: string;
  slug: string;
  level: number;
  pathAr: string;
  parentCategory: string | null;
}

function AdminNewCategoryForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialParent = searchParams.get("parent") || "";

  const [categories, setCategories] = useState<FlatCategoryOption[]>([]);
  const [nameAr, setNameAr] = useState("");
  const [nameFr, setNameFr] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [slug, setSlug] = useState("");
  const [icon, setIcon] = useState("Droplets");
  const [descriptionAr, setDescriptionAr] = useState("");
  const [image, setImage] = useState("");
  const [parentCategory, setParentCategory] = useState(initialParent);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/categories?flat=true")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.categories)) {
          setCategories(data.categories);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (initialParent && !parentCategory) {
      setParentCategory(initialParent);
    }
  }, [initialParent, parentCategory]);

  const handleNameArChange = (val: string) => {
    setNameAr(val);
    if (!slug) {
      const generated = createSlug(val);
      if (generated) setSlug(generated);
    }
  };

  const handleNameEnOrFrChange = (val: string, lang: "fr" | "en") => {
    if (lang === "fr") setNameFr(val);
    else setNameEn(val);

    if (!slug) {
      const generated = createSlug(val);
      if (generated) setSlug(generated);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isUploadingImage) return;

    if (!nameAr.trim()) {
      setFeedback({
        type: "error",
        message: "يرجى إدخال اسم القسم باللغة العربية",
      });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nameAr: nameAr.trim(),
          nameFr: nameFr.trim(),
          nameEn: nameEn.trim(),
          slug: slug.trim(),
          icon,
          image: image.trim(),
          descriptionAr: descriptionAr.trim(),
          parentCategory: parentCategory || null,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || data.error || "فشل في إضافة القسم");
      }

      setFeedback({
        type: "success",
        message: data.message || "تم حفظ القسم بنجاح في قاعدة البيانات!",
      });

      setTimeout(() => {
        router.push("/admin/categories");
      }, 800);
    } catch (err: any) {
      setFeedback({
        type: "error",
        message: err.message || "حدث خطأ أثناء حفظ القسم",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedParentDoc = categories.find((c) => c._id === parentCategory);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl mx-auto w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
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
              href="/admin/categories"
              className="hover:text-brand-deep transition-colors"
            >
              إدارة الأقسام والتصنيفات
            </Link>
            <span>/</span>
            <span className="text-slate-800 font-semibold">
              إضافة قسم أو تصنيف جديد
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-deep text-white flex items-center justify-center shadow-md shadow-brand-deep/20">
              <Layers className="w-5 h-5" />
            </div>
            إضافة قسم أو تصنيف جديد
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            أنشئ قسماً رئيسياً جديداً، أو تصنيفاً فرعياً، أو فئة فرعية لفئة فرعية واربطها بشجرة الأقسام.
          </p>
        </div>

        <Link
          href="/admin/categories"
          className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors inline-flex items-center gap-1.5 shadow-xs"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للأقسام</span>
        </Link>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-2xl border text-xs sm:text-sm flex items-start gap-3 shadow-md animate-in fade-in slide-in-from-top-2 duration-200 ${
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

      <form onSubmit={handleAddCategory} className="space-y-8">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <h2 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <FolderTree className="w-4 h-4 text-brand-teal" />
            هوية القسم والهيكل الشجري
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <FormLabelWithHelp
                label="القسم الأب (لتصنيف فرعي أو فئة فرعية للفرعية)"
                htmlFor="newCatParent"
                badge={selectedParentDoc ? (selectedParentDoc.level === 0 ? "فرعي" : "فرعي للفرعي") : "مستقل"}
                helpText="اتركه فارغاً لإنشاء قسم رئيسي، أو اختر قسماً رئيسياً لإضافة تصنيف فرعي، أو اختر تصنيفاً فرعياً لإضافة فئة فرعية له (المستوى 3)."
              />
              <select
                id="newCatParent"
                value={parentCategory}
                onChange={(e) => setParentCategory(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-bold"
              >
                <option value="">-- قسم رئيسي مستقل (Level 1) --</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.level === 0
                      ? `[رئيسي] ${c.nameAr}`
                      : c.level === 1
                      ? `  └─ [فرعي] ${c.nameAr} (تابع لـ: ${c.pathAr})`
                      : `    └─ [فرعي 2] ${c.nameAr} (تابع لـ: ${c.pathAr})`}
                  </option>
                ))}
              </select>
              {selectedParentDoc && (
                <p className="text-[11px] text-brand-teal font-bold mt-1.5 flex items-center gap-1">
                  <span>المسار الكامل:</span>
                  <span className="font-mono">{selectedParentDoc.pathAr} &gt; {nameAr || "القسم الجديد"}</span>
                </p>
              )}
            </div>

            <div>
              <FormLabelWithHelp
                label="الأيقونة التعبيرية للقسم"
                htmlFor="newCatIcon"
                helpText="الأيقونة التي تظهر بجانب اسم القسم في شريط التصفح والبطاقات التفاعلية."
              />
              <select
                id="newCatIcon"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-bold"
              >
                {CATEGORY_ICON_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <FormLabelWithHelp
                label="اسم القسم بالعربية"
                htmlFor="newCatNameAr"
                required
                badge="إجباري"
                helpText="الاسم الرسمي المعتمد للقسم باللغة العربية الذي يظهر في القائمة وشجرة الأقسام."
              />
              <input
                id="newCatNameAr"
                type="text"
                required
                placeholder="مثال: العناية بالبشرة أو سيرومات الوجه"
                value={nameAr}
                onChange={(e) => handleNameArChange(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-bold"
              />
            </div>

            <div>
              <FormLabelWithHelp
                label="الرابط الدائم (Slug)"
                htmlFor="newCatSlug"
                badge="عربي أو لاتيني"
                helpText="المعرف الفريد في رابط صفحة القسم (مثال: skincare أو سيرومات-الوجه). يتم توليده تلقائياً."
              />
              <input
                id="newCatSlug"
                type="text"
                placeholder="skincare أو سيرومات-الوجه"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-mono"
              />
            </div>

            <div>
              <FormLabelWithHelp
                label="اسم القسم بالفرنسية"
                htmlFor="newCatNameFr"
                badge="اختياري"
                helpText="اسم القسم المعروض للمستخدمين عند اختيار واجهة اللغة الفرنسية."
              />
              <input
                id="newCatNameFr"
                type="text"
                dir="ltr"
                placeholder="e.g. Soins de la Peau"
                value={nameFr}
                onChange={(e) => handleNameEnOrFrChange(e.target.value, "fr")}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-medium text-start"
              />
            </div>

            <div>
              <FormLabelWithHelp
                label="اسم القسم بالإنجليزية"
                htmlFor="newCatNameEn"
                badge="اختياري"
                helpText="اسم القسم المعروض للمستخدمين عند اختيار واجهة اللغة الإنجليزية."
              />
              <input
                id="newCatNameEn"
                type="text"
                dir="ltr"
                placeholder="e.g. Skincare"
                value={nameEn}
                onChange={(e) => handleNameEnOrFrChange(e.target.value, "en")}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-medium text-start"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <h2 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-brand-teal" />
            صورة القسم والوصف التوضيحي
          </h2>

          <div className="space-y-6">
            <div>
              <FormLabelWithHelp
                label="صورة الغلاف للقسم"
                htmlFor="newCatImage"
                badge="R2 Cloudflare"
                helpText="صورة غلاف أنيقة وعالية الدقة تظهر في رأس صفحة القسم والبطاقات التعريفية."
              />
              <R2ImageUploader
                currentImageUrl={image}
                onUploaded={setImage}
                onUploadingChange={setIsUploadingImage}
                folder="categories"
                label="صورة الغلاف للقسم"
              />
            </div>

            <div>
              <FormLabelWithHelp
                label="الوصف التوضيحي للقسم (بالعربية)"
                htmlFor="newCatDescAr"
                badge="اختياري"
                helpText="نبذة مختصرة تشرح نوعية المستحضرات المندرجة تحت هذا القسم وتظهر في أعلى صفحة القسم لتحسين السيو وتجربة الزائر."
              />
              <textarea
                id="newCatDescAr"
                rows={3}
                placeholder="اكتب نبذة توضيحية مختصرة عن هذا القسم..."
                value={descriptionAr}
                onChange={(e) => setDescriptionAr(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-medium"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/admin/categories"
            className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors"
          >
            إلغاء
          </Link>
          <button
            type="submit"
            disabled={isSubmitting || isUploadingImage}
            className="px-6 py-2.5 rounded-xl bg-linear-to-r from-brand-deep via-brand-teal to-brand-green text-white text-xs font-black shadow-md shadow-brand-deep/20 hover:opacity-95 transition-all inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>جاري الحفظ...</span>
              </>
            ) : isUploadingImage ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>جاري رفع الصورة...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>حفظ القسم الجديد</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function AdminNewCategoryPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-slate-500 font-bold flex items-center justify-center gap-2">
          <Loader2 className="w-6 h-6 animate-spin text-brand-teal" />
          <span>جاري التحميل...</span>
        </div>
      }
    >
      <AdminNewCategoryForm />
    </Suspense>
  );
}
