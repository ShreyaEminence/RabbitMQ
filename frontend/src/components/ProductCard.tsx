'use client';

import { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  onAddToCart: () => void;
  onBuyNow: () => void;
}

export default function ProductCard({ product, onAddToCart, onBuyNow }: ProductCardProps) {
  return (
    <div className="bg-white p-4 rounded-lg shadow-md text-center hover:shadow-lg transition-shadow">
      <img
        src={product.image}
        alt={product.name}
        className="w-full h-40 object-cover rounded-md mb-3"
      />
      <h3 className="text-lg font-semibold mb-2">{product.name}</h3>
      <p className="text-gray-600 mb-2">₹{product.price}</p>
      <p className="text-xs text-gray-500 mb-3 capitalize">{product.category}</p>
      <div className="flex space-x-2">
        <button
          onClick={onAddToCart}
          className="flex-1 bg-green-500 hover:bg-green-600 text-white px-3 py-2 rounded-md transition-colors text-sm"
        >
          Add to Cart
        </button>
        <button
          onClick={onBuyNow}
          className="flex-1 bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded-md transition-colors text-sm"
        >
          Buy Now
        </button>
      </div>
    </div>
  );
} 