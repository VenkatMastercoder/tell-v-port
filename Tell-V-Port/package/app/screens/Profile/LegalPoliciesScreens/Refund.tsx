// RefundScreen.tsx
import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { useTheme } from "@react-navigation/native";
import Header from "../../../layout/Header";
import { COLORS, FONTS } from "../../../constants/theme";
import { StackScreenProps } from "@react-navigation/stack";
import { RootStackParamList } from "../../../navigation/RootStackParamList";

type RefundScreenProps = StackScreenProps<RootStackParamList, "Refund">;

const RefundScreen = ({}: RefundScreenProps) => {
  const theme = useTheme();
  const { colors } = theme;

  return (
    <>
      <Header title="Returns and Refund Policy" leftIcon="back" titleRight />
      <ScrollView style={styles.container}>
        <View style={styles.content}>
          <Text style={[styles.paragraph, { color: COLORS.primary }]}>
            Last updated: March 3, 2025
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            StreetMall Commerce is committed to providing the best shopping experience.
            If you are not satisfied with your purchase, our Refund and Return
            Policy ensures a hassle-free process.
          </Text>

          <Text style={[styles.heading, { color: COLORS.primary }]}>
            1. Eligibility for Returns and Refunds
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            You may request a return or refund under the following conditions:
            {"\n\n"}• The item is defective, damaged, or incorrect{"\n"}• The
            item is unused, in its original packaging, and with all tags
            attached{"\n"}• The request is made within 2-3 days from the
            delivery date{"\n\n"}
            Digital products, subscriptions, and perishable items are not
            eligible for return or refund unless stated otherwise.
          </Text>

          <Text style={[styles.heading, { color: COLORS.primary }]}>
            2. How to Request a Return or Refund
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            To initiate a return or refund:{"\n\n"}• Contact Us: Submit a
            request via our app through email us at
            support@streetmallcommerce.com with your order details and reason
            for return{"\n"}• Approval & Instructions: If eligible, we will
            provide instructions on how to return the item{"\n"}• Return
            Shipping: Customers may be responsible for return shipping costs
            unless the return is due to an error on our part{"\n"}• Inspection &
            Processing: Once we receive the item, we will inspect it and process
            the refund within 2-7 business days
          </Text>

          <Text style={[styles.heading, { color: COLORS.primary }]}>
            3. Refund Methods
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            Refunds will be issued to the original payment method used for the
            purchase. Processing times may vary based on the payment provider.
          </Text>

          <Text style={[styles.heading, { color: COLORS.primary }]}>
            4. Non-Returnable Items
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            Certain items are not eligible for return or refund, including but
            not limited to:{"\n\n"}• Digital products and subscriptions{"\n"}•
            Gift cards and promotional items{"\n"}• Items which has no return or
            money back guarantee enabled{"\n"}• Products damaged due to misuse
            or negligence
          </Text>

          <Text style={[styles.heading, { color: COLORS.primary }]}>
            5. Cancellations
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            Orders can only be canceled before they are shipped. Once shipped,
            the return policy applies. Cancellation refunds follow the same
            refund processing timeline.
          </Text>

          <Text style={[styles.heading, { color: COLORS.primary }]}>
            6. Late or Missing Refunds
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            If you have not received your refund within the expected timeframe:
            {"\n\n"}• Check your bank account or payment provider{"\n"}• Contact
            your bank, as processing times may vary{"\n"}• If the issue
            persists, contact us at support@streetmallcommerce.com
          </Text>

          <Text style={[styles.heading, { color: COLORS.primary }]}>
            7. Changes to This Policy
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            We may update this Refund and Return Policy periodically. Any
            changes will be posted with the updated date.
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

export default RefundScreen;
