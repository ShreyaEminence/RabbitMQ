// // src/app.controller.ts
// import { Controller } from '@nestjs/common';
// import { EventPattern, Payload } from '@nestjs/microservices';

// @Controller()
// export class AppController {
//   // Subscribes to the "order_created" event from RabbitMQ
//   @EventPattern('order_created')
//   // Gets called whenever that event is published
//   // Automatically extracts the message body
//   handleOrderCreated(@Payload() data: any) {
//     console.log('Received Order:', data);
//     // Simulate inventory update
//   }
// }
import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';

const inventory = {
  1: 10, // MacBook Pro 14"
  2: 50, // Sony WH-1000XM4
  3: 20, // iPhone 15 Pro
  4: 15, // Dell XPS 13
  5: 30, // Bose QuietComfort 45
  6: 25, // Samsung Galaxy S24
  7: 12, // Lenovo ThinkPad X1
  8: 40, // Apple AirPods Pro
  9: 18, // Google Pixel 8
};

@Controller()
export class AppController {
  @EventPattern('order_created')
  handleOrder(@Payload() data: any) {
    console.log('📦 Inventory Service Received:', data);

    const productId = data.productId;
    const quantity = data.quantity || 1;

    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (inventory[productId] >= quantity) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      inventory[productId] -= quantity;
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      console.log(`✅ Stock updated for product ${productId}. Quantity: ${quantity}, Remaining: ${inventory[productId]}`);
    } else {
      console.log(`❌ Insufficient stock for product ${productId}. Available: ${inventory[productId]}, Requested: ${quantity}`);
    }
  }
}
