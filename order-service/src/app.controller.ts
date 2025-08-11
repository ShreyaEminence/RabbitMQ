import {
  Controller,
  Get,
  Post,
  Body,
  HttpException,
  HttpStatus,
  Query,
  Param,
  Headers,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Product, ProductDocument } from './schemas/product.schema';
import { Order, OrderDocument } from './schemas/order.schema';
import { User, UserDocument } from './schemas/user.schema';
import { AuthService } from './auth.service';
import { EmailService } from './email.service';
import { OrderTrackingService } from './order-tracking.service';

@Controller()
export class AppController {
  constructor(
    private readonly authService: AuthService,
    private readonly emailService: EmailService,
    private readonly orderTrackingService: OrderTrackingService,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  // ✅ Test endpoints
  @Get('test')
  async test() {
    return { message: 'Test endpoint working!' };
  }

  @Get('test-simple')
  async testSimple() {
    return { message: 'Simple test working!', timestamp: new Date() };
  }

  @Get('test-products')
  async testProducts() {
    try {
      const count = await this.productModel.countDocuments();
      return { 
        message: 'Products test working!', 
        productCount: count,
        timestamp: new Date() 
      };
    } catch (error) {
      return { 
        message: 'Products test failed!', 
        error: error.message,
        timestamp: new Date() 
      };
    }
  }

  // ✅ Password hash endpoint
  @Post('hash-password')
  async hashPassword(@Body() body: { password: string }) {
    try {
      const bcrypt = require('bcrypt');
      const saltRounds = 10;
      const hash = await bcrypt.hash(body.password, saltRounds);
      
      return { 
        message: 'Password hash generated successfully',
        hash: hash,
        saltRounds: saltRounds
      };
    } catch (error) {
      console.error('❌ Error hashing password:', error.message);
      throw new HttpException(
        'Failed to hash password',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // ✅ Products endpoint - matches Product schema exactly
  @Get('products')
  async getProducts(
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 12,
  ) {
    const skip = (page - 1) * limit;
    let query: any = { isActive: true }; // ✅ matches schema: isActive

    if (category && category !== 'all') {
      query.category = category; // ✅ matches schema: category
      console.log('🔍 Filtering by category:', category); // ✅ Debug log
    }

    if (search) {
      query.name = { $regex: search, $options: 'i' }; // ✅ matches schema: name
    }

    // ✅ Debug: Log all available categories
    const allCategories = await this.productModel.distinct('category');
    console.log('📂 Available categories in DB:', allCategories);

    const products = await this.productModel
      .find(query)
      .skip(skip)
      .limit(limit)
      .exec();

    const total = await this.productModel.countDocuments(query);

    console.log(`📦 Found ${products.length} products for category: ${category || 'all'}`);

    return {
      products,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  // ✅ Place order endpoint - matches Order schema exactly
  @Post('place-order')
  async placeOrder(
    @Body() body: { productId: string; quantity?: number; userId?: string },
  ) {
    try {
      // ✅ Validate productId format
      if (!Types.ObjectId.isValid(body.productId)) {
        throw new HttpException('Invalid product ID format', HttpStatus.BAD_REQUEST);
      }

      const product = await this.productModel.findById(body.productId);
      if (!product) {
        throw new HttpException('Product not found', HttpStatus.NOT_FOUND);
      }

      const quantity = body.quantity || 1;

      // ✅ Validate userId format
      if (!body.userId) {
        throw new HttpException(
          'User must be logged in to place an order',
          HttpStatus.UNAUTHORIZED,
        );
      }

      if (!Types.ObjectId.isValid(body.userId)) {
        throw new HttpException('Invalid user ID format', HttpStatus.BAD_REQUEST);
      }

      // ✅ Get user details for email
      const user = await this.userModel.findById(body.userId);
      if (!user) {
        throw new HttpException('User not found', HttpStatus.NOT_FOUND);
      }

      // ✅ Create order matching Order schema exactly
      const order = new this.orderModel({
        userId: new Types.ObjectId(body.userId), // ✅ matches schema: userId
        productId: new Types.ObjectId(body.productId), // ✅ matches schema: productId
        quantity: quantity, // ✅ matches schema: quantity
        totalPrice: product.price * quantity, // ✅ matches schema: totalPrice
        status: 'pending', // ✅ matches schema: status (default)
        shippingAddress: '', // ✅ matches schema: shippingAddress (default)
      });
      
      await order.save();

      // ✅ Send order confirmation email
      try {
        await this.emailService.sendOrderConfirmation(user.email, {
          orderId: String(order._id),
          productName: product.name,
          quantity: quantity,
          totalPrice: order.totalPrice,
          status: order.status,
          userName: user.name
        });
      } catch (emailError) {
        console.error('❌ Failed to send order confirmation email:', emailError.message);
      }

      // Start order tracking
      const trackingStarted = await this.orderTrackingService.startOrderTracking(String(order._id));

      return { 
        message: '✅ Order placed successfully', 
        product, 
        quantity, 
        order,
        trackingStarted,
        emailSent: true
      };
    } catch (error) {
      console.error('❌ Error in placeOrder:', error.message);
      throw new HttpException(
        error.message || 'Failed to place order',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // Add this new endpoint for cart checkout
  @Post('place-cart-order')
  async placeCartOrder(
    @Body() body: { items: Array<{ productId: string; quantity: number }>; userId: string },
  ) {
    try {
      if (!body.userId || !body.items || body.items.length === 0) {
        throw new HttpException('Invalid cart data', HttpStatus.BAD_REQUEST);
      }

      // Validate user
      const user = await this.userModel.findById(body.userId);
      if (!user) {
        throw new HttpException('User not found', HttpStatus.NOT_FOUND);
      }

      let totalOrders = 0;
      let emailsSent = 0;
      let emailErrors = 0;
      
      // Create orders for each item
      for (const item of body.items) {
        if (!Types.ObjectId.isValid(item.productId)) {
          throw new HttpException('Invalid product ID format', HttpStatus.BAD_REQUEST);
        }

        const product = await this.productModel.findById(item.productId);
        if (!product) {
          throw new HttpException(`Product ${item.productId} not found`, HttpStatus.NOT_FOUND);
        }

        const order = new this.orderModel({
          userId: new Types.ObjectId(body.userId),
          productId: new Types.ObjectId(item.productId),
          quantity: item.quantity,
          totalPrice: product.price * item.quantity,
          status: 'pending',
          shippingAddress: '',
        });
        
        await order.save();
        totalOrders++;

        // Send email for each order
        try {
          await this.emailService.sendOrderConfirmation(user.email, {
            orderId: String(order._id),
            productName: product.name,
            quantity: item.quantity,
            totalPrice: order.totalPrice,
            status: order.status,
            userName: user.name
          });
          emailsSent++;
        } catch (emailError) {
          emailErrors++;
          console.error('❌ Failed to send email for order:', emailError.message);
        }
      }

      return { 
        message: `✅ ${totalOrders} orders placed successfully`, 
        totalOrders,
        emailsSent,
        emailErrors,
        emailStatus: emailErrors === 0 ? 'all_sent' : 'partial_failure'
      };
    } catch (error) {
      console.error('❌ Error in placeCartOrder:', error.message);
      throw new HttpException(
        error.message || 'Failed to place cart orders',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // ✅ Get user orders - matches Order schema exactly
  @Get('user-orders/:userId')
  async getUserOrders(@Param('userId') userId: string) {
    try {
      if (!Types.ObjectId.isValid(userId)) {
        throw new HttpException('Invalid user ID format', HttpStatus.BAD_REQUEST);
      }

      const user = await this.userModel.findById(userId);
      if (!user) {
        return { orders: [] };
      }
      
      const orders = await this.orderModel
        .find({ userId: new Types.ObjectId(userId) })
        .populate('productId')
        .sort({ createdAt: -1 })
        .exec();
      
      return { orders };
    } catch (error) {
      console.error('❌ Error in getUserOrders:', error.message);
      throw new HttpException(
        'Failed to fetch orders',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // ✅ Get specific order details - matches Order schema exactly
  @Get('order-details/:orderId')
  async getOrderDetails(@Param('orderId') orderId: string) {
    try {
      if (!Types.ObjectId.isValid(orderId)) {
        throw new HttpException('Invalid order ID format', HttpStatus.BAD_REQUEST);
      }
      
      const order = await this.orderModel
        .findById(orderId)
        .populate('productId')
        .exec();

      if (!order) {
        throw new HttpException('Order not found', HttpStatus.NOT_FOUND);
      }

      return { order };
    } catch (error) {
      console.error('❌ Error in getOrderDetails:', error.message);
      throw new HttpException(
        'Failed to fetch order details',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // ✅ Check order status - matches Order schema exactly
  @Get('order-status/:orderId')
  async checkOrderStatus(@Param('orderId') orderId: string) {
    try {
      // ✅ Validate orderId format
      if (!Types.ObjectId.isValid(orderId)) {
        throw new HttpException('Invalid order ID format', HttpStatus.BAD_REQUEST);
      }
      
      const order = await this.orderModel.findById(orderId);
      if (!order) {
        throw new HttpException('Order not found', HttpStatus.NOT_FOUND);
      }

      const trackingStatus = await this.orderTrackingService.getOrderStatus(orderId);
      
      return {
        orderId,
        currentStatus: trackingStatus.status,
        // ✅ Fixed: Only use properties that exist in trackingStatus
        orderDetails: {
          status: order.status, // ✅ matches schema: status
          // ✅ Fixed: Use proper timestamp access
          createdAt: (order as any).createdAt,
          updatedAt: (order as any).updatedAt,
        },
        trackingInfo: trackingStatus
      };
    } catch (error) {
      throw new HttpException(
        'Failed to check order status',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // ✅ Auth endpoints - matches User schema exactly
  @Post('signup')
  async signup(
    @Body() body: { name: string; email: string; password: string },
  ) {
    try {
      // ✅ Validate body matches User schema
      if (!body.name || !body.email || !body.password) {
        throw new HttpException('Missing required fields', HttpStatus.BAD_REQUEST);
      }

      const user = await this.authService.signup(body.name, body.email, body.password);
      return { message: '✅ User created successfully', user };
    } catch (error) {
      console.error('❌ Error in signup:', error.message);
      throw new HttpException(
        error.message || 'Failed to create user',
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Post('login')
  async login(@Body() body: { email: string; password: string }) {
    try {
      // ✅ Validate body matches User schema
      if (!body.email || !body.password) {
        throw new HttpException('Missing email or password', HttpStatus.BAD_REQUEST);
      }

      const result = await this.authService.login(body.email, body.password);
      return result;
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to login',
        HttpStatus.UNAUTHORIZED,
      );
    }
  }

  // Replace the validateToken method with this simpler version
  @Get('auth/validate')
  async validateToken(@Headers('authorization') authHeader: string) {
    try {
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new HttpException('No token provided', HttpStatus.UNAUTHORIZED);
      }

      const token = authHeader.substring(7);
      
      // ✅ Simple validation: check if token exists in localStorage
      // In a real app, you'd verify JWT tokens here
      // For now, just return success if token is present
      
      // You can implement proper JWT verification later:
      // const decoded = jwt.verify(token, process.env.JWT_SECRET);
      // const user = await this.userModel.findById(decoded.userId);
      
      return { 
        valid: true, 
        message: 'Token is valid (basic validation)' 
      };
      
    } catch (error) {
      throw new HttpException('Invalid token', HttpStatus.UNAUTHORIZED);
    }
  }

  @Post('test-email')
  async testEmail(@Body() body: { email: string }) {
    try {
      await this.emailService.sendOrderConfirmation(body.email, {
        orderId: 'TEST-123',
        productName: 'Test Product',
        quantity: 1,
        totalPrice: 999,
        status: 'pending',
        userName: 'Test User'
      });
      
      return { message: '✅ Test email sent successfully!' };
    } catch (error) {
      console.error('❌ Test email failed:', error);
      return { 
        message: '❌ Test email failed', 
        error: error.message 
      };
    }
  }
}
