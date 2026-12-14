"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Image as ImageIcon,
  ArrowRight,
  Save,
  CheckCircle2,
  AlertCircle,
  Link2,
  FileText,
  Globe,
  Monitor,
  Smartphone,
} from "lucide-react";
import { FormLabelWithHelp } from "@/components/ui";
import { R2ImageUploader } from "@/components/admin/R2ImageUploader";

export default function AdminNewBannerPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [titleFr, setTitleFr] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [subtitleFr, setSubtitleFr] = useState("");
  const [subtitleEn, setSubtitleEn] = useState("");
  const [badgeText, setBadgeText] = useState("عرض حصري");
  const [badgeTextFr, setBadgeTextFr] = useState("");
  const [badgeTextEn, setBadgeTextEn] = useState("");
  const [imageUrlDesktop, setImageUrlDesktop] = useState("");
  const [imageUrlMobile, setImageUrlMobile] = useState("");
  const [linkUrl, setLinkUrl] = useState("/products");
  const [buttonText, setButtonText] = useState("اكتشف الآن");
  const [buttonTextFr, setButtonTextFr] = useState("");
  const [buttonTextEn, setButtonTextEn] = useState("");
  const [sortOrder, setSortOrder] = useState<number>(1);
  const [isActive, setIsActive] = useState(true);
  const [showOptionalLangs, setShowOptionalLangs] = useState(false);
  const [isUploadingDesktop, setIsUploadingDesktop] = useState(false);
  const [isUploadingMobile, setIsUploadingMobile] = useState(false);
  const isUploadingImages = isUploadingDesktop || isUploadingMobile;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/admin/banners")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.banners)) {
          setSortOrder(data.banners.length + 1);
        }
      })
      .catch(() => {});
  }, []);

  const handleAddBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isUploadingImages) return;

    if (!title.trim() || !imageUrlDesktop.trim() || !linkUrl.trim()) {
      setFeedback({
        type: "error",
        message: "يرجى ملء العنوان الرئيسي وصورة اللافتة ورابط التوجيه",
      });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/banners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          titleFr: titleFr.trim(),
          titleEn: titleEn.trim(),
          subtitle: subtitle.trim(),
          subtitleFr: subtitleFr.trim(),
          subtitleEn: subtitleEn.trim(),
          badgeText: badgeText.trim(),
          badgeTextFr: badgeTextFr.trim(),
          badgeTextEn: badgeTextEn.trim(),
          imageUrlDesktop: imageUrlDesktop.trim(),
          imageUrlMobile: imageUrlMobile.trim() || imageUrlDesktop.trim(),
          linkUrl: linkUrl.trim(),
          buttonText: buttonText.trim(),
          buttonTextFr: buttonTextFr.trim(),
          buttonTextEn: buttonTextEn.trim(),
          sortOrder: Number(sortOrder) || 1,
          isActive,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "فشل في حفظ اللافتة الإعلانية");
      }

      setFeedback({
        type: "success",
        message: "تم حفظ ونشر اللافتة بنجاح، تظهر الآن في واجهة المتجر!",
      });

      setTimeout(() => {
        router.push("/admin/banners");
      }, 800);
    } catch (err: any) {
      setFeedback({
        type: "error",
        message: err.message || "حدث خطأ أثناء حفظ اللافتة",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-5xl mx-auto w-full">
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
              href="/admin/banners"
              className="hover:text-brand-deep transition-colors"
            >
              إدارة اللافتات الإعلانية
            </Link>
            <span>/</span>
            <span className="text-slate-800 font-semibold">
              إضافة لافتة إعلانية جديدة
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-deep text-white flex items-center justify-center shadow-md shadow-brand-deep/20">
              <ImageIcon className="w-5 h-5" />
            </div>
            إضافة لافتة إعلانية جديدة للسلايدر
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            قم بإعداد شريحة إعلانية جديدة للصفحة الرئيسية مع دعم شاشات الحاسوب
            والهواتف والتوصيل للـ 69 ولاية.
          </p>
        </div>

        <Link
          href="/admin/banners"
          className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors inline-flex items-center gap-1.5 shadow-xs"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للافتات</span>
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

      <form onSubmit={handleAddBanner} className="space-y-8">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <h2 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <FileText className="w-4 h-4 text-brand-teal" />
            النصوص الإعلانية وزر الإجراء (بالعربية)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <FormLabelWithHelp
                label="عنوان اللافتة الرئيسي (Headline)"
                htmlFor="bannerTitleInput"
                required
                badge="إجباري"
                helpText="النص الكبير والبارز الذي يظهر في مقدمة الشريحة لجذب انتباه المتسوقين."
              />
              <input
                id="bannerTitleInput"
                type="text"
                required
                placeholder="مثال: عناية متكاملة وترطيب عميق مع أرقى الماركات"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-bold"
              />
            </div>

            <div className="md:col-span-2">
              <FormLabelWithHelp
                label="النص الفرعي / الوصف التشويقي"
                htmlFor="bannerSubtitleInput"
                helpText="نص تفصيلي تحت العنوان يوضح نسبة التخفيض، المزايا، أو أسماء المستحضرات المشمولة."
              />
              <textarea
                id="bannerSubtitleInput"
                rows={2}
                placeholder="مثال: خصم حتى 30% على مستحضرات حماية البشرة مع توصيل سريع لكافة الـ 69 ولاية"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-medium resize-none"
              />
            </div>

            <div>
              <FormLabelWithHelp
                label="نص الشارة العلوية (Badge)"
                htmlFor="bannerBadgeInput"
                helpText="الكلمة الترويجية التي تظهر داخل الكبسولة أعلى العنوان (مثال: تخفيضات موسمية حصرية أو الأكثر مبيعاً)."
              />
              <input
                id="bannerBadgeInput"
                type="text"
                placeholder="عرض حصري"
                value={badgeText}
                onChange={(e) => setBadgeText(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-bold"
              />
            </div>

            <div>
              <FormLabelWithHelp
                label="نص زر الإجراء (Button CTA)"
                htmlFor="bannerButtonTextInput"
                helpText="النص المكتوب على زر التحويل (مثال: اكتشف الآن أو تسوق العروض)."
              />
              <input
                id="bannerButtonTextInput"
                type="text"
                placeholder="اكتشف الآن"
                value={buttonText}
                onChange={(e) => setButtonText(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-bold"
              />
            </div>
          </div>

          <div className="border border-slate-200/80 rounded-2xl p-4 bg-slate-50/60 space-y-3">
            <button
              type="button"
              onClick={() => setShowOptionalLangs(!showOptionalLangs)}
              className="flex items-center justify-between w-full text-xs font-bold text-slate-700 hover:text-brand-deep cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-brand-teal" />
                <span>الترجمات الاختيارية (فرنسية / إنجليزية)</span>
                <span className="text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full font-medium">
                  اختياري
                </span>
              </span>
              <span className="text-brand-teal text-xs font-bold">
                {showOptionalLangs ? "إخفاء الترجمات" : "إظهار وإدخال الترجمات"}
              </span>
            </button>

            {showOptionalLangs && (
              <div className="pt-4 border-t border-slate-200/70 grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="p-4 bg-white rounded-2xl border border-slate-200/60 space-y-3">
                  <span className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                    <span>🇫🇷</span>
                    <span>النسخة الفرنسية (Optionnel en Français)</span>
                  </span>
                  <div>
                    <FormLabelWithHelp
                      label="العنوان بالفرنسية (Titre)"
                      htmlFor="bannerTitleFr"
                      badge="اختياري"
                      helpText="إذا تُرك فارغاً فسيتم إظهار العنوان العربي عند اختيار اللغة الفرنسية."
                    />
                    <input
                      id="bannerTitleFr"
                      type="text"
                      dir="ltr"
                      placeholder="Ex: Soins Complets et Hydratation..."
                      value={titleFr}
                      onChange={(e) => setTitleFr(e.target.value)}
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-xs font-medium"
                    />
                  </div>
                  <div>
                    <FormLabelWithHelp
                      label="الوصف بالفرنسية (Sous-titre)"
                      htmlFor="bannerSubtitleFr"
                      badge="اختياري"
                      helpText="نص تفصيلي تحت العنوان باللغة الفرنسية."
                    />
                    <input
                      id="bannerSubtitleFr"
                      type="text"
                      dir="ltr"
                      placeholder="Ex: Jusqu'à 30% de remise sur les soins solaires..."
                      value={subtitleFr}
                      onChange={(e) => setSubtitleFr(e.target.value)}
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-xs font-medium"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <FormLabelWithHelp
                        label="الشارة (Badge FR)"
                        htmlFor="bannerBadgeFr"
                        badge="اختياري"
                        helpText="نص الشارة العلوية بالفرنسية."
                      />
                      <input
                        id="bannerBadgeFr"
                        type="text"
                        dir="ltr"
                        placeholder="Offre Exclusive"
                        value={badgeTextFr}
                        onChange={(e) => setBadgeTextFr(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-xs"
                      />
                    </div>
                    <div>
                      <FormLabelWithHelp
                        label="زر الإجراء (Bouton FR)"
                        htmlFor="bannerButtonFr"
                        badge="اختياري"
                        helpText="نص زر الإجراء بالفرنسية."
                      />
                      <input
                        id="bannerButtonFr"
                        type="text"
                        dir="ltr"
                        placeholder="Découvrir"
                        value={buttonTextFr}
                        onChange={(e) => setButtonTextFr(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-white rounded-2xl border border-slate-200/60 space-y-3">
                  <span className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                    <span>🇬🇧</span>
                    <span>النسخة الإنجليزية (Optional in English)</span>
                  </span>
                  <div>
                    <FormLabelWithHelp
                      label="العنوان بالإنجليزية (Title)"
                      htmlFor="bannerTitleEn"
                      badge="اختياري"
                      helpText="إذا تُرك فارغاً فسيتم إظهار العنوان العربي عند اختيار اللغة الإنجليزية."
                    />
                    <input
                      id="bannerTitleEn"
                      type="text"
                      dir="ltr"
                      placeholder="Ex: Complete Care and Deep Hydration..."
                      value={titleEn}
                      onChange={(e) => setTitleEn(e.target.value)}
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-xs font-medium"
                    />
                  </div>
                  <div>
                    <FormLabelWithHelp
                      label="الوصف بالإنجليزية (Subtitle)"
                      htmlFor="bannerSubtitleEn"
                      badge="اختياري"
                      helpText="نص تفصيلي تحت العنوان باللغة الإنجليزية."
                    />
                    <input
                      id="bannerSubtitleEn"
                      type="text"
                      dir="ltr"
                      placeholder="Ex: Up to 30% off on premium skincare..."
                      value={subtitleEn}
                      onChange={(e) => setSubtitleEn(e.target.value)}
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-xs font-medium"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <FormLabelWithHelp
                        label="الشارة (Badge EN)"
                        htmlFor="bannerBadgeEn"
                        badge="اختياري"
                        helpText="نص الشارة العلوية بالإنجليزية."
                      />
                      <input
                        id="bannerBadgeEn"
                        type="text"
                        dir="ltr"
                        placeholder="Exclusive Offer"
                        value={badgeTextEn}
                        onChange={(e) => setBadgeTextEn(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-xs"
                      />
                    </div>
                    <div>
                      <FormLabelWithHelp
                        label="زر الإجراء (Button EN)"
                        htmlFor="bannerButtonEn"
                        badge="اختياري"
                        helpText="نص زر الإجراء بالإنجليزية."
                      />
                      <input
                        id="bannerButtonEn"
                        type="text"
                        dir="ltr"
                        placeholder="Discover Now"
                        value={buttonTextEn}
                        onChange={(e) => setButtonTextEn(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <h2 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <Monitor className="w-4 h-4 text-brand-teal" />
            صور اللافتة لشاشات الحاسوب والهواتف
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <FormLabelWithHelp
                label="صورة شاشات الحواسيب وسطح المكتب (Desktop Banner)"
                required
                badge="إجباري - R2"
                helpText="صورة عريضة عالية الجودة (يفضل أبعاد 1920x600 بكسل أو 1600x600 بكسل) تظهر للمتصفحين من الحاسوب والتابلت."
              />
              <R2ImageUploader
                currentImageUrl={imageUrlDesktop}
                onUploaded={(url) => setImageUrlDesktop(url)}
                onUploadingChange={setIsUploadingDesktop}
                folder="banners"
                label={title || "صورة الديسكتوب"}
              />
            </div>

            <div>
              <FormLabelWithHelp
                label="صورة مخصصة للهواتف (Mobile Banner - اختياري)"
                badge="اختياري - R2"
                helpText="إذا تركت هذا الحقل فارغاً فسيتم تلقائياً استخدام صورة سطح المكتب."
              />
              <R2ImageUploader
                currentImageUrl={imageUrlMobile}
                onUploaded={(url) => setImageUrlMobile(url)}
                onUploadingChange={setIsUploadingMobile}
                folder="banners"
                label={title ? `${title} - موبايل` : "صورة الموبايل"}
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <h2 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <Link2 className="w-4 h-4 text-brand-teal" />
            رابط التوجيه وإعدادات الظهور
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <FormLabelWithHelp
                label="رابط التوجيه (Target Link)"
                htmlFor="bannerLinkInput"
                required
                badge="إجباري"
                helpText="المسار الذي ينتقل إليه المتسوق فور الضغط على اللافتة (مثال: /category/skincare أو /products أو /offers)."
              />
              <input
                id="bannerLinkInput"
                type="text"
                required
                dir="ltr"
                placeholder="/category/skincare"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-mono"
              />
            </div>

            <div>
              <FormLabelWithHelp
                label="ترتيب العرض بالسلايدر (Sort Order)"
                htmlFor="bannerOrderInput"
                required
                helpText="رقم ترتيب الشريحة في السلايدر (1 يظهر أولاً، 2 ثانياً، وهكذا)."
              />
              <input
                id="bannerOrderInput"
                type="number"
                min={1}
                required
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-bold"
              />
            </div>

            <div>
              <FormLabelWithHelp
                label="حالة تفعيل اللافتة"
                htmlFor="bannerActiveCheck"
                helpText="تحديد ما إذا كانت اللافتة نشطة وظاهرة للجمهور فور حفظها."
              />
              <label
                htmlFor="bannerActiveCheck"
                className="flex items-center gap-3 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer hover:bg-slate-100/70 transition-colors"
              >
                <input
                  id="bannerActiveCheck"
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 accent-brand-deep rounded"
                />
                <span className="text-xs sm:text-sm font-bold text-slate-800">
                  تفعيل ونشر اللافتة مباشرة
                </span>
              </label>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/admin/banners"
            className="px-5 py-3 rounded-2xl border border-slate-200 bg-white text-slate-700 font-bold text-xs sm:text-sm hover:bg-slate-50 transition-colors"
          >
            إلغاء والعودة
          </Link>
          <button
            type="submit"
            disabled={isSubmitting || isUploadingImages}
            className="px-8 py-3 rounded-2xl bg-linear-to-r from-brand-deep via-brand-teal to-brand-green text-white font-black text-xs sm:text-sm shadow-lg shadow-brand-deep/20 hover:opacity-95 disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer transition-all"
          >
            {isUploadingImages ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>
              {isSubmitting
                ? "جارٍ الحفظ والنشر..."
                : isUploadingImages
                ? "جاري رفع الصور..."
                : "حفظ ونشر اللافتة في الموقع"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}

