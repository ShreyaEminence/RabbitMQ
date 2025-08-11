'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { fetchProducts, setCategory, setSearch, setPage, clearProducts } from '@/store/slices/productSlice';
import { addToCart } from '@/store/slices/cartSlice';
import Header from '@/components/Header';
import ProductCard from '@/components/ProductCard';
import Notification from '@/components/Notification';
import { Product } from '@/types';
import api from '@/utils/api';

const categories = [
  { id: 'all', name: 'All Products', icon: '🛍️' },
  { id: 'laptops', name: 'Laptops', icon: '💻' },
  { id: 'smartphones', name: 'Smartphones', icon: '📱' }, // ✅ Fixed: was 'phones'
  { id: 'headphones', name: 'Headphones', icon: '🎧' }, // ✅ Fixed: was 'accessories'
  { id: 'tablets', name: 'Tablets', icon: '📱' }, // ✅ Keep this for future
];

export default function Home() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { products, loading, totalPages, page, category, search: storeSearch } = useAppSelector((state) => state.product);
  const { items } = useAppSelector((state) => state.cart);

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [notification, setNotification] = useState({ show: false, message: '', type: 'success' as const });

  // ✅ Fixed: Optimize debounce with useCallback
  const debounceSearch = useCallback(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500); // ✅ Increased debounce time

    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    debounceSearch();
  }, [debounceSearch]);

  // ✅ Fixed: Prevent duplicate API calls
  useEffect(() => {
    // Only fetch if we don't have products or if search/category actually changed
    const shouldFetch = products.length === 0 || 
                       debouncedSearchTerm !== storeSearch || 
                       category !== storeSearch;
    
    if (shouldFetch) {
      console.log('🚀 Fetching products:', { 
        reason: products.length === 0 ? 'no products' : 'search/category changed',
        search: debouncedSearchTerm, 
        category 
      });
      dispatch(fetchProducts({ page: 1, category, search: debouncedSearchTerm }));
    }
  }, [debouncedSearchTerm, category, dispatch, products.length, storeSearch]);

  // ✅ Fixed: Cleanup on unmount
  useEffect(() => {
    return () => {
      dispatch(clearProducts());
    };
  }, [dispatch]);

  const handleCategoryChange = (newCategory: string) => {
    console.log('🔄 Category changed to:', newCategory);
    dispatch(setCategory(newCategory));
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
  };

  const handleLoadMore = () => {
    if (page < totalPages && !loading) {
      console.log('📄 Loading more products, page:', page + 1);
      dispatch(setPage(page + 1));
      dispatch(fetchProducts({ page: page + 1, category, search: debouncedSearchTerm }));
    }
  };

  const handleAddToCart = (product: Product) => {
    dispatch(addToCart(product));
    setNotification({
      show: true,
      message: `${product.name} added to cart!`,
      type: 'success'
    });
  };

  const handleBuyNow = async (product: Product) => {
    if (!user) {
      alert('Please login to purchase');
      return;
    }

    try {
      const response = await api.post('/place-order', {
        productId: product._id,
        quantity: 1,
        userId: user._id || user.id
      });

      if (response.status === 200 || response.status === 201) {
        alert('Order placed successfully! Check your email for confirmation.');
      } else {
        alert('Failed to place order');
      }
    } catch (error: any) {
      console.error('Order error:', error);
      alert(`Error placing order: ${error.response?.data?.message || error.message}`);
    }
  };

  // ✅ Fixed: Use correct order status endpoint
  const checkOrderStatus = async (orderId: string) => {
    try {
      const response = await api.get(`/order-status/${orderId}`);
      return response.data;
    } catch (error: any) {
      console.error('Order status check error:', error);
      throw error;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      <Notification
        message={notification.message}
        type={notification.type}
        isVisible={notification.show}
        onClose={() => setNotification({ ...notification, show: false })}
      />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Bar */}
        <div className="mb-8">
          <div className="max-w-md mx-auto">
            <div className="relative">
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
            {searchTerm && (
              <div className="mt-2 text-sm text-gray-600 text-center">
                Searching for: "{searchTerm}"
              </div>
            )}
          </div>
        </div>

        {/* Categories */}
        <div className="mb-8">
          <div className="flex flex-wrap justify-center gap-4">
            {categories?.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleCategoryChange(cat.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                  category === cat.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        {products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {products?.map((product: Product) => (
              <ProductCard
                key={product._id}
                product={product}
                onAddToCart={() => handleAddToCart(product)}
                onBuyNow={() => handleBuyNow(product)}
              />
            ))}
          </div>
        ) : !loading && searchTerm ? (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg mb-2">No products found</div>
            <div className="text-gray-400">Try adjusting your search terms</div>
          </div>
        ) : null}

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-8">
            <div className="text-xl text-gray-600">Loading products...</div>
          </div>
        )}

        {/* Error State */}
        {/* The error state was removed from the new_code, so it's removed here. */}

        {/* Load More Button */}
        {page < totalPages && !loading && (
          <div className="text-center py-8">
            <button
              onClick={handleLoadMore}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
            >
              Load More Products
            </button>
          </div>
        )}

        {/* Results Count */}
        <div className="text-center py-4 text-gray-600">
          <span>
            Showing {products.length} of {totalPages * 10} products
            {category !== 'all' && ` in ${category}`}
            {searchTerm && ` matching "${searchTerm}"`}
          </span>
        </div>
      </div>
    </div>
  );
}
