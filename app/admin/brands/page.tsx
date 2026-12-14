"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Award,
  Plus,
  Search,
  Globe,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Loader2,
  X,
} from "lucide-react";
import { MockBrand } from "@/lib/data/mockData";

export default function AdminBrandsPage() {
  const [brands, setBrands] = useState<MockBrand[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const fetchBrands = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/brands");
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.brands)) {
          setBrands(data.brands);
        }
      }
    } catch (err) {
      console.warn("Error fetching brands:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const filteredBrands = brands.filter(
    (b) =>
      b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.countryOfOrigin && b.countryOfOrigin.includes(searchTerm)) ||
      b.slug.includes(searchTerm),
  );

  const handleDeleteBrand = async (id: string, brandName: string) => {
    if (
      !confirm(`هل أنت متأكد من حذف العلامة التجارية "${brandName}" نهائياً؟`)
    )
      return;

    try {
      const res = await fetch(`/api/brands?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "فشل في حذف العلامة التجارية");
      }
      setFeedback({
        type: "success",
        message: `تم حذف العلامة التجارية "${brandName}" بنجاح`,
      });
      await fetchBrands();
    } catch (err: any) {
      setFeedback({
        type: "error",
        message: err.message || "حدث خطأ أثناء حذف العلامة التجارية",
      });
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {feedback && (
        <div
          className={`p-4 rounded-2xl border text-xs sm:text-sm flex items-center justify-between gap-3 shadow-md ${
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
              إدارة العلامات التجارية والمخابر
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-3">
            <Award className="w-7 h-7 text-brand-deep" />
            العلامات التجارية المعتمدة ({brands.length})
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            إدارة الماركات، بلدان المنشأ، وشعارات المخابر المعتمدة المعروضة في
            المتجر.
          </p>
        </div>

        <Link
          href="/admin/brands/new"
          className="px-5 py-3 rounded-2xl bg-linear-to-r from-brand-deep via-brand-teal to-brand-green text-white font-black text-sm shadow-md shadow-brand-deep/20 hover:opacity-95 transition-all inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          <span>إضافة علامة تجارية</span>
        </Link>
      </div>

      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-xs">
        <div className="relative">
          <input
            type="text"
            placeholder="ابحث باسم الماركة أو بلد المنشأ..."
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
            جاري تحميل العلامات التجارية من قاعدة البيانات...
          </p>
        </div>
      ) : filteredBrands.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-slate-200/80 space-y-4">
          <Award className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-extrabold text-base text-slate-700">
            لا توجد أي علامات تجارية مسجلة حالياً
          </h3>
          <p className="text-xs text-slate-400">
            ابدأ بإضافة الماركات والمخابر المعتمدة عبر صفحة الإضافة.
          </p>
          <Link
            href="/admin/brands/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-deep text-white font-bold text-xs shadow-xs hover:opacity-95"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة أول علامة تجارية</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBrands.map((b) => (
            <div
              key={b._id}
              className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center font-bold text-brand-deep text-lg border border-slate-200 overflow-hidden">
                  {b.logoUrl ? (
                    <img
                      src={b.logoUrl}
                      alt={b.name}
                      className="w-full h-full object-contain p-1"
                    />
                  ) : (
                    b.name.slice(0, 2).toUpperCase()
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {b.isFeatured && (
                    <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-brand-deep/10 text-brand-deep border border-brand-deep/20">
                      علامة مميزة
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteBrand(b._id, b.name)}
                    className="p-1.5 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    title="حذف العلامة التجارية"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="font-black text-base text-slate-900">
                  {b.name}
                </h3>
                <p className="text-xs text-slate-500 font-medium flex items-center gap-1.5 mt-0.5">
                  <Globe className="w-3.5 h-3.5 text-brand-teal" />
                  <span>{b.countryOfOrigin}</span>
                </p>
                <span className="text-[11px] text-slate-400 font-mono block mt-1">
                  /{b.slug}
                </span>
              </div>

              <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                {b.description ||
                  "مخبر معتمد يقدم حلولاً متطورة للعناية والصحة."}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
