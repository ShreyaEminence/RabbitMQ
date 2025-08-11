'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Header from '@/components/Header';
import Link from 'next/link';
import axios from 'axios';
import api from '@/utils/api';

interface OrderDetails {
  _id: string;
  productId: {
    _id: string;
    name: string;
    image: string;
    price: number;
  };
  userId: {
    _id: string;
    name: string;
    email: string;
  };
  quantity: number;
  totalPrice: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

const statusSteps = [
  { key: 'pending', label: 'Order Placed', description: 'Your order has been placed successfully' },
  { key: 'processing', label: 'Processing', description: 'Your order is being processed' },
  { key: 'shipped', label: 'Shipped', description: 'Your order has been shipped' },
  { key: 'out_for_delivery', label: 'Out for Delivery', description: 'Your order is out for delivery' },
  { key: 'delivered', label: 'Delivered', description: 'Your order has been delivered' },
];

export default function OrderTrackingPage() {
  const params = useParams();
  const orderId = params.orderId as string;
  
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (orderId) {
      fetchOrderDetails();
      // Poll for status updates every 30 seconds
      const interval = setInterval(fetchOrderDetails, 30000);
      return () => clearInterval(interval);
    }
  }, [orderId]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      
      // ✅ Fixed: Use correct endpoint
      const response = await api.get(`/order-details/${orderId}`);
      console.log('🔍 Order details response:', response.data);
      
      if (response.data && response.data.order) {
        setOrder(response.data.order);
      } else {
        setError('Order not found');
      }
    } catch (error: any) {
      console.error('❌ Error fetching order details:', error);
      setError(error.response?.data?.message || 'Failed to fetch order details');
    } finally {
      setLoading(false);
    }
  };

  const getCurrentStepIndex = (status: string) => {
    return statusSteps.findIndex(step => step.key === status);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500';
      case 'processing':
        return 'bg-blue-500';
      case 'shipped':
        return 'bg-purple-500';
      case 'out_for_delivery':
        return 'bg-orange-500';
      case 'delivered':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <div className="text-xl text-gray-600">Loading order details...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Order Tracking</h2>
            <p className="text-red-600 mb-8">{error || 'Order not found'}</p>
            <Link
              href="/orders"
              className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700"
            >
              Back to Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const currentStepIndex = getCurrentStepIndex(order.status);

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <Link
            href="/orders"
            className="text-blue-600 hover:text-blue-800 mb-4 inline-block"
          >
            ← Back to Orders
          </Link>
          <h2 className="text-3xl font-bold text-gray-900">Order Tracking</h2>
          <p className="text-gray-600">Order #{order._id.slice(-8)}</p>
        </div>

        {/* Order Details */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex items-center space-x-4">
            <img
              src={order.productId.image}
              alt={order.productId.name}
              className="w-20 h-20 object-cover rounded-md"
            />
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-gray-900">
                {order.productId.name}
              </h3>
              <p className="text-gray-600">Quantity: {order.quantity}</p>
              <p className="text-gray-600">
                Price: ₹{order.productId.price} each
              </p>
              <p className="text-lg font-semibold text-gray-900">
                Total: ₹{order.totalPrice}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">
                Ordered on {new Date(order.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>

        {/* Tracking Timeline */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-6">Order Status</h3>
          
          <div className="space-y-6">
            {statusSteps.map((step, index) => {
              const isCompleted = index <= currentStepIndex;
              const isCurrent = index === currentStepIndex;
              
              return (
                <div key={step.key} className="flex items-start space-x-4">
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                    isCompleted ? getStatusColor(step.key) : 'bg-gray-300'
                  } ${isCompleted ? 'text-white' : 'text-gray-500'}`}>
                    {isCompleted ? '✓' : index + 1}
                  </div>
                  <div className="flex-1">
                    <h4 className={`font-medium ${
                      isCompleted ? 'text-gray-900' : 'text-gray-500'
                    }`}>
                      {step.label}
                    </h4>
                    <p className={`text-sm ${
                      isCompleted ? 'text-gray-600' : 'text-gray-400'
                    }`}>
                      {step.description}
                    </p>
                    {isCurrent && (
                      <p className="text-sm text-blue-600 mt-1">
                        Current status - updating automatically
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Estimated Delivery */}
          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Estimated Delivery</h4>
            <p className="text-blue-700">
              {order.status === 'delivered' 
                ? 'Order delivered successfully!'
                : 'Your order will be delivered within 4-5 minutes from placement'
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  );
} 