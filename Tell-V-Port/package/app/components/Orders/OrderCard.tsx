// components/OrderCard.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, FONTS } from '../../constants/theme';
import { formatDate } from '../../utils/dateFormat';
import { Feather } from '@expo/vector-icons';

interface OrderCardProps {
  order: {
    order_id: string;
    status: string;
    fulfillment_status: string;
    total_order_amount: number;
    created_at: string;
  };
  onPress: () => void;
}

const OrderCard = ({ order, onPress }: OrderCardProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED': return COLORS.success;
      case 'PENDING': return COLORS.warning;
      default: return COLORS.secondary;
    }
  };

  return (
    <TouchableOpacity onPress={onPress} style={styles.card}>
      <View style={styles.header}>
        <View style={styles.orderInfo}>
          <Text style={styles.orderId}>Order #{order.order_id}</Text>
          <Text style={[styles.status, { color: getStatusColor(order.status) }]}>
            {order.status}
          </Text>
        </View>
        <Feather name="chevron-right" size={20} color={COLORS.text} />
      </View>

      <View style={styles.details}>
        <View style={styles.row}>
          <Text style={styles.label}>Amount:</Text>
          <Text style={styles.value}>₹{order.total_order_amount}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Order Date:</Text>
          <Text style={styles.value}>{formatDate(order.created_at)}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Fulfillment:</Text>
          <Text style={[
            styles.value,
            { color: order.fulfillment_status === 'PENDING' ? COLORS.warning : COLORS.success }
          ]}>
            {order.fulfillment_status}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  orderInfo: {
    flex: 1,
  },
  orderId: {
    ...FONTS.fontMedium,
    fontSize: 16,
    marginBottom: 4,
  },
  status: {
    ...FONTS.fontRegular,
    fontSize: 14,
  },
  details: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  label: {
    ...FONTS.fontRegular,
    fontSize: 14,
    color: '#666',
  },
  value: {
    ...FONTS.fontMedium,
    fontSize: 14,
  },
});

export default OrderCard;