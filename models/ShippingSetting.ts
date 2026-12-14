import mongoose, { Schema, Document, Model } from 'mongoose';
import { ALGERIA_WILAYAS } from '@/lib/constants/wilayas';

export interface IShippingSetting extends Document {
  wilayaCode: number;
  nameAr: string;
  nameFr: string;
  communes: string[];
  homeDeliveryFee: number;
  deskDeliveryFee: number;
  estimatedDays: string;
  isAvailable: boolean;
  minFreeShippingAmount?: number;
  createdAt: Date;
  updatedAt: Date;
}

const ShippingSettingSchema = new Schema<IShippingSetting>(
  {
    wilayaCode: {
      type: Number,
      required: [true, 'رمز الولاية مطلوب'],
      unique: true,
      min: [1, 'رمز الولاية يجب أن يكون 1 على الأقل'],
      max: [69, 'عدد ولايات الجزائر المعتمد هو 69 ولاية حصراً'],
      index: true,
    },
    nameAr: {
      type: String,
      required: [true, 'اسم الولاية بالعربية مطلوب'],
      trim: true,
    },
    nameFr: {
      type: String,
      required: [true, 'اسم الولاية بالفرنسية مطلوب'],
      trim: true,
    },
    communes: {
      type: [String],
      default: [],
    },
    homeDeliveryFee: {
      type: Number,
      required: true,
      default: 600,
      min: 0,
    },
    deskDeliveryFee: {
      type: Number,
      required: true,
      default: 400,
      min: 0,
    },
    estimatedDays: {
      type: String,
      default: '24-48 ساعة',
      trim: true,
    },
    isAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },
    minFreeShippingAmount: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export interface IShippingSettingModel extends Model<IShippingSetting> {
  seedDefaultWilayas(): Promise<number>;
}

ShippingSettingSchema.statics.seedDefaultWilayas = async function (): Promise<number> {
  let seededCount = 0;
  for (const w of ALGERIA_WILAYAS) {
    const existing = await this.findOne({ wilayaCode: w.code });
    if (!existing) {
      await this.create({
        wilayaCode: w.code,
        nameAr: w.nameAr,
        nameFr: w.nameFr,
        homeDeliveryFee: w.defaultHomeFee,
        deskDeliveryFee: w.defaultDeskFee,
        estimatedDays: w.estimatedDays,
        isAvailable: true,
      });
      seededCount++;
    }
  }
  return seededCount;
};

const ShippingSetting: IShippingSettingModel =
  (mongoose.models.ShippingSetting as IShippingSettingModel) ||
  mongoose.model<IShippingSetting, IShippingSettingModel>('ShippingSetting', ShippingSettingSchema);

export interface IGlobalShippingConfig extends Document {
  isFreeShippingEnabled: boolean;
  freeShippingThreshold: number;
  createdAt: Date;
  updatedAt: Date;
}

const GlobalShippingConfigSchema = new Schema<IGlobalShippingConfig>(
  {
    isFreeShippingEnabled: {
      type: Boolean,
      default: false,
    },
    freeShippingThreshold: {
      type: Number,
      default: 10000,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const GlobalShippingConfig: Model<IGlobalShippingConfig> =
  (mongoose.models.GlobalShippingConfig as Model<IGlobalShippingConfig>) ||
  mongoose.model<IGlobalShippingConfig>('GlobalShippingConfig', GlobalShippingConfigSchema);

export default ShippingSetting;
