export interface MockCategory {
  _id: string;
  nameAr: string;
  nameFr: string;
  nameEn?: string;
  slug: string;
  icon: string;
  image: string;
  descriptionAr: string;
  descriptionFr: string;
  descriptionEn?: string;
  parentCategory?: string | null;
  productCount: number;
  subCategories?: {
    _id?: string;
    nameAr: string;
    nameFr: string;
    nameEn?: string;
    slug: string;
    image?: string;
    icon?: string;
    descriptionAr?: string;
    descriptionFr?: string;
    descriptionEn?: string;
    parentCategory?: string | null;
    productCount?: number;
    subCategories?: {
      _id?: string;
      nameAr: string;
      nameFr: string;
      nameEn?: string;
      slug: string;
      image?: string;
      icon?: string;
      descriptionAr?: string;
      descriptionFr?: string;
      descriptionEn?: string;
      parentCategory?: string | null;
      productCount?: number;
    }[];
  }[];
}

export interface MockBrand {
  _id: string;
  name: string;
  nameAr?: string;
  nameFr?: string;
  nameEn?: string;
  slug: string;
  logoUrl: string;
  description: string;
  descriptionFr?: string;
  descriptionEn?: string;
  countryOfOrigin: string;
  countryOfOriginFr?: string;
  countryOfOriginEn?: string;
  isFeatured: boolean;
}

export interface MockProduct {
  _id: string;
  name: string;
  nameAr?: string;
  nameFr?: string;
  nameEn?: string;
  slug: string;
  brand: string;
  brandId: string;
  category: string;
  categorySlug: string;
  subCategory?: string;
  subCategorySlug?: string;
  price: number;
  originalPrice?: number;
  discountPercentage?: number;
  images: { url: string; alt: string; isPrimary: boolean }[];
  inStock: boolean;
  stockQuantity: number;
  rating: number;
  reviewsCount: number;
  sizeOrVolume: string;
  variants?: { name: string; option: string; priceDelta: number; stockQuantity: number }[];
  description: string;
  descriptionAr?: string;
  descriptionFr?: string;
  descriptionEn?: string;
  shortDescription?: string;
  shortDescriptionAr?: string;
  shortDescriptionFr?: string;
  shortDescriptionEn?: string;
  usageInstructions: string;
  usageInstructionsAr?: string;
  usageInstructionsFr?: string;
  usageInstructionsEn?: string;
  healthWarnings: string;
  healthWarningsAr?: string;
  healthWarningsFr?: string;
  healthWarningsEn?: string;
  isFeatured: boolean;
  isBestSeller?: boolean;
  tags?: string[];
}

export interface MockBanner {
  _id: string;
  title: string;
  titleFr?: string;
  titleEn?: string;
  subtitle: string;
  subtitleFr?: string;
  subtitleEn?: string;
  badgeText: string;
  badgeTextFr?: string;
  badgeTextEn?: string;
  imageUrlDesktop: string;
  imageUrlMobile: string;
  linkUrl: string;
  buttonText: string;
  buttonTextFr?: string;
  buttonTextEn?: string;
  accentColor: string;
}

export const MOCK_CATEGORIES: MockCategory[] = [];
export const MOCK_BRANDS: MockBrand[] = [];
export const MOCK_PRODUCTS: MockProduct[] = [];
export const MOCK_BANNERS: MockBanner[] = [];
