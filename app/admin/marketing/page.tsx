"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Sliders,
  Plus,
  CheckCircle2,
  Package,
  Layers,
  Search,
  X,
  Trash2,
  Check,
  ArrowUpDown,
  ChevronLeft,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  Save,
  Loader2,
  AlertCircle,
  Zap,
  Palette,
  Settings,
  FileText,
  Globe,
} from "lucide-react";
import { FormLabelWithHelp } from "@/components/ui";
import { MockProduct } from "@/lib/data/mockData";

export type SelectionType = "manual" | "dynamic";
export type DynamicCriteria =
  | "on_sale"
  | "featured"
  | "best_sellers"
  | "most_viewed"
  | "by_category";

export interface MarketingSectionItem {
  id: string;
  title: string;
  titleFr?: string;
  titleEn?: string;
  subtitle?: string;
  subtitleFr?: string;
  subtitleEn?: string;
  emoji?: string;
  badge: string;
  badgeTextFr?: string;
  badgeTextEn?: string;
  selectionType: SelectionType;
  dynamicCriteria?: DynamicCriteria;
  targetCategory?: string | null;
  limit?: number;
  backgroundColor?: string;
  productIds: string[];
  resolvedProducts?: any[];
  order: number;
  isActive: boolean;
}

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
  { id: "", label: "أبيض كلاسيكي نقي", preview: "bg-white border-slate-200" },
  {
    id: "bg-linear-to-r from-teal-50 via-emerald-50/40 to-white",
    label: "تدرج تركوازي وزمردي هادئ",
    preview: "bg-linear-to-r from-teal-50 to-emerald-50 border-teal-200",
  },
  {
    id: "bg-linear-to-r from-slate-50 to-slate-100",
    label: "رمادي عصري ناعم",
    preview: "bg-slate-100 border-slate-300",
  },
  {
    id: "bg-linear-to-r from-brand-deep/5 via-brand-teal/5 to-transparent",
    label: "هوية المتجر الخضراء الفاخرة",
    preview: "bg-brand-deep/10 border-brand-teal/30",
  },
];

export default function AdminMarketingPage() {
  const [sections, setSections] = useState<MarketingSectionItem[]>([]);
  const [catalogProducts, setCatalogProducts] = useState<MockProduct[]>([]);
  const [categoriesList, setCategoriesList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingOrder, setIsSavingOrder] = useState(false);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);

  const [editingSection, setEditingSection] =
    useState<MarketingSectionItem | null>(null);

  const [pickerSearch, setPickerSearch] = useState("");
  const [pickerCategory, setPickerCategory] = useState("all");

  const getProductsByIds = (ids: string[]) => {
    if (!Array.isArray(ids)) return [];
    return ids
      .map((id) =>
        catalogProducts.find((p: any) => p._id === id || p.id === id),
      )
      .filter(Boolean);
  };

  const getCategoryName = (catIdOrSlug?: string | null) => {
    if (!catIdOrSlug || catIdOrSlug === "all") return "كافة الأقسام";
    for (const c of categoriesList) {
      if (
        c._id === catIdOrSlug ||
        c.slug === catIdOrSlug ||
        c.id === catIdOrSlug
      ) {
        return c.nameAr || c.name || catIdOrSlug;
      }
      if (Array.isArray(c.subCategories)) {
        for (const sub of c.subCategories) {
          if (
            sub._id === catIdOrSlug ||
            sub.slug === catIdOrSlug ||
            sub.id === catIdOrSlug
          ) {
            return `${c.nameAr || c.name} > ${sub.nameAr || sub.name}`;
          }
        }
      }
    }
    return catIdOrSlug;
  };

  useEffect(() => {
    if (feedback) {
      const timer = setTimeout(() => setFeedback(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [feedback]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [secRes, prodRes, catRes] = await Promise.all([
        fetch("/api/admin/marketing"),
        fetch("/api/admin/products"),
        fetch("/api/categories?limit=50"),
      ]);

      if (secRes.ok) {
        const secData = await secRes.json();
        if (secData.success && Array.isArray(secData.sections)) {
          setSections(secData.sections);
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
    } catch (err: any) {
      console.warn("Failed to load marketing data from backend:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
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

  const handleMoveUp = async (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (index === 0) return;

    const newSections = [...sections];
    const temp = newSections[index - 1];
    newSections[index - 1] = newSections[index];
    newSections[index] = temp;

    const reordered = newSections.map((s, idx) => ({
      ...s,
      order: idx + 1,
    }));

    setSections(reordered);
    await persistReorder(reordered);
  };

  const handleMoveDown = async (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (index === sections.length - 1) return;

    const newSections = [...sections];
    const temp = newSections[index + 1];
    newSections[index + 1] = newSections[index];
    newSections[index] = temp;

    const reordered = newSections.map((s, idx) => ({
      ...s,
      order: idx + 1,
    }));

    setSections(reordered);
    await persistReorder(reordered);
  };

  const persistReorder = async (reorderedList: MarketingSectionItem[]) => {
    setIsSavingOrder(true);
    try {
      const payload = reorderedList.map((s, idx) => ({
        id: s.id,
        order: idx + 1,
      }));
      const res = await fetch("/api/admin/marketing", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reorder",
          orderedSections: payload,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setFeedback({
          type: "info",
          message: "تم تحديث وحفظ ترتيب الأقسام الترويجية بنجاح!",
        });
      }
    } catch (err) {
      console.warn("Reorder error:", err);
    } finally {
      setIsSavingOrder(false);
    }
  };

  const handleDeleteSection = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("هل أنت متأكد من حذف هذا القسم الترويجي نهائياً؟")) return;

    try {
      const res = await fetch(`/api/admin/marketing?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (res.ok && data.success) {
        const remaining = sections.filter((s) => s.id !== id);
        const reordered = remaining.map((s, idx) => ({
          ...s,
          order: idx + 1,
        }));
        setSections(reordered);
        if (editingSection?.id === id) {
          setEditingSection(null);
        }
        setFeedback({
          type: "success",
          message: "تم حذف القسم الترويجي بنجاح!",
        });
        await persistReorder(reordered);
      } else {
        throw new Error(data.message || "فشل في حذف القسم");
      }
    } catch (err: any) {
      setFeedback({
        type: "error",
        message: err.message || "تعذر حذف القسم الترويجي",
      });
    }
  };

  const toggleEditingProduct = (productId: string) => {
    if (!editingSection) return;
    const exists = editingSection.productIds.includes(productId);
    const updatedIds = exists
      ? editingSection.productIds.filter((id) => id !== productId)
      : [...editingSection.productIds, productId];
    setEditingSection({
      ...editingSection,
      productIds: updatedIds,
    });
  };

  const handleSaveEditingSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSection) return;

    setIsSavingEdit(true);
    try {
      const res = await fetch("/api/admin/marketing", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingSection.id,
          title: editingSection.title,
          titleFr: editingSection.titleFr || undefined,
          titleEn: editingSection.titleEn || undefined,
          subtitle: editingSection.subtitle,
          subtitleFr: editingSection.subtitleFr || undefined,
          subtitleEn: editingSection.subtitleEn || undefined,
          emoji: editingSection.emoji,
          badge: editingSection.badge,
          badgeTextFr: editingSection.badgeTextFr || undefined,
          badgeTextEn: editingSection.badgeTextEn || undefined,
          selectionType: editingSection.selectionType,
          dynamicCriteria: editingSection.dynamicCriteria,
          targetCategory:
            editingSection.selectionType === "dynamic"
              ? editingSection.targetCategory === "all"
                ? null
                : editingSection.targetCategory
              : null,
          limit:
            editingSection.selectionType === "dynamic"
              ? Number(editingSection.limit) || 8
              : 0,
          backgroundColor: editingSection.backgroundColor,
          isActive: editingSection.isActive,
          productIds:
            editingSection.selectionType === "manual"
              ? editingSection.productIds
              : [],
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSections((prev) =>
          prev.map((s) => (s.id === editingSection.id ? editingSection : s)),
        );
        setEditingSection(null);
        setFeedback({
          type: "success",
          message:
            "تم حفظ وتحديث إعدادات القسم الترويجي بالكامل في قاعدة البيانات!",
        });
      } else {
        throw new Error(data.message || "فشل في حفظ التعديلات");
      }
    } catch (err: any) {
      setFeedback({
        type: "error",
        message: err.message || "تعذر حفظ إعدادات القسم",
      });
    } finally {
      setIsSavingEdit(false);
    }
  };

  if (editingSection) {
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
              <button
                type="button"
                onClick={() => setEditingSection(null)}
                className="hover:text-brand-deep transition-colors cursor-pointer"
              >
                المحرك الترويجي (Marketing CMS)
              </button>
              <span>/</span>
              <span className="text-slate-800 font-semibold">
                تعديل القسم: {editingSection.title}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-brand-deep text-white flex items-center justify-center shadow-md shadow-brand-deep/20 text-lg">
                {editingSection.emoji || "🏷️"}
              </div>
              <span>تعديل إعدادات القسم الترويجي</span>
              <span className="text-xs px-3 py-1 rounded-full bg-brand-teal/10 text-brand-teal font-extrabold border border-brand-teal/20">
                {editingSection.badge}
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              عدّل العنوان، الترجمات، شروط الاستعلام أو المستحضرات المحددة، ثم
              اضغط حفظ التعديلات.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setEditingSection(null)}
            className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة لقائمة الأقسام</span>
          </button>
        </div>

        <form onSubmit={handleSaveEditingSection} className="space-y-8">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
            <h2 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand-teal" />
              العنوان الرئيسي والشارة الترويجية
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="md:col-span-2">
                <FormLabelWithHelp
                  label="عنوان القسم الرئيسي (بالعربية)"
                  required
                  badge="إجباري"
                  helpText="العنوان الذي يظهر أعلى شريط المستحضرات في الصفحة الأولى للمتجر بالعربية."
                />
                <input
                  type="text"
                  required
                  value={editingSection.title}
                  onChange={(e) =>
                    setEditingSection({
                      ...editingSection,
                      title: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-bold"
                />
              </div>

              <div>
                <FormLabelWithHelp
                  label="الشارة (Badge)"
                  required
                  badge="إجباري"
                  helpText="نص الشارة الصغيرة الملونة المرافقة للعنوان (مثال: عروض كبرى، الأكثر طلباً)."
                />
                <input
                  type="text"
                  required
                  value={editingSection.badge}
                  onChange={(e) =>
                    setEditingSection({
                      ...editingSection,
                      badge: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
              <div className="md:col-span-3">
                <FormLabelWithHelp
                  label="العنوان الفرعي / الوصف التوضيحي (Subtitle)"
                  badge="عربي"
                  helpText="سطر توضيحي يظهر أسفل العنوان يشرح طبيعة المنتجات أو العرض الترويجي."
                />
                <input
                  type="text"
                  placeholder="مثال: خصومات تصل حتى 30% على أشهر المستحضرات المعتمدة"
                  value={editingSection.subtitle || ""}
                  onChange={(e) =>
                    setEditingSection({
                      ...editingSection,
                      subtitle: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-medium"
                />
              </div>

              <div>
                <FormLabelWithHelp
                  label="الرمز التعبيري (Emoji)"
                  helpText="أيقونة أو إيموجي مصاحب للعنوان لزيادة الجاذبية البصرية."
                />
                <select
                  value={editingSection.emoji || "🏷️"}
                  onChange={(e) =>
                    setEditingSection({
                      ...editingSection,
                      emoji: e.target.value,
                    })
                  }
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
                    label="العنوان بالفرنسية (Titre en français)"
                    badge="اختياري - FR"
                    helpText="عنوان القسم بالفرنسية (اختياري)."
                  />
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="Ex: Soins Rénovateurs et Hydratation"
                    value={editingSection.titleFr || ""}
                    onChange={(e) =>
                      setEditingSection({
                        ...editingSection,
                        titleFr: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold"
                  />
                </div>

                <div>
                  <FormLabelWithHelp
                    label="العنوان بالإنجليزية (Title in English)"
                    badge="اختياري - EN"
                    helpText="عنوان القسم بالإنجليزية (اختياري)."
                  />
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="Ex: Skin Renewal and Hydration"
                    value={editingSection.titleEn || ""}
                    onChange={(e) =>
                      setEditingSection({
                        ...editingSection,
                        titleEn: e.target.value,
                      })
                    }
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
                    placeholder="Ex: Nouveautés"
                    value={editingSection.badgeTextFr || ""}
                    onChange={(e) =>
                      setEditingSection({
                        ...editingSection,
                        badgeTextFr: e.target.value,
                      })
                    }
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
                    value={editingSection.badgeTextEn || ""}
                    onChange={(e) =>
                      setEditingSection({
                        ...editingSection,
                        badgeTextEn: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold"
                  />
                </div>

                <div>
                  <FormLabelWithHelp
                    label="الوصف الفرعي بالفرنسية (Sous-titre)"
                    badge="اختياري - FR"
                    helpText="الوصف الفرعي بالفرنسية (اختياري)."
                  />
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="Ex: Jusqu'à 30% de réduction..."
                    value={editingSection.subtitleFr || ""}
                    onChange={(e) =>
                      setEditingSection({
                        ...editingSection,
                        subtitleFr: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium"
                  />
                </div>

                <div>
                  <FormLabelWithHelp
                    label="الوصف الفرعي بالإنجليزية (Subtitle)"
                    badge="اختياري - EN"
                    helpText="الوصف الفرعي بالإنجليزية (اختياري)."
                  />
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="Ex: Up to 30% off selected products..."
                    value={editingSection.subtitleEn || ""}
                    onChange={(e) =>
                      setEditingSection({
                        ...editingSection,
                        subtitleEn: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
            <h2 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <Layers className="w-4 h-4 text-brand-teal" />
              نوع اختيار المنتجات والمستحضرات المعروضة
            </h2>

            <div>
              <FormLabelWithHelp
                label="نوع اختيار المنتجات (Selection Type)"
                required
                helpText="حدد ما إذا كنت تريد اختيار المنتجات يدوياً، أو ترك المحرك يستعلم عنها تلقائياً."
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  onClick={() =>
                    setEditingSection({
                      ...editingSection,
                      selectionType: "manual",
                    })
                  }
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    editingSection.selectionType === "manual"
                      ? "border-brand-deep bg-brand-deep/5 shadow-xs"
                      : "border-slate-200 bg-slate-50/60 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between font-black text-sm text-slate-900 mb-1">
                    <span>تحديد يدوي (Manual)</span>
                    <Package className="w-4 h-4 text-brand-teal" />
                  </div>
                  <p className="text-xs text-slate-500">
                    البحث في الكتالوج واختيار قائمة منتجات معينة لعرضها مباشرة.
                  </p>
                </div>

                <div
                  onClick={() =>
                    setEditingSection({
                      ...editingSection,
                      selectionType: "dynamic",
                    })
                  }
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    editingSection.selectionType === "dynamic"
                      ? "border-brand-deep bg-brand-deep/5 shadow-xs"
                      : "border-slate-200 bg-slate-50/60 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between font-black text-sm text-slate-900 mb-1">
                    <span>استعلام ديناميكي ذكي (Dynamic)</span>
                    <Zap className="w-4 h-4 text-brand-green" />
                  </div>
                  <p className="text-xs text-slate-500">
                    استعلام آلي من قاعدة البيانات بناءً على معايير (التخفيضات،
                    الأكثر طلباً، القسم).
                  </p>
                </div>
              </div>
            </div>

            {editingSection.selectionType === "dynamic" ? (
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <FormLabelWithHelp
                      label="معيار الاستعلام التلقائي (Dynamic Criteria)"
                      required
                      helpText="المعيار البرمجي لجلب المنتجات (تخفيضات، الأكثر طلباً، الأحدث، إلخ)."
                    />
                    <select
                      value={editingSection.dynamicCriteria || "on_sale"}
                      onChange={(e) =>
                        setEditingSection({
                          ...editingSection,
                          dynamicCriteria: e.target.value as DynamicCriteria,
                        })
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm font-bold"
                    >
                      {DYNAMIC_CRITERIA_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <FormLabelWithHelp
                      label="القسم أو الفئة المستهدفة (Category Scope)"
                      helpText="اختر فئة معينة لحصر الاستعلام التلقائي فيها، أو اتركها 'كافة الأقسام'."
                    />
                    <select
                      value={editingSection.targetCategory || "all"}
                      onChange={(e) =>
                        setEditingSection({
                          ...editingSection,
                          targetCategory:
                            e.target.value === "all" ? null : e.target.value,
                        })
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm font-bold"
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
                              &nbsp;&nbsp;&nbsp;&nbsp;↳{" "}
                              {sub.nameAr || sub.name}
                            </option>
                          ))}
                        </React.Fragment>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <FormLabelWithHelp
                    label="الحد الأقصى للمنتجات المعروضة (Limit)"
                    required
                    helpText="اكتب العدد الأقصى للمنتجات التي يقوم المحرك باستعلامها وعرضها تلقائياً في هذا القسم."
                  />
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="number"
                      min={1}
                      max={50}
                      required
                      value={editingSection.limit || ""}
                      onChange={(e) =>
                        setEditingSection({
                          ...editingSection,
                          limit: Math.max(1, parseInt(e.target.value) || 1),
                        })
                      }
                      className="w-28 px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm font-black text-center"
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
                          onClick={() =>
                            setEditingSection({
                              ...editingSection,
                              limit: n,
                            })
                          }
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            editingSection.limit === n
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
                      انتقاء المستحضرات للقسم (تم تحديد{" "}
                      {editingSection.productIds.length} مستحضر)
                    </h3>
                    <p className="text-xs text-slate-500">
                      ابحث وحدد المستحضرات التي ترغب في إظهارها داخل هذا القسم.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        const allFilteredIds = filteredProducts.map(
                          (p) => p._id,
                        );
                        setEditingSection({
                          ...editingSection,
                          productIds: Array.from(
                            new Set([
                              ...editingSection.productIds,
                              ...allFilteredIds,
                            ]),
                          ),
                        });
                      }}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-brand-teal hover:bg-teal-50 font-bold cursor-pointer"
                    >
                      تحديد الكل ({filteredProducts.length})
                    </button>
                    {editingSection.productIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditingSection({
                            ...editingSection,
                            productIds: [],
                          })
                        }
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
                      const isSelected = editingSection.productIds.includes(
                        product._id,
                      );
                      return (
                        <div
                          key={product._id}
                          onClick={() => toggleEditingProduct(product._id)}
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
              المظهر ونمط الخلفية
            </h2>

            <div>
              <FormLabelWithHelp
                label="نمط ولون الخلفية (Background Style)"
                helpText="اختر نمط خلفية مخصص لإبراز القسم عن بقية الأقسام في الصفحة الرئيسية."
              />
              <select
                value={editingSection.backgroundColor || ""}
                onChange={(e) =>
                  setEditingSection({
                    ...editingSection,
                    backgroundColor: e.target.value,
                  })
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm font-bold"
              >
                {BACKGROUND_OPTIONS.map((bg) => (
                  <option key={bg.id} value={bg.id}>
                    {bg.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditingSection(null)}
              className="px-5 py-3 rounded-2xl border border-slate-200 bg-white text-slate-700 font-bold text-xs sm:text-sm hover:bg-slate-50 transition-colors cursor-pointer"
            >
              إلغاء والعودة
            </button>
            <button
              type="submit"
              disabled={isSavingEdit}
              className="px-8 py-3 rounded-2xl bg-linear-to-r from-brand-deep via-brand-teal to-brand-green text-white font-black text-xs sm:text-sm shadow-lg shadow-brand-deep/20 hover:opacity-95 disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer transition-all"
            >
              {isSavingEdit ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>
                {isSavingEdit ? "جاري الحفظ..." : "حفظ وتطبيق التعديلات"}
              </span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {feedback && (
        <div
          className={`p-4 rounded-2xl border text-xs sm:text-sm flex items-center justify-between gap-3 shadow-md animate-in fade-in slide-in-from-top-2 duration-200 ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : feedback.type === "info"
                ? "bg-teal-50 border-teal-200 text-brand-deep"
                : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          <div className="flex items-center gap-2.5 font-bold">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : feedback.type === "info" ? (
              <Sliders className="w-5 h-5 text-brand-teal shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>

          <button
            onClick={() => setFeedback(null)}
            className="p-1 rounded-lg hover:bg-black/5 text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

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
            <span className="text-slate-800 font-semibold">
              محرك الأقسام الترويجية المتقدم (Marketing CMS)
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-3">
            <Sliders className="w-7 h-7 text-brand-deep" />
            أقسام الصفحة الرئيسية الترويجية ({sections.length})
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            إدارة متكاملة وفق نموذج MarketingSection: ترتيب بالأسهم (⬆️/⬇️)،
            استعلام ديناميكي ذكي (تخفيضات، الأكثر مبيعاً)، أو انتقاء يدوي مخصص.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          {isSavingOrder && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-teal-50 text-brand-teal text-xs font-bold border border-teal-200">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>جاري حفظ الترتيب...</span>
            </div>
          )}

          <Link
            href="/admin/marketing/new"
            className="px-5 py-3 rounded-2xl bg-linear-to-r from-brand-deep via-brand-teal to-brand-green text-white font-black text-sm shadow-md shadow-brand-deep/20 hover:opacity-95 transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            <span>إنشاء قسم ترويجي جديد</span>
          </Link>
        </div>
      </div>

      <div className="bg-linear-to-r from-teal-50 via-emerald-50/50 to-white p-4 sm:p-5 rounded-3xl border border-teal-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 text-brand-deep font-bold">
          <ArrowUpDown className="w-5 h-5 text-brand-teal shrink-0" />
          <span>
            <strong>الترتيب والذكاء:</strong> تدعم الأقسام نوعين:{" "}
            <strong>يدوي (Manual)</strong> لاختيار منتجات معينة، أو{" "}
            <strong>ديناميكي (Dynamic)</strong> لجلب العروض والأكثر مبيعاً
            تلقائياً، مع ترتيب تسلسلي محفوظ فورياً.
          </span>
        </div>
        <span className="text-[11px] text-slate-500 font-medium">
          متوافق 100% مع نموذج قاعدة البيانات
        </span>
      </div>

      {isLoading ? (
        <div className="p-16 text-center space-y-3 bg-white rounded-3xl border border-slate-200/80">
          <Loader2 className="w-8 h-8 text-brand-teal animate-spin mx-auto" />
          <p className="text-xs font-bold text-slate-500">
            جاري تحميل الأقسام الترويجية من قاعدة البيانات...
          </p>
        </div>
      ) : sections.length === 0 ? (
        <div className="p-16 text-center space-y-4 bg-white rounded-3xl border border-slate-200/80">
          <Package className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-extrabold text-base text-slate-700">
            لا توجد أقسام ترويجية حتى الآن
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            قم بإنشاء قسمك الترويجي الأول لعرض العروض المميزة، التخفيضات، أو
            المستحضرات الأكثر طلباً في الرئيسية.
          </p>
          <Link
            href="/admin/marketing/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-deep text-white font-bold text-xs shadow-xs hover:opacity-95"
          >
            <Plus className="w-4 h-4" />
            <span>إنشاء قسم الآن</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sections.map((sec, index) => {
            const isManual = sec.selectionType === "manual";
            const assignedProducts = isManual
              ? getProductsByIds(sec.productIds)
              : sec.resolvedProducts || [];
            const isFirst = index === 0;
            const isLast = index === sections.length - 1;

            const criteriaLabel =
              DYNAMIC_CRITERIA_OPTIONS.find((c) => c.id === sec.dynamicCriteria)
                ?.label || "تلقائي";

            return (
              <div
                key={sec.id}
                onClick={() => setEditingSection(sec)}
                className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs hover:shadow-lg hover:border-brand-teal/40 transition-all cursor-pointer flex flex-col justify-between group space-y-4 relative"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-2xl bg-brand-deep text-white flex items-center justify-center font-black text-xs shadow-xs">
                        #{sec.order || index + 1}
                      </div>

                      <div
                        className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/60"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={(e) => handleMoveUp(index, e)}
                          disabled={isFirst}
                          title={
                            isFirst
                              ? "القسم في أعلى موضع بالفعل"
                              : "تحريك القسم للأعلى"
                          }
                          className={`p-1.5 rounded-lg transition-colors ${
                            isFirst
                              ? "text-slate-300 cursor-not-allowed"
                              : "text-slate-600 hover:text-brand-deep hover:bg-white shadow-2xs cursor-pointer"
                          }`}
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleMoveDown(index, e)}
                          disabled={isLast}
                          title={
                            isLast
                              ? "القسم في أسفل موضع بالفعل"
                              : "تحريك القسم للأسفل"
                          }
                          className={`p-1.5 rounded-lg transition-colors ${
                            isLast
                              ? "text-slate-300 cursor-not-allowed"
                              : "text-slate-600 hover:text-brand-deep hover:bg-white shadow-2xs cursor-pointer"
                          }`}
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-brand-teal/10 text-brand-teal border border-brand-teal/20">
                        {sec.badge}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingSection(sec);
                        }}
                        title="تعديل إعدادات القسم"
                        className="p-1.5 rounded-xl text-slate-400 hover:text-brand-deep hover:bg-slate-100 transition-colors"
                      >
                        <Settings className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteSection(sec.id, e)}
                        title="حذف هذا القسم"
                        className="p-1.5 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{sec.emoji || "🏷️"}</span>
                      <h3 className="font-black text-lg text-slate-900 group-hover:text-brand-deep transition-colors">
                        {sec.title}
                      </h3>
                    </div>
                    {sec.subtitle && (
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                        {sec.subtitle}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
                    {isManual ? (
                      <>
                        <span className="inline-flex items-center gap-1 font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                          <Package className="w-3 h-3 text-brand-teal" />
                          تحديد يدوي:{" "}
                          <strong>{sec.productIds.length}</strong> مستحضر
                        </span>
                        <span className="inline-flex items-center gap-1 font-black text-teal-700 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200/60">
                          <Layers className="w-3 h-3 text-brand-teal" />
                          العرض: مفتوح
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="inline-flex items-center gap-1 font-bold text-brand-deep bg-brand-turquoise/10 px-2.5 py-1 rounded-lg border border-brand-turquoise/20">
                          <Zap className="w-3 h-3 text-brand-green" />
                          استعلام ذكي: <strong>{criteriaLabel}</strong>
                        </span>
                        <span className="font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
                          الحد الأقصى: <strong>{sec.limit || 8}</strong>
                        </span>
                        {sec.targetCategory && sec.targetCategory !== "all" && (
                          <span className="font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200/60">
                            القسم: {getCategoryName(sec.targetCategory)}
                          </span>
                        )}
                      </>
                    )}
                  </div>

                  <div className="pt-2">
                    <span className="text-[11px] font-bold text-slate-400 block mb-2">
                      {isManual
                        ? "معاينة المستحضرات المحددة:"
                        : "معاينة المنتجات المستعلم عنها تلقائياً:"}
                    </span>
                    {assignedProducts.length > 0 ? (
                      <div className="flex items-center gap-2 overflow-x-auto pb-1">
                        {assignedProducts.slice(0, 5).map((p: any) => (
                          <div
                            key={p._id || p.id}
                            className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 relative shrink-0 overflow-hidden flex items-center justify-center p-1"
                            title={p.name}
                          >
                            {p.images?.[0]?.url || p.image ? (
                              <Image
                                src={p.images?.[0]?.url || p.image}
                                alt={p.name}
                                fill
                                unoptimized
                                sizes="48px"
                                className="object-contain p-0.5"
                              />
                            ) : (
                              <Package className="w-4 h-4 text-slate-300" />
                            )}
                          </div>
                        ))}
                        {assignedProducts.length > 5 && (
                          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-600 font-bold text-xs flex items-center justify-center shrink-0 border border-slate-200">
                            +{assignedProducts.length - 5}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="p-3 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-400">
                        {isManual
                          ? "لم يتم تعيين منتجات بعد. اضغط هنا للإضافة."
                          : "سيتم جلب المنتجات تلقائياً بحسب شروط الاستعلام."}
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-brand-deep group-hover:text-brand-teal transition-colors">
                  <span className="flex items-center gap-1.5">
                    <Settings className="w-4 h-4" />
                    <span>
                      {isManual
                        ? "فتح صفحة إدارة المنتجات وإعدادات القسم"
                        : "فتح صفحة تعديل شروط الاستعلام"}
                    </span>
                  </span>
                  <ChevronLeft className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
