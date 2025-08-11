import { Controller, Logger } from '@nestjs/common';
import { EventPattern, MessagePattern, Payload, Ctx, RmqContext } from '@nestjs/microservices';
import { AppService } from './app.service';
import { InventoryService } from './inventory.service';

@Controller()
export class AppController {
  private readonly logger = new Logger(AppController.name);

  constructor(
    private readonly appService: AppService,
    private readonly inventoryService: InventoryService,
  ) {}

  // ✅ Event Pattern: Fire and forget (asynchronous)
  @EventPattern('inventory_update')
  async handleInventoryUpdate(@Payload() data: any, @Ctx() context: RmqContext) {
    try {
      this.logger.log(` Received inventory update: ${JSON.stringify(data)}`);
      
      const channel = context.getChannelRef();
      const originalMsg = context.getMessage();
      
      await this.inventoryService.processInventoryUpdate(data);
      
      // Acknowledge message processing
      channel.ack(originalMsg);
      this.logger.log(`✅ Inventory update processed successfully`);
    } catch (error) {
      this.logger.error(`❌ Failed to process inventory update: ${error.message}`);
      
      // Reject message and send to dead letter queue
      const channel = context.getChannelRef();
      const originalMsg = context.getMessage();
      channel.nack(originalMsg, false, false);
    }
  }

  // ✅ Event Pattern: Order events with routing keys
  @EventPattern('order.order_created')
  async handleOrderCreated(@Payload() data: any, @Ctx() context: RmqContext) {
    try {
      this.logger.log(`🛒 Order created event received: ${JSON.stringify(data)}`);
      
      const channel = context.getChannelRef();
      const originalMsg = context.getMessage();
      
      await this.inventoryService.handleOrderCreated(data);
      
      channel.ack(originalMsg);
      this.logger.log(`✅ Order created event processed`);
    } catch (error) {
      this.logger.error(`❌ Failed to process order created event: ${error.message}`);
      const channel = context.getChannelRef();
      const originalMsg = context.getMessage();
      channel.nack(originalMsg, false, false);
    }
  }

  @EventPattern('order.order_updated')
  async handleOrderUpdated(@Payload() data: any, @Ctx() context: RmqContext) {
    try {
      this.logger.log(`📝 Order updated event received: ${JSON.stringify(data)}`);
      
      const channel = context.getChannelRef();
      const originalMsg = context.getMessage();
      
      await this.inventoryService.handleOrderUpdated(data);
      
      channel.ack(originalMsg);
      this.logger.log(`✅ Order updated event processed`);
    } catch (error) {
      this.logger.error(`❌ Failed to process order updated event: ${error.message}`);
      const channel = context.getChannelRef();
      const originalMsg = context.getMessage();
      channel.nack(originalMsg, false, false);
    }
  }

  // ✅ Message Pattern: Request-response (synchronous)
  @MessagePattern('inventory_check')
  async checkInventory(@Payload() data: { productId: string }): Promise<{ available: boolean; quantity: number }> {
    try {
      this.logger.log(`🔍 Inventory check requested for product: ${data.productId}`);
      
      const result = await this.inventoryService.checkInventory(data.productId);
      this.logger.log(`✅ Inventory check completed: ${JSON.stringify(result)}`);
      
      return result;
    } catch (error) {
      this.logger.error(`❌ Inventory check failed: ${error.message}`);
      throw error;
    }
  }

  // ✅ Message Pattern: Inventory operations
  @MessagePattern('inventory_reserve')
  async reserveInventory(@Payload() data: { productId: string; quantity: number; orderId: string }) {
    try {
      this.logger.log(`🔒 Inventory reservation requested: ${JSON.stringify(data)}`);
      
      const result = await this.inventoryService.reserveInventory(data.productId, data.quantity, data.orderId);
      this.logger.log(`✅ Inventory reserved: ${JSON.stringify(result)}`);
      
      return result;
    } catch (error) {
      this.logger.error(`❌ Inventory reservation failed: ${error.message}`);
      throw error;
    }
  }

  @MessagePattern('inventory_release')
  async releaseInventory(@Payload() data: { productId: string; quantity: number; orderId: string }) {
    try {
      this.logger.log(`🔓 Inventory release requested: ${JSON.stringify(data)}`);
      
      const result = await this.inventoryService.releaseInventory(data.productId, data.quantity, data.orderId);
      this.logger.log(`✅ Inventory released: ${JSON.stringify(result)}`);
      
      return result;
    } catch (error) {
      this.logger.error(`❌ Inventory release failed: ${error.message}`);
      throw error;
    }
  }
}
