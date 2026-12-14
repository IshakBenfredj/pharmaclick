import wilayaCommuneData from './wilaya-commune.json';

export interface CommuneData {
  arabic: string;
  ascii: string;
}

export interface WilayaData {
  code: number;
  nameAr: string;
  nameFr: string;
  defaultHomeFee: number;
  defaultDeskFee: number;
  estimatedDays: string;
}

export const ALGERIA_WILAYAS: WilayaData[] = [
  { code: 1, nameAr: 'أدرار', nameFr: 'Adrar', defaultHomeFee: 850, defaultDeskFee: 600, estimatedDays: '3-5 أيام' },
  { code: 2, nameAr: 'الشلف', nameFr: 'Chlef', defaultHomeFee: 600, defaultDeskFee: 400, estimatedDays: '1-3 أيام' },
  { code: 3, nameAr: 'الأغواط', nameFr: 'Laghouat', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 4, nameAr: 'أم البواقي', nameFr: 'Oum El Bouaghi', defaultHomeFee: 600, defaultDeskFee: 400, estimatedDays: '1-3 أيام' },
  { code: 5, nameAr: 'باتنة', nameFr: 'Batna', defaultHomeFee: 600, defaultDeskFee: 400, estimatedDays: '1-3 أيام' },
  { code: 6, nameAr: 'بجاية', nameFr: 'Bejaia', defaultHomeFee: 600, defaultDeskFee: 400, estimatedDays: '1-3 أيام' },
  { code: 7, nameAr: 'بسكرة', nameFr: 'Biskra', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 8, nameAr: 'بشار', nameFr: 'Bechar', defaultHomeFee: 850, defaultDeskFee: 600, estimatedDays: '3-5 أيام' },
  { code: 9, nameAr: 'البليدة', nameFr: 'Blida', defaultHomeFee: 500, defaultDeskFee: 350, estimatedDays: '24-48 ساعة' },
  { code: 10, nameAr: 'البويرة', nameFr: 'Bouira', defaultHomeFee: 600, defaultDeskFee: 400, estimatedDays: '1-3 أيام' },
  { code: 11, nameAr: 'تمنراست', nameFr: 'Tamanrasset', defaultHomeFee: 1100, defaultDeskFee: 800, estimatedDays: '4-7 أيام' },
  { code: 12, nameAr: 'تبسة', nameFr: 'Tebessa', defaultHomeFee: 600, defaultDeskFee: 400, estimatedDays: '1-3 أيام' },
  { code: 13, nameAr: 'تلمسان', nameFr: 'Tlemcen', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 14, nameAr: 'تيارت', nameFr: 'Tiaret', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 15, nameAr: 'تيزي وزو', nameFr: 'Tizi Ouzou', defaultHomeFee: 600, defaultDeskFee: 400, estimatedDays: '1-3 أيام' },
  { code: 16, nameAr: 'الجزائر', nameFr: 'Alger', defaultHomeFee: 500, defaultDeskFee: 350, estimatedDays: '24-48 ساعة' },
  { code: 17, nameAr: 'الجلفة', nameFr: 'Djelfa', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 18, nameAr: 'جيجل', nameFr: 'Jijel', defaultHomeFee: 600, defaultDeskFee: 400, estimatedDays: '1-3 أيام' },
  { code: 19, nameAr: 'سطيف', nameFr: 'Setif', defaultHomeFee: 600, defaultDeskFee: 400, estimatedDays: '1-3 أيام' },
  { code: 20, nameAr: 'سعيدة', nameFr: 'Saida', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 21, nameAr: 'سكيكدة', nameFr: 'Skikda', defaultHomeFee: 600, defaultDeskFee: 400, estimatedDays: '1-3 أيام' },
  { code: 22, nameAr: 'سيدي بلعباس', nameFr: 'Sidi Bel Abbes', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 23, nameAr: 'عنابة', nameFr: 'Annaba', defaultHomeFee: 600, defaultDeskFee: 400, estimatedDays: '1-3 أيام' },
  { code: 24, nameAr: 'قالمة', nameFr: 'Guelma', defaultHomeFee: 450, defaultDeskFee: 300, estimatedDays: '24-48 ساعة' },
  { code: 25, nameAr: 'قسنطينة', nameFr: 'Constantine', defaultHomeFee: 500, defaultDeskFee: 350, estimatedDays: '24-48 ساعة' },
  { code: 26, nameAr: 'المدية', nameFr: 'Medea', defaultHomeFee: 600, defaultDeskFee: 400, estimatedDays: '1-3 أيام' },
  { code: 27, nameAr: 'مستغانم', nameFr: 'Mostaganem', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 28, nameAr: 'المسيلة', nameFr: 'M\'Sila', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 29, nameAr: 'معسكر', nameFr: 'Mascara', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 30, nameAr: 'ورقلة', nameFr: 'Ouargla', defaultHomeFee: 850, defaultDeskFee: 600, estimatedDays: '3-5 أيام' },
  { code: 31, nameAr: 'وهران', nameFr: 'Oran', defaultHomeFee: 600, defaultDeskFee: 400, estimatedDays: '1-3 أيام' },
  { code: 32, nameAr: 'البيض', nameFr: 'El Bayadh', defaultHomeFee: 850, defaultDeskFee: 600, estimatedDays: '3-5 أيام' },
  { code: 33, nameAr: 'إليزي', nameFr: 'Illizi', defaultHomeFee: 1100, defaultDeskFee: 800, estimatedDays: '4-7 أيام' },
  { code: 34, nameAr: 'برج بوعريريج', nameFr: 'Bordj Bou Arreridj', defaultHomeFee: 600, defaultDeskFee: 400, estimatedDays: '1-3 أيام' },
  { code: 35, nameAr: 'بومرداس', nameFr: 'Boumerdes', defaultHomeFee: 500, defaultDeskFee: 350, estimatedDays: '24-48 ساعة' },
  { code: 36, nameAr: 'الطارف', nameFr: 'El Tarf', defaultHomeFee: 600, defaultDeskFee: 400, estimatedDays: '1-3 أيام' },
  { code: 37, nameAr: 'تندوف', nameFr: 'Tindouf', defaultHomeFee: 1100, defaultDeskFee: 800, estimatedDays: '4-7 أيام' },
  { code: 38, nameAr: 'تسمسيلت', nameFr: 'Tissemsilt', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 39, nameAr: 'الوادي', nameFr: 'El Oued', defaultHomeFee: 850, defaultDeskFee: 600, estimatedDays: '3-5 أيام' },
  { code: 40, nameAr: 'خنشلة', nameFr: 'Khenchela', defaultHomeFee: 600, defaultDeskFee: 400, estimatedDays: '1-3 أيام' },
  { code: 41, nameAr: 'سوق أهراس', nameFr: 'Souk Ahras', defaultHomeFee: 600, defaultDeskFee: 400, estimatedDays: '1-3 أيام' },
  { code: 42, nameAr: 'تيبازة', nameFr: 'Tipaza', defaultHomeFee: 500, defaultDeskFee: 350, estimatedDays: '24-48 ساعة' },
  { code: 43, nameAr: 'ميلة', nameFr: 'Mila', defaultHomeFee: 600, defaultDeskFee: 400, estimatedDays: '1-3 أيام' },
  { code: 44, nameAr: 'عين الدفلى', nameFr: 'Ain Defla', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 45, nameAr: 'النعامة', nameFr: 'Naama', defaultHomeFee: 850, defaultDeskFee: 600, estimatedDays: '3-5 أيام' },
  { code: 46, nameAr: 'عين تموشنت', nameFr: 'Ain Temouchent', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 47, nameAr: 'غرداية', nameFr: 'Ghardaia', defaultHomeFee: 850, defaultDeskFee: 600, estimatedDays: '3-5 أيام' },
  { code: 48, nameAr: 'غليزان', nameFr: 'Relizane', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 49, nameAr: 'تيميمون', nameFr: 'Timimoun', defaultHomeFee: 850, defaultDeskFee: 600, estimatedDays: '3-5 أيام' },
  { code: 50, nameAr: 'برج باجي مختار', nameFr: 'Bordj Badji Mokhtar', defaultHomeFee: 1100, defaultDeskFee: 800, estimatedDays: '4-7 أيام' },
  { code: 51, nameAr: 'أولاد جلال', nameFr: 'Ouled Djellal', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 52, nameAr: 'بني عباس', nameFr: 'Beni Abbes', defaultHomeFee: 850, defaultDeskFee: 600, estimatedDays: '3-5 أيام' },
  { code: 53, nameAr: 'عين صالح', nameFr: 'In Salah', defaultHomeFee: 1100, defaultDeskFee: 800, estimatedDays: '4-7 أيام' },
  { code: 54, nameAr: 'عين قزام', nameFr: 'In Guezzam', defaultHomeFee: 1100, defaultDeskFee: 800, estimatedDays: '4-7 أيام' },
  { code: 55, nameAr: 'تقرت', nameFr: 'Touggourt', defaultHomeFee: 850, defaultDeskFee: 600, estimatedDays: '3-5 أيام' },
  { code: 56, nameAr: 'جانت', nameFr: 'Djanet', defaultHomeFee: 1100, defaultDeskFee: 800, estimatedDays: '4-7 أيام' },
  { code: 57, nameAr: 'المغير', nameFr: 'El M\'Ghair', defaultHomeFee: 850, defaultDeskFee: 600, estimatedDays: '3-5 أيام' },
  { code: 58, nameAr: 'المنيعة', nameFr: 'El Meniaa', defaultHomeFee: 850, defaultDeskFee: 600, estimatedDays: '3-5 أيام' },
  { code: 59, nameAr: 'أفلو', nameFr: 'Aflou', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 60, nameAr: 'بريكة', nameFr: 'Barika', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 61, nameAr: 'القنطرة', nameFr: 'El Kantara', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 62, nameAr: 'بئر العاتر', nameFr: 'Bir El Ater', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 63, nameAr: 'العريشة', nameFr: 'El Aricha', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 64, nameAr: 'قصر الشلالة', nameFr: 'Ksar Chellala', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 65, nameAr: 'عين وسارة', nameFr: 'Ain Oussara', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 66, nameAr: 'مسعد', nameFr: 'Messaad', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 67, nameAr: 'قصر البخاري', nameFr: 'Ksar El Boukhari', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 68, nameAr: 'بوسعادة', nameFr: 'Bou Saada', defaultHomeFee: 700, defaultDeskFee: 450, estimatedDays: '2-4 أيام' },
  { code: 69, nameAr: 'الأبيض سيدي الشيخ', nameFr: 'El Abiodh Sidi Cheikh', defaultHomeFee: 850, defaultDeskFee: 600, estimatedDays: '3-5 أيام' },
];

export const TOTAL_ALGERIA_WILAYAS = 69;

export function getWilayaByCode(code: number): WilayaData | undefined {
  return ALGERIA_WILAYAS.find((w) => w.code === Number(code));
}

export function getCommunesByWilayaCode(code: number): CommuneData[] {
  const item = (wilayaCommuneData as Array<{ code: number; communes: CommuneData[] }>).find(
    (w) => w.code === Number(code)
  );
  return item && Array.isArray(item.communes) ? item.communes : [];
}

export function calculateShippingFee(
  wilayaCode: number,
  deliveryType: 'home' | 'desk',
  subtotal: number,
  freeShippingConfig?: { isEnabled?: boolean; threshold?: number }
): number {
  if (
    freeShippingConfig?.isEnabled &&
    typeof freeShippingConfig.threshold === 'number' &&
    freeShippingConfig.threshold > 0 &&
    subtotal >= freeShippingConfig.threshold
  ) {
    return 0;
  }
  const wilaya = getWilayaByCode(wilayaCode);
  if (!wilaya) return deliveryType === 'desk' ? 400 : 600;
  return deliveryType === 'desk' ? wilaya.defaultDeskFee : wilaya.defaultHomeFee;
}
