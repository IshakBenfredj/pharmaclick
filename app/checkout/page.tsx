"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ShoppingBag,
  Truck,
  ShieldCheck,
  User,
  Phone,
  MapPin,
  FileText,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Lock,
  Package,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  ALGERIA_WILAYAS,
  calculateShippingFee,
  getWilayaByCode,
  getCommunesByWilayaCode,
  TOTAL_ALGERIA_WILAYAS,
} from "@/lib/constants/wilayas";

export default function CheckoutPage() {
  const router = useRouter();
  const {
    items,
    subtotal,
    totalItemsCount,
    clearCart,
    hasHydrated,
    isFreeShippingEnabled,
    freeShippingThreshold,
  } = useCart();

  const { t, direction, language } = useLanguage();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [alternativePhone, setAlternativePhone] = useState("");
  const [wilayaCode, setWilayaCode] = useState<number>(16);
  const [commune, setCommune] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [deliveryType, setDeliveryType] = useState<"home" | "desk">("home");
  const [customerNotes, setCustomerNotes] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const selectedWilaya = getWilayaByCode(wilayaCode) || ALGERIA_WILAYAS[0];
  const availableCommunes = getCommunesByWilayaCode(wilayaCode);

  const handleWilayaChange = (code: number) => {
    setWilayaCode(code);
    setCommune("");
  };

  const shippingFee = calculateShippingFee(wilayaCode, deliveryType, subtotal, {
    isEnabled: isFreeShippingEnabled,
    threshold: freeShippingThreshold,
  });
  const totalAmount = subtotal + shippingFee;

  const ArrowNext = direction === "rtl" ? ArrowLeft : ArrowRight;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!fullName.trim() || fullName.trim().length < 3) {
      setErrorMessage(
        language === "fr"
          ? "Veuillez entrer votre nom complet (au moins 3 caractères)"
          : language === "en"
            ? "Please enter your full name (at least 3 characters)"
            : "يرجى إدخال الاسم واللقب بشكل صحيح (على الأقل 3 أحرف)",
      );
      return;
    }

    const cleanPhone = phone.trim().replace(/\s+/g, "");
    const phoneRegex = /^(0)(5|6|7)[0-9]{8}$/;
    if (!phoneRegex.test(cleanPhone)) {
      setErrorMessage(
        language === "fr"
          ? "Veuillez entrer un numéro de téléphone algérien valide (10 chiffres commençant par 05, 06 ou 07)"
          : language === "en"
            ? "Please enter a valid Algerian phone number (10 digits starting with 05, 06 or 07)"
            : "يرجى إدخال رقم هاتف جزائري صحيح مكون من 10 أرقام (يبدأ بـ 05 أو 06 أو 07)",
      );
      return;
    }

    if (alternativePhone.trim()) {
      const cleanAlt = alternativePhone.trim().replace(/\s+/g, "");
      if (!phoneRegex.test(cleanAlt)) {
        setErrorMessage(
          language === "fr"
            ? "Le numéro secondaire n'est pas valide. Vérifiez-le ou laissez-le vide."
            : language === "en"
              ? "Secondary phone is invalid. Please verify or leave it empty."
              : "رقم الهاتف الاحتياطي غير صالح. يرجى التأكد منه أو تركه فارغاً.",
        );
        return;
      }
    }

    if (!commune.trim()) {
      setErrorMessage(
        language === "fr"
          ? "Veuillez indiquer le nom de la commune"
          : language === "en"
            ? "Please enter your commune / city"
            : "يرجى إدخال اسم البلدية",
      );
      return;
    }

    if (
      deliveryType === "home" &&
      (!streetAddress.trim() || streetAddress.trim().length < 3)
    ) {
      setErrorMessage(
        language === "fr"
          ? "Veuillez préciser votre adresse détaillée pour la livraison à domicile"
          : language === "en"
            ? "Please enter detailed street address for home delivery"
            : "يرجى إدخال تفاصيل العنوان أو الحي للتوصيل المنزلي",
      );
      return;
    }

    if (items.length === 0) {
      setErrorMessage(
        language === "fr"
          ? "Votre panier est vide !"
          : language === "en"
            ? "Your cart is empty!"
            : "سلة مشترياتك فارغة! يرجى إضافة مستحضرات قبل إتمام الطلب.",
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customer: {
            fullName: fullName.trim(),
            phone: cleanPhone,
            alternativePhone: alternativePhone.trim() || undefined,
          },
          shippingAddress: {
            wilayaCode: selectedWilaya.code,
            wilayaName: selectedWilaya.nameAr,
            commune: commune.trim(),
            streetAddress:
              streetAddress.trim() ||
              (language === "ar" ? "مكتب التوزيع" : "Stop Desk"),
            deliveryType,
          },
          items: items.map((item) => ({
            productId: item.productId,
            name: item.name,
            slug: item.slug,
            image: item.image,
            price: item.price,
            selectedVariant: item.selectedVariant,
            quantity: item.quantity,
          })),
          customerNotes: customerNotes.trim() || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            (language === "fr"
              ? "Erreur de validation de la commande"
              : "فشل في إرسال الطلب، يرجى المحاولة مرة أخرى"),
        );
      }

      clearCart();
      router.push(
        `/checkout/success?orderNumber=${encodeURIComponent(data.orderNumber)}&total=${encodeURIComponent(
          data.totalAmount,
        )}&wilaya=${encodeURIComponent(selectedWilaya.nameAr)}&days=${encodeURIComponent(
          selectedWilaya.estimatedDays,
        )}`,
      );
    } catch (err: any) {
      setErrorMessage(
        err.message ||
          (language === "fr"
            ? "Erreur réseau, veuillez réessayer"
            : "حدث خطأ في الاتصال، يرجى المحاولة مجدداً"),
      );
      setIsSubmitting(false);
    }
  };

  if (!hasHydrated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-brand-teal/20 border-t-brand-teal rounded-full animate-spin" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 py-12">
        <div className="max-w-xl mx-auto px-4 text-center bg-white p-8 sm:p-12 rounded-3xl border border-slate-100 shadow-sm space-y-4">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
            <ShoppingBag className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">
            {t("cartEmptyTitle")}
          </h2>
          <p className="text-sm text-slate-500">{t("cartEmptyDesc")}</p>
          <Link
            href="/categories"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-deep text-white font-bold text-sm hover:opacity-95 transition-all shadow-md cursor-pointer"
          >
            <span>{t("allCategories")}</span>
            <ArrowNext className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/70 py-8 lg:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6 text-start">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
            <Link href="/" className="hover:text-brand-deep transition-colors">
              {t("home")}
            </Link>
            <span>/</span>
            <Link
              href="/cart"
              className="hover:text-brand-deep transition-colors"
            >
              {t("cart")}
            </Link>
            <span>/</span>
            <span className="text-slate-800 font-semibold">
              {t("checkoutTitle")}
            </span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-slate-900 flex items-center gap-3">
            <Lock className="w-7 h-7 text-brand-green" />
            {t("checkoutTitle")}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {t("checkoutCodNotice")}
          </p>
        </div>

        {errorMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 flex items-center gap-3 text-sm animate-shake text-start">
            <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start text-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-sm space-y-5">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                  <div className="w-9 h-9 rounded-xl bg-brand-deep/10 text-brand-deep flex items-center justify-center font-bold text-sm">
                    1
                  </div>
                  <div>
                    <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
                      <User className="w-4 h-4 text-brand-deep" />
                      {t("checkoutPersonalTitle")}
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t("checkoutFullName")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={
                        language === "fr"
                          ? "Nom et prénom..."
                          : language === "en"
                            ? "Full name..."
                            : "الاسم واللقب الكامل..."
                      }
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50/50 text-slate-800 text-sm font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t("checkoutPhone")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="tel"
                        required
                        dir="ltr"
                        placeholder="05XX XX XX XX / 06XX / 07XX"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50/50 text-slate-800 text-sm font-bold tracking-wider text-start"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t("checkoutAltPhone")}
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      placeholder={
                        language === "fr"
                          ? "06XX XX XX XX (optionnel)"
                          : language === "en"
                            ? "06XX XX XX XX (optional)"
                            : "06XX XX XX XX (اختياري)"
                      }
                      value={alternativePhone}
                      onChange={(e) => setAlternativePhone(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50/50 text-slate-800 text-sm font-medium text-start"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-sm space-y-5">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                  <div className="w-9 h-9 rounded-xl bg-brand-deep/10 text-brand-deep flex items-center justify-center font-bold text-sm">
                    2
                  </div>
                  <div>
                    <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-brand-teal" />
                      {t("checkoutAddressTitle")} ({TOTAL_ALGERIA_WILAYAS}{" "}
                      Wilayas)
                    </h2>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t("checkoutWilaya")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={wilayaCode}
                      onChange={(e) =>
                        handleWilayaChange(Number(e.target.value))
                      }
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-bold"
                    >
                      {ALGERIA_WILAYAS.map((w) => (
                        <option key={w.code} value={w.code}>
                          {w.code} -{" "}
                          {language === "ar" ? w.nameAr : w.nameFr || w.nameAr}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">
                      {t("checkoutDeliveryType")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label
                        onClick={() => setDeliveryType("home")}
                        className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 ${
                          deliveryType === "home"
                            ? "border-brand-deep bg-brand-deep/5 ring-2 ring-brand-deep/20 shadow-sm"
                            : "border-slate-200 hover:border-slate-300 bg-white"
                        }`}
                      >
                        <input
                          type="radio"
                          name="deliveryType"
                          checked={deliveryType === "home"}
                          onChange={() => setDeliveryType("home")}
                          className="mt-1 text-brand-deep focus:ring-brand-deep"
                        />
                        <div className="space-y-1">
                          <span className="font-bold text-sm text-slate-900 block">
                            {t("cartHomeDelivery")}
                          </span>
                          <span className="text-xs font-extrabold text-brand-deep block pt-1">
                            {isFreeShippingEnabled &&
                            freeShippingThreshold > 0 &&
                            subtotal >= freeShippingThreshold ? (
                              <span className="text-brand-green font-bold">
                                {t("free")}
                              </span>
                            ) : (
                              `${selectedWilaya.defaultHomeFee.toLocaleString()} ${t("currency")}`
                            )}
                          </span>
                        </div>
                      </label>

                      <label
                        onClick={() => setDeliveryType("desk")}
                        className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 ${
                          deliveryType === "desk"
                            ? "border-brand-deep bg-brand-deep/5 ring-2 ring-brand-deep/20 shadow-sm"
                            : "border-slate-200 hover:border-slate-300 bg-white"
                        }`}
                      >
                        <input
                          type="radio"
                          name="deliveryType"
                          checked={deliveryType === "desk"}
                          onChange={() => setDeliveryType("desk")}
                          className="mt-1 text-brand-deep focus:ring-brand-deep"
                        />
                        <div className="space-y-1">
                          <span className="font-bold text-sm text-slate-900 block">
                            {t("cartDeskDelivery")}
                          </span>
                          <span className="text-xs font-extrabold text-brand-green block pt-1">
                            {isFreeShippingEnabled &&
                            freeShippingThreshold > 0 &&
                            subtotal >= freeShippingThreshold ? (
                              <span className="text-brand-green font-bold">
                                {t("free")}
                              </span>
                            ) : (
                              `${selectedWilaya.defaultDeskFee.toLocaleString()} ${t("currency")}`
                            )}
                          </span>
                        </div>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t("checkoutCommune")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={commune}
                      onChange={(e) => setCommune(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50 text-slate-900 text-sm font-semibold"
                    >
                      <option value="" disabled>
                        {language === "fr"
                          ? "-- Choisissez la commune --"
                          : language === "en"
                            ? "-- Select commune --"
                            : "-- اختر البلدية --"}
                      </option>
                      {availableCommunes.map((c) => {
                        const val = language === "ar" ? c.arabic : c.ascii;
                        const displayLabel =
                          language === "ar"
                            ? `${c.arabic} (${c.ascii})`
                            : `${c.ascii} (${c.arabic})`;
                        return (
                          <option key={`${wilayaCode}-${c.ascii}`} value={val}>
                            {displayLabel}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  {deliveryType === "home" && (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        {t("checkoutStreet")}{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required={deliveryType === "home"}
                        placeholder={
                          language === "fr"
                            ? "Nom du quartier, N° de rue, ou repère..."
                            : language === "en"
                              ? "Neighborhood, street number, or nearby landmark..."
                              : "اسم الحي، رقم الشارع، أو معلم قريب..."
                        }
                        value={streetAddress}
                        onChange={(e) => setStreetAddress(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50/50 text-slate-800 text-sm font-medium"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-sm space-y-4">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                  <div className="w-9 h-9 rounded-xl bg-brand-deep/10 text-brand-deep flex items-center justify-center font-bold text-sm">
                    3
                  </div>
                  <div>
                    <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-brand-green" />
                      {t("trustCod")}
                    </h2>
                  </div>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl border-2 border-brand-green/30 bg-brand-green/5 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-brand-green text-white flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-sm text-slate-900">
                      {t("trustCod")}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {t("checkoutCodNotice")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
                <label className="text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-slate-400" />
                  {t("checkoutNotes")}
                </label>
                <textarea
                  rows={2}
                  placeholder={
                    language === "fr"
                      ? "Remarques éventuelles sur la livraison..."
                      : language === "en"
                        ? "Any delivery instructions..."
                        : "أي ملاحظات إضافية بخصوص عنوانك أو وقت التسليم..."
                  }
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-teal bg-slate-50/50 text-slate-800 text-sm font-medium"
                />
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-lg shadow-slate-100/50 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                    <Package className="w-4 h-4 text-brand-deep" />
                    {t("checkoutOrderItems")} ({totalItemsCount})
                  </h3>
                  <Link
                    href="/cart"
                    className="text-xs text-brand-teal hover:text-brand-deep font-semibold"
                  >
                    {t("cart")}
                  </Link>
                </div>

                <div className="max-h-64 overflow-y-auto space-y-3 pr-1 divide-y divide-slate-50">
                  {items.map((item) => (
                    <div key={item.id} className="pt-2 flex items-center gap-3">
                      <div className="w-14 h-14 rounded-xl bg-slate-50 relative shrink-0 border border-slate-100 overflow-hidden flex items-center justify-center">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            unoptimized
                            sizes="56px"
                            className="object-contain p-1"
                          />
                        ) : (
                          <ShoppingBag className="w-6 h-6 text-slate-300" />
                        )}
                        <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-brand-deep text-white text-[10px] font-bold flex items-center justify-center">
                          {item.quantity}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-xs text-slate-800 line-clamp-1">
                          {item.name}
                        </h4>
                        {item.selectedVariant && (
                          <p className="text-[10px] text-brand-teal">
                            {item.selectedVariant}
                          </p>
                        )}
                        <p className="text-xs font-semibold text-slate-600 mt-0.5">
                          {(item.price * item.quantity).toLocaleString()}{" "}
                          {t("currency")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-2.5 text-xs text-slate-600">
                  <div className="flex items-center justify-between">
                    <span>{t("cartSubtotal")}:</span>
                    <span className="font-bold text-slate-900">
                      {subtotal.toLocaleString()} {t("currency")}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span>
                      {t("cartShippingFee")} (
                      {language === "ar"
                        ? selectedWilaya.nameAr
                        : selectedWilaya.nameFr || selectedWilaya.nameAr}
                      ):
                    </span>
                    <span className="font-bold text-slate-900">
                      {shippingFee === 0 ? (
                        <span className="text-brand-green font-bold">
                          {t("free")}
                        </span>
                      ) : (
                        `${shippingFee.toLocaleString()} ${t("currency")}`
                      )}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-base">
                    <span className="font-extrabold text-slate-900">
                      {t("cartTotal")}:
                    </span>
                    <div className="text-end">
                      <span className="font-black text-2xl text-brand-deep">
                        {totalAmount.toLocaleString()} {t("currency")}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 px-6 rounded-2xl bg-linear-to-r from-brand-deep via-brand-teal to-brand-green text-white font-extrabold text-base flex items-center justify-center gap-2 hover:opacity-95 shadow-xl shadow-brand-deep/20 hover:shadow-2xl active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>{t("checkoutPlacingOrder")}</span>
                    </>
                  ) : (
                    <>
                      <span>{t("checkoutConfirmBtn")}</span>
                      <CheckCircle2 className="w-5 h-5" />
                    </>
                  )}
                </button>

                <div className="pt-2 space-y-2 text-[11px] text-slate-500 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-brand-green shrink-0" />
                    <span>{t("trust100Original")}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-brand-teal shrink-0" />
                    <span>{t("trust69Wilayas")}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
