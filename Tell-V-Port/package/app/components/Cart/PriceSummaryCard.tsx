// components/Cart/PriceSummaryCard.tsx

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS, FONTS } from "../../constants/theme";

interface PriceSummaryCardProps {
  totalItems: number;
  totalMRP: number;
  discount: number;
  finalAmount: number;
  deliveryCharge?: number;
  isFreeDelivery?: boolean;
  colors: any;
  showDelivery?: boolean;
}

export const PriceSummaryCard = ({
  totalItems,
  totalMRP,
  discount,
  finalAmount,
  deliveryCharge = 0,
  isFreeDelivery = true,
  colors,
  showDelivery = false,
}: PriceSummaryCardProps) => {
  return (
    <View style={[styles.card, { backgroundColor: colors.card }]}>
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <Text style={[styles.headerText, { color: colors.title }]}>
            Price Details ({totalItems} {totalItems > 1 ? "items" : "item"})
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={[styles.label, { color: colors.text }]}>Price</Text>
          <Text style={[styles.value, { color: colors.title }]}>
            ₹{totalMRP}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={[styles.label, { color: colors.text }]}>Discount</Text>
          <Text style={[styles.value, { color: COLORS.success }]}>
            - ₹{discount}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={[styles.label, { color: colors.text }]}>
            Final Price
          </Text>
          <Text style={[styles.value, { color: colors.title }]}>
            ₹{totalMRP - discount}
          </Text>
        </View>

        {showDelivery && (
          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.text }]}>
              Delivery Charges
            </Text>
            <Text style={[styles.value, { color: COLORS.success }]}>
              {isFreeDelivery ? "Free" : `₹${deliveryCharge}`}
            </Text>
          </View>
        )}

        <View style={styles.totalRow}>
          <Text style={[styles.totalLabel, { color: colors.title }]}>
            Total Amount
          </Text>
          <Text style={[styles.totalValue, { color: colors.title }]}>
            ₹{finalAmount}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    marginBottom: 10,
  },
  container: {
    padding: 15,
  },
  headerContainer: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.primaryLight,
    paddingBottom: 10,
    marginBottom: 15,
  },
  headerText: {
    ...FONTS.fontMedium,
    fontSize: 16,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  label: {
    ...FONTS.fontRegular,
    fontSize: 14,
  },
  value: {
    ...FONTS.fontMedium,
    fontSize: 14,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: COLORS.primaryLight,
    paddingTop: 12,
    marginTop: 4,
  },
  totalLabel: {
    ...FONTS.fontSemiBold,
    fontSize: 16,
  },
  totalValue: {
    ...FONTS.fontBold,
    fontSize: 16,
  },
});
