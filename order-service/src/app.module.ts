import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MailerModule } from '@nestjs-modules/mailer';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthService } from './auth.service';
import { EmailService } from './email.service';
import { OrderTrackingService } from './order-tracking.service';
import { User, UserSchema } from './schemas/user.schema';
import { Product, ProductSchema } from './schemas/product.schema';
import { Order, OrderSchema } from './schemas/order.schema';

@Module({
  imports: [
    ConfigModule.forRoot(),
    MongooseModule.forRoot(
      process.env.DATABASE_URL ||
        'mongodb+srv://shreyavatseminence:X6y9tWqQFzQMZ64D@cluster0.mfrsq7g.mongodb.net/nestdb?retryWrites=true&w=majority',
    ),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Product.name, schema: ProductSchema },
      { name: Order.name, schema: OrderSchema },
    ]),
    // ✅ Fixed: Use environment variables for email config
    MailerModule.forRoot({
      transport: {
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      },
      defaults: {
        from: `"TechStore" <${process.env.EMAIL_USER}>`,
      },
    }),
  ],
  controllers: [AppController],
  providers: [AppService, AuthService, EmailService, OrderTrackingService],
})
export class AppModule {}
