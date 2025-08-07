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
    MailerModule.forRoot({
      transport: {
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: 'delmer.purdy76@ethereal.email',
          pass: 'uWaeNfKwvsRVEhxNgu',
        },
      },
      defaults: {
        from: '"TechStore" <delmer.purdy76@ethereal.email>',
      },
    }),
  ],
  controllers: [AppController],
  providers: [AppService, AuthService, EmailService, OrderTrackingService],
})
export class AppModule {}
