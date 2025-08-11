export interface Product {
  _id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  stock: number;
  description: string;
  isActive: boolean;
}

export interface Order {
  _id?: string;
  productId: string;
  quantity?: number;
  userId?: string;
  totalPrice?: number;
  status?: string;
  shippingAddress?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface OrderResponse {
  message: string;
  order?: Order;
  product?: Product;
  quantity?: number;
  trackingStarted?: boolean;
  emailSent?: boolean;
}

export interface User {
  _id: string; // ✅ Fixed: Use _id for MongoDB
  id?: string; // ✅ Keep id as optional for compatibility
  email: string;
  name: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
}

// ✅ Add missing types
export interface OrderDetails {
  order: Order & {
    productId: Product; // Populated product
  };
}

export interface OrderStatus {
  orderId: string;
  currentStatus: string;
  orderDetails: {
    status: string;
    createdAt: Date;
    updatedAt: Date;
  };
  trackingInfo: any;
} 