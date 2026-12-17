import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Alert,
} from "react-native";
import Header from "../../layout/Header";
import { MaterialIcons } from "@expo/vector-icons";
import { useTheme } from "@react-navigation/native";
import { COLORS, FONTS } from "../../constants/theme";

const SupportScreen: React.FC = () => {
  const theme = useTheme();
  const { colors }: { colors: any } = theme;

  const handleEmailPress = () => {
    const email = "support@streetmallcommerce.com";
    const subject = "Support Inquiry";
    const body = "Please provide the details of your inquiry here.";
    const url = `mailto:${email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    Linking.openURL(url).catch(() =>
      Alert.alert("Error", "Failed to open email client. Please try again.")
    );
  };

  const handleCallPress = () => {
    const phoneNumber = "tel:+919944170099";

    Linking.openURL(phoneNumber).catch(() =>
      Alert.alert("Error", "Failed to initiate a call. Please try again.")
    );
  };

  return (
    <>
      <Header title="Support" leftIcon="back" titleRight />
      <View style={styles.container}>
        <View style={styles.supportItem}>
          <View style={styles.textContainer}>
            <Text
              style={[
                FONTS.fontSemiBold,
                { fontSize: 20, color: colors.title },
              ]}>
              Email Support
            </Text>
            <Text style={[FONTS.fontSemiBold, { color: COLORS.gray }]}>
              Response within 24 Hrs
            </Text>
          </View>
          <TouchableOpacity onPress={handleEmailPress}>
            <MaterialIcons name="email" size={24} color="black" />
          </TouchableOpacity>
        </View>

        <View style={styles.divider} />

        <View style={styles.supportItem}>
          <View style={styles.textContainer}>
            <Text
              style={[
                FONTS.fontSemiBold,
                { fontSize: 20, color: colors.title },
              ]}>
              Call Support
            </Text>
            <Text style={[FONTS.fontSemiBold, { color: COLORS.gray }]}>
              09:00 am to 06:00 pm (Mon-Sat)
            </Text>
          </View>
          <TouchableOpacity onPress={handleCallPress}>
            <MaterialIcons name="phone" size={24} color="black" />
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  header: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  supportItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "gray",
  },
  divider: {
    height: 1,
    backgroundColor: "#ddd",
    marginVertical: 10,
  },
});

export default SupportScreen;
