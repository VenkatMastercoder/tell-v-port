// components/ProductSubVariant.tsx
import React, { useState } from "react";
import { View, StyleSheet } from "react-native";
import { useTheme } from "@react-navigation/native";
import { ScrollView } from "react-native-gesture-handler";
import Header from "../../layout/Header";
import ProductImageSwiper from "../../components/Products/ProductImageSwiper";
import ProductOffer from "../../components/Products/ProductOffer";
import ProductDescription from "../../components/Products/ProductDescription";
import ProductSpecs from "../../components/Products/ProductSpecs";
import ProductSubVariantSelector from "../../components/Products/ProductSubVariantsSelector";
import useUserStore from "../../store/useStore";
import  { CartItem, useBuyProductStore, useCartStore } from "../../store/useCart";
import { GlobalStyleSheet } from "../../constants/StyleSheet";
import Button from "../../components/Button/Button";
import { COLORS } from "../../constants/theme";
import * as Burnt from "burnt";
import { useCheckNetwork } from "../../hooks/useCheckNetwork";

const ProductSubVariant = ({ data, navigation }: any) => {
  const theme = useTheme();
  const { colors } = theme;
  const user = useUserStore((state) => state.user);
  const addToCart = useCartStore((state) => state.addToCart);
  const addToBuyProducts = useBuyProductStore((state) => state.addToBuyProduct);

  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [selectedSubVariant, setSelectedSubVariant] = useState<any>(null);

  // Get display data based on selections
  const getDisplayData = () => {
    if (selectedVariant && selectedSubVariant) {
      return {
        ...data,
        images: selectedVariant.images,
        product_original_price: selectedSubVariant.sub_variant_price,
        product_discount_price: selectedSubVariant.sub_variant_discount,
        total_stock_count: selectedSubVariant.stock_quantity,
        selected_variant_id: selectedVariant.variant_id,
        selected_sub_variant_id: selectedSubVariant.sub_variant_id,
        variant_value: selectedVariant.variant_value,
        sub_variant_value: selectedSubVariant.sub_variant_value
      };
    }
    return data;
  };

  const handleVariantSelection = (variant: any, subVariant: any) => {
    setSelectedVariant(variant);
    setSelectedSubVariant(subVariant);
  };

  const prepareCartItem = () => {
    if (!selectedVariant || !selectedSubVariant) return null;

    const cartItem: CartItem = {
      product_id: data.product_id,
      product_type: data.product_type,
      product_brand: data.product_brand,
      product_title: data.product_title,
      description: data.description,
      product_original_price: selectedSubVariant.sub_variant_price,
      product_discount_price: selectedSubVariant.sub_variant_discount,
      total_stock_count: selectedSubVariant.stock_quantity,
      is_public: data.is_public,
      refund_policy: data.refund_policy,
      free_delivery: data.free_delivery,
      star_rating: data.star_rating,
      pickup_location: data.pickup_location,
      images: selectedVariant.images,
      attributes: data.attributes,
      // Add both variant and sub-variant information
      variant_id: selectedVariant.variant_id,
      variant_title: selectedVariant.variant_title,
      variant_value: selectedVariant.variant_value,
      sub_variant_id: selectedSubVariant.sub_variant_id,
      sub_variant_title: selectedSubVariant.sub_variant_title,
      sub_variant_value: selectedSubVariant.sub_variant_value,
      sub_variant_price: selectedSubVariant.sub_variant_price,
      sub_variant_discount: selectedSubVariant.sub_variant_discount,
      quantity: 1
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

  const displayData = getDisplayData();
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

        {/* Variant and SubVariant Selector */}
        {data.variants && data.variants.length > 0 && (
          <ProductSubVariantSelector
            variants={data.variants}
            onVariantSelect={handleVariantSelection}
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
              disabled={isOutOfStock || !selectedVariant || !selectedSubVariant}
            />
          </View>
          <View style={styles.buttonHalf}>
            <Button
              title="Buy Now"
              color={COLORS.secondary}
              text={COLORS.title}
              onPress={handleBuyNow}
              style={styles.button}
              disabled={isOutOfStock || !selectedVariant || !selectedSubVariant}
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

export default ProductSubVariant;