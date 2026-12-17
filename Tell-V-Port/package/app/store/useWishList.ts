import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import AsyncStorage from '@react-native-async-storage/async-storage'

interface WishlistItem {
  id: string | number
  quantity: number
  [key: string]: any  // for other item properties
}

interface WishlistState {
  wishList: WishlistItem[]
  addToWishList: (item: any) => void
  removeFromWishList: (id: string | number) => void
  incrementQuantity: (id: string | number) => void
  decrementQuantity: (id: string | number) => void
}

const useWishListStore = create<WishlistState>()(
  persist(
    (set) => ({
      wishList: [],

      addToWishList: (item) =>
        set((state) => {
          const existingItem = state.wishList.find((i) => i.id === item.id)

          if (existingItem) {
            return {
              wishList: state.wishList.map((i) =>
                i.id === item.id
                  ? { ...i, quantity: i.quantity + 1 }
                  : i
              ),
            }
          }

          return {
            wishList: [...state.wishList, { ...item, quantity: 1 }],
          }
        }),

      removeFromWishList: (id) =>
        set((state) => ({
          wishList: state.wishList.filter((item) => item.id !== id),
        })),

      incrementQuantity: (id) =>
        set((state) => ({
          wishList: state.wishList.map((item) =>
            item.id === id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        })),

      decrementQuantity: (id) =>
        set((state) => {
          const item = state.wishList.find((i) => i.id === id)

          if (item && item.quantity === 1) {
            return {
              wishList: state.wishList.filter((i) => i.id !== id),
            }
          }

          return {
            wishList: state.wishList.map((item) =>
              item.id === id
                ? { ...item, quantity: item.quantity - 1 }
                : item
            ),
          }
        }),
    }),
    {
      name: 'wishlist-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
)

export default useWishListStore