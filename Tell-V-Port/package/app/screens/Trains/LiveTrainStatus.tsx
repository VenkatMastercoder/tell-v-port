import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, SafeAreaView } from 'react-native';
import { useTheme } from '@react-navigation/native';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/RootStackParamList';
import Header from '../../layout/Header';
import { COLORS, FONTS } from '../../constants/theme';
import { API_URL } from '../../config';

interface StationData {
  stationCode: string;
  stationName: string;
  arrivalTime: string;
  departureTime: string;
  haltTime: string;
  distance: string;
  actual_arrival_time: string;
  actual_departure_time: string;
}

interface TrainStatusData {
  time_of_availability: string;
  current_station: string;
  terminated: boolean;
  train_status_message: string;
  stations: StationData[];
}

type LiveTrainStatusScreenProps = StackScreenProps<RootStackParamList, 'LiveTrainStatus'>;

const LiveTrainStatus = ({ navigation }: LiveTrainStatusScreenProps) => {
  const theme = useTheme();
  const { colors } = theme;
  const [trainNumber, setTrainNumber] = useState('');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedDay, setSelectedDay] = useState(new Date().getDate());
  const [trainStatus, setTrainStatus] = useState<TrainStatusData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Sample data for demonstration
  const fallbackData: TrainStatusData = {
    time_of_availability: "a few seconds ago",
    current_station: "MAO",
    terminated: true,
    train_status_message: "Train has reached destination.",
    stations: [
      {
        stationCode: "CSMT",
        stationName: "C Shivaji Mah T",
        arrivalTime: "--",
        departureTime: "05:10",
        haltTime: "--",
        distance: "0",
        actual_arrival_time: "--",
        actual_departure_time: "05:10",
      },
      {
        stationCode: "DR",
        stationName: "Dadar",
        arrivalTime: "05:18",
        departureTime: "05:20",
        haltTime: "02:00",
        distance: "9",
        actual_arrival_time: "05:18",
        actual_departure_time: "05:20",
      },
      {
        stationCode: "MAO",
        stationName: "Madgaon",
        arrivalTime: "14:30",
        departureTime: "--",
        haltTime: "--",
        distance: "765",
        actual_arrival_time: "14:30",
        actual_departure_time: "--",
      },
    ],
  };

  const fetchTrainStatus = async () => {
    if (!trainNumber.trim()) return;
    
    setIsLoading(true);
    try {
      // Format date as YYYY-MM-DD
      const formattedDate = date.toISOString().split('T')[0];
      
      const response = await fetch(
        `${API_URL}/v1/app/train/train-live-status?train_number=${trainNumber}&date=${formattedDate}`
      );
      
      const data = await response.json();
      if (data?.body) {
        setTrainStatus(data.body);
      } else {
        // Use fallback data for demonstration
        setTrainStatus(fallbackData);
      }
    } catch (err) {
      console.error("API Error:", err);
      // Use fallback data for demonstration
      setTrainStatus(fallbackData);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDateForDisplay = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Get array of months
  const getMonths = () => {
    return [
      'January', 'February', 'March', 'April', 'May', 'June', 
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
  };

  // Get number of days in a month
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  // Generate array of days for the selected month
  const getDays = () => {
    const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);
    return Array.from({ length: daysInMonth }, (_, i) => i + 1);
  };

  // Generate array of years (current year and 1 year forward)
  const getYears = () => {
    const currentYear = new Date().getFullYear();
    return [currentYear, currentYear + 1];
  };

  // Handle date selection from custom picker
  const handleDateSelection = () => {
    const newDate = new Date(selectedYear, selectedMonth, selectedDay);
    setDate(newDate);
    setShowDatePicker(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Live Train Status"
        leftIcon="back"
        titleLeft
      />

      {/* Custom Date Picker Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={showDatePicker}
        onRequestClose={() => setShowDatePicker(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.datePickerContent}>
            <Text style={styles.datePickerTitle}>Select Date</Text>
            
            <View style={styles.datePickerSection}>
              <Text style={styles.datePickerLabel}>Month</Text>
              <ScrollView style={styles.datePickerScroll}>
                {getMonths().map((month, index) => (
                  <TouchableOpacity
                    key={month}
                    style={[
                      styles.datePickerItem,
                      selectedMonth === index ? styles.datePickerItemSelected : {}
                    ]}
                    onPress={() => setSelectedMonth(index)}
                  >
                    <Text style={[
                      styles.datePickerItemText,
                      selectedMonth === index ? styles.datePickerItemTextSelected : {}
                    ]}>
                      {month}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
            
            <View style={styles.datePickerSection}>
              <Text style={styles.datePickerLabel}>Day</Text>
              <ScrollView style={styles.datePickerScroll} horizontal>
                {getDays().map((day) => (
                  <TouchableOpacity
                    key={day}
                    style={[
                      styles.datePickerDayItem,
                      selectedDay === day ? styles.datePickerItemSelected : {}
                    ]}
                    onPress={() => setSelectedDay(day)}
                  >
                    <Text style={[
                      styles.datePickerItemText,
                      selectedDay === day ? styles.datePickerItemTextSelected : {}
                    ]}>
                      {day}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
            
            <View style={styles.datePickerSection}>
              <Text style={styles.datePickerLabel}>Year</Text>
              <ScrollView style={styles.datePickerScroll}>
                {getYears().map((year) => (
                  <TouchableOpacity
                    key={year}
                    style={[
                      styles.datePickerItem,
                      selectedYear === year ? styles.datePickerItemSelected : {}
                    ]}
                    onPress={() => setSelectedYear(year)}
                  >
                    <Text style={[
                      styles.datePickerItemText,
                      selectedYear === year ? styles.datePickerItemTextSelected : {}
                    ]}>
                      {year}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
            
            <View style={styles.datePickerButtons}>
              <TouchableOpacity 
                style={[styles.datePickerButton, styles.datePickerCancelButton]}
                onPress={() => setShowDatePicker(false)}
              >
                <Text style={styles.datePickerButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.datePickerButton, styles.datePickerConfirmButton]}
                onPress={handleDateSelection}
              >
                <Text style={styles.datePickerButtonText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </Modal>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.input}
            placeholder="Enter Train Number"
            value={trainNumber}
            onChangeText={setTrainNumber}
            keyboardType="numeric"
          />
          
          <TouchableOpacity 
            style={styles.dateInput}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={styles.dateText}>
              {formatDateForDisplay(date)}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.searchButton}
            onPress={fetchTrainStatus}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading ? 'Searching...' : 'Search'}
            </Text>
          </TouchableOpacity>
        </View>

        {trainStatus ? (
          <View style={styles.resultContainer}>
            <Text style={styles.statusMessage}>
              {trainStatus.train_status_message}
            </Text>
            
            <View style={styles.statusInfo}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Current Station:</Text>
                <Text style={styles.infoValue}>{trainStatus.current_station}</Text>
              </View>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Status:</Text>
                <Text style={styles.infoValue}>
                  {trainStatus.terminated ? "Terminated at destination" : "Running"}
                </Text>
              </View>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Updated:</Text>
                <Text style={styles.infoValue}>{trainStatus.time_of_availability}</Text>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Station Details</Text>
            
            <View style={styles.tableHeader}>
              <Text style={[styles.headerCell, { flex: 2 }]}>Station</Text>
              <Text style={styles.headerCell}>Arrival</Text>
              <Text style={styles.headerCell}>Departure</Text>
              <Text style={styles.headerCell}>Halt</Text>
              <Text style={styles.headerCell}>Dist (KM)</Text>
            </View>
            
            {trainStatus.stations.map((station, index) => (
              <View 
                key={station.stationCode}
                style={[
                  styles.tableRow,
                  index % 2 === 0 ? styles.evenRow : styles.oddRow
                ]}
              >
                <Text style={[styles.cell, { flex: 2 }]}>
                  {station.stationName} ({station.stationCode})
                </Text>
                <Text style={styles.cell}>{station.actual_arrival_time}</Text>
                <Text style={styles.cell}>{station.actual_departure_time}</Text>
                <Text style={styles.cell}>{station.haltTime}</Text>
                <Text style={styles.cell}>{station.distance}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              Enter a train number and date to fetch live status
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
  dateInput: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  dateText: {
    fontSize: 16,
    color: COLORS.dark,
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
  statusMessage: {
    ...FONTS.h5,
    color: COLORS.primary,
    marginBottom: 16,
  },
  statusInfo: {
    marginBottom: 24,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  infoLabel: {
    ...FONTS.fontSm,
    fontWeight: '600',
    width: 120,
    color: COLORS.gray,
  },
  infoValue: {
    ...FONTS.fontSm,
    color: COLORS.dark,
    flex: 1,
  },
  sectionTitle: {
    ...FONTS.h5,
    color: COLORS.dark,
    marginBottom: 12,
  },
  tableHeader: {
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
    flex: 1,
    textAlign: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray,
  },
  evenRow: {
    backgroundColor: COLORS.white,
  },
  oddRow: {
    backgroundColor: COLORS.light,
  },
  cell: {
    ...FONTS.fontXs,
    color: COLORS.dark,
    flex: 1,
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
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  datePickerContent: {
    width: '80%',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 20,
    maxHeight: '80%',
  },
  datePickerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: COLORS.primary,
  },
  datePickerSection: {
    marginBottom: 20,
  },
  datePickerLabel: {
    fontSize: 14,
    marginBottom: 8,
    color: COLORS.gray,
  },
  datePickerScroll: {
    maxHeight: 150,
  },
  datePickerItem: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.light,
  },
  datePickerDayItem: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    marginRight: 5,
    borderWidth: 1,
    borderColor: COLORS.light,
    borderRadius: 5,
  },
  datePickerItemSelected: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  datePickerItemText: {
    fontSize: 16,
    color: COLORS.dark,
  },
  datePickerItemTextSelected: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  datePickerButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  datePickerButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    width: '48%',
    alignItems: 'center',
  },
  datePickerCancelButton: {
    backgroundColor: COLORS.gray,
  },
  datePickerConfirmButton: {
    backgroundColor: COLORS.primary,
  },
  datePickerButtonText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 16,
  },
});

export default LiveTrainStatus; 