import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { useTheme } from '@react-navigation/native';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/RootStackParamList';
import Header from '../../layout/Header';
import { COLORS, FONTS } from '../../constants/theme';
import { API_URL } from '../../config';

interface PassengerInfo {
  booking_status: string;
  current_status: string;
  passenger_number: number;
}

interface PnrData {
  arrival_date: string;
  arrival_time: string;
  boarding_point: string;
  chart_prepared: boolean;
  class: string;
  departure_date: string;
  departure_time: string;
  destination: string;
  passengers: PassengerInfo[];
  pnr: string;
  source: string;
  train_name: string;
  train_number: string;
}

type PnrStatusScreenProps = StackScreenProps<RootStackParamList, 'PnrStatus'>;

const PnrStatus = ({ navigation }: PnrStatusScreenProps) => {
  const theme = useTheme();
  const { colors } = theme;
  const [pnrNumber, setPnrNumber] = useState('');
  const [pnrData, setPnrData] = useState<PnrData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Sample data for demonstration
  const fallbackData: PnrData = {
    arrival_date: "2023-06-20",
    arrival_time: "11:05",
    boarding_point: "DELHI CANTT - DEC",
    chart_prepared: true,
    class: "SL",
    departure_date: "2023-06-20",
    departure_time: "09:20",
    destination: "JAIPUR - JP",
    passengers: [
      {
        booking_status: "CNF/B2/32/LB",
        current_status: "CNF/B2/32/LB",
        passenger_number: 1
      },
      {
        booking_status: "CNF/B2/33/MB",
        current_status: "CNF/B2/33/MB",
        passenger_number: 2
      }
    ],
    pnr: "1234567890",
    source: "DELHI - DLI",
    train_name: "JP PASSENGER",
    train_number: "54807"
  };

  const fetchPnrData = async () => {
    if (!pnrNumber.trim()) return;
    
    setIsLoading(true);
    try {
      const response = await fetch(
        `${API_URL}/v1/app/train/pnr-status?pnr=${pnrNumber}`
      );
      
      const data = await response.json();
      if (data?.body) {
        setPnrData(data.body);
      } else {
        // Use fallback data for demonstration
        setPnrData(fallbackData);
      }
    } catch (err) {
      console.error("API Error:", err);
      // Use fallback data for demonstration
      setPnrData(fallbackData);
    } finally {
      setIsLoading(false);
    }
  };

  // Format date to display as DD MMM YYYY
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="PNR Status"
        leftIcon="back"
        titleLeft
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.input}
            placeholder="Enter 10-digit PNR Number"
            value={pnrNumber}
            onChangeText={setPnrNumber}
            keyboardType="numeric"
            maxLength={10}
          />
          
          <TouchableOpacity
            style={styles.searchButton}
            onPress={fetchPnrData}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading ? 'Searching...' : 'Check PNR Status'}
            </Text>
          </TouchableOpacity>
        </View>

        {pnrData ? (
          <View style={styles.resultContainer}>
            <View style={styles.journeyCard}>
              <View style={styles.trainInfo}>
                <Text style={styles.trainNumber}>{pnrData.train_number}</Text>
                <Text style={styles.trainName}>{pnrData.train_name}</Text>
              </View>
              
              <View style={styles.journeyInfo}>
                <View style={styles.stationInfo}>
                  <Text style={styles.stationCode}>
                    {pnrData.source.split(' - ')[1]}
                  </Text>
                  <Text style={styles.stationName}>
                    {pnrData.source.split(' - ')[0]}
                  </Text>
                  <Text style={styles.dateTime}>
                    {formatDate(pnrData.departure_date)}
                  </Text>
                  <Text style={styles.timeText}>{pnrData.departure_time}</Text>
                </View>
                
                <View style={styles.journeyDuration}>
                  <View style={styles.durationLine} />
                </View>
                
                <View style={styles.stationInfo}>
                  <Text style={styles.stationCode}>
                    {pnrData.destination.split(' - ')[1]}
                  </Text>
                  <Text style={styles.stationName}>
                    {pnrData.destination.split(' - ')[0]}
                  </Text>
                  <Text style={styles.dateTime}>
                    {formatDate(pnrData.arrival_date)}
                  </Text>
                  <Text style={styles.timeText}>{pnrData.arrival_time}</Text>
                </View>
              </View>
              
              <View style={styles.extraInfo}>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Class</Text>
                  <Text style={styles.infoValue}>{pnrData.class}</Text>
                </View>
                
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Chart Status</Text>
                  <Text style={styles.infoValue}>
                    {pnrData.chart_prepared ? "Prepared" : "Not Prepared"}
                  </Text>
                </View>
                
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Boarding</Text>
                  <Text style={styles.infoValue}>
                    {pnrData.boarding_point.split(' - ')[0]}
                  </Text>
                </View>
              </View>
            </View>
            
            <View style={styles.passengersContainer}>
              <Text style={styles.passengersTitle}>Passenger Status</Text>
              
              <View style={styles.passengerTableHeader}>
                <Text style={[styles.headerCell, { flex: 0.5 }]}>No.</Text>
                <Text style={[styles.headerCell, { flex: 2 }]}>Booking Status</Text>
                <Text style={[styles.headerCell, { flex: 2 }]}>Current Status</Text>
              </View>
              
              {pnrData.passengers.map((passenger) => (
                <View key={passenger.passenger_number} style={styles.passengerRow}>
                  <Text style={[styles.passengerCell, { flex: 0.5 }]}>
                    {passenger.passenger_number}
                  </Text>
                  <Text style={[styles.passengerCell, { flex: 2 }]}>
                    {passenger.booking_status}
                  </Text>
                  <Text 
                    style={[
                      styles.passengerCell, 
                      { 
                        flex: 2,
                        color: passenger.current_status.includes('CNF') 
                          ? COLORS.success 
                          : passenger.current_status.includes('RAC')
                            ? COLORS.warning
                            : COLORS.danger
                      }
                    ]}
                  >
                    {passenger.current_status}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              Enter your 10-digit PNR number to check status
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 16,
  },
  searchContainer: {
    marginBottom: 20,
  },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  searchButton: {
    backgroundColor: COLORS.primary,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 16,
  },
  resultContainer: {
    gap: 16,
  },
  journeyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  trainInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.light,
  },
  trainNumber: {
    ...FONTS.h5,
    color: COLORS.primary,
    marginRight: 8,
  },
  trainName: {
    ...FONTS.fontSm,
    color: COLORS.dark,
  },
  journeyInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  stationInfo: {
    alignItems: 'center',
    width: 120,
  },
  stationCode: {
    ...FONTS.h4,
    color: COLORS.dark,
  },
  stationName: {
    ...FONTS.fontXs,
    color: COLORS.gray,
    marginBottom: 8,
    textAlign: 'center',
  },
  dateTime: {
    ...FONTS.fontXs,
    color: COLORS.primary,
  },
  timeText: {
    ...FONTS.fontSm,
    fontWeight: '600',
    color: COLORS.dark,
  },
  journeyDuration: {
    flex: 1,
    height: 4,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  durationLine: {
    height: 2,
    backgroundColor: COLORS.primary,
    width: '100%',
  },
  extraInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.light,
  },
  infoItem: {
    alignItems: 'center',
  },
  infoLabel: {
    ...FONTS.fontXs,
    color: COLORS.gray,
    marginBottom: 4,
  },
  infoValue: {
    ...FONTS.fontSm,
    fontWeight: '600',
    color: COLORS.dark,
  },
  passengersContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  passengersTitle: {
    ...FONTS.h5,
    color: COLORS.dark,
    marginBottom: 16,
  },
  passengerTableHeader: {
    flexDirection: 'row',
    backgroundColor: COLORS.primaryLight,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    padding: 8,
  },
  headerCell: {
    ...FONTS.fontSm,
    fontWeight: '600',
    color: COLORS.primary,
    textAlign: 'center',
  },
  passengerRow: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.light,
  },
  passengerCell: {
    ...FONTS.fontSm,
    color: COLORS.dark,
    textAlign: 'center',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
  },
  emptyText: {
    ...FONTS.font,
    color: COLORS.gray,
  },
});

export default PnrStatus; 