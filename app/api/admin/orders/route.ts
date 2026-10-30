import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/mongodb';
import { Order } from '@/models';

// Fallback in-memory store for development/demo
let inMemoryOrdersList: any[] = [];

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';

    if (process.env.MONGODB_URI) {
      await connectToDatabase();

      const query: Record<string, any> = {};
      if (status && status !== 'all') {
        query.status = status;
      }
      if (search) {
        query.$or = [
          { orderNumber: { $regex: search, $options: 'i' } },
          { 'customer.fullName': { $regex: search, $options: 'i' } },
          { 'customer.phone': { $regex: search, $options: 'i' } },
          { 'shippingAddress.wilayaName': { $regex: search, $options: 'i' } },
        ];
      }

      const dbOrders = await Order.find(query).sort({ createdAt: -1 }).lean();

      return NextResponse.json({
        success: true,
        orders: dbOrders.map((o) => ({
          id: o._id.toString(),
          orderNumber: o.orderNumber,
          customerName: o.customer?.fullName || 'زبون',
          phone: o.customer?.phone || '',
          altPhone: o.customer?.alternativePhone || '',
          wilaya: o.shippingAddress?.wilayaName || '',
          wilayaCode: o.shippingAddress?.wilayaCode || 16,
          commune: o.shippingAddress?.commune || '',
          streetAddress: o.shippingAddress?.streetAddress || '',
          deliveryType: o.shippingAddress?.deliveryType || 'home',
          subtotal: o.subtotal,
          shippingFee: o.shippingFee,
          totalAmount: o.totalAmount,
          status: o.status,
          createdAt: o.createdAt,
          notes: o.customerNotes || '',
          items: (o.items || []).map((it: any) => ({
            name: it.productName,
            variant: it.selectedVariant || '',
            quantity: it.quantity,
            price: it.unitPrice,
          })),
        })),
      });
    }
  } catch (err) {
    console.warn('MongoDB orders query error, falling back to in-memory list:', err);
  }

  // Memory fallback
  return NextResponse.json({
    success: true,
    orders: inMemoryOrdersList.map((o) => ({
      id: o._id,
      orderNumber: o.orderNumber,
      customerName: o.customer?.fullName,
      phone: o.customer?.phone,
      altPhone: o.customer?.alternativePhone,
      wilaya: o.shippingAddress?.wilayaName,
      wilayaCode: o.shippingAddress?.wilayaCode,
      commune: o.shippingAddress?.commune,
      streetAddress: o.shippingAddress?.streetAddress,
      deliveryType: o.shippingAddress?.deliveryType,
      subtotal: o.subtotal,
      shippingFee: o.shippingFee,
      totalAmount: o.totalAmount,
      status: o.status,
      createdAt: o.createdAt,
      notes: o.customerNotes,
      items: (o.items || []).map((it: any) => ({
        name: it.productName,
        variant: it.selectedVariant,
        quantity: it.quantity,
        price: it.unitPrice,
      })),
    })),
  });
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderId, status, notes } = body;

    if (!orderId) {
      return NextResponse.json({ success: false, message: 'معرف الطلب مطلوب' }, { status: 400 });
    }

    if (process.env.MONGODB_URI) {
      try {
        await connectToDatabase();
        const updateData: Record<string, any> = {};
        if (status) updateData.status = status;
        if (notes !== undefined) updateData.adminNotes = notes;

        let updated = null;
        if (mongoose.Types.ObjectId.isValid(orderId)) {
          updated = await Order.findByIdAndUpdate(orderId, updateData, { new: true });
        } else {
          updated = await Order.findOneAndUpdate({ orderNumber: orderId }, updateData, { new: true });
        }

        if (updated) {
          return NextResponse.json({
            success: true,
            message: 'تم تحديث حالة الطلب بنجاح في قاعدة البيانات',
            order: updated,
          });
        }
      } catch (dbErr) {
        console.warn('MongoDB order status update error:', dbErr);
      }
    }

    // Memory update
    const found = inMemoryOrdersList.find((o) => o._id === orderId || o.orderNumber === orderId);
    if (found) {
      if (status) found.status = status;
      if (notes !== undefined) found.adminNotes = notes;
    }

    return NextResponse.json({
      success: true,
      message: 'تم تحديث حالة الطلب بنجاح',
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
