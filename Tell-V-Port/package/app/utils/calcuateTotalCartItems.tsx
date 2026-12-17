//this function is used to calculate the total quantity of the cart
//since we are using the useCartStore, we need to import it here


import { useCartStore } from "../store/useCart";
import { useBuyProductStore } from "../store/useCart";

export const calculateTotalCartItems = () => {
  const cart = useCartStore((state) => state.cart);

  // reduce is used to calculate the total quantity of the cart
  // acc is the accumulator and item is the current item in the cart
  // acc + item.quantity is the total quantity of the cart
  // 0 is the initial value of the accumulator
  // so the total quantity of the cart is the sum of the quantity of all the items in the cart

  return cart.reduce((acc: number, item: any) => acc + item.quantity, 0);
};


export const calculateTotalBuyProductItems = () => {
  const buyProduct = useBuyProductStore((state) => state.cart);

  return buyProduct.reduce((acc: number, item: any) => acc + item.quantity, 0);
};
