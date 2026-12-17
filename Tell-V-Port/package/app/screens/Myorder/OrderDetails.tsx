// components/OrderDetails.tsx
import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Linking } from "react-native";
import { useTheme } from "@react-navigation/native";
import { useOrderDetails, useOrderTracking } from "../../api/orders/orderQuery";
import Header from "../../layout/Header";
import { COLORS, FONTS } from "../../constants/theme";
import { formatDate } from "../../utils/dateFormat";
import { Feather } from "@expo/vector-icons";
import { StackScreenProps } from "@react-navigation/stack";
import { RootStackParamList } from "../../navigation/RootStackParamList";
import { ActivityIndicator } from "react-native";
import TrackingTimeline from "../../components/Orders/TrackingTimeline";
import { RefreshControl } from "react-native";
import ErrorState from "../../components/ErrorState/ErrorState";

type MyorderScreenProps = StackScreenProps<RootStackParamList, "OrderDetails">;

const OrderDetails = ({ route, navigation }: MyorderScreenProps) => {
  const { orderId } = route.params;
  const theme = useTheme();
  const { colors } = theme;
  const { data: orderDetails, isLoading, isError, refetch } = useOrderDetails(orderId);
  const { data: trackingData } = useOrderTracking(orderId);

  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    refetch();
    setRefreshing(false);
  };

  if (isLoading) {
    return (
      <View
        style={{
          display: "flex",
          justifyContent: "center",
          alignContent: "center",
          height: "100%",
        }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ErrorState onRetry={handleRefresh} />
      </View>
    );
  }

  const order = orderDetails?.data;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Order Details" leftIcon="back" />

      <ScrollView contentContainerStyle={styles.content}
       showsVerticalScrollIndicator={false}
       refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        {/* Order Status Card */}
        <View style={styles.card}>
          <View style={styles.header}>
            <View>
              <Text style={styles.orderId}>Order #{order?.order_id}</Text>
              <Text style={styles.date}>
                {formatDate(order?.created_at as string)}
              </Text>
            </View>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor:
                    order?.status === "CONFIRMED"
                      ? COLORS.success + "20"
                      : COLORS.warning + "20",
                },
              ]}>
              <Text
                style={[
                  styles.statusText,
                  {
                    color:
                      order?.status === "CONFIRMED"
                        ? COLORS.success
                        : COLORS.warning,
                  },
                ]}>
                {order?.status}
              </Text>
            </View>
          </View>
          <View style={styles.fulfillmentStatus}>
            <Feather name="package" size={16} color={COLORS.primary} />
            <Text style={styles.fulfillmentText}>
              {order?.fulfillment_status}
            </Text>
          </View>
        </View>

        {/* Products List */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Order Items</Text>
          {order?.products.map((item, index) => (
           <TouchableOpacity key={item.product.product_id} onPress={() => navigation.navigate("ProductsDetails", { product_id: item.product.product_id, product_type: item.product.product_title })}>
            <View style={styles.productItem}>
              <Image source={{ uri: item.product.thumbnail_url }} style={styles.productImage} />
              <View style={styles.productInfo}>
                <Text style={styles.productTitle} numberOfLines={2}>{item.product.product_title}</Text>
                <Text style={styles.quantity}>Quantity: {item.quantity}</Text>
              </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Customer Details */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Customer Details</Text>
          <View style={styles.customerInfo}>
            <View style={styles.infoRow}>
              <Feather name="user" size={16} color={colors.text} />
              <Text style={styles.infoText}>{order?.user.name}</Text>
            </View>
            <View style={styles.infoRow}>
              <Feather name="mail" size={16} color={colors.text} />
              <Text style={styles.infoText}>{order?.user.email}</Text>
            </View>
            <View style={styles.infoRow}>
              <Feather name="phone" size={16} color={colors.text} />
              <Text style={styles.infoText}>{order?.user.mobile_number}</Text>
            </View>
          </View>
        </View>

        {/* Price Summary */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Price Details</Text>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalAmount}>₹{order?.total_order_amount}</Text>
          </View>
        </View>

        {trackingData?.data && (
          <TrackingTimeline trackingData={trackingData.data} />
        )}

        <View style={[styles.card, styles.cancelOrderCard]}>
          <Text style={styles.sectionTitle}>Cancel Order</Text>
          <Text style={styles.cancelOrderDescription}>
            If you would like to cancel your order, please contact our support team via email. We'll process your request as quickly as possible.
          </Text>
          <View style={styles.cancelOrderContent}>
            {/* <View style={styles.emailContainer}>
              <Feather name="mail" size={16} color={COLORS.text} />
              <Text style={styles.emailText}>hellosmcommcerce@gmail.com</Text>
            </View> */}
            <TouchableOpacity
              style={styles.cancelOrderButton}
              onPress={() => Linking.openURL('mailto:hellosmcommcerce@gmail.com')}
            >
              <Feather name="mail" size={16} color={COLORS.white} />
              <Text style={styles.cancelOrderButtonText}>Send Cancellation Email</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 15, gap: 15 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  orderId: {
    ...FONTS.fontMedium,
    fontSize: 16,
  },
  date: {
    ...FONTS.fontRegular,
    fontSize: 13,
    color: "#666",
    marginTop: 4,
  },
  statusBadge: {
    padding: 6,
    borderRadius: 6,
  },
  statusText: {
    ...FONTS.fontMedium,
    fontSize: 12,
  },
  fulfillmentStatus: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    gap: 8,
  },
  fulfillmentText: {
    ...FONTS.fontRegular,
    fontSize: 14,
    color: COLORS.primary,
  },
  sectionTitle: {
    ...FONTS.fontMedium,
    fontSize: 16,
    marginBottom: 12,
  },
  sectionTitleOrder:{
    ...FONTS.fontMedium,
    fontSize: 12,
      color:COLORS.danger,
    marginBottom: 0,
  },
  productItem: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  productImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  productInfo: { flex: 1 },
  productTitle: {
    ...FONTS.fontMedium,
    fontSize: 14,
    marginBottom: 4,
  },
  quantity: {
    ...FONTS.fontRegular,
    fontSize: 13,
    color: "#666",
  },
  customerInfo: { gap: 10 },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  infoText: {
    ...FONTS.fontRegular,
    fontSize: 14,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    ...FONTS.fontRegular,
    fontSize: 14,
  },
  totalAmount: {
    ...FONTS.fontMedium,
    fontSize: 16,
    color: COLORS.primary,
  },
  cancelOrderCard: {
    borderWidth: 1,
    borderColor: COLORS.danger + '20',
  },
  cancelOrderContent: {
    gap: 16,
  },
  cancelOrderDescription: {
    ...FONTS.fontRegular,
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 16,
    lineHeight: 20,
  },
  emailContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.danger + '10',
    padding: 12,
    borderRadius: 8,
  },
  emailText: {
    ...FONTS.fontMedium,
    fontSize: 14,
    color: COLORS.text,
  },
  cancelOrderButton: {
    backgroundColor: COLORS.danger,
    padding: 14,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  cancelOrderButtonText: {
    ...FONTS.fontMedium,
    fontSize: 14,
    color: COLORS.white,
  },
});

export default OrderDetails;
