// src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const logger = new Logger('InventoryService');
  
  // ✅ Create microservice with RabbitMQ transport
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.RMQ,
      options: {
        urls: [process.env.RABBITMQ_URL || 'amqp://localhost:5672'],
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
        // Connection options
        // heartbeat: 60,
        // connectionTimeout: 30000,
      },
    },
  );

  await app.listen();
  
  logger.log('📦 Inventory Service started');
  logger.log('📡 RabbitMQ Consumer initialized');
  logger.log('🎯 Listening for messages on inventory_queue');
}
bootstrap();
