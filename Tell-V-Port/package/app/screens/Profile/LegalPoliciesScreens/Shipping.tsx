// ShippingScreen.tsx
import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { useTheme } from "@react-navigation/native";
import Header from "../../../layout/Header";
import { COLORS, FONTS } from "../../../constants/theme";
import { StackScreenProps } from "@react-navigation/stack";
import { RootStackParamList } from "../../../navigation/RootStackParamList";

type ShippingScreenProps = StackScreenProps<RootStackParamList, "Shipping">;

const ShippingScreen = ({}: ShippingScreenProps) => {
  const theme = useTheme();
  const { colors } = theme;

  return (
    <>
      <Header title="Shipping Policy" leftIcon="back" titleRight />
      <ScrollView style={styles.container}>
        <View style={styles.content}>
          <Text style={[styles.paragraph, { color: COLORS.primary }]}>
          Last updated: March 3, 2025
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            StreetMall is dedicated to providing fast and reliable shipping
            services. This Shipping Policy outlines delivery times, costs, and
            other shipping-related information.
          </Text>

          <Text style={[styles.heading, { color: COLORS.primary }]}>
            1. Shipping Locations
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            We currently ship to locations within India. International shipping
            is not available now.
          </Text>

          <Text style={[styles.heading, { color: COLORS.primary }]}>
            2. Shipping Times & Processing
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            Orders are processed within 2-7 business days (excluding weekends
            and holidays).{"\n\n"}
            Standard delivery times vary based on location:{"\n"}
            Domestic Shipping: India{"\n\n"}
            Delivery delays may occur due to unforeseen circumstances such as
            weather, customs, or high order volume.
          </Text>

          <Text style={[styles.heading, { color: COLORS.primary }]}>
            3. Shipping Costs
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            Shipping costs depend on the order value, order weight, delivery
            location, and shipping method selected at checkout. Free shipping
            may be available for orders above a certain amount mentioned in the
            application itself.
          </Text>

          <Text style={[styles.heading, { color: COLORS.primary }]}>
            4. Order Tracking
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            Once your order is shipped, a tracking number will be provided via
            email or SMS. You can track your order through our application,
            tracking link will be displayed.
          </Text>

          <Text style={[styles.heading, { color: COLORS.primary }]}>
            5. Failed Delivery & Address Issues
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            Customers must provide accurate shipping information. StreetMall Commerce is
            not responsible for lost or delayed deliveries due to incorrect
            addresses.{"\n\n"}
            If a package is returned due to an incorrect address, additional
            shipping charges may apply.
          </Text>

          <Text style={[styles.heading, { color: COLORS.primary }]}>
            6. Lost or Damaged Shipments
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            If your package is lost or damaged during shipping, please contact
            us at support@streetmallcommerce.com within 2-3 days of the expected
            delivery date.{"\n\n"}
            We will work with the courier to resolve the issue and, if
            necessary, issue a refund or replacement.
          </Text>

          <Text style={[styles.heading, { color: COLORS.primary }]}>
            7. Changes to This Policy
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            We may update this Shipping Policy periodically. Any changes will be
            posted with the updated date.
          </Text>

          <View style={styles.footer}>
            <Text style={[styles.heading, { color: COLORS.primary }]}>
              8. Contact Us
            </Text>
            <Text style={[styles.address, { color: COLORS.text }]}>
              Streetmall Commerce Pvt Ltd{"\n"}
              Perumalpuram,{"\n"}
              Vasanth Nagar, Tirunelveli,{"\n"}
              Tamil Nadu - 627007{"\n"}
              Phone: 9944170099 {"\n"}CIN: U47912TN2024PTC166648{"\n"}
            </Text>
            <Text style={[styles.address, { color: COLORS.dark }]}>
              support@streetmallcommerce.com
            </Text>
            <Text style={[styles.copyright, { color: COLORS.text }]}>
              Copyright © 2025 StreetMall - All Rights Reserved.
            </Text>
          </View>
        </View>
      </ScrollView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  content: {
    padding: 16,
  },
  heading: {
    ...FONTS.fontBold,
    fontSize: 18,
    marginTop: 20,
    marginBottom: 10,
  },
  paragraph: {
    ...FONTS.fontRegular,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 16,
  },
  footer: {
    marginTop: 30,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
  },
  address: {
    ...FONTS.fontMedium,
    fontSize: 14,
    lineHeight: 22,
  },
  copyright: {
    ...FONTS.fontRegular,
    fontSize: 12,
    marginTop: 20,
    textAlign: "center",
    color: "#666",
  },
});

export default ShippingScreen;
