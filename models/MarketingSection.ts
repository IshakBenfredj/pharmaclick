import mongoose, { Schema, Document, Model } from 'mongoose';

export type SectionSelectionType = 'manual' | 'dynamic';
export type DynamicCriteriaType =
  | 'on_sale'
  | 'featured'
  | 'best_sellers'
  | 'most_viewed'
  | 'by_category';

export interface IMarketingSection extends Document {
  title: string;
  titleFr?: string;
  titleEn?: string;
  subtitle?: string;
  subtitleFr?: string;
  subtitleEn?: string;
  emoji?: string;
  badgeText?: string;
  badgeTextFr?: string;
  badgeTextEn?: string;
  selectionType: SectionSelectionType;
  dynamicCriteria?: DynamicCriteriaType;
  targetCategory?: mongoose.Types.ObjectId;
  products: mongoose.Types.ObjectId[];
  limit: number;
  sortOrder: number;
  isActive: boolean;
  backgroundColor?: string;
  getResolvedProducts(): Promise<any[]>;
  createdAt: Date;
  updatedAt: Date;
}

const MarketingSectionSchema = new Schema<IMarketingSection>(
  {
    title: {
      type: String,
      required: [true, 'عنوان القسم الترويجي مطلوب'],
      trim: true,
    },
    titleFr: {
      type: String,
      trim: true,
      default: '',
    },
    titleEn: {
      type: String,
      trim: true,
      default: '',
    },
    subtitle: {
      type: String,
      trim: true,
      default: '',
    },
    subtitleFr: {
      type: String,
      trim: true,
      default: '',
    },
    subtitleEn: {
      type: String,
      trim: true,
      default: '',
    },
    emoji: {
      type: String,
      default: '🏷️',
      trim: true,
    },
    badgeText: {
      type: String,
      trim: true,
      default: '',
    },
    badgeTextFr: {
      type: String,
      trim: true,
      default: '',
    },
    badgeTextEn: {
      type: String,
      trim: true,
      default: '',
    },
    selectionType: {
      type: String,
      enum: ['manual', 'dynamic'],
      default: 'manual',
      required: true,
    },
    dynamicCriteria: {
      type: String,
      enum: ['on_sale', 'featured', 'best_sellers', 'most_viewed', 'by_category'],
      default: 'featured',
    },
    targetCategory: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },
    products: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Product',
      },
    ],
    limit: {
      type: Number,
      default: 8,
      min: 1,
      max: 100,
    },
    sortOrder: {
      type: Number,
      default: 0,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    backgroundColor: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

MarketingSectionSchema.methods.getResolvedProducts = async function (): Promise<any[]> {
  const Product = mongoose.models.Product || mongoose.model('Product');

  if (this.selectionType === 'manual') {
    if (!this.products || this.products.length === 0) {
      return [];
    }
    const foundProducts = await Product.find({
      _id: { $in: this.products },
      isOnlineVisible: true,
    }).populate('category', 'nameAr nameFr slug');

    const productMap = new Map(
      foundProducts.map((p: any) => [p._id.toString(), p])
    );
    return this.products
      .map((id: any) => productMap.get(id.toString()))
      .filter(Boolean);
  }

  const query: Record<string, any> = { isOnlineVisible: true, inStock: true };
  const sort: Record<string, any> = {};

  if (this.targetCategory) {
    try {
      const Category = mongoose.models.Category || mongoose.model('Category');
      const childCategories = await Category.find({ parentCategory: this.targetCategory }).select('_id');
      const categoryScope = [this.targetCategory, ...childCategories.map((c: any) => c._id)];
      query.$or = [
        { category: { $in: categoryScope } },
        { subCategory: { $in: categoryScope } },
      ];
    } catch {
      query.category = this.targetCategory;
    }
  }

  switch (this.dynamicCriteria) {
    case 'on_sale':
      query.discountPercentage = { $gt: 0 };
      sort.discountPercentage = -1;
      break;
    case 'featured':
      query.isFeatured = true;
      sort.createdAt = -1;
      break;
    case 'best_sellers':
      sort.orderCount = -1;
      break;
    case 'most_viewed':
      sort.viewCount = -1;
      break;
    case 'by_category':
      sort.createdAt = -1;
      break;
    default:
      sort.createdAt = -1;
  }

  const queryLimit = this.limit && this.limit > 0 ? this.limit : 8;
  return await Product.find(query)
    .populate('category', 'nameAr nameFr slug')
    .sort(sort)
    .limit(queryLimit);
};

const MarketingSection: Model<IMarketingSection> =
  (mongoose.models.MarketingSection as Model<IMarketingSection>) ||
  mongoose.model<IMarketingSection>('MarketingSection', MarketingSectionSchema);

export default MarketingSection;
