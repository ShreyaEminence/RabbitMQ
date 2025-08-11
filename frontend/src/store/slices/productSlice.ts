import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Product } from '@/types';
import api from '@/utils/api';

interface ProductState {
  products: Product[];
  loading: boolean;
  error: string | null;
  total: number;
  page: number;
  totalPages: number;
  category: string;
  search: string;
}

const initialState: ProductState = {
  products: [],
  loading: false,
  error: null,
  total: 0,
  page: 1,
  totalPages: 0,
  category: 'all',
  search: '',
};

export const fetchProducts = createAsyncThunk(
  'product/fetchProducts',
  async ({ page = 1, category = 'all', search = '' }: { page?: number; category?: string; search?: string }) => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: '12',
      ...(category !== 'all' && { category }),
      ...(search && { search }),
    });

    // ✅ Replaced fetch with axios
    const response = await api.get(`/products?${params}`);
    return response.data;
  }
);

const productSlice = createSlice({
  name: 'product',
  initialState,
  reducers: {
    setCategory: (state, action: PayloadAction<string>) => {
      // ✅ Clear products when category changes
      state.category = action.payload;
      state.page = 1;
      state.products = [];
      state.total = 0;
      state.totalPages = 0;
    },
    setSearch: (state, action: PayloadAction<string>) => {
      // ✅ Clear products when search changes
      state.search = action.payload;
      state.page = 1;
      state.products = [];
      state.total = 0;
      state.totalPages = 0;
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },
    clearProducts: (state) => {
      state.products = [];
      state.page = 1;
      state.totalPages = 0;
      state.total = 0;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        
        // ✅ Fixed: Always replace products for page 1, append for other pages
        if (action.payload.page === 1 || action.payload.page === undefined) {
          state.products = action.payload.products;
        } else {
          // ✅ Prevent duplicates by checking if product already exists
          const existingIds = new Set(state.products.map(p => p._id));
          const newProducts = action.payload.products.filter(p => !existingIds.has(p._id));
          state.products = [...state.products, ...newProducts];
        }
        
        state.total = action.payload.total;
        state.totalPages = action.payload.totalPages;
        state.page = action.payload.page || 1;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch products';
      });
  },
});

export const { setCategory, setSearch, setPage, clearProducts } = productSlice.actions;
export default productSlice.reducer; 