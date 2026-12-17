// components/ProductVariant.tsx
import { useTheme } from "@react-navigation/native";
import React, { useState, useEffect } from "react";
import { View, StyleSheet } from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import Header from "../../layout/Header";
import ProductImageSwiper from "../../components/Products/ProductImageSwiper";
import ProductOffer from "../../components/Products/ProductOffer";
import ProductDescription from "../../components/Products/ProductDescription";
import ProductSpecs from "../../components/Products/ProductSpecs";
import ProductVariantsSelector from "../../components/Products/ProductVariantsSelector";
import useUserStore from "../../store/useStore";
import {
  CartItem,
  useBuyProductStore,
  useCartStore,
} from "../../store/useCart";
import { GlobalStyleSheet } from "../../constants/StyleSheet";
import Button from "../../components/Button/Button";
import { COLORS } from "../../constants/theme";
import * as Burnt from "burnt";
import { useCheckNetwork } from "../../hooks/useCheckNetwork";

interface VariantImage {
  image_id: string;
  image_url: string;
  is_default: boolean;
  product_id: string;
  product_variant_id: string;
}

interface Variant {
  variant_id: string;
  variant_title: string;
  variant_value: string;
  sku: string;
  variant_price: number;
  variant_discount_price: number;
  stock_quantity: number;
  images: VariantImage[];
  is_default: boolean;
  sub_variants: any[];
}

interface ProductData {
  product_id: string;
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
  images: VariantImage[];
  variants: Variant[];
  attributes: any[];
}

interface ProductVariantProps {
  data: ProductData;
  navigation: any;
}

const ProductVariant = ({ data, navigation }: any) => {
  const theme = useTheme();
  const { colors } = theme;
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const [displayData, setDisplayData] = useState(data);

  const user = useUserStore((state) => state.user);
  const addToCart = useCartStore((state) => state.addToCart);
  const addToBuyProducts = useBuyProductStore((state) => state.addToBuyProduct);

  // Initialize with default variant
  useEffect(() => {
    if (data.variants && data.variants.length > 0) {
      const defaultVariant =
        data.variants.find((v: any) => v.is_default) || data.variants[0];
      setSelectedVariant(defaultVariant);
      updateDisplayData(defaultVariant);
    }
  }, [data.variants]);

  // Update display data when variant changes
  const updateDisplayData = (variant: Variant) => {
    setDisplayData({
      ...data,
      images: variant.images,
      product_original_price: variant.variant_price,
      product_discount_price: variant.variant_discount_price,
      total_stock_count: variant.stock_quantity,
    });
  };

  const handleVariantSelect = (variant: Variant) => {
    setSelectedVariant(variant);
    updateDisplayData(variant);
  };

  // Prepare cart item for add to cart or buy
  const prepareCartItem = () => {
    if (!selectedVariant) return null;

    const cartItem: CartItem = {
      product_id: data.product_id,
      product_type: data.product_type,
      product_brand: data.product_brand,
      product_title: data.product_title,
      description: data.description,
      product_original_price: selectedVariant.variant_price,
      product_discount_price: selectedVariant.variant_discount_price,
      total_stock_count: selectedVariant.stock_quantity,
      is_public: data.is_public,
      refund_policy: data.refund_policy,
      free_delivery: data.free_delivery,
      star_rating: data.star_rating,
      pickup_location: data.pickup_location,
      images: selectedVariant.images,
      attributes: data.attributes,
      // Add variant information
      variant_id: selectedVariant.variant_id,
      variant_title: selectedVariant.variant_title,
      variant_value: selectedVariant.variant_value,
      quantity: 1,
    };

    return cartItem;
  };

  const handleAddToCart = async () => {
    const checkNetworkConnection = useCheckNetwork();
    if (!(await checkNetworkConnection())) return;
    const cartItem = prepareCartItem();
    if (cartItem) {
      addToCart(cartItem);
      Burnt.toast({
        title: "Added to Cart",
        preset: "done",
      });
    }
  };

  const handleBuyNow = () => {
    const cartItem = prepareCartItem();
    if (!cartItem) return;

    if (user?.user_id) {
      addToBuyProducts(cartItem);
      navigation.navigate("BuyProduct");
    } else {
      navigation.navigate("SingIn");
    }
  };

  const isOutOfStock = displayData.total_stock_count <= 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Product Details"
        leftIcon="back"
        rightIcon2="cart"
        rightIcon1="search"
      />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ProductImageSwiper data={displayData} />
        <ProductOffer data={displayData} />
        <ProductDescription data={displayData} />

        {data.variants && data.variants.length > 0 && (
          <ProductVariantsSelector
            variants={data.variants}
            onVariantSelect={handleVariantSelect}
          />
        )}

        <ProductSpecs data={data} />
      </ScrollView>

      <View style={[GlobalStyleSheet.container, styles.buttonContainer]}>
        <View style={styles.buttonWrapper}>
          <View style={styles.buttonHalf}>
            <Button
              onPress={handleAddToCart}
              title="Add To Cart"
              color={COLORS.white}
              text={COLORS.primary}
              style={styles.button}
              disabled={isOutOfStock || !selectedVariant}
            />
          </View>
          <View style={styles.buttonHalf}>
            <Button
              title="Buy Now"
              color={COLORS.secondary}
              text={COLORS.title}
              onPress={handleBuyNow}
              style={styles.button}
              disabled={isOutOfStock || !selectedVariant}
            />
          </View>
        </View>
      </View>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  buttonContainer: {
    padding: 0,
  },
  buttonWrapper: {
    flexDirection: "row",
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonHalf: {
    width: "50%",
  },
  button: {
    borderRadius: 0,
  },
});

export default ProductVariant;
