import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from '@react-native-async-storage/async-storage';

// Add new interface for address
interface UserAddress {
  user_address_id: string;
  address: string;
}

// Rest of the interfaces remain the same
interface Image {
  image_id: string;
  image_url: string;
  is_default: boolean;
  product_id: string;
  product_variant_id: string | null;
}

interface AttributeValue {
  key: string;
  value: string;
}

interface Attribute {
  attributes_title: string;
  attribute_value: AttributeValue[];
}

interface SubVariant {
  sub_variant_id: string;
  sub_variant_title: string;
  sub_variant_value: string;
  sku: string;
  sub_variant_price: number;
  sub_variant_discount: number;
  stock_quantity: number;
  is_default: boolean;
}

interface Variant {
  variant_id: string;
  variant_title: string;
  variant_value: string;
  sku: string;
  variant_price: number;
  variant_discount_price: number;
  stock_quantity: number;
  images: Image[];
  is_default: boolean;
  sub_variants: SubVariant[];
}

export interface CartItem {
  product_id: string;
  product_type: string;
  product_brand: string;
  product_title: string;
  description: string;
  product_original_price: number;
  product_discount_price: number;
  total_stock_count: number;
  is_public: boolean;
  refund_policy: boolean;
  free_delivery: boolean;
  star_rating: number | null;
  pickup_location: string;
  images: Image[];
  attributes: Attribute[];
  // Remove full variants array and add specific variant/sub-variant info
  variant_id?: string;
  variant_title?: string;
  variant_value?: string;
  sub_variant_id?: string;
  sub_variant_title?: string;
  sub_variant_value?: string;
  sub_variant_price?: number;
  sub_variant_discount?: number;
  quantity: number;
}

interface CartState {
  cart: CartItem[];
  user_id: string | null;
  user_address: UserAddress | null; // Changed from user_address_id
  payment_method: string | null;
  comments: string;

  // Modified action for address
  setUserAddress: (address: UserAddress) => void;
  setUserId: (user_id: string) => void;
  setPaymentMethod: (payment_method: string) => void;
  setComments: (comments: string) => void;
  addToCart: (item: CartItem) => void;
  removeFromCart: (product_id: string) => void;
  incrementQuantity: (product_id: string) => void;
  decrementQuantity: (product_id: string) => void;
  clearCart: () => void;
}

interface BuyProductState {
  cart: CartItem[];
  user_id: string | null;
  user_address: UserAddress | null; // Changed from user_address_id
  payment_method: string | null;
  comments: string;

  // Modified action for address
  setUserAddress: (address: UserAddress) => void;
  setUserId: (user_id: string) => void;
  setPaymentMethod: (payment_method: string) => void;
  setComments: (comments: string) => void;
  addToBuyProduct: (item: CartItem) => void;
  incrementQuantity: (product_id: string) => void;
  decrementQuantity: (product_id: string) => void;
  clearBuyProduct: () => void;
}

const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      cart: [],
      user_id: null,
      user_address: null,
      payment_method: null,
      comments: "",

      setUserAddress: (address) => set(() => ({ user_address: address })),
      setUserId: (user_id) => set(() => ({ user_id })),
      setPaymentMethod: (payment_method) => set(() => ({ payment_method })),
      setComments: (comments) => set(() => ({ comments })),

      addToCart: (item) =>
        set((state) => {
          const itemInCart = state.cart.find(
            (cartItem) =>
              cartItem.product_id === item.product_id &&
              cartItem.variant_id === item.variant_id &&
              cartItem.sub_variant_id === item.sub_variant_id
          );
          if (itemInCart) {
            return {
              cart: state.cart.map((cartItem) =>
                cartItem.product_id === item.product_id &&
                cartItem.variant_id === item.variant_id &&
                cartItem.sub_variant_id === item.sub_variant_id
                  ? { ...cartItem, quantity: cartItem.quantity + 1 }
                  : cartItem
              ),
            };
          } else {
            return { cart: [...state.cart, { ...item, quantity: 1 }] };
          }
        }),
      removeFromCart: (product_id) =>
        set((state) => ({
          cart: state.cart.filter((item) => item.product_id !== product_id),
        })),

      incrementQuantity: (product_id) =>
        set((state) => ({
          cart: state.cart.map((item) =>
            item.product_id === product_id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        })),

      decrementQuantity: (product_id) =>
        set((state) => ({
          cart: state.cart
            .map((item) =>
              item.product_id === product_id
                ? { ...item, quantity: item.quantity - 1 }
                : item
            )
            .filter((item) => item.quantity > 0),
        })),

      clearCart: () =>
        set(() => ({
          cart: [],
          user_id: null,
          user_address: null,
          payment_method: null,
          comments: "",
        })),
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

const useBuyProductStore = create<BuyProductState>()(
  persist(
    (set) => ({
      cart: [],
      user_id: null,
      user_address: null,
      payment_method: null,
      comments: "",

      setUserAddress: (address) => set(() => ({ user_address: address })),
      setUserId: (user_id) => set(() => ({ user_id })),
      setPaymentMethod: (payment_method) => set(() => ({ payment_method })),
      setComments: (comments) => set(() => ({ comments })),

      addToBuyProduct: (item) =>
        set(() => ({
            cart: [{ ...item, quantity: 1 }]
        })),

      incrementQuantity: (product_id) =>
        set((state) => ({
          cart: state.cart.map((item) =>
            item.product_id === product_id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        })),

      decrementQuantity: (product_id) =>
        set((state) => ({
          cart: state.cart
            .map((item) =>
              item.product_id === product_id
                ? { ...item, quantity: item.quantity - 1 }
                : item
            )
            .filter((item) => item.quantity > 0),
        })),

      clearBuyProduct: () =>
        set(() => ({
          cart: [],
          user_id: null,
          user_address: null,
          payment_method: null,
          comments: "",
        })),
    }),
    {
      name: 'buy-product-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export { useBuyProductStore, useCartStore };