import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Product } from '@/types';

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

    const response = await fetch(`http://localhost:3000/products?${params}`);
    if (!response.ok) {
      throw new Error('Failed to fetch products');
    }
    return response.json();
  }
);

const productSlice = createSlice({
  name: 'product',
  initialState,
  reducers: {
    setCategory: (state, action: PayloadAction<string>) => {
      state.category = action.payload;
      state.page = 1;
      state.products = []; // Clear products when category changes
    },
    setSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload;
      state.page = 1;
      state.products = []; // Clear products when search changes
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },
    clearProducts: (state) => {
      state.products = [];
      state.page = 1;
      state.totalPages = 0;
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
        // Replace products if it's page 1 (category/search change), append if load more
        if (action.payload.page === 1) {
          state.products = action.payload.products;
        } else {
          state.products = [...state.products, ...action.payload.products];
        }
        state.total = action.payload.total;
        state.totalPages = action.payload.totalPages;
        state.page = action.payload.page;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch products';
      });
  },
});

export const { setCategory, setSearch, setPage, clearProducts } = productSlice.actions;
export default productSlice.reducer; 