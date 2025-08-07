// // src/app.controller.ts
// import { Controller, Post, Body } from '@nestjs/common';
// import {
//   ClientProxy,
//   ClientProxyFactory,
//   Transport,
// } from '@nestjs/microservices';

// @Controller('order')
// export class AppController {
//   private client: ClientProxy;

//   // Creates a client connection to RabbitMQ
//   constructor() {
//     this.client = ClientProxyFactory.create({
//       transport: Transport.RMQ,
//       options: {
//         urls: ['amqp://localhost:5672'], // Use your RabbitMQ connection
//         queue: 'order_queue1',
//         queueOptions: { durable: true },
//       },
//     });
//   }

//   @Post()
//   createOrder(@Body() data: any) {
//     console.log('Order Sent:', data);
//     // Emits an event to RabbitMQ (fire & forget)
//     return this.client.emit('order_created', {
//       ...data,
//       options: { persistent: true },
//     }); // Sends to RabbitMQ
//   }
// }

import {
  Controller,
  Get,
  Post,
  Body,
  HttpException,
  HttpStatus,
  Query,
  Param,
} from '@nestjs/common';
import {
  ClientProxy,
  ClientProxyFactory,
  Transport,
} from '@nestjs/microservices';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from './schemas/product.schema';
import { Order, OrderDocument } from './schemas/order.schema';
import { AuthService } from './auth.service';
import { EmailService } from './email.service';
import { OrderTrackingService } from './order-tracking.service';

@Controller()
export class AppController {
  private client: ClientProxy;

  constructor(
    private readonly authService: AuthService,
    private readonly emailService: EmailService,
    private readonly orderTrackingService: OrderTrackingService,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
  ) {
    this.client = ClientProxyFactory.create({
      transport: Transport.RMQ,
      options: {
        urls: ['amqp://localhost:5672'],
        queue: 'order_queue_v2',
        queueOptions: {
          durable: false,
        },
      },
    });
  }

  @Get('products')
  async getProducts(
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 12,
  ) {
    const skip = (page - 1) * limit;
    let query: any = { isActive: true };

    if (category && category !== 'all') {
      query.category = category;
    }

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const products = await this.productModel
      .find(query)
      .skip(skip)
      .limit(limit)
      .exec();

    const total = await this.productModel.countDocuments(query);

    return {
      products,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  @Post('order')
  async placeOrder(
    @Body() body: { productId: string; quantity?: number; userId?: string },
  ) {
    const product = await this.productModel.findById(body.productId);
    if (!product) {
      throw new HttpException('Product not found', HttpStatus.NOT_FOUND);
    }

    const quantity = body.quantity || 1;

    // Check if user is logged in
    if (!body.userId) {
      throw new HttpException(
        'User must be logged in to place an order',
        HttpStatus.UNAUTHORIZED,
      );
    }

    // Create order in database
    const order = new this.orderModel({
      userId: body.userId,
      productId: product._id,
      quantity,
      totalPrice: product.price * quantity,
      status: 'pending',
    });
    await order.save();

    // Send to RabbitMQ for inventory update
    this.client.emit('order_created', {
      productId: product._id,
      name: product.name,
      price: product.price,
      quantity,
      orderId: order._id,
    });

    // Send order confirmation email
    try {
      const user = await this.authService.getUserById(body.userId);
      if (user) {
        await this.emailService.sendOrderConfirmation(user.email, {
          orderId: order._id,
          productName: product.name,
          quantity,
          totalPrice: product.price * quantity,
          status: 'pending',
        });
      }
    } catch (error) {
      console.error('Failed to send order confirmation email:', error);
    }

    // Start order tracking
    await this.orderTrackingService.startOrderTracking(order._id as string);

    return { message: '✅ Order placed', product, quantity, order };
  }

  @Get('orders/:userId')
  async getUserOrders(@Param('userId') userId: string) {
    try {
      const orders = await this.orderModel
        .find({ userId })
        .populate('productId')
        .sort({ createdAt: -1 })
        .exec();

      return { orders };
    } catch (error) {
      throw new HttpException(
        'Failed to fetch orders',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('order/:orderId')
  async getOrderDetails(@Param('orderId') orderId: string) {
    try {
      const order = await this.orderModel
        .findById(orderId)
        .populate('productId')
        .populate('userId', 'name email')
        .exec();

      if (!order) {
        throw new HttpException('Order not found', HttpStatus.NOT_FOUND);
      }

      return { order };
    } catch (error) {
      throw new HttpException(
        'Failed to fetch order details',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('auth/signup')
  async signup(
    @Body() body: { name: string; email: string; password: string },
  ) {
    try {
      const result = await this.authService.signup(
        body.name,
        body.email,
        body.password,
      );

      // Send welcome email
      try {
        await this.emailService.sendWelcomeEmail(body.email, body.name);
      } catch (error) {
        console.error('Failed to send welcome email:', error);
      }

      return result;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('auth/login')
  async login(@Body() body: { email: string; password: string }) {
    try {
      const result = await this.authService.login(body.email, body.password);
      return result;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.UNAUTHORIZED);
    }
  }
}
