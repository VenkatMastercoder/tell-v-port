// utils/calculatePrice.ts

interface CartItem {
  product_original_price: number;
  product_discount_price: number;
  quantity: number;
  free_delivery?: boolean;
}

/**
 * Calculates totals for an individual cart item
 */
export const calculateItemTotal = (item: CartItem) => ({
  originalPrice: item.product_original_price * item.quantity,
  discountedPrice: item.product_discount_price * item.quantity,
  savings: (item.product_original_price - item.product_discount_price) * item.quantity,
  discountPercentage: Math.round(
    ((item.product_original_price - item.product_discount_price) /
    item.product_original_price) * 100
  )
});

/**
 * Calculates aggregate totals for entire cart
 */
export const calculateCartTotals = (cart: CartItem[]) => {
  const totals = cart.reduce((acc, item) => {
    const itemTotals = calculateItemTotal(item);
    return {
      originalPrice: acc.originalPrice + itemTotals.originalPrice,
      discountedPrice: acc.discountedPrice + itemTotals.discountedPrice,
      savings: acc.savings + itemTotals.savings,
      itemCount: acc.itemCount + item.quantity,
    };
  }, {
    originalPrice: 0,
    discountedPrice: 0,
    savings: 0,
    itemCount: 0,
  });

  return {
    ...totals,
    finalPrice: totals.discountedPrice
  };
};

export const calculateFinalTotals = (cart: CartItem[]) => {
  const totals = cart.reduce((acc, item) => {
    const itemTotals = calculateItemTotal(item);
    return {
      originalPrice: acc.originalPrice + itemTotals.originalPrice,
      discountedPrice: acc.discountedPrice + itemTotals.discountedPrice,
      savings: acc.savings + itemTotals.savings,
      itemCount: acc.itemCount + item.quantity,
      isFreeDelivery: acc.isFreeDelivery && (item.free_delivery ?? false)
    };
  }, {
    originalPrice: 0,
    discountedPrice: 0,
    savings: 0,
    itemCount: 0,
    isFreeDelivery: true
  });

  return {
    ...totals,
    deliveryCharge: totals.isFreeDelivery ? 0 : 50,
    finalPrice: totals.discountedPrice + (totals.isFreeDelivery ? 0 : 50)
  };
};