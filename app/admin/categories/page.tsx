"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Layers,
  Plus,
  Search,
  Trash2,
  FolderTree,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Edit3,
  FolderPlus,
  CornerDownLeft,
  Image as ImageIcon,
  Save,
  Droplets,
  Scissors,
  Heart,
  Sun,
  Baby,
  Activity,
  ShoppingBag,
  ShieldCheck,
  Tag,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { MockCategory } from "@/lib/data/mockData";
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

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<MockCategory[]>([]);
  const [flatCategories, setFlatCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [editingCategory, setEditingCategory] = useState<any | null>(null);
  const [editNameAr, setEditNameAr] = useState("");
  const [editNameFr, setEditNameFr] = useState("");
  const [editNameEn, setEditNameEn] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editIcon, setEditIcon] = useState("ShoppingBag");
  const [editImage, setEditImage] = useState("");
  const [editDescriptionAr, setEditDescriptionAr] = useState("");
  const [editParentCategory, setEditParentCategory] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [isUploadingEditImage, setIsUploadingEditImage] = useState(false);

  const fetchCategories = async () => {
    setIsLoading(true);
    try {
      const [treeRes, flatRes] = await Promise.all([
        fetch("/api/categories"),
        fetch("/api/categories?flat=true"),
      ]);

      if (treeRes.ok) {
        const treeData = await treeRes.json();
        if (treeData.success && Array.isArray(treeData.categories)) {
          setCategories(treeData.categories);
        }
      }

      if (flatRes.ok) {
        const flatData = await flatRes.json();
        if (flatData.success && Array.isArray(flatData.categories)) {
          setFlatCategories(flatData.categories);
        }
      }
    } catch (err) {
      console.warn("Error fetching categories:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openEditModal = (cat: any) => {
    setEditingCategory(cat);
    setEditNameAr(cat.nameAr || "");
    setEditNameFr(cat.nameFr || "");
    setEditNameEn(cat.nameEn || "");
    setEditSlug(cat.slug || "");
    setEditIcon(cat.icon || "ShoppingBag");
    setEditImage(cat.image || "");
    setEditDescriptionAr(cat.descriptionAr || "");
    setEditParentCategory(cat.parentCategory || "");
  };

  const closeEditModal = () => {
    setEditingCategory(null);
    setEditNameAr("");
    setEditNameFr("");
    setEditNameEn("");
    setEditSlug("");
    setEditImage("");
    setEditDescriptionAr("");
    setEditParentCategory("");
  };

  const handleUpdateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory || isUploadingEditImage) return;

    if (!editNameAr.trim()) {
      setFeedback({
        type: "error",
        message: "يرجى إدخال اسم القسم بالعربية",
      });
      return;
    }

    setIsUpdating(true);
    try {
      const res = await fetch("/api/categories", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingCategory._id,
          nameAr: editNameAr.trim(),
          nameFr: editNameFr.trim(),
          nameEn: editNameEn.trim(),
          slug: editSlug.trim(),
          icon: editIcon,
          image: editImage.trim(),
          descriptionAr: editDescriptionAr.trim(),
          parentCategory: editParentCategory || null,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || data.error || "فشل في تحديث بيانات القسم");
      }

      setFeedback({
        type: "success",
        message: `تم تحديث القسم "${editNameAr}" بنجاح!`,
      });
      closeEditModal();
      await fetchCategories();
    } catch (err: any) {
      setFeedback({
        type: "error",
        message: err.message || "حدث خطأ أثناء تعديل القسم",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteCategory = async (id: string, catName: string) => {
    if (
      !confirm(
        `هل أنت متأكد من حذف القسم "${catName}"؟ سيتم حذف جميع الفئات الفرعية المندرجة تحته أيضاً.`
      )
    ) {
      return;
    }

    try {
      const res = await fetch(`/api/categories?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || data.error || "فشل في حذف القسم");
      }
      setFeedback({
        type: "success",
        message: `تم حذف القسم "${catName}" وكافة تفرعاته بنجاح`,
      });
      await fetchCategories();
    } catch (err: any) {
      setFeedback({
        type: "error",
        message: err.message || "حدث خطأ أثناء حذف القسم",
      });
    }
  };

  const filteredCategories = categories.filter((cat) => {
    const q = searchTerm.toLowerCase().trim();
    if (!q) return true;

    if (
      cat.nameAr.includes(q) ||
      (cat.nameFr && cat.nameFr.toLowerCase().includes(q)) ||
      cat.slug.toLowerCase().includes(q)
    ) {
      return true;
    }

    if (cat.subCategories) {
      for (const sub of cat.subCategories) {
        if (
          sub.nameAr.includes(q) ||
          (sub.nameFr && sub.nameFr.toLowerCase().includes(q)) ||
          sub.slug.toLowerCase().includes(q)
        ) {
          return true;
        }

        if (sub.subCategories) {
          for (const subSub of sub.subCategories) {
            if (
              subSub.nameAr.includes(q) ||
              (subSub.nameFr && subSub.nameFr.toLowerCase().includes(q)) ||
              subSub.slug.toLowerCase().includes(q)
            ) {
              return true;
            }
          }
        }
      }
    }

    return false;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {feedback && (
        <div
          className={`p-4 rounded-2xl border text-xs sm:text-sm flex items-center justify-between gap-3 shadow-md animate-in fade-in slide-in-from-top-2 duration-200 ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          <div className="flex items-center gap-2.5 font-bold">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="p-1 rounded-lg hover:bg-black/5 text-slate-500 cursor-pointer"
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
              إدارة الأقسام والتصنيفات
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-3">
            <Layers className="w-7 h-7 text-brand-deep" />
            شجرة الأقسام والتصنيفات المتداخلة ({categories.length} أقسام رئيسية)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            إدارة وتعديل الأقسام الرئيسية، الفئات الفرعية، والفئات الفرعية للفئات الفرعية (3 مستويات كاملة).
          </p>
        </div>

        <Link
          href="/admin/categories/new"
          className="px-5 py-3 rounded-2xl bg-linear-to-r from-brand-deep via-brand-teal to-brand-green text-white font-black text-sm shadow-md shadow-brand-deep/20 hover:opacity-95 transition-all inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          <span>إضافة قسم جديد</span>
        </Link>
      </div>

      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-xs">
        <div className="relative">
          <input
            type="text"
            placeholder="ابحث عن قسم رئيسي أو فئة فرعية بالعربية أو الفرنسية أو الرابط..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2.5 pl-10 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal font-medium"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {isLoading ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-slate-200/80 space-y-3">
          <Loader2 className="w-8 h-8 text-brand-teal animate-spin mx-auto" />
          <p className="text-xs font-bold text-slate-500">
            جاري تحميل شجرة الأقسام من قاعدة البيانات...
          </p>
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-slate-200/80 space-y-4">
          <FolderTree className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-extrabold text-base text-slate-700">
            لا توجد أي أقسام مطابقة للبحث
          </h3>
          <p className="text-xs text-slate-400">
            يمكنك إضافة أقسام جديدة أو تعديل نص البحث.
          </p>
          <Link
            href="/admin/categories/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-deep text-white font-bold text-xs shadow-xs hover:opacity-95"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة قسم جديد</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredCategories.map((cat) => (
            <div
              key={cat._id}
              className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden transition-all hover:border-slate-300"
            >
              <div className="p-5 sm:p-6 bg-slate-50/60 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden flex items-center justify-center shrink-0">
                    {cat.image ? (
                      <img
                        src={cat.image}
                        alt={cat.nameAr}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FolderTree className="w-7 h-7 text-brand-teal" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-brand-deep text-white">
                        قسم رئيسي (Level 1)
                      </span>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-200/70 text-slate-700">
                        {cat.productCount || 0} مستحضر
                      </span>
                    </div>
                    <h2 className="text-lg font-black text-slate-900 mt-1 truncate">
                      {cat.nameAr}
                    </h2>
                    <div className="flex items-center gap-3 text-xs text-slate-500 font-mono mt-0.5">
                      {cat.nameFr && (
                        <span className="text-brand-teal font-sans font-semibold">
                          {cat.nameFr}
                        </span>
                      )}
                      <span>/{cat.slug}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
                  <Link
                    href={`/admin/categories/new?parent=${cat._id}`}
                    className="px-3.5 py-2 rounded-xl bg-teal-50 text-brand-teal border border-teal-200/80 text-xs font-bold hover:bg-brand-teal hover:text-white transition-all inline-flex items-center gap-1.5 cursor-pointer"
                    title="إضافة فئة فرعية تنتمي لهذا القسم الرئيسي"
                  >
                    <FolderPlus className="w-4 h-4" />
                    <span>إضافة فئة فرعية</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => openEditModal(cat)}
                    className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-brand-deep hover:bg-slate-50 transition-colors cursor-pointer shadow-2xs"
                    title="تعديل بيانات القسم"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat._id, cat.nameAr)}
                    className="p-2 rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-red-600 hover:bg-red-50 hover:border-red-200 transition-colors cursor-pointer shadow-2xs"
                    title="حذف القسم وتفرعاته"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                {cat.subCategories && cat.subCategories.length > 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {cat.subCategories.map((sub: any) => (
                      <div
                        key={sub._id}
                        className="bg-slate-50/70 rounded-2xl p-4 border border-slate-200/70 space-y-3 hover:border-slate-300 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                              {sub.image ? (
                                <img
                                  src={sub.image}
                                  alt={sub.nameAr}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <Layers className="w-5 h-5 text-brand-teal" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-[9px] font-bold px-2 py-0.5 rounded-md bg-teal-100/70 text-brand-teal">
                                  فئة فرعية (Level 2)
                                </span>
                              </div>
                              <h3 className="font-bold text-sm text-slate-800 truncate">
                                {sub.nameAr}
                              </h3>
                              <span className="text-[10px] text-slate-400 font-mono block">
                                /{sub.slug}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <Link
                              href={`/admin/categories/new?parent=${sub._id}`}
                              className="p-1.5 rounded-lg bg-white border border-slate-200 text-brand-teal hover:bg-teal-50 transition-colors cursor-pointer"
                              title="إضافة فئة فرعية لهذه الفئة (المستوى 3)"
                            >
                              <FolderPlus className="w-3.5 h-3.5" />
                            </Link>

                            <button
                              type="button"
                              onClick={() => openEditModal(sub)}
                              className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-brand-deep hover:bg-slate-100 transition-colors cursor-pointer"
                              title="تعديل الفئة الفرعية"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteCategory(sub._id, sub.nameAr)
                              }
                              className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                              title="حذف الفئة الفرعية"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-200/60">
                          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 mb-2">
                            <span className="flex items-center gap-1 text-slate-600">
                              <CornerDownLeft className="w-3 h-3 text-brand-teal" />
                              <span>فئات فرعية من المستوى 3 ({sub.subCategories?.length || 0}):</span>
                            </span>
                            <Link
                              href={`/admin/categories/new?parent=${sub._id}`}
                              className="text-brand-teal hover:text-brand-deep text-[10px] underline font-bold"
                            >
                              + إضافة فئة المستوى 3
                            </Link>
                          </div>

                          {sub.subCategories && sub.subCategories.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5">
                              {sub.subCategories.map((subSub: any) => (
                                <div
                                  key={subSub._id}
                                  className="group text-[11px] pl-1 pr-2.5 py-1 rounded-xl bg-white border border-slate-200 text-slate-800 shadow-2xs inline-flex items-center gap-1.5 hover:border-brand-teal/40 transition-colors"
                                >
                                  <span className="font-bold">{subSub.nameAr}</span>
                                  {subSub.nameFr && (
                                    <span className="text-[10px] text-slate-400 font-sans">
                                      ({subSub.nameFr})
                                    </span>
                                  )}
                                  <div className="inline-flex items-center gap-1 mr-1">
                                    <button
                                      type="button"
                                      onClick={() => openEditModal(subSub)}
                                      className="p-0.5 rounded text-slate-400 hover:text-brand-deep cursor-pointer"
                                      title="تعديل"
                                    >
                                      <Edit3 className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleDeleteCategory(
                                          subSub._id,
                                          subSub.nameAr
                                        )
                                      }
                                      className="p-0.5 rounded text-slate-400 hover:text-red-600 cursor-pointer"
                                      title="حذف"
                                    >
                                      <X className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-[11px] text-slate-400 italic">
                              لا توجد فئات فرعية مضافة بعد. يمكنك الضغط على (+ إضافة فئة المستوى 3).
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-6 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-2">
                    <p className="text-xs font-bold text-slate-500">
                      لا توجد فئات فرعية لهذا القسم الرئيسي بعد.
                    </p>
                    <Link
                      href={`/admin/categories/new?parent=${cat._id}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-brand-teal text-xs font-bold hover:bg-teal-50 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      <span>إضافة أول فئة فرعية لـ {cat.nameAr}</span>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {editingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto text-start">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-md z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-brand-deep text-white flex items-center justify-center shadow-md shadow-brand-deep/20">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-lg text-slate-900">
                    تعديل القسم: {editingCategory.nameAr}
                  </h3>
                  <p className="text-xs text-slate-500">
                    تعديل المسميات والروابط والصورة وموقع القسم في الهيكل الشجري.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeEditModal}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateCategory} className="p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <FormLabelWithHelp
                    label="القسم الأب (موضع القسم في الشجرة)"
                    htmlFor="editCatParent"
                    badge="هيكل شجري"
                    helpText="يمكنك تغيير القسم الأب لنقل هذه الفئة لتكون قسماً رئيسياً، أو تصنيفاً فرعياً، أو فئة فرعية للمستوى 3."
                  />
                  <select
                    id="editCatParent"
                    value={editParentCategory}
                    onChange={(e) => setEditParentCategory(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-bold"
                  >
                    <option value="">-- قسم رئيسي مستقل (Level 1) --</option>
                    {flatCategories
                      .filter((c) => c._id !== editingCategory._id)
                      .map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.level === 0
                            ? `[رئيسي] ${c.nameAr}`
                            : c.level === 1
                            ? `  └─ [فرعي] ${c.nameAr} (تابع لـ: ${c.pathAr})`
                            : `    └─ [فرعي 2] ${c.nameAr} (تابع لـ: ${c.pathAr})`}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <FormLabelWithHelp
                    label="الاسم بالعربية"
                    htmlFor="editCatNameAr"
                    required
                    badge="إجباري"
                    helpText="الاسم المعتمد للقسم باللغة العربية."
                  />
                  <input
                    id="editCatNameAr"
                    type="text"
                    required
                    value={editNameAr}
                    onChange={(e) => setEditNameAr(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-bold"
                  />
                </div>

                <div>
                  <FormLabelWithHelp
                    label="الرابط الدائم (Slug)"
                    htmlFor="editCatSlug"
                    badge="عربي أو لاتيني"
                    helpText="المعرف الفريد في رابط المتصفح."
                  />
                  <input
                    id="editCatSlug"
                    type="text"
                    value={editSlug}
                    onChange={(e) => setEditSlug(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-mono"
                  />
                </div>

                <div>
                  <FormLabelWithHelp
                    label="الاسم بالفرنسية"
                    htmlFor="editCatNameFr"
                    badge="اختياري"
                    helpText="الاسم المعروض للغة الفرنسية."
                  />
                  <input
                    id="editCatNameFr"
                    type="text"
                    dir="ltr"
                    value={editNameFr}
                    onChange={(e) => setEditNameFr(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-medium text-start"
                  />
                </div>

                <div>
                  <FormLabelWithHelp
                    label="الاسم بالإنجليزية"
                    htmlFor="editCatNameEn"
                    badge="اختياري"
                    helpText="الاسم المعروض للغة الإنجليزية."
                  />
                  <input
                    id="editCatNameEn"
                    type="text"
                    dir="ltr"
                    value={editNameEn}
                    onChange={(e) => setEditNameEn(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-medium text-start"
                  />
                </div>

                <div className="sm:col-span-2">
                  <FormLabelWithHelp
                    label="الأيقونة التعبيرية"
                    htmlFor="editCatIcon"
                    helpText="الأيقونة المعتمدة المعروضة في شريط التصفح."
                  />
                  <select
                    id="editCatIcon"
                    value={editIcon}
                    onChange={(e) => setEditIcon(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-bold"
                  >
                    {CATEGORY_ICON_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <FormLabelWithHelp
                    label="صورة الغلاف للقسم"
                    htmlFor="editCatImage"
                    badge="R2 Cloudflare"
                    helpText="تحديث صورة القسم عبر Cloudflare R2."
                  />
                  <R2ImageUploader
                    currentImageUrl={editImage}
                    onUploaded={setEditImage}
                    onUploadingChange={setIsUploadingEditImage}
                    folder="categories"
                    label="صورة الغلاف للقسم"
                  />
                </div>

                <div className="sm:col-span-2">
                  <FormLabelWithHelp
                    label="الوصف التوضيحي للقسم"
                    htmlFor="editCatDesc"
                    badge="اختياري"
                    helpText="نبذة تعريفية بمستحضرات هذا القسم."
                  />
                  <textarea
                    id="editCatDesc"
                    rows={2}
                    value={editDescriptionAr}
                    onChange={(e) => setEditDescriptionAr(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-medium"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isUpdating || isUploadingEditImage}
                  className="px-6 py-2.5 rounded-xl bg-linear-to-r from-brand-deep via-brand-teal to-brand-green text-white text-xs font-black shadow-md shadow-brand-deep/20 hover:opacity-95 transition-all inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isUpdating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>جاري حفظ التعديلات...</span>
                    </>
                  ) : isUploadingEditImage ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>جاري رفع الصورة...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>حفظ التعديلات</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
