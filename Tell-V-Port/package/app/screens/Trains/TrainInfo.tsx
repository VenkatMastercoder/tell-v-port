import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { useTheme } from '@react-navigation/native';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/RootStackParamList';
import Header from '../../layout/Header';
import { COLORS, FONTS } from '../../constants/theme';
import { API_URL } from '../../config';

interface StationInfo {
  station_code: string;
  station_name: string;
  arrival: string;
  departure: string;
  halt: string;
  distance: string;
  day: number;
  platform: string;
}

interface TrainData {
  train_number: string;
  train_name: string;
  from_station_code: string;
  from_station_name: string;
  to_station_code: string;
  to_station_name: string;
  class_available: string[];
  schedule: StationInfo[];
}

type TrainInfoScreenProps = StackScreenProps<RootStackParamList, 'TrainInfo'>;

const TrainInfo = ({ navigation }: TrainInfoScreenProps) => {
  const theme = useTheme();
  const { colors } = theme;
  const [trainNumber, setTrainNumber] = useState('');
  const [trainData, setTrainData] = useState<TrainData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Sample data for demonstration
  const fallbackData: TrainData = {
    train_number: "12302",
    train_name: "HOWRAH RAJDHANI",
    from_station_code: "NDLS",
    from_station_name: "NEW DELHI",
    to_station_code: "HWH",
    to_station_name: "HOWRAH JN",
    class_available: ["1A", "2A", "3A", "EC"],
    schedule: [
      {
        station_code: "NDLS",
        station_name: "NEW DELHI",
        arrival: "--",
        departure: "16:55",
        halt: "--",
        distance: "0",
        day: 1,
        platform: "1"
      },
      {
        station_code: "CNB",
        station_name: "KANPUR CENTRAL",
        arrival: "21:40",
        departure: "21:50",
        halt: "10 min",
        distance: "435",
        day: 1,
        platform: "3"
      },
      {
        station_code: "ALD",
        station_name: "PRAYAGRAJ JN",
        arrival: "23:30",
        departure: "23:40",
        halt: "10 min",
        distance: "633",
        day: 1,
        platform: "2"
      },
      {
        station_code: "HWH",
        station_name: "HOWRAH JN",
        arrival: "09:55",
        departure: "--",
        halt: "--",
        distance: "1451",
        day: 2,
        platform: "12"
      }
    ]
  };

  const fetchTrainData = async () => {
    if (!trainNumber.trim()) return;
    
    setIsLoading(true);
    try {
      const response = await fetch(
        `${API_URL}/v1/app/train/train-schedule?train_number=${trainNumber}`
      );
      
      const data = await response.json();
      if (data?.body) {
        setTrainData(data.body);
      } else {
        // Use fallback data for demonstration
        setTrainData(fallbackData);
      }
    } catch (err) {
      console.error("API Error:", err);
      // Use fallback data for demonstration
      setTrainData(fallbackData);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (time: string) => {
    return time === "--" ? "--" : time;
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Train Information"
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
            placeholder="Enter Train Number"
            value={trainNumber}
            onChangeText={setTrainNumber}
            keyboardType="numeric"
          />
          
          <TouchableOpacity
            style={styles.searchButton}
            onPress={fetchTrainData}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading ? 'Searching...' : 'Search Train'}
            </Text>
          </TouchableOpacity>
        </View>

        {trainData ? (
          <View style={styles.resultContainer}>
            <View style={styles.trainCard}>
              <Text style={styles.trainName}>
                {trainData.train_name}
              </Text>
              <Text style={styles.trainNumber}>
                {trainData.train_number}
              </Text>
              
              <View style={styles.routeInfo}>
                <View style={styles.stationInfo}>
                  <Text style={styles.stationCode}>
                    {trainData.from_station_code}
                  </Text>
                  <Text style={styles.stationName}>
                    {trainData.from_station_name}
                  </Text>
                </View>
                
                <View style={styles.routeIndicator}>
                  <View style={styles.routeLine} />
                </View>
                
                <View style={styles.stationInfo}>
                  <Text style={styles.stationCode}>
                    {trainData.to_station_code}
                  </Text>
                  <Text style={styles.stationName}>
                    {trainData.to_station_name}
                  </Text>
                </View>
              </View>
              
              <View style={styles.classesContainer}>
                <Text style={styles.classesLabel}>Classes Available:</Text>
                <View style={styles.classesWrapper}>
                  {trainData.class_available.map((cls, index) => (
                    <View key={index} style={styles.classChip}>
                      <Text style={styles.classText}>{cls}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
            
            <Text style={styles.scheduleTitle}>Train Schedule</Text>
            
            <View style={styles.scheduleContainer}>
              <View style={styles.scheduleHeader}>
                <Text style={[styles.headerCell, { flex: 1 }]}>Day</Text>
                <Text style={[styles.headerCell, { flex: 2.5 }]}>Station</Text>
                <Text style={[styles.headerCell, { flex: 1.5 }]}>Arrives</Text>
                <Text style={[styles.headerCell, { flex: 1.5 }]}>Departs</Text>
                <Text style={[styles.headerCell, { flex: 1 }]}>Halt</Text>
                <Text style={[styles.headerCell, { flex: 1 }]}>Dist.</Text>
              </View>
              
              {trainData.schedule.map((station, index) => (
                <View 
                  key={station.station_code}
                  style={[
                    styles.scheduleRow,
                    index % 2 === 0 ? styles.evenRow : styles.oddRow
                  ]}
                >
                  <Text style={[styles.cell, { flex: 1 }]}>{station.day}</Text>
                  <View style={[styles.stationCell, { flex: 2.5 }]}>
                    <Text style={styles.stationCodeSmall}>{station.station_code}</Text>
                    <Text style={styles.stationNameSmall}>{station.station_name}</Text>
                    {station.platform && (
                      <Text style={styles.platformText}>PF: {station.platform}</Text>
                    )}
                  </View>
                  <Text style={[styles.cell, { flex: 1.5 }]}>{formatTime(station.arrival)}</Text>
                  <Text style={[styles.cell, { flex: 1.5 }]}>{formatTime(station.departure)}</Text>
                  <Text style={[styles.cell, { flex: 1 }]}>{station.halt}</Text>
                  <Text style={[styles.cell, { flex: 1 }]}>{station.distance}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              Enter train number to view schedule and route information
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
  trainCard: {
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
  trainName: {
    ...FONTS.h5,
    color: COLORS.dark,
    marginBottom: 4,
  },
  trainNumber: {
    ...FONTS.fontSm,
    color: COLORS.primary,
    marginBottom: 16,
  },
  routeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.light,
  },
  stationInfo: {
    alignItems: 'center',
    width: 100,
  },
  stationCode: {
    ...FONTS.h5,
    color: COLORS.dark,
    marginBottom: 4,
  },
  stationName: {
    ...FONTS.fontXs,
    color: COLORS.gray,
    textAlign: 'center',
  },
  routeIndicator: {
    flex: 1,
    height: 4,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  routeLine: {
    height: 2,
    backgroundColor: COLORS.primary,
    width: '100%',
  },
  classesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  classesLabel: {
    ...FONTS.fontSm,
    color: COLORS.gray,
    marginRight: 12,
  },
  classesWrapper: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  classChip: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  classText: {
    ...FONTS.fontXs,
    color: COLORS.primary,
    fontWeight: '600',
  },
  scheduleTitle: {
    ...FONTS.h5,
    color: COLORS.dark,
    marginTop: 8,
    marginBottom: 12,
  },
  scheduleContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  scheduleHeader: {
    flexDirection: 'row',
    backgroundColor: COLORS.primaryLight,
    padding: 12,
  },
  headerCell: {
    ...FONTS.fontXs,
    fontWeight: '600',
    color: COLORS.primary,
    textAlign: 'center',
  },
  scheduleRow: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.light,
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
    textAlign: 'center',
  },
  stationCell: {
    alignItems: 'center',
  },
  stationCodeSmall: {
    ...FONTS.fontXs,
    fontWeight: '600',
    color: COLORS.dark,
  },
  stationNameSmall: {
    ...FONTS.fontXs,
    color: COLORS.gray,
    marginTop: 2,
    marginBottom: 2,
    fontSize: 10,
  },
  platformText: {
    ...FONTS.fontXs,
    color: COLORS.primary,
    fontSize: 10,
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

export default TrainInfo; 