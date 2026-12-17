// components/Products/ProductVariants.tsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useTheme } from "@react-navigation/native";
import { COLORS, FONTS } from "../../constants/theme";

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

interface ProductVariantsProps {
  variants: Variant[];
  onVariantSelect: (variant: Variant) => void;
}

const ProductVariantsSelector = ({
  variants,
  onVariantSelect,
}: ProductVariantsProps) => {
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const theme = useTheme();
  const { colors } = theme;

  // Select default variant on mount
  useEffect(() => {
    if (variants && variants.length > 0) {
      const defaultVariant = variants.find((v) => v.is_default) || variants[0];
      setSelectedVariant(defaultVariant);
      onVariantSelect(defaultVariant);
    }
  }, [variants]);

  const handleVariantSelect = (variant: Variant) => {
    setSelectedVariant(variant);
    onVariantSelect(variant);
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.dark ? "rgba(255,255,255,.1)" : colors.card },
      ]}>
      <Text style={[FONTS.fontMedium, styles.title, { color: colors.primary }]}>
        Available Sizes
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.variantsContainer}>
          {variants.map((variant) => {
            const isSelected =
              selectedVariant?.variant_id === variant.variant_id;

            return (
              <TouchableOpacity
                key={variant.variant_id}
                onPress={() => handleVariantSelect(variant)}
                style={[
                  styles.variantItem,
                  isSelected && styles.selectedVariant,
                  { borderColor: isSelected ? COLORS.primary : colors.border },
                ]}>
                <Text
                  style={[
                    FONTS.fontMedium,
                    styles.variantValue,
                    {
                      color: isSelected ? COLORS.primary : colors.text,
                    },
                  ]}>
                  {variant.variant_value}
                </Text>
                <View style={styles.priceContainer}>
                  {variant.variant_discount_price > 0 && (
                    <Text
                      style={[
                        FONTS.fontRegular,
                        styles.discountPrice,
                        { color: colors.text },
                      ]}>
                      ₹{variant.variant_discount_price}
                    </Text>
                  )}
                  <Text
                    style={[
                      FONTS.fontMedium,
                      styles.price,
                      { color: colors.text },
                    ]}>
                    ₹{variant.variant_price}
                  </Text>
                </View>
                {variant.stock_quantity <= 0 && (
                  <Text style={styles.outOfStock}>Out of Stock</Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 15,
    marginVertical: 10,
  },
  title: {
    fontSize: 16,
    marginBottom: 10,
  },
  variantsContainer: {
    flexDirection: "row",
    gap: 10,
  },
  variantItem: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    minWidth: 80,
    alignItems: "center",
  },
  selectedVariant: {
    borderWidth: 2,
  },
  variantValue: {
    fontSize: 14,
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  price: {
    fontSize: 12,
    opacity: 0.7,
    textDecorationLine: "line-through",
  },
  discountPrice: {
    fontSize: 14,
  },
  outOfStock: {
    color: COLORS.danger,
    fontSize: 12,
    marginTop: 4,
  },
});

export default ProductVariantsSelector;
