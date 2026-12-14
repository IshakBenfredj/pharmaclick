import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProductVariant {
  name: string;
  option: string;
  priceDelta?: number;
  sku?: string;
  stockQuantity: number;
}

export interface IProductImage {
  url: string;
  alt?: string;
  isPrimary: boolean;
}

export interface IProduct extends Document {
  name: string;
  nameAr?: string;
  nameFr?: string;
  nameEn?: string;
  slug: string;
  description?: string;
  descriptionAr?: string;
  descriptionFr?: string;
  descriptionEn?: string;
  shortDescription?: string;
  shortDescriptionAr?: string;
  shortDescriptionFr?: string;
  shortDescriptionEn?: string;
  price: number;
  originalPrice?: number;
  discountPercentage?: number;
  category: mongoose.Types.ObjectId;
  subCategory?: mongoose.Types.ObjectId | null;
  subSubCategory?: mongoose.Types.ObjectId | null;
  brand?: mongoose.Types.ObjectId | null;
  images: IProductImage[];
  inStock: boolean;
  stockQuantity: number;
  sizeOrVolume?: string;
  variants: IProductVariant[];
  usageInstructions?: string;
  usageInstructionsFr?: string;
  usageInstructionsEn?: string;
  healthWarnings?: string;
  healthWarningsFr?: string;
  healthWarningsEn?: string;
  isFeatured: boolean;
  isOnlineVisible: boolean;
  sku?: string;
  barcode?: string;
  tags: string[];
  viewCount: number;
  orderCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProductVariantSchema = new Schema<IProductVariant>(
  {
    name: { type: String, required: true, trim: true },
    option: { type: String, required: true, trim: true },
    priceDelta: { type: Number, default: 0 },
    sku: { type: String, trim: true },
    stockQuantity: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const ProductImageSchema = new Schema<IProductImage>(
  {
    url: { type: String, required: true, trim: true },
    alt: { type: String, trim: true },
    isPrimary: { type: Boolean, default: false },
  },
  { _id: false }
);

const ProductSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: [true, 'اسم المستحضر مطلوب'],
      trim: true,
      index: true,
    },
    nameAr: {
      type: String,
      trim: true,
    },
    nameFr: {
      type: String,
      trim: true,
      default: '',
    },
    nameEn: {
      type: String,
      trim: true,
      default: '',
    },
    slug: {
      type: String,
      required: [true, 'المعرف اللطيف (Slug) مطلوب'],
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    descriptionAr: {
      type: String,
      trim: true,
    },
    descriptionFr: {
      type: String,
      trim: true,
      default: '',
    },
    descriptionEn: {
      type: String,
      trim: true,
      default: '',
    },
    shortDescription: {
      type: String,
      trim: true,
    },
    shortDescriptionAr: {
      type: String,
      trim: true,
    },
    shortDescriptionFr: {
      type: String,
      trim: true,
      default: '',
    },
    shortDescriptionEn: {
      type: String,
      trim: true,
      default: '',
    },
    price: {
      type: Number,
      required: [true, 'سعر المستحضر مطلوب'],
      min: [0, 'السعر لا يمكن أن يكون سالباً'],
      index: true,
    },
    originalPrice: {
      type: Number,
      min: [0, 'السعر الأصلي لا يمكن أن يكون سالباً'],
    },
    discountPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'التصنيف الأساسي مطلوب'],
      index: true,
    },
    subCategory: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      index: true,
    },
    subSubCategory: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      index: true,
    },
    brand: {
      type: Schema.Types.ObjectId,
      ref: 'Brand',
      index: true,
    },
    images: {
      type: [ProductImageSchema],
      default: [],
      validate: {
        validator: (v: IProductImage[]) => Array.isArray(v) && v.length > 0,
        message: 'يجب توفير صورة واحدة على الأقل للمستحضر',
      },
    },
    inStock: {
      type: Boolean,
      default: true,
      index: true,
    },
    stockQuantity: {
      type: Number,
      default: 10,
      min: [0, 'كمية المخزون لا يمكن أن تكون سالبة'],
    },
    sizeOrVolume: {
      type: String,
      trim: true,
      default: '',
    },
    variants: {
      type: [ProductVariantSchema],
      default: [],
    },
    usageInstructions: {
      type: String,
      trim: true,
      default: '',
    },
    usageInstructionsFr: {
      type: String,
      trim: true,
      default: '',
    },
    usageInstructionsEn: {
      type: String,
      trim: true,
      default: '',
    },
    healthWarnings: {
      type: String,
      trim: true,
      default: '',
    },
    healthWarningsFr: {
      type: String,
      trim: true,
      default: '',
    },
    healthWarningsEn: {
      type: String,
      trim: true,
      default: '',
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isOnlineVisible: {
      type: Boolean,
      default: true,
      index: true,
    },
    sku: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    barcode: {
      type: String,
      sparse: true,
      trim: true,
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    orderCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

ProductSchema.pre('save', function () {
  if (this.originalPrice && this.originalPrice > this.price) {
    this.discountPercentage = Math.round(
      ((this.originalPrice - this.price) / this.originalPrice) * 100
    );
  } else {
    this.discountPercentage = 0;
  }
});

ProductSchema.index({ name: 'text', description: 'text', tags: 'text' });

// Clear cached Mongoose model in dev to pick up schema updates across HMR
if (process.env.NODE_ENV !== 'production' && mongoose.models && mongoose.models.Product) {
  delete (mongoose.models as any).Product;
}

const Product: Model<IProduct> =
  (mongoose.models.Product as Model<IProduct>) ||
  mongoose.model<IProduct>('Product', ProductSchema);

export default Product;
