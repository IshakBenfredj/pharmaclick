import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IBanner extends Document {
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
  startDate?: Date | null;
  endDate?: Date | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BannerSchema = new Schema<IBanner>(
  {
    title: {
      type: String,
      required: [true, 'عنوان اللافتة الإعلانية مطلوب'],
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
    imageUrlDesktop: {
      type: String,
      required: [true, 'صورة سطح المكتب مطلوبة'],
      trim: true,
    },
    imageUrlMobile: {
      type: String,
      trim: true,
      default: '',
    },
    badgeText: {
      type: String,
      trim: true,
      default: 'عرض حصري',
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
    linkUrl: {
      type: String,
      required: [true, 'رابط التوجيه مطلوب'],
      trim: true,
    },
    buttonText: {
      type: String,
      default: 'اكتشف الآن',
      trim: true,
    },
    buttonTextFr: {
      type: String,
      trim: true,
      default: '',
    },
    buttonTextEn: {
      type: String,
      trim: true,
      default: '',
    },
    sortOrder: {
      type: Number,
      default: 0,
      index: true,
    },
    startDate: {
      type: Date,
      default: null,
    },
    endDate: {
      type: Date,
      default: null,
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

BannerSchema.methods.isCurrentlyActive = function (): boolean {
  if (!this.isActive) return false;
  const now = new Date();
  if (this.startDate && now < this.startDate) return false;
  if (this.endDate && now > this.endDate) return false;
  return true;
};

const Banner: Model<IBanner> =
  (mongoose.models.Banner as Model<IBanner>) ||
  mongoose.model<IBanner>('Banner', BannerSchema);

export default Banner;
