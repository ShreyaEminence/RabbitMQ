import { Injectable, Logger } from '@nestjs/common';

export interface InventoryItem {
  productId: string;
  quantity: number;
  reserved: number;
  available: number;
}

export interface InventoryReservation {
  orderId: string;
  productId: string;
  quantity: number;
  timestamp: Date;
}

@Injectable()
export class InventoryService {
  private readonly logger = new Logger(InventoryService.name);
  
  // ✅ In-memory inventory (replace with database in production)
  private inventory: Map<string, InventoryItem> = new Map();
  private reservations: Map<string, InventoryReservation> = new Map();

  constructor() {
    this.initializeInventory();
  }

  private initializeInventory() {
    // Initialize with sample data
    const initialInventory = [
      { productId: '1', quantity: 100, reserved: 0, available: 100 },
      { productId: '2', quantity: 50, reserved: 0, available: 50 },
      { productId: '3', quantity: 200, reserved: 0, available: 200 },
      { productId: '4', quantity: 75, reserved: 0, available: 75 },
      { productId: '5', quantity: 120, reserved: 0, available: 120 },
    ];

    initialInventory.forEach(item => {
      this.inventory.set(item.productId, item);
    });

    this.logger.log('📦 Inventory initialized with sample data');
  }

  async processInventoryUpdate(data: any): Promise<void> {
    const { productId, quantity, orderId, action } = data;

    switch (action) {
      case 'reserve':
        await this.reserveInventory(productId, quantity, orderId);
        break;
      case 'release':
        await this.releaseInventory(productId, quantity, orderId);
        break;
      case 'update':
        await this.updateInventory(productId, quantity);
        break;
      default:
        this.logger.warn(`⚠️ Unknown inventory action: ${action}`);
    }
  }

  async handleOrderCreated(data: any): Promise<void> {
    const { productId, quantity, orderId } = data;
    
    // Automatically reserve inventory for new orders
    await this.reserveInventory(productId, quantity, orderId);
    
    // Update product availability
    await this.updateProductAvailability(productId);
  }

  async handleOrderUpdated(data: any): Promise<void> {
    const { productId, quantity, orderId, previousQuantity } = data;
    
    if (previousQuantity && previousQuantity !== quantity) {
      // Adjust reservation based on quantity change
      const difference = previousQuantity - quantity;
      if (difference > 0) {
        // Quantity decreased, release excess inventory
        await this.releaseInventory(productId, difference, orderId);
      } else if (difference < 0) {
        // Quantity increased, reserve additional inventory
        await this.reserveInventory(productId, Math.abs(difference), orderId);
      }
    }
  }

  async checkInventory(productId: string): Promise<{ available: boolean; quantity: number }> {
    const item = this.inventory.get(productId);
    
    if (!item) {
      return { available: false, quantity: 0 };
    }

    return {
      available: item.available > 0,
      quantity: item.available,
    };
  }

  async reserveInventory(productId: string, quantity: number, orderId: string): Promise<boolean> {
    const item = this.inventory.get(productId);
    
    if (!item || item.available < quantity) {
      this.logger.warn(`⚠️ Insufficient inventory for product ${productId}. Available: ${item?.available}, Requested: ${quantity}`);
      return false;
    }

    // Create reservation
    const reservation: InventoryReservation = {
      orderId,
      productId,
      quantity,
      timestamp: new Date(),
    };
    
    this.reservations.set(orderId, reservation);

    // Update inventory
    item.reserved += quantity;
    item.available -= quantity;
    
    this.inventory.set(productId, item);

    this.logger.log(`✅ Inventory reserved for order ${orderId}: ${quantity} units of product ${productId}`);
    return true;
  }

  async releaseInventory(productId: string, quantity: number, orderId: string): Promise<boolean> {
    const reservation = this.reservations.get(orderId);
    
    if (!reservation || reservation.productId !== productId) {
      this.logger.warn(`⚠️ No reservation found for order ${orderId} and product ${productId}`);
      return false;
    }

    const item = this.inventory.get(productId);
    if (!item) {
      this.logger.warn(`⚠️ Product ${productId} not found in inventory`);
      return false;
    }

    // Update inventory
    item.reserved = Math.max(0, item.reserved - quantity);
    item.available += quantity;
    
    this.inventory.set(productId, item);

    // Remove reservation if fully released
    if (item.reserved === 0) {
      this.reservations.delete(orderId);
    }

    this.logger.log(`✅ Inventory released for order ${orderId}: ${quantity} units of product ${productId}`);
    return true;
  }

  async updateInventory(productId: string, newQuantity: number): Promise<void> {
    const item = this.inventory.get(productId);
    
    if (item) {
      const difference = newQuantity - item.quantity;
      item.quantity = newQuantity;
      item.available = Math.max(0, item.available + difference);
      
      this.inventory.set(productId, item);
      this.logger.log(`📊 Inventory updated for product ${productId}: ${newQuantity} units`);
    } else {
      // Create new inventory item
      this.inventory.set(productId, {
        productId,
        quantity: newQuantity,
        reserved: 0,
        available: newQuantity,
      });
      this.logger.log(`�� New inventory item created for product ${productId}: ${newQuantity} units`);
    }
  }

  private async updateProductAvailability(productId: string): Promise<void> {
    const item = this.inventory.get(productId);
    if (item) {
      this.logger.log(`📊 Product ${productId} availability: Total: ${item.quantity}, Reserved: ${item.reserved}, Available: ${item.available}`);
    }
  }

  // Get current inventory status
  getInventoryStatus(): Map<string, InventoryItem> {
    return new Map(this.inventory);
  }

  // Get all reservations
  getReservations(): Map<string, InventoryReservation> {
    return new Map(this.reservations);
  }
} 