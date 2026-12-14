import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/mongodb';
import { Order, Product, GlobalShippingConfig } from '@/models';
import {
  ALGERIA_WILAYAS,
  calculateShippingFee,
  getWilayaByCode,
  TOTAL_ALGERIA_WILAYAS,
} from '@/lib/constants/wilayas';

import { checkRateLimit } from '@/lib/rateLimit';

const inMemoryOrders = new Map<string, any>();

export async function POST(req: NextRequest) {
  try {
    const rateLimit = checkRateLimit(req, {
      limit: 8,
      windowMs: 10 * 60 * 1000,
      prefix: 'orders',
    });

    if (!rateLimit.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            'تم إرسال عدة طلبات خلال وقت وجيز. لحماية حسابك ومنع التكرار، يرجى الانتظار بضع دقائق قبل إرسال طلب جديد.',
        },
        {
          status: 429,
          headers: {
            'Retry-After': String(rateLimit.retryAfterSeconds),
          },
        }
      );
    }

    const body = await req.json();

    const { customer, shippingAddress, items, customerNotes } = body;

    if (!customer || !customer.fullName || customer.fullName.trim().length < 3) {
      return NextResponse.json(
        { success: false, message: 'الاسم الكامل مطلوب (على الأقل 3 أحرف)' },
        { status: 400 }
      );
    }

    const cleanPhone = (customer.phone || '').trim().replace(/\s+/g, '');
    const algerianPhoneRegex = /^(0)(5|6|7)[0-9]{8}$/;
    if (!algerianPhoneRegex.test(cleanPhone)) {
      return NextResponse.json(
        {
          success: false,
          message: 'رقم الهاتف غير صالح. يجب أن يتكون من 10 أرقام ويبدأ بـ 05 أو 06 أو 07',
        },
        { status: 400 }
      );
    }

    if (!shippingAddress) {
      return NextResponse.json(
        { success: false, message: 'بيانات عنوان الشحن مطلوبة' },
        { status: 400 }
      );
    }

    const wilayaCode = Number(shippingAddress.wilayaCode);
    const wilaya = getWilayaByCode(wilayaCode);
    if (!wilaya || wilayaCode < 1 || wilayaCode > TOTAL_ALGERIA_WILAYAS) {
      return NextResponse.json(
        {
          success: false,
          message: `رمز الولاية غير صالح. يجب اختيار ولاية معتمدة من بين الـ ${TOTAL_ALGERIA_WILAYAS} ولاية جزائرية`,
        },
        { status: 400 }
      );
    }

    if (!shippingAddress.commune || shippingAddress.commune.trim().length < 2) {
      return NextResponse.json(
        { success: false, message: 'اسم البلدية مطلوب للتوصيل' },
        { status: 400 }
      );
    }

    if (
      !shippingAddress.deliveryType ||
      !['home', 'desk'].includes(shippingAddress.deliveryType)
    ) {
      return NextResponse.json(
        { success: false, message: 'يرجى تحديد نوع التوصيل: لباب المنزل أو لمكتب التوزيع' },
        { status: 400 }
      );
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, message: 'سلة المشتريات فارغة' },
        { status: 400 }
      );
    }

    let isDbConnected = false;
    try {
      if (process.env.MONGODB_URI) {
        await connectToDatabase();
        isDbConnected = true;
      }
    } catch (e) {
      console.warn('MongoDB connection not active, using fallback validation:', e);
    }

    const verifiedItems: Array<{
      product: mongoose.Types.ObjectId;
      productName: string;
      productImage?: string;
      selectedVariant?: string;
      unitPrice: number;
      quantity: number;
      totalPrice: number;
    }> = [];

    let verifiedSubtotal = 0;

    for (const item of items) {
      const quantity = Math.max(1, Number(item.quantity) || 1);
      let verifiedUnitPrice = 0;
      let productName = item.name || 'مستحضر';
      let productImage = item.image;

      if (isDbConnected && mongoose.Types.ObjectId.isValid(item.productId)) {
        try {
          const dbProduct = await Product.findById(item.productId);
          if (dbProduct) {
            verifiedUnitPrice = dbProduct.price;
            productName = dbProduct.name;
            productImage = dbProduct.images?.[0]?.url || productImage;
          }
        } catch {
        }
      }

      if (verifiedUnitPrice === 0) {
        verifiedUnitPrice = Math.max(100, Number(item.price) || 500);
      }

      const itemTotal = verifiedUnitPrice * quantity;
      verifiedSubtotal += itemTotal;

      const productObjectId = mongoose.Types.ObjectId.isValid(item.productId)
        ? new mongoose.Types.ObjectId(item.productId)
        : new mongoose.Types.ObjectId();

      verifiedItems.push({
        product: productObjectId,
        productName,
        productImage,
        selectedVariant: item.selectedVariant,
        unitPrice: verifiedUnitPrice,
        quantity,
        totalPrice: itemTotal,
      });
    }

    let freeShippingConfig = { isEnabled: false, threshold: 10000 };
    if (isDbConnected) {
      try {
        const globalConfig = await GlobalShippingConfig.findOne().lean();
        if (globalConfig) {
          freeShippingConfig = {
            isEnabled: Boolean(globalConfig.isFreeShippingEnabled),
            threshold: Number(globalConfig.freeShippingThreshold) || 10000,
          };
        }
      } catch (err) {
        console.warn('Could not query GlobalShippingConfig:', err);
      }
    }

    const verifiedShippingFee = calculateShippingFee(
      wilayaCode,
      shippingAddress.deliveryType,
      verifiedSubtotal,
      freeShippingConfig
    );

    const verifiedTotalAmount = verifiedSubtotal + verifiedShippingFee;

    const currentYear = new Date().getFullYear();
    const randomDigits = Math.floor(100000 + Math.random() * 900000);
    const orderNumber = `ORD-${currentYear}-${randomDigits}`;

    const orderData = {
      orderNumber,
      customer: {
        fullName: customer.fullName.trim(),
        phone: cleanPhone,
        alternativePhone: customer.alternativePhone?.trim(),
        email: customer.email?.trim(),
      },
      pickupMethod: 'delivery' as const,
      shippingAddress: {
        wilayaCode: wilaya.code,
        wilayaName: wilaya.nameAr,
        commune: shippingAddress.commune.trim(),
        streetAddress: shippingAddress.streetAddress?.trim() || 'وسط المدينة',
        deliveryType: shippingAddress.deliveryType as 'home' | 'desk',
      },
      items: verifiedItems,
      subtotal: verifiedSubtotal,
      shippingFee: verifiedShippingFee,
      discountAmount: 0,
      totalAmount: verifiedTotalAmount,
      status: 'pending' as const,
      paymentMethod: 'cod' as const,
      paymentStatus: 'pending' as const,
      customerNotes: customerNotes?.trim(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    let savedOrderId = orderNumber;

    if (isDbConnected) {
      try {
        const createdOrder = await Order.create(orderData);
        savedOrderId = createdOrder._id.toString();
      } catch (dbErr) {
        console.error('Error saving order to MongoDB:', dbErr);
        inMemoryOrders.set(orderNumber, orderData);
      }
    } else {
      inMemoryOrders.set(orderNumber, orderData);
    }

    return NextResponse.json({
      success: true,
      orderNumber,
      orderId: savedOrderId,
      subtotal: verifiedSubtotal,
      shippingFee: verifiedShippingFee,
      totalAmount: verifiedTotalAmount,
      estimatedDays: wilaya.estimatedDays,
      message: 'تم تأكيد طلبك بنجاح وسيتواصل معك فريقنا للتأكيد والشحن',
    });
  } catch (error: any) {
    console.error('API /api/orders error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'حدث خطأ أثناء معالجة الطلب' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const orderNumber = searchParams.get('orderNumber');

  if (!orderNumber) {
    return NextResponse.json(
      { success: false, message: 'رقم الطلب مطلوب' },
      { status: 400 }
    );
  }

  if (inMemoryOrders.has(orderNumber)) {
    return NextResponse.json({ success: true, order: inMemoryOrders.get(orderNumber) });
  }

  try {
    if (process.env.MONGODB_URI) {
      await connectToDatabase();
      const order = await Order.findOne({ orderNumber }).lean();
      if (order) {
        return NextResponse.json({ success: true, order });
      }
    }
  } catch (err) {
    console.error('Error fetching order:', err);
  }

  return NextResponse.json(
    { success: false, message: 'الطلب غير موجود' },
    { status: 404 }
  );
}
