import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICategory extends Document {
  nameAr: string;
  nameFr?: string;
  nameEn?: string;
  slug: string;
  icon?: string;
  image?: string;
  descriptionAr?: string;
  descriptionFr?: string;
  descriptionEn?: string;
  parentCategory?: mongoose.Types.ObjectId | null;
  subCategories?: ICategory[];
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>(
  {
    nameAr: {
      type: String,
      required: [true, 'اسم التصنيف بالعربية مطلوب'],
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
    icon: {
      type: String,
      trim: true,
      default: 'ShoppingBag',
    },
    image: {
      type: String,
      trim: true,
    },
    descriptionAr: {
      type: String,
      trim: true,
    },
    descriptionFr: {
      type: String,
      trim: true,
    },
    descriptionEn: {
      type: String,
      trim: true,
    },
    parentCategory: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
      index: true,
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
  },
  {
    timestamps: true,
  }
);

CategorySchema.virtual('subCategories', {
  ref: 'Category',
  localField: '_id',
  foreignField: 'parentCategory',
});

CategorySchema.set('toObject', { virtuals: true });
CategorySchema.set('toJSON', { virtuals: true });

const Category: Model<ICategory> =
  (mongoose.models.Category as Model<ICategory>) ||
  mongoose.model<ICategory>('Category', CategorySchema);

export default Category;
