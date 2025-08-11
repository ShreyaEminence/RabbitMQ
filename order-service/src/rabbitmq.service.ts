import { Injectable, Logger } from '@nestjs/common';
import { ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';

export interface OrderEvent {
  orderId: string;
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  userId: string;
  timestamp: Date;
  eventType: 'order_created' | 'order_updated' | 'order_cancelled';
}

export interface InventoryMessage {
  productId: string;
  quantity: number;
  orderId: string;
  action: 'reserve' | 'release' | 'update';
}

export interface NotificationMessage {
  userId: string;
  type: 'order_confirmation' | 'order_status_update' | 'payment_success';
  data: any;
  priority: 'low' | 'medium' | 'high';
}

@Injectable()
export class RabbitMQService {
  private readonly logger = new Logger(RabbitMQService.name);
  private readonly inventoryClient: ClientProxy;
  private readonly notificationClient: ClientProxy;

  constructor(private configService: ConfigService) {
    // ✅ Producer Configuration
    this.inventoryClient = ClientProxyFactory.create({
      transport: Transport.RMQ,
      options: {
        urls: [this.configService.get('RABBITMQ_URL') || 'amqp://localhost:5672'],
        queue: 'inventory_queue',
        queueOptions: {
          durable: true,
          // Dead letter exchange for failed messages
          deadLetterExchange: 'inventory_dlx',
          deadLetterRoutingKey: 'inventory_dlq',
        },
        // Message acknowledgment
        noAck: false,
        // Prefetch count for load balancing
        prefetchCount: 1,
      },
    });

    this.notificationClient = ClientProxyFactory.create({
      transport: Transport.RMQ,
      options: {
        urls: [this.configService.get('RABBITMQ_URL') || 'amqp://localhost:5672'],
        queue: 'notification_queue',
        queueOptions: {
          durable: true,
          deadLetterExchange: 'notification_dlx',
          deadLetterRoutingKey: 'notification_dlq',
        },
        noAck: false,
        prefetchCount: 1,
      },
    });
  }

  // ✅ Send message to inventory service
  async sendToInventory(message: InventoryMessage): Promise<void> {
    try {
      await this.inventoryClient.emit('inventory_update', message).toPromise();
      this.logger.log(`📤 Inventory message sent: ${JSON.stringify(message)}`);
    } catch (error) {
      this.logger.error(`❌ Failed to send inventory message: ${error.message}`);
      throw error;
    }
  }

  // ✅ Send message to notification service
  async sendToNotification(message: NotificationMessage): Promise<void> {
    try {
      await this.notificationClient.emit('notification_send', message).toPromise();
      this.logger.log(`📤 Notification message sent: ${JSON.stringify(message)}`);
    } catch (error) {
      this.logger.error(`❌ Failed to send notification message: ${error.message}`);
      throw error;
    }
  }

  // ✅ Send order event with routing key
  async sendOrderEvent(event: OrderEvent): Promise<void> {
    try {
      const routingKey = `order.${event.eventType}`;
      await this.inventoryClient.emit(routingKey, event).toPromise();
      this.logger.log(`📤 Order event sent with routing key '${routingKey}': ${JSON.stringify(event)}`);
    } catch (error) {
      this.logger.error(`❌ Failed to send order event: ${error.message}`);
      throw error;
    }
  }

  // ✅ Request-response pattern for inventory check
  async checkInventory(productId: string): Promise<{ available: boolean; quantity: number }> {
    try {
      const response = await this.inventoryClient
        .send('inventory_check', { productId })
        .toPromise();
      return response as { available: boolean; quantity: number };
    } catch (error) {
      this.logger.error(`❌ Failed to check inventory: ${error.message}`);
      throw error;
    }
  }

  // ✅ Graceful shutdown
  async onApplicationShutdown(): Promise<void> {
    await this.inventoryClient.close();
    await this.notificationClient.close();
    this.logger.log('🔌 RabbitMQ connections closed');
  }
} 