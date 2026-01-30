export interface Product {
  id: number;
  name: string;
  brand?: string;
  generic_name?: string; // Salt
  dosage_form?: string;
  strength?: string;
  price: number;
  original_price?: number; // For discount calculation
  is_rx_required: number; // 0 or 1
  manufacturer?: string;
  image_url?: string;
  images?: string[]; // Multiple images
  description?: string;
  category?: string;
  stock?: number;
  rating?: number;
  review_count?: number;
  is_bestseller?: boolean;
  delivery_time?: string; // e.g. "2 days"
  is_deliverable?: boolean;
  eta?: string;
  
  // Extended fields for UI
  indications?: string[];
  warnings?: {
    pregnancy?: string;
    alcohol?: string;
    driving?: string;
  };
  side_effects?: string[];
  specifications?: Record<string, string>;
}

export interface CartItem {
  cart_item_id: number;
  product_id: number;
  name: string;
  price: number;
  quantity: number;
  image_url: string;
  is_rx_required: number;
  subtotal: number;
}

export interface OrderRequest {
  user_id: number;
  items: { product_id: number; quantity: number }[];
  total_amount: number;
  address: string;
  payment_intent_id: string;
  pharmacy_id?: number;
  prescription_url?: string | null;
  coupon_code?: string;
  
  // Delivery fields
  delivery_type: string;
  delivery_slot_start?: string | null;
  delivery_slot_end?: string | null;
  delivery_fee: number;
  eta_min_minutes: number;
  eta_max_minutes: number;
  delivery_notes?: string;
  
  // Location for routing
  user_lat?: number;
  user_lng?: number;
}

export interface Order {
  id: number;
  patient_id: number;
  pharmacy_id: number;
  pharmacy_name?: string;
  status: 'pending' | 'accepted' | 'packed' | 'out_for_delivery' | 'delivered' | 'cancelled';
  total_amount: number;
  payment_status: string;
  created_at: string;
  updated_at?: string;
  items?: any[];
  delivery_type: string;
  eta_min_minutes?: number;
  eta_max_minutes?: number;
  
  // Delivery details
  delivery_slot_start?: string;
  delivery_slot_end?: string;
  shipping_address?: string;
  delivery_fee?: number;
}


export interface MarketplaceFilterState {
  priceRange: [number, number];
  rxRequired: boolean;
  dosageForms: string[];
  brands: string[];
  sortBy: 'popular' | 'price_asc' | 'price_desc' | 'fastest_delivery';
  availability: string[];
  categories?: string[];
  searchQuery?: string;
  lat?: number;
  lng?: number;
}

