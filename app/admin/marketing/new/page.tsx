"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Sliders,
  ArrowRight,
  Save,
  CheckCircle2,
  AlertCircle,
  Package,
  Search,
  Check,
  Zap,
  Layers,
  Palette,
  FileText,
  Globe,
  Loader2,
} from "lucide-react";
import { FormLabelWithHelp } from "@/components/ui";
import { MockProduct } from "@/lib/data/mockData";
import {
  SelectionType,
  DynamicCriteria,
} from "@/app/admin/marketing/page";

const EMOJI_OPTIONS = [
  "🏷️",
  "💎",
  "🔥",
  "🌿",
  "💧",
  "🧴",
  "🌸",
  "⭐",
  "🎯",
  "👑",
  "🧼",
];

const DYNAMIC_CRITERIA_OPTIONS: {
  id: DynamicCriteria;
  label: string;
  desc: string;
}[] = [
  {
    id: "on_sale",
    label: "تخفيضات كبرى وعروض حصرية",
    desc: "استعلام تلقائي للمستحضرات التي تحتوي على نسبة خصم (Discount > 0%)",
  },
  {
    id: "best_sellers",
    label: "الأكثر مبيعاً وطلباً",
    desc: "استعلام تلقائي للمستحضرات الأكثر شراءً وطلباً في المتجر",
  },
  {
    id: "featured",
    label: "مستحضرات مميزة وموصى بها",
    desc: "استعلام تلقائي للمستحضرات التي تم تعيينها كـ Featured",
  },
  {
    id: "most_viewed",
    label: "الأكثر تصفحاً ومشاهدة",
    desc: "استعلام تلقائي للمستحضرات الأعلى زيارة ومشاهدة",
  },
  {
    id: "by_category",
    label: "حسب تصنيف وقسم محدد",
    desc: "استعلام تلقائي لكافة مستحضرات قسم معين تختاره أدناه",
  },
];

const BACKGROUND_OPTIONS = [
  { id: "", label: "أبيض كلاسيكي نقي" },
  {
    id: "bg-linear-to-r from-teal-50 via-emerald-50/40 to-white",
    label: "تدرج تركوازي وزمردي هادئ",
  },
  {
    id: "bg-linear-to-r from-slate-50 to-slate-100",
    label: "رمادي عصري ناعم",
  },
  {
    id: "bg-linear-to-r from-brand-deep/5 via-brand-teal/5 to-transparent",
    label: "هوية المتجر الخضراء الفاخرة",
  },
];

export default function AdminNewMarketingSectionPage() {
  const router = useRouter();

  const [catalogProducts, setCatalogProducts] = useState<MockProduct[]>([]);
  const [categoriesList, setCategoriesList] = useState<any[]>([]);

  const [title, setTitle] = useState("");
  const [titleFr, setTitleFr] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [subtitleFr, setSubtitleFr] = useState("");
  const [subtitleEn, setSubtitleEn] = useState("");
  const [emoji, setEmoji] = useState("🏷️");
  const [badge, setBadge] = useState("جديد");
  const [badgeFr, setBadgeFr] = useState("");
  const [badgeEn, setBadgeEn] = useState("");
  const [selectionType, setSelectionType] = useState<SelectionType>("manual");
  const [dynamicCriteria, setDynamicCriteria] =
    useState<DynamicCriteria>("on_sale");
  const [targetCategory, setTargetCategory] = useState<string>("all");
  const [limit, setLimit] = useState<number>(8);
  const [backgroundColor, setBackgroundColor] = useState<string>("");
  const [order, setOrder] = useState<number>(1);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);

  const [pickerSearch, setPickerSearch] = useState("");
  const [pickerCategory, setPickerCategory] = useState("all");

  const [isCreating, setIsCreating] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    const loadInitial = async () => {
      try {
        const [secRes, prodRes, catRes] = await Promise.all([
          fetch("/api/admin/marketing"),
          fetch("/api/admin/products"),
          fetch("/api/categories?limit=50"),
        ]);

        if (secRes.ok) {
          const secData = await secRes.json();
          if (secData.success && Array.isArray(secData.sections)) {
            setOrder(secData.sections.length + 1);
          }
        }

        if (prodRes.ok) {
          const prodData = await prodRes.json();
          if (prodData.success && Array.isArray(prodData.products)) {
            setCatalogProducts(prodData.products);
          }
        }

        if (catRes.ok) {
          const catData = await catRes.json();
          if (catData.success && Array.isArray(catData.categories)) {
            setCategoriesList(catData.categories);
          }
        }
      } catch (err) {
        console.warn("Failed to load initial marketing data:", err);
      }
    };
    loadInitial();
  }, []);

  const filteredProducts = catalogProducts.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(pickerSearch.toLowerCase()) ||
      (p.brand && p.brand.toLowerCase().includes(pickerSearch.toLowerCase())) ||
      (p.category &&
        p.category.toLowerCase().includes(pickerSearch.toLowerCase()));

    const matchesCat =
      pickerCategory === "all" || p.categorySlug === pickerCategory;
    return matchesSearch && matchesCat;
  });

  const toggleProductSelection = (productId: string) => {
    setSelectedProductIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );
  };

  const handleCreateSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFeedback({
        type: "error",
        message: "يرجى إدخال عنوان القسم الترويجي بالعربية",
      });
      return;
    }

    setIsCreating(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/marketing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          titleFr: titleFr.trim() || undefined,
          titleEn: titleEn.trim() || undefined,
          subtitle: subtitle.trim(),
          subtitleFr: subtitleFr.trim() || undefined,
          subtitleEn: subtitleEn.trim() || undefined,
          emoji: emoji.trim() || "🏷️",
          badge: badge.trim() || "جديد",
          badgeTextFr: badgeFr.trim() || undefined,
          badgeTextEn: badgeEn.trim() || undefined,
          selectionType,
          dynamicCriteria,
          targetCategory:
            selectionType === "dynamic"
              ? targetCategory === "all"
                ? null
                : targetCategory
              : null,
          limit: selectionType === "dynamic" ? Number(limit) || 8 : 0,
          backgroundColor,
          order,
          productIds: selectionType === "manual" ? selectedProductIds : [],
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "فشل في حفظ القسم الترويجي");
      }

      setFeedback({
        type: "success",
        message: "تم إنشاء القسم الترويجي بنجاح وحفظه في قاعدة البيانات!",
      });

      setTimeout(() => {
        router.push("/admin/marketing");
      }, 800);
    } catch (err: any) {
      setFeedback({
        type: "error",
        message: err.message || "تعذر إضافة القسم الترويجي",
      });
    } finally {
      setIsCreating(false);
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
              href="/admin/marketing"
              className="hover:text-brand-deep transition-colors"
            >
              المحرك الترويجي (Marketing CMS)
            </Link>
            <span>/</span>
            <span className="text-slate-800 font-semibold">
              إنشاء قسم ترويجي جديد
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-deep text-white flex items-center justify-center shadow-md shadow-brand-deep/20">
              <Sliders className="w-5 h-5" />
            </div>
            إنشاء قسم ترويجي جديد (Marketing CMS)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            قم بإعداد قسم ترويجي جديد للصفحة الرئيسية مع دعم الانتقاء اليدوي أو
            الاستعلام الديناميكي الذكي.
          </p>
        </div>

        <Link
          href="/admin/marketing"
          className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors inline-flex items-center gap-1.5 shadow-xs"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للأقسام الترويجية</span>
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

      <form onSubmit={handleCreateSection} className="space-y-8">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <h2 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <FileText className="w-4 h-4 text-brand-teal" />
            العنوان الرئيسي والشارة الترويجية
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="md:col-span-2">
              <FormLabelWithHelp
                label="عنوان القسم الترويجي (بالعربية)"
                required
                badge="إجباري"
                helpText="العنوان الرئيسي الذي يظهر أعلى شريط المنتجات في الصفحة الأولى للمتجر بالعربية وهو الحقل الأساسي."
              />
              <input
                type="text"
                required
                placeholder="مثال: روتين العناية بالنضارة والترميم"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-bold"
              />
            </div>

            <div>
              <FormLabelWithHelp
                label="الشارة أو الوسم (Badge)"
                required
                badge="إجباري"
                helpText="نص الشارة الصغيرة الملونة المرافقة للعنوان (مثال: مميز، الأكثر طلباً، عروض)."
              />
              <input
                type="text"
                required
                placeholder="مثال: مميز"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            <div className="md:col-span-3">
              <FormLabelWithHelp
                label="العنوان الفرعي التوضيحي (Subtitle)"
                badge="عربي"
                helpText="نص إضافي يشرح العرض أو فائدة التشكيلة بالعربية."
              />
              <input
                type="text"
                placeholder="مثال: تركيبات متطورة ترمم حاجز البشرة وترطبها بعمق"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-medium"
              />
            </div>

            <div>
              <FormLabelWithHelp
                label="الرمز التعبيري (Emoji)"
                helpText="اختر إيموجي مميز يظهر بجانب عنوان القسم."
              />
              <select
                value={emoji}
                onChange={(e) => setEmoji(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-base font-bold"
              >
                {EMOJI_OPTIONS.map((em) => (
                  <option key={em} value={em}>
                    {em}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
            <span className="text-xs font-black text-slate-700 flex items-center gap-2">
              <Globe className="w-4 h-4 text-brand-teal" />
              <span>الترجمات الإضافية للقسم (اختياري / Optional)</span>
            </span>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <FormLabelWithHelp
                  label="العنوان بالفرنسية (Titre)"
                  badge="اختياري - FR"
                  helpText="عنوان القسم بالفرنسية (اختياري). في حال تركه فارغاً سيتم اعتماد العربي تلقائياً."
                />
                <input
                  type="text"
                  dir="ltr"
                  placeholder="Ex: Routine Soin et Réparation"
                  value={titleFr}
                  onChange={(e) => setTitleFr(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold"
                />
              </div>

              <div>
                <FormLabelWithHelp
                  label="العنوان بالإنجليزية (Title)"
                  badge="اختياري - EN"
                  helpText="عنوان القسم بالإنجليزية (اختياري). في حال تركه فارغاً سيتم اعتماد العربي تلقائياً."
                />
                <input
                  type="text"
                  dir="ltr"
                  placeholder="Ex: Repair and Care Routine"
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold"
                />
              </div>

              <div>
                <FormLabelWithHelp
                  label="الشارة بالفرنسية (Badge FR)"
                  badge="اختياري - FR"
                  helpText="شارة القسم بالفرنسية (اختياري)."
                />
                <input
                  type="text"
                  dir="ltr"
                  placeholder="Ex: Vedette"
                  value={badgeFr}
                  onChange={(e) => setBadgeFr(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold"
                />
              </div>

              <div>
                <FormLabelWithHelp
                  label="الشارة بالإنجليزية (Badge EN)"
                  badge="اختياري - EN"
                  helpText="شارة القسم بالإنجليزية (اختياري)."
                />
                <input
                  type="text"
                  dir="ltr"
                  placeholder="Ex: Featured"
                  value={badgeEn}
                  onChange={(e) => setBadgeEn(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold"
                />
              </div>

              <div>
                <FormLabelWithHelp
                  label="الوصف الفرعي بالفرنسية (Sous-titre FR)"
                  badge="اختياري - FR"
                  helpText="نص إضافي بالفرنسية (اختياري)."
                />
                <input
                  type="text"
                  dir="ltr"
                  placeholder="Ex: Soins dermatologiques avancés..."
                  value={subtitleFr}
                  onChange={(e) => setSubtitleFr(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium"
                />
              </div>

              <div>
                <FormLabelWithHelp
                  label="الوصف الفرعي بالإنجليزية (Subtitle EN)"
                  badge="اختياري - EN"
                  helpText="نص إضافي بالإنجليزية (اختياري)."
                />
                <input
                  type="text"
                  dir="ltr"
                  placeholder="Ex: Advanced dermatological care..."
                  value={subtitleEn}
                  onChange={(e) => setSubtitleEn(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <h2 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <Layers className="w-4 h-4 text-brand-teal" />
            نوع اختيار وتغذية المنتجات
          </h2>

          <div>
            <FormLabelWithHelp
              label="آلية تغذية القسم بالمستحضرات"
              required
              helpText="اختر ما إذا كان القسم يدوي (Manual) لتحديد مستحضرات بعينها، أو ديناميكي ذكي (Dynamic) للاستعلام التلقائي."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div
                onClick={() => setSelectionType("manual")}
                className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                  selectionType === "manual"
                    ? "border-brand-deep bg-brand-deep/5 shadow-xs"
                    : "border-slate-200 bg-slate-50/60 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between font-black text-sm text-slate-900 mb-1">
                  <span>تحديد يدوي (Manual)</span>
                  <Package className="w-4 h-4 text-brand-teal" />
                </div>
                <p className="text-xs text-slate-500">
                  اختيار يدوي لمستحضرات محددة بالاسم والصورة من قائمة الكتالوج
                  مباشرة أدناه.
                </p>
              </div>

              <div
                onClick={() => setSelectionType("dynamic")}
                className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                  selectionType === "dynamic"
                    ? "border-brand-deep bg-brand-deep/5 shadow-xs"
                    : "border-slate-200 bg-slate-50/60 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between font-black text-sm text-slate-900 mb-1">
                  <span>استعلام ديناميكي ذكي (Dynamic)</span>
                  <Zap className="w-4 h-4 text-brand-green" />
                </div>
                <p className="text-xs text-slate-500">
                  جلب تلقائي من قاعدة البيانات بناءً على المعايير (الخصومات،
                  الأكثر مبيعاً، الفئة).
                </p>
              </div>
            </div>
          </div>

          {selectionType === "dynamic" ? (
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <FormLabelWithHelp
                    label="معيار الاستعلام الديناميكي"
                    required
                    helpText="نوع الشرط المطلوب لتوليد المنتجات تلقائياً."
                  />
                  <select
                    value={dynamicCriteria}
                    onChange={(e) =>
                      setDynamicCriteria(e.target.value as DynamicCriteria)
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-900"
                  >
                    {DYNAMIC_CRITERIA_OPTIONS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <FormLabelWithHelp
                    label="القسم أو الفئة المستهدفة (Category Scope)"
                    helpText="حدد فئة معينة لحصر الاستعلام التلقائي فيها، أو اتركها 'كافة الأقسام' للاستعلام من عموم المتجر."
                  />
                  <select
                    value={targetCategory}
                    onChange={(e) => setTargetCategory(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-900"
                  >
                    <option value="all">
                      🌐 كافة الأقسام (المتجر بالكامل - استعلام عام)
                    </option>
                    {categoriesList.map((cat) => (
                      <React.Fragment key={cat._id || cat.slug}>
                        <option
                          value={cat._id || cat.slug}
                          className="font-bold text-slate-900"
                        >
                          📁 {cat.nameAr || cat.name}
                        </option>
                        {cat.subCategories?.map((sub: any) => (
                          <option
                            key={sub._id || sub.slug}
                            value={sub._id || sub.slug}
                            className="text-slate-600"
                          >
                            &nbsp;&nbsp;&nbsp;&nbsp;↳ {sub.nameAr || sub.name}
                          </option>
                        ))}
                      </React.Fragment>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <FormLabelWithHelp
                  label="الحد الأقصى لعدد المستحضرات المطلوبة (Limit)"
                  required
                  helpText="اكتب العدد الأقصى للمنتجات التي يقوم المحرك باستعلامها وعرضها تلقائياً في هذا القسم."
                />
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    max={50}
                    required
                    value={limit || ""}
                    onChange={(e) =>
                      setLimit(Math.max(1, parseInt(e.target.value) || 1))
                    }
                    className="w-28 px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-white text-slate-900 text-sm font-black text-center"
                  />
                  <span className="text-xs font-bold text-slate-500">
                    مستحضرات كحد أقصى
                  </span>
                  <div className="flex items-center gap-1.5 mr-auto">
                    <span className="text-[11px] text-slate-400 font-medium">
                      خيارات سريعة:
                    </span>
                    {[4, 6, 8, 12, 16, 24].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setLimit(n)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          limit === n
                            ? "bg-brand-deep text-white shadow-2xs"
                            : "bg-white border border-slate-200 hover:bg-slate-100 text-slate-700"
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    انتقاء المستحضرات للقسم (تم تحديد {selectedProductIds.length}{" "}
                    مستحضر)
                  </h3>
                  <p className="text-xs text-slate-500">
                    ابحث وحدد المستحضرات التي ترغب في إظهارها داخل هذا القسم.
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      const allFilteredIds = filteredProducts.map((p) => p._id);
                      setSelectedProductIds(
                        Array.from(
                          new Set([...selectedProductIds, ...allFilteredIds]),
                        ),
                      );
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-brand-teal hover:bg-teal-50 font-bold cursor-pointer"
                  >
                    تحديد الكل ({filteredProducts.length})
                  </button>
                  {selectedProductIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedProductIds([])}
                      className="px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold cursor-pointer"
                    >
                      إلغاء التحديد
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="ابحث باسم المستحضر أو الماركة..."
                    value={pickerSearch}
                    onChange={(e) => setPickerSearch(e.target.value)}
                    className="w-full px-4 py-2.5 pl-10 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal font-medium"
                  />
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <div className="sm:w-56">
                  <select
                    value={pickerCategory}
                    onChange={(e) => setPickerCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal font-bold"
                  >
                    <option value="all">كافة الأقسام</option>
                    {categoriesList.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.nameAr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="max-h-96 overflow-y-auto bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 p-2">
                {filteredProducts.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400 space-y-2">
                    <Package className="w-8 h-8 mx-auto text-slate-300" />
                    <p>لا توجد مستحضرات مطابقة للبحث حالياً.</p>
                  </div>
                ) : (
                  filteredProducts.map((product) => {
                    const isSelected = selectedProductIds.includes(product._id);
                    return (
                      <div
                        key={product._id}
                        onClick={() => toggleProductSelection(product._id)}
                        className={`p-3 rounded-xl flex items-center justify-between gap-4 cursor-pointer transition-all ${
                          isSelected
                            ? "bg-brand-deep/5 border border-brand-deep/30"
                            : "hover:bg-slate-50 border border-transparent"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                              isSelected
                                ? "bg-brand-deep text-white"
                                : "border-2 border-slate-300 bg-white"
                            }`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5" />}
                          </div>

                          <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 relative shrink-0 overflow-hidden flex items-center justify-center p-1">
                            {product.images?.[0]?.url ? (
                              <Image
                                src={product.images[0].url}
                                alt={product.name}
                                fill
                                unoptimized
                                sizes="48px"
                                className="object-contain p-0.5"
                              />
                            ) : (
                              <Package className="w-5 h-5 text-slate-300" />
                            )}
                          </div>

                          <div className="min-w-0">
                            <h4 className="font-extrabold text-xs sm:text-sm text-slate-900 truncate">
                              {product.name}
                            </h4>
                            <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                              <span className="font-semibold text-brand-teal">
                                {product.brand}
                              </span>
                              <span>•</span>
                              <span>{product.category}</span>
                            </div>
                          </div>
                        </div>

                        <div className="text-left shrink-0">
                          <span className="font-black text-xs sm:text-sm text-brand-deep block">
                            {product.price.toLocaleString("ar-DZ")} دج
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <h2 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <Palette className="w-4 h-4 text-brand-teal" />
            الترتيب والمظهر البصري
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <FormLabelWithHelp
                label="ترتيب الظهور في الرئيسية"
                helpText="الرقم الترتيبي الأولي للقسم في الصفحة الرئيسية (يمكن تعديله بالأسهم لاحقاً)."
              />
              <input
                type="number"
                min={1}
                required
                value={order}
                onChange={(e) => setOrder(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-slate-900"
              />
            </div>

            <div>
              <FormLabelWithHelp
                label="نمط ولون الخلفية"
                helpText="اختر نمط خلفية مخصص لإبراز القسم في الصفحة الرئيسية."
              />
              <select
                value={backgroundColor}
                onChange={(e) => setBackgroundColor(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-slate-900"
              >
                {BACKGROUND_OPTIONS.map((bg) => (
                  <option key={bg.id} value={bg.id}>
                    {bg.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/admin/marketing"
            className="px-5 py-3 rounded-2xl border border-slate-200 bg-white text-slate-700 font-bold text-xs sm:text-sm hover:bg-slate-50 transition-colors"
          >
            إلغاء والعودة
          </Link>
          <button
            type="submit"
            disabled={isCreating}
            className="px-8 py-3 rounded-2xl bg-linear-to-r from-brand-deep via-brand-teal to-brand-green text-white font-black text-xs sm:text-sm shadow-lg shadow-brand-deep/20 hover:opacity-95 disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer transition-all"
          >
            {isCreating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>
              {isCreating ? "جاري الإنشاء..." : "إنشاء القسم الترويجي وحفظه"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}

