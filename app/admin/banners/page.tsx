"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Image as ImageIcon,
  Plus,
  Link2,
  CheckCircle2,
  Eye,
  Trash2,
  RefreshCw,
  Power,
  Tag,
  AlertCircle,
  Smartphone,
} from "lucide-react";

interface AdminBanner {
  _id: string;
  title: string;
  titleFr?: string;
  titleEn?: string;
  subtitle?: string;
  subtitleFr?: string;
  subtitleEn?: string;
  badgeText?: string;
  badgeTextFr?: string;
  badgeTextEn?: string;
  imageUrlDesktop: string;
  imageUrlMobile?: string;
  linkUrl: string;
  buttonText?: string;
  buttonTextFr?: string;
  buttonTextEn?: string;
  sortOrder: number;
  isActive: boolean;
  createdAt?: string;
}

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<AdminBanner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const fetchBanners = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/banners");
      const data = await res.json();
      if (data.success && Array.isArray(data.banners)) {
        setBanners(data.banners);
      } else {
        throw new Error(data.message || "فشل في جلب اللافتات");
      }
    } catch (err: any) {
      setFeedback({
        type: "error",
        message: err.message || "تعذر الاتصال بالخادم لجلب اللافتات",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  useEffect(() => {
    if (feedback) {
      const timer = setTimeout(() => setFeedback(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [feedback]);

  const handleToggleActive = async (banner: AdminBanner) => {
    try {
      const res = await fetch("/api/admin/banners", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: banner._id, action: "toggle-active" }),
      });
      const data = await res.json();
      if (data.success) {
        setBanners((prev) =>
          prev.map((b) =>
            b._id === banner._id ? { ...b, isActive: !b.isActive } : b,
          ),
        );
        setFeedback({
          type: "success",
          message: !banner.isActive
            ? "تم تفعيل اللافتة للظهور في الصفحة الأولى"
            : "تم إخفاء اللافتة من واجهة المتجر",
        });
      } else {
        throw new Error(data.message);
      }
    } catch (err: any) {
      setFeedback({
        type: "error",
        message: err.message || "فشل تغيير حالة اللافتة",
      });
    }
  };

  const handleDeleteBanner = async (id: string, bannerTitle: string) => {
    if (
      !window.confirm(`هل أنت متأكد من رغبتك في حذف لافتة: "${bannerTitle}"؟`)
    )
      return;

    try {
      const res = await fetch(`/api/admin/banners?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        setBanners((prev) => prev.filter((b) => b._id !== id));
        setFeedback({ type: "success", message: "تم حذف اللافتة بنجاح" });
      } else {
        throw new Error(data.message);
      }
    } catch (err: any) {
      setFeedback({
        type: "error",
        message: err.message || "فشل في حذف اللافتة",
      });
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {feedback && (
        <div
          className={`p-4 rounded-2xl flex items-center justify-between gap-3 text-sm font-bold shadow-md transition-all ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-800 border border-rose-200"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="text-xs opacity-70 hover:opacity-100 transition-opacity"
          >
            إغلاق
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
              إدارة اللافتات الإعلانية (Hero Banners)
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-3">
            <ImageIcon className="w-7 h-7 text-brand-deep" />
            شريط اللافتات الإعلانية ({banners.length})
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            إدارة الصور المنزلقة الرئيسية (Hero Carousel) في الصفحة الأولى
            للمتجر، مع ربط مباشر بقاعدة البيانات.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            onClick={fetchBanners}
            disabled={isLoading}
            className="p-3 rounded-2xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            title="تحديث البيانات"
          >
            <RefreshCw
              className={`w-4 h-4 ${isLoading ? "animate-spin text-brand-teal" : ""}`}
            />
          </button>

          <Link
            href="/admin/banners/new"
            className="px-5 py-3 rounded-2xl bg-linear-to-r from-brand-deep via-brand-teal to-brand-green text-white font-black text-sm shadow-md shadow-brand-deep/20 hover:opacity-95 transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            <span>إضافة لافتة جديدة</span>
          </Link>
        </div>
      </div>

      {isLoading && banners.length === 0 && (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 space-y-3">
          <RefreshCw className="w-8 h-8 text-brand-teal animate-spin mx-auto" />
          <p className="text-sm font-bold text-slate-600">
            جارٍ جلب اللافتات من قاعدة البيانات...
          </p>
        </div>
      )}

      {!isLoading && banners.length === 0 && (
        <div className="bg-white rounded-3xl p-16 text-center border border-slate-200/80 space-y-4">
          <ImageIcon className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-extrabold text-base text-slate-700">
            لا توجد أي لافتات إعلانية حالياً
          </h3>
          <p className="text-xs text-slate-400">
            اضغط على الزر أدناه للانتقال إلى صفحة إضافة لافتة جديدة للسلايدر
            الرئيسي.
          </p>
          <Link
            href="/admin/banners/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-deep text-white font-bold text-xs shadow-xs hover:opacity-95"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة أول لافتة إعلانية</span>
          </Link>
        </div>
      )}

      <div className="space-y-4">
        {banners.map((ban) => (
          <div
            key={ban._id}
            className={`bg-white rounded-3xl p-5 sm:p-6 border transition-all shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-5 ${
              ban.isActive
                ? "border-slate-200/80"
                : "border-slate-200/40 opacity-70 bg-slate-50/50"
            }`}
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 flex-1">
              <div className="relative w-full sm:w-48 h-28 rounded-2xl overflow-hidden bg-slate-900 border border-slate-200/80 shrink-0 group">
                <img
                  src={ban.imageUrlDesktop}
                  alt={ban.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-md text-white text-[11px] font-black px-2 py-0.5 rounded-lg border border-white/20">
                  ترتيب #{ban.sortOrder}
                </div>
                {ban.imageUrlMobile && (
                  <div className="absolute bottom-2 left-2 bg-brand-deep/80 backdrop-blur-md text-white text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1">
                    <Smartphone className="w-3 h-3 text-brand-lime" />
                    <span>موبايل مخصص</span>
                  </div>
                )}
              </div>

              <div className="space-y-1.5 flex-1 text-right">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-teal-50 text-brand-teal border border-teal-200/60 inline-flex items-center gap-1">
                    <Tag className="w-3 h-3" />
                    <span>{ban.badgeText || "عرض حصري"}</span>
                  </span>

                  <h3 className="font-black text-base text-slate-900">
                    {ban.title}
                  </h3>

                  {ban.isActive ? (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                      نشطة وظاهرة
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-600">
                      معطلة ومخفية
                    </span>
                  )}
                </div>

                {ban.subtitle && (
                  <p className="text-xs text-slate-500 line-clamp-2">
                    {ban.subtitle}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 pt-1">
                  <span className="flex items-center gap-1 font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md text-[11px]">
                    <Link2 className="w-3 h-3 text-brand-teal" />
                    <span>{ban.linkUrl}</span>
                  </span>
                  <span className="text-[11px] font-bold text-slate-500">
                    زر الإجراء:{" "}
                    <span className="text-slate-800 font-black">
                      "{ban.buttonText || "اكتشف الآن"}"
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end lg:self-center pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100 w-full lg:w-auto justify-end">
              <Link
                href={ban.linkUrl}
                target="_blank"
                className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 transition-colors"
              >
                <Eye className="w-3.5 h-3.5 text-slate-400" />
                <span>معاينة الرابط</span>
              </Link>

              <button
                type="button"
                onClick={() => handleToggleActive(ban)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  ban.isActive
                    ? "border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                    : "border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                <span>{ban.isActive ? "إخفاء" : "تفعيل"}</span>
              </button>

              <button
                type="button"
                onClick={() => handleDeleteBanner(ban._id, ban.title)}
                className="p-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                title="حذف اللافتة"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
