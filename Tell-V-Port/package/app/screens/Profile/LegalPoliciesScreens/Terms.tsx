import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { useTheme } from "@react-navigation/native";
import Header from "../../../layout/Header";
import { COLORS, FONTS } from "../../../constants/theme";
import { StackScreenProps } from "@react-navigation/stack";
import { RootStackParamList } from "../../../navigation/RootStackParamList";

type TermsScreenProps = StackScreenProps<RootStackParamList, "Terms">;

const TermsScreen = ({ navigation }: TermsScreenProps) => {
  const theme = useTheme();
  const { colors } = theme;

  return (
    <>
      <Header title="Terms of Service" leftIcon="back" titleRight />
      <ScrollView style={styles.container}>
        <View style={styles.content}>
          <Text style={[styles.paragraph, { color: COLORS.primary }]}>
          Last updated: March 3, 2025
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            By using StreetMall, you acknowledge that you have read, understood, and agreed to these Terms of Use.
          </Text>

          <Text style={[styles.heading, { color: COLORS.primary }]}>
            1. User Eligibility
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            • You must be at least 18 years old or have parental consent to use
            the App.{"\n"}
            • Users under 13 are not permitted to use the app. Users between 13-17 must have parental consent.{"\n"}
            • You agree to provide accurate and complete information during registration.
          </Text>

          <Text style={[styles.heading, { color: COLORS.primary }]}>
            2. Account and Security
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            • You are responsible for maintaining the confidentiality of your
            account credentials.{"\n"}
            • We are not liable for unauthorized access due to negligence in securing your account.{"\n"}
            • Users can delete their accounts via the "Delete Account" button in the Edit Profile section.
          </Text>

          <Text style={[styles.heading, { color: COLORS.primary }]}>
            3. Purchases and Payments
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            • Currently, we only support Cash on Delivery (COD) orders in the App.{"\n"}
            • Prices and availability of products are subject to change without notice.{"\n"}
            • Refund and return policies for physical goods are available in the relevant section of the App.{"\n"}
            • For in-app purchases made via the Apple App Store, refunds and cancellations must comply with Apple's refund policy. Contact Apple Support for assistance.
          </Text>

          <Text style={[styles.heading, { color: COLORS.primary }]}>
            4. Content and Usage Restrictions
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            • You agree not to use the App for any illegal, fraudulent, or harmful activity.{"\n"}
            • Do not attempt to interfere with the security or integrity of the App.{"\n"}
            • Any content uploaded by users (e.g., reviews) must comply with our content guidelines.
          </Text>

          <Text style={[styles.heading, { color: COLORS.primary }]}>
            5. Intellectual Property
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            • All trademarks, logos, and Company Related content in the App are owned by us or licensed to us.{"\n"}
            • You may not copy, modify, or distribute any content without prior authorization.
          </Text>

          <Text style={[styles.heading, { color: COLORS.primary }]}>
            6. Third-Party Services
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            • The App may include links to third-party websites or services. We are not responsible for their content or practices.{"\n"}
            • Third-party payment gateways may have additional terms that you must agree to before use.
          </Text>

          <Text style={[styles.heading, { color: COLORS.primary }]}>
            7. Termination and Suspension
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            • We reserve the right to suspend or terminate your account for violating these Terms.{"\n"}
            • You may close your account at any time by following the process in the App.
          </Text>

          <Text style={[styles.heading, { color: COLORS.primary }]}>
            8. Limitation of Liability
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
            • We are not responsible for any indirect, incidental, or
            consequential damages arising from the use of the App.{"\n"}
            • Our total liability shall not exceed the amount you paid for services in the last 6 months.
          </Text>

          <Text style={[styles.heading, { color: COLORS.primary }]}>
            9. Changes to the Terms
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
          • We may update these Terms from time to time. Continued use of the App constitutes acceptance of the updated Terms.
          </Text>

          <Text style={[styles.heading, { color: COLORS.primary }]}>
            10. Governing Law
          </Text>
          <Text style={[styles.paragraph, { color: COLORS.text }]}>
          • These Terms shall be governed by the laws of India.{"\n"} 
          • Any disputes shall be resolved through arbitration or in the courts of India.
          </Text>

          <View style={styles.footer}>
            <Text style={[styles.heading, { color: COLORS.primary }]}>
            11. Contact Information</Text>
            <Text style={[styles.address, { color: COLORS.text }]}>For any questions regarding these Terms, please contact us at</Text>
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

export default TermsScreen;
