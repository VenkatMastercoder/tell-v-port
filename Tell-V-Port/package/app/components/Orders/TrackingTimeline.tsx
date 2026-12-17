// components/TrackingTimeline.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, FONTS } from '../../constants/theme';
import { formatShortDate } from '../../utils/dateFormat';
import { OrderTrackingItem } from '../../types/orders/OrdersTypes';

const TrackingTimeline = ({ trackingData }:{trackingData:OrderTrackingItem[]}) => (
 <View style={styles.card}>
   <Text style={styles.sectionTitle}>Track Order</Text>
   <View style={styles.timeline}>
     {trackingData.map((item, index) => (
       <View key={index} style={styles.timelineItem}>
         {/* Status Indicator */}
         <View style={styles.statusIndicator}>
           <View style={[
             styles.dot,
             { backgroundColor: index < 2 ? COLORS.primary : COLORS.gray }
           ]}>
             {index < 2 && <Feather name="check" size={12} color="#fff" />}
           </View>
           {index !== trackingData.length - 1 && (
             <View style={[
               styles.line,
               { backgroundColor: index < 1 ? COLORS.primary : COLORS.gray }
             ]} />
           )}
         </View>

         {/* Status Content */}
         <View style={styles.statusContent}>
           <View style={styles.statusHeader}>
             <Text style={[
               styles.statusTitle,
               { color: index < 2 ? COLORS.primary : '#666' }
             ]}>
               {item.status}
             </Text>
             <Text style={styles.timestamp}>
               {formatShortDate(item.timestamp)}
             </Text>
           </View>
           <Text style={styles.message}>{item.message}</Text>
         </View>
       </View>
     ))}
   </View>
 </View>
);

const styles = StyleSheet.create({
 card: {
   backgroundColor: '#fff',
   borderRadius: 12,
   padding: 15,
   shadowColor: '#000',
   shadowOffset: { width: 0, height: 2 },
   shadowOpacity: 0.1,
   shadowRadius: 4,
   elevation: 3
 },
 sectionTitle: {
   ...FONTS.fontMedium,
   fontSize: 16,
   marginBottom: 20
 },
 timeline: {
   paddingLeft: 8
 },
 timelineItem: {
   flexDirection: 'row',
   minHeight: 70
 },
 statusIndicator: {
   width: 40,
   alignItems: 'center'
 },
 dot: {
   width: 24,
   height: 24,
   borderRadius: 12,
   backgroundColor: COLORS.primary,
   alignItems: 'center',
   justifyContent: 'center',
   zIndex: 1
 },
 line: {
   width: 2,
   flex: 1,
   backgroundColor: COLORS.gray,
   position: 'absolute',
   top: 24,
   bottom: 0,
   left: '50%',
   marginLeft: -1
 },
 statusContent: {
   flex: 1,
   paddingBottom: 20
 },
 statusHeader: {
   flexDirection: 'row',
   justifyContent: 'space-between',
   alignItems: 'center',
   marginBottom: 4
 },
 statusTitle: {
   ...FONTS.fontMedium,
   fontSize: 14
 },
 timestamp: {
   ...FONTS.fontRegular,
   fontSize: 12,
   color: '#666'
 },
 message: {
   ...FONTS.fontRegular,
   fontSize: 13,
   color: '#666'
 }
});

export default TrackingTimeline;