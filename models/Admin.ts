import mongoose, { Schema, Document, Model } from 'mongoose';
import crypto from 'crypto';

export type AdminRole = 'super_admin' | 'manager' | 'staff';

export const ADMIN_PERMISSIONS = [
  'manage_products',
  'manage_categories',
  'manage_brands',
  'manage_marketing',
  'manage_orders',
  'manage_shipping',
  'manage_admins',
  'view_analytics',
] as const;

export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number];

export interface IAdmin extends Document {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  role: AdminRole;
  permissions: AdminPermission[];
  isActive: boolean;
  lastLoginAt?: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
  createdAt: Date;
  updatedAt: Date;
}

const AdminSchema = new Schema<IAdmin>(
  {
    fullName: {
      type: String,
      required: [true, 'اسم المسؤول الكامل مطلوب'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'البريد الإلكتروني مطلوب'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
      match: [/^\S+@\S+\.\S+$/, 'صيغة البريد الإلكتروني غير صحيحة'],
    },
    password: {
      type: String,
      required: [true, 'كلمة المرور مطلوبة'],
      minlength: [8, 'كلمة المرور يجب أن تتكون من 8 أحرف على الأقل'],
      select: false,
    },
    phone: {
      type: String,
      trim: true,
    },
    role: {
      type: String,
      enum: ['super_admin', 'manager', 'staff'],
      default: 'staff',
      index: true,
    },
    permissions: {
      type: [String],
      enum: ADMIN_PERMISSIONS,
      default: ['view_analytics', 'manage_orders'],
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    lastLoginAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

export function hashPassword(plainText: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(plainText, salt, 64);
  return `${salt}:${derivedKey.toString('hex')}`;
}

export function verifyPassword(plainText: string, storedHash: string): boolean {
  try {
    const [salt, key] = storedHash.split(':');
    if (!salt || !key) return false;
    const keyBuffer = Buffer.from(key, 'hex');
    const derivedKey = crypto.scryptSync(plainText, salt, 64);
    return crypto.timingSafeEqual(keyBuffer, derivedKey);
  } catch {
    return false;
  }
}

AdminSchema.pre('save', function (this: IAdmin) {
  if (!this.isModified('password')) return;

  // Avoid double-hashing passwords already stored in salt:hash format
  if (!this.password.includes(':')) {
    this.password = hashPassword(this.password);
  }
});

AdminSchema.methods.comparePassword = async function (
  this: IAdmin,
  candidatePassword: string
): Promise<boolean> {
  return verifyPassword(candidatePassword, this.password);
};

const Admin: Model<IAdmin> =
  (mongoose.models.Admin as Model<IAdmin>) ||
  mongoose.model<IAdmin>('Admin', AdminSchema);

export default Admin;
