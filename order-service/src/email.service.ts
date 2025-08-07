import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class EmailService {
  constructor(private readonly mailerService: MailerService) {}

  async sendOrderConfirmation(userEmail: string, orderDetails: any) {
    try {
      // // For testing, we'll just log the email instead of sending it
      // const emailContent = `
      //   📧 ORDER CONFIRMATION EMAIL
      //   To: ${userEmail}
      //   Subject: Order Confirmation - TechStore
        
      //   Order Details:
      //   - Order ID: ${orderDetails.orderId}
      //   - Product: ${orderDetails.productName}
      //   - Quantity: ${orderDetails.quantity}
      //   - Total Amount: ₹${orderDetails.totalPrice}
      //   - Status: ${orderDetails.status}
      //   - Date: ${new Date().toLocaleDateString()}
        
      //   Thank you for your order! Your order has been successfully placed and will be processed shortly.
      // `;
      
      // console.log('✅ Order confirmation email logged:');
      // console.log(emailContent);
      
      // Uncomment the following lines when you have real email credentials
      
      await this.mailerService.sendMail({
        to: userEmail,
        subject: 'Order Confirmation - TechStore',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #007bff; color: white; padding: 20px; text-align: center;">
              <h1>🛍️ TechStore</h1>
              <h2>Order Confirmation</h2>
            </div>
            
            <div style="padding: 20px; background: #f8f9fa;">
              <p>Thank you for your order!</p>
              
              <div style="background: white; padding: 15px; margin: 15px 0; border-radius: 5px;">
                <h3>Order Details:</h3>
                <p><strong>Order ID:</strong> ${orderDetails.orderId}</p>
                <p><strong>Order Date:</strong> ${new Date().toLocaleDateString()}</p>
                <p><strong>Product:</strong> ${orderDetails.productName}</p>
                <p><strong>Quantity:</strong> ${orderDetails.quantity}</p>
                <p><strong>Total Amount:</strong> ₹${orderDetails.totalPrice}</p>
                <p><strong>Status:</strong> ${orderDetails.status}</p>
              </div>
              
              <p>Your order has been successfully placed and will be processed shortly.</p>
              <p>You will receive another email with shipping details once your order is ready.</p>
            </div>
            
            <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
              <p>Thank you for shopping with TechStore!</p>
              <p>If you have any questions, please contact our support team.</p>
            </div>
          </div>
        `,
      });
      
    } catch (error) {
      console.error('❌ Failed to send email:', error);
      // Don't throw error to prevent order placement from failing
    }
  }

  async sendWelcomeEmail(userEmail: string, userName: string) {
    try {
      // For testing, we'll just log the email instead of sending it
      const emailContent = `
        📧 WELCOME EMAIL
        To: ${userEmail}
        Subject: Welcome to TechStore!
        
        Hello ${userName},
        
        Welcome to TechStore! We're excited to have you as part of our community.
        
        You can now:
        - Browse our products
        - Place orders
        - Track your orders
        - View your order history
        
        Happy shopping!
        
        Thank you for choosing TechStore!
      `;
      
      console.log('✅ Welcome email logged:');
      console.log(emailContent);
      
      // Uncomment the following lines when you have real email credentials
      
      await this.mailerService.sendMail({
        to: userEmail,
        subject: 'Welcome to TechStore!',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #007bff; color: white; padding: 20px; text-align: center;">
              <h1>🛍️ TechStore</h1>
              <h2>Welcome to TechStore!</h2>
            </div>
            
            <div style="padding: 20px; background: #f8f9fa;">
              <p>Hello ${userName},</p>
              <p>Welcome to TechStore! We're excited to have you as part of our community.</p>
              <p>You can now:</p>
              <ul>
                <li>Browse our products</li>
                <li>Place orders</li>
                <li>Track your orders</li>
                <li>View your order history</li>
              </ul>
              <p>Happy shopping!</p>
            </div>
            
            <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
              <p>Thank you for choosing TechStore!</p>
            </div>
          </div>
        `,
      });
      
    } catch (error) {
      console.error('❌ Failed to send welcome email:', error);
    }
  }
} 