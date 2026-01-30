import { Product, MarketplaceFilterState, OrderRequest, Order } from '@/types/marketplace';
import { API_URL } from '@/lib/config';

const API_BASE_URL = `${API_URL}/marketplace`;

export const marketplaceService = {
  createOrder: async (orderData: OrderRequest): Promise<{ status: string, order_id: number, assigned_pharmacy_id: number }> => {
    try {
      const response = await fetch(`${API_BASE_URL}/checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to create order');
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  },

  getUserOrders: async (userId: number): Promise<Order[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/orders/${userId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch orders');
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching user orders:', error);
      throw error;
    }
  },

  getOrderById: async (orderId: string | number): Promise<Order> => {
    try {
      const response = await fetch(`${API_BASE_URL}/order/${orderId}`);
      if (!response.ok) {
        throw new Error('Order not found');
      }
      return await response.json();
    } catch (error) {
      console.error(`Error fetching order ${orderId}:`, error);
      throw error;
    }
  },

  getProducts: async (filters: MarketplaceFilterState): Promise<Product[]> => {
    try {
      // Build query params for server-side filtering
      const params = new URLSearchParams();
      
      if (filters.searchQuery) params.append('q', filters.searchQuery);
      
      if (filters.categories && filters.categories.length > 0 && filters.categories[0] !== 'All') {
        params.append('category', filters.categories[0]);
      }
      
      if (filters.priceRange) {
        params.append('min_price', filters.priceRange[0].toString());
        params.append('max_price', filters.priceRange[1].toString());
      }
      
      if (filters.rxRequired) {
        params.append('rx_required', 'true');
      }
      
      if (filters.brands && filters.brands.length > 0) {
        params.append('brands', filters.brands.join(','));
      }
      
      if (filters.sortBy) {
        params.append('sort', filters.sortBy);
      }

      if (filters.lat) params.append('lat', filters.lat.toString());
      if (filters.lng) params.append('lng', filters.lng.toString());

      const response = await fetch(`${API_BASE_URL}/products?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch products');
      }

      const products: Product[] = await response.json();
      return products;
    } catch (error) {
      console.error('Error fetching products:', error);
      throw error;
    }
  },

  getProductById: async (id: string | number): Promise<Product> => {
    try {
      const response = await fetch(`${API_BASE_URL}/products/${id}`);
      if (!response.ok) {
        throw new Error('Product not found');
      }
      return await response.json();
    } catch (error) {
      console.error(`Error fetching product ${id}:`, error);
      throw error;
    }
  },

  searchAutocomplete: async (query: string): Promise<any[]> => {
    if (query.length < 2) return [];
    try {
      const response = await fetch(`${API_BASE_URL}/search/autocomplete?q=${encodeURIComponent(query)}`);
      if (!response.ok) {
        throw new Error('Search failed');
      }
      return await response.json();
    } catch (error) {
      console.error('Autocomplete error:', error);
      return [];
    }
  },
};
