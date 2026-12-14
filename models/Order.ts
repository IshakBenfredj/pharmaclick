import mongoose, { Schema, Document, Model } from 'mongoose';

export type OrderPickupMethod = 'delivery';

export type OrderDeliveryType = 'home' | 'desk';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'ready_for_pickup'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface IOrderItem {
  product: mongoose.Types.ObjectId;
  productName: string;
  productImage?: string;
  selectedVariant?: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

export interface IOrderCustomer {
  fullName: string;
  phone: string;
  alternativePhone?: string;
  email?: string;
}

export interface IOrderShippingAddress {
  wilayaCode: number;
  wilayaName: string;
  commune: string;
  streetAddress?: string;
  deliveryType: OrderDeliveryType;
}

export interface IOrder extends Document {
  orderNumber: string;
  customer: IOrderCustomer;
  pickupMethod: OrderPickupMethod;
  shippingAddress: IOrderShippingAddress;
  items: IOrderItem[];
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  totalAmount: number;
  status: OrderStatus;
  paymentMethod: 'cod';
  paymentStatus: 'pending' | 'paid';
  customerNotes?: string;
  internalNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'معرف المستحضر مطلوب'],
    },
    productName: {
      type: String,
      required: [true, 'اسم المستحضر مطلوب'],
      trim: true,
    },
    productImage: {
      type: String,
      trim: true,
    },
    selectedVariant: {
      type: String,
      trim: true,
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'الكمية يجب أن تكون 1 على الأقل'],
      default: 1,
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const OrderCustomerSchema = new Schema<IOrderCustomer>(
  {
    fullName: {
      type: String,
      required: [true, 'اسم الزبون الكامل مطلوب'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'رقم الهاتف مطلوب'],
      trim: true,
    },
    alternativePhone: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
  },
  { _id: false }
);

const OrderShippingAddressSchema = new Schema<IOrderShippingAddress>(
  {
    wilayaCode: {
      type: Number,
      required: [true, 'رمز الولاية مطلوب'],
      min: [1, 'رمز الولاية الأدنى هو 1'],
      max: [69, 'رمز الولاية الأقصى المعتمد هو 69 ولاية'],
    },
    wilayaName: {
      type: String,
      required: [true, 'اسم الولاية مطلوب'],
      trim: true,
    },
    commune: {
      type: String,
      required: [true, 'اسم البلدية مطلوب'],
      trim: true,
    },
    streetAddress: {
      type: String,
      trim: true,
    },
    deliveryType: {
      type: String,
      enum: ['home', 'desk'],
      default: 'home',
    },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    customer: {
      type: OrderCustomerSchema,
      required: true,
    },
    pickupMethod: {
      type: String,
      enum: ['delivery'],
      required: [true, 'طريقة التوصيل مطلوبة'],
      default: 'delivery',
      index: true,
    },
    shippingAddress: {
      type: OrderShippingAddressSchema,
      required: [true, 'عنوان التوصيل مطلوب لكافة الطلبات'],
    },
    items: {
      type: [OrderItemSchema],
      required: true,
      validate: {
        validator: (items: IOrderItem[]) => Array.isArray(items) && items.length > 0,
        message: 'يجب أن يحتوي الطلب على مستحضر واحد على الأقل',
      },
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    shippingFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    discountAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: [
        'pending',
        'confirmed',
        'processing',
        'ready_for_pickup',
        'shipped',
        'delivered',
        'cancelled',
      ],
      default: 'pending',
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: ['cod'],
      default: 'cod',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid'],
      default: 'pending',
      index: true,
    },
    customerNotes: {
      type: String,
      trim: true,
    },
    internalNotes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

OrderSchema.pre('validate', function () {
  if (!this.orderNumber) {
    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    this.orderNumber = `ORD-${Date.now().toString().slice(-4)}${randomSuffix}`;
  }
});

const Order: Model<IOrder> =
  (mongoose.models.Order as Model<IOrder>) ||
  mongoose.model<IOrder>('Order', OrderSchema);

export default Order;
