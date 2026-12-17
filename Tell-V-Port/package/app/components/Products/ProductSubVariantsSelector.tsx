// components/Products/ProductVariantSelector.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useTheme } from "@react-navigation/native";
import { COLORS, FONTS } from "../../constants/theme";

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
  sub_variants: SubVariant[];
}

interface ProductVariantSelectorProps {
  variants: Variant[];
  onVariantSelect: (variant: Variant, subVariant: SubVariant) => void;
}

const ProductSubVariantSelector = ({
  variants,
  onVariantSelect
}: ProductVariantSelectorProps) => {
  const theme = useTheme();
  const { colors } = theme;
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const [selectedSubVariant, setSelectedSubVariant] = useState<SubVariant | null>(null);

  // Initialize with default selections
  useEffect(() => {
    if (variants && variants.length > 0) {
      // Find default variant or use first one
      const defaultVariant = variants.find(v => v.is_default) || variants[0];
      // Find default sub-variant or use first one
      const defaultSubVariant = defaultVariant.sub_variants.find(sv => sv.is_default)
        || defaultVariant.sub_variants[0];

      setSelectedVariant(defaultVariant);
      setSelectedSubVariant(defaultSubVariant);
      onVariantSelect(defaultVariant, defaultSubVariant);
    }
  }, [variants]);

  const handleVariantSelect = (variant: Variant) => {
    setSelectedVariant(variant);
    // When variant changes, select default sub-variant
    const defaultSubVariant = variant.sub_variants.find(sv => sv.is_default)
      || variant.sub_variants[0];
    setSelectedSubVariant(defaultSubVariant);
    onVariantSelect(variant, defaultSubVariant);
  };

  const handleSubVariantSelect = (subVariant: SubVariant) => {
    if (selectedVariant) {
      setSelectedSubVariant(subVariant);
      onVariantSelect(selectedVariant, subVariant);
    }
  };

  if (!variants || variants.length === 0) return null;

  return (
    <View style={[
      styles.container,
      { backgroundColor: theme.dark ? "rgba(255,255,255,.1)" : colors.card }
    ]}>
      {/* Main Variants Section */}
      <Text style={[FONTS.fontMedium, styles.sectionTitle, { color: colors.primary }]}>
        Available Sizes
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.variantsContainer}>
          {variants.map((variant) => {
            const isSelected = selectedVariant?.variant_id === variant.variant_id;
            return (
              <TouchableOpacity
                key={variant.variant_id}
                onPress={() => handleVariantSelect(variant)}
                style={[
                  styles.variantItem,
                  isSelected && styles.selectedItem,
                  { borderColor: isSelected ? COLORS.primary : colors.border }
                ]}
              >
                <Text style={[
                  FONTS.fontMedium,
                  styles.variantValue,
                  { color: isSelected ? COLORS.primary : colors.text }
                ]}>
                  {variant.variant_value}
                </Text>
                {variant.stock_quantity <= 0 && (
                  <Text style={styles.outOfStock}>Out of Stock</Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Sub-variants Section */}
      {selectedVariant && selectedVariant.sub_variants.length > 0 && (
        <>
          <Text style={[
            FONTS.fontMedium,
            styles.sectionTitle,
            { color: colors.primary, marginTop: 15 }
          ]}>
            Select Options
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.variantsContainer}>
              {selectedVariant.sub_variants.map((subVariant) => {
                const isSelected = selectedSubVariant?.sub_variant_id === subVariant.sub_variant_id;
                return (
                  <TouchableOpacity
                    key={subVariant.sub_variant_id}
                    onPress={() => handleSubVariantSelect(subVariant)}
                    style={[
                      styles.subVariantItem,
                      isSelected && styles.selectedItem,
                      { borderColor: isSelected ? COLORS.primary : colors.border }
                    ]}
                  >
                    <Text style={[
                      FONTS.fontMedium,
                      styles.variantValue,
                      { color: isSelected ? COLORS.primary : colors.text }
                    ]}>
                      {subVariant.sub_variant_value}
                    </Text>
                    <View style={styles.priceContainer}>
                      <Text style={[
                        FONTS.fontMedium,
                        styles.price,
                        { color: colors.text }
                      ]}>
                        ₹{subVariant.sub_variant_discount}
                      </Text>
                      {subVariant.sub_variant_price > 0 && (
                        <Text style={[
                          FONTS.fontRegular,
                          styles.Price,
                          { color: colors.text }
                        ]}>
                          ₹{subVariant.sub_variant_price}
                        </Text>
                      )}
                    </View>
                    {subVariant.stock_quantity <= 0 && (
                      <Text style={styles.outOfStock}>Out of Stock</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 15,
    marginVertical: 10,
  },
  sectionTitle: {
    fontSize: 16,
    marginBottom: 10,
  },
  variantsContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  variantItem: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    minWidth: 80,
    alignItems: 'center',
  },
  subVariantItem: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    minWidth: 100,
    alignItems: 'center',
  },
  selectedItem: {
    borderWidth: 2,
  },
  variantValue: {
    fontSize: 14,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  price: {
    fontSize: 14,
  },
  Price: {
    fontSize: 12,
    textDecorationLine: 'line-through',
    opacity: 0.7,
  },
  outOfStock: {
    color: COLORS.danger,
    fontSize: 12,
    marginTop: 4,
  },
});

export default ProductSubVariantSelector;