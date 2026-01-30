import { create } from 'zustand';
import { persist } from 'zustand/middleware';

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

export interface DeliveryOption {
  type: 'pickup' | 'express' | 'scheduled';
  label: string;
  eta_min_minutes: number;
  eta_max_minutes: number;
  fee: number;
  slots?: string[];
  available: boolean;
}

interface CartStore {
  items: CartItem[];
  total: number;
  cartId: number;
  deliveryOption: DeliveryOption | null;
  selectedSlot: string | null;
  pharmacyId: number | null;
  couponCode: string | null;
  discountAmount: number;
  
  setCart: (data: { id: number; items: CartItem[]; total: number }) => void;
  addItem: (item: CartItem) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  setDeliveryOption: (option: DeliveryOption) => void;
  setSelectedSlot: (slot: string) => void;
  setPharmacyId: (id: number) => void;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  clearCart: () => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      total: 0,
      cartId: 0,
      deliveryOption: null,
      selectedSlot: null,
      pharmacyId: null,
      couponCode: null,
      discountAmount: 0,

      setCart: (data) => set({ items: data.items, total: data.total, cartId: data.id }),
      
      addItem: (newItem) => set((state) => {
        const existingItem = state.items.find(i => i.product_id === newItem.product_id);
        let updatedItems;
        if (existingItem) {
          updatedItems = state.items.map(i => 
            i.product_id === newItem.product_id 
              ? { ...i, quantity: i.quantity + newItem.quantity, subtotal: (i.quantity + newItem.quantity) * i.price }
              : i
          );
        } else {
          updatedItems = [...state.items, newItem];
        }
        const newTotal = updatedItems.reduce((acc, i) => acc + i.subtotal, 0);
        
        // Recalculate discount if coupon exists
        let newDiscount = state.discountAmount;
        if (state.couponCode === 'ZOVIDA50') {
           newDiscount = newTotal * 0.5;
        }

        return { items: updatedItems, total: newTotal, discountAmount: newDiscount };
      }),

      removeItem: (productId) => set((state) => {
        const updatedItems = state.items.filter(i => i.product_id !== productId);
        const newTotal = updatedItems.reduce((acc, i) => acc + i.subtotal, 0);
        
        // Recalculate discount
        let newDiscount = state.discountAmount;
        if (state.couponCode === 'ZOVIDA50') {
           newDiscount = newTotal * 0.5;
        } else if (newTotal === 0) {
           newDiscount = 0; // Reset if empty
        }

        return { items: updatedItems, total: newTotal, discountAmount: newDiscount };
      }),

      updateQuantity: (productId, quantity) => set((state) => {
        if (quantity <= 0) {
           const updatedItems = state.items.filter(i => i.product_id !== productId);
           const newTotal = updatedItems.reduce((acc, i) => acc + i.subtotal, 0);
           
           // Recalculate discount
           let newDiscount = state.discountAmount;
           if (state.couponCode === 'ZOVIDA50') {
              newDiscount = newTotal * 0.5;
           } else if (newTotal === 0) {
              newDiscount = 0;
           }

           return { items: updatedItems, total: newTotal, discountAmount: newDiscount };
        }
        const updatedItems = state.items.map(i => 
          i.product_id === productId 
            ? { ...i, quantity, subtotal: quantity * i.price }
            : i
        );
        const newTotal = updatedItems.reduce((acc, i) => acc + i.subtotal, 0);
        
        // Recalculate discount
        let newDiscount = state.discountAmount;
        if (state.couponCode === 'ZOVIDA50') {
           newDiscount = newTotal * 0.5;
        }

        return { items: updatedItems, total: newTotal, discountAmount: newDiscount };
      }),

      setDeliveryOption: (option) => set({ deliveryOption: option, selectedSlot: null }), // Reset slot when option changes
      setSelectedSlot: (slot) => set({ selectedSlot: slot }),
      setPharmacyId: (id) => set({ pharmacyId: id }),
      
      applyCoupon: (code) => {
        const state = get();
        if (code === 'ZOVIDA50') {
            const discount = state.total * 0.5;
            set({ couponCode: code, discountAmount: discount });
            return true;
        }
        return false;
      },
      
      removeCoupon: () => set({ couponCode: null, discountAmount: 0 }),
      
      clearCart: () => set({ items: [], total: 0, cartId: 0, deliveryOption: null, selectedSlot: null, pharmacyId: null, couponCode: null, discountAmount: 0 }),
    }),
    {
      name: 'cart-storage',
    }
  )
);
