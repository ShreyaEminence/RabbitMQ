import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order, OrderDocument } from './schemas/order.schema';

@Injectable()
export class OrderTrackingService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
  ) {}

  async startOrderTracking(orderId: string) {
    console.log(`🚚 Starting order tracking for order: ${orderId}`);

    // Order status progression: pending -> processing -> shipped -> delivered
    const statusProgression = [
      { status: 'processing', delay: 60000 }, // 1 minute
      { status: 'shipped', delay: 120000 }, // 2 minutes
      { status: 'out_for_delivery', delay: 180000 }, // 3 minutes
      { status: 'delivered', delay: 240000 }, // 4 minutes
    ];

    let currentIndex = 0;

    const updateStatus = async () => {
      if (currentIndex < statusProgression.length) {
        const { status, delay } = statusProgression[currentIndex];

        try {
          await this.orderModel.findByIdAndUpdate(orderId, { status });
          console.log(`📦 Order ${orderId} status updated to: ${status}`);

          // Schedule next status update
          currentIndex++;
          if (currentIndex < statusProgression.length) {
            setTimeout(updateStatus, delay);
          } else {
            console.log(`✅ Order ${orderId} tracking completed`);
          }
        } catch (error) {
          console.error(`❌ Failed to update order ${orderId} status:`, error);
        }
      }
    };

    // Start the tracking process
    setTimeout(updateStatus, 60000); // Start after 1 minute
  }

  async getOrderStatus(orderId: string) {
    try {
      const order = await this.orderModel.findById(orderId);
      if (!order) {
        throw new Error('Order not found');
      }
      return { orderId, status: order.status };
    } catch (error) {
      throw new Error('Failed to get order status');
    }
  }
}
