import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '@react-navigation/native';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/RootStackParamList';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import { Ticket, Train, Navigation } from 'lucide-react-native';

type TrainsScreenProps = StackScreenProps<RootStackParamList, 'Trains'>;

const Trains = ({ navigation }: TrainsScreenProps) => {
  const theme = useTheme();
  const { colors } = theme;
  
  const handlePnrStatus = () => {
    navigation.navigate('PnrStatus');
  };

  const handleTrainInfo = () => {
    navigation.navigate('TrainInfo');
  };

  const handleLiveStatus = () => {
    navigation.navigate('LiveTrainStatus');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Trains"
        leftIcon="back"
        titleLeft
      />
      
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <Text style={styles.title}>Train Services</Text>
          <Text style={styles.subtitle}>
            Access real-time information about trains, PNR status, and schedules
          </Text>
          
          <View style={styles.optionsContainer}>
            <TouchableOpacity 
              style={styles.option}
              onPress={handlePnrStatus}
            >
              <View style={styles.iconContainer}>
                <Ticket color={COLORS.primary} size={24} />
              </View>
              <Text style={styles.optionTitle}>PNR Status</Text>
              <Text style={styles.optionDescription}>
                Check your PNR status and journey details
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.option}
              onPress={handleTrainInfo}
            >
              <View style={styles.iconContainer}>
                <Train color={COLORS.primary} size={24} />
              </View>
              <Text style={styles.optionTitle}>Train Info</Text>
              <Text style={styles.optionDescription}>
                View train schedule and route information
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.option}
              onPress={handleLiveStatus}
            >
              <View style={styles.iconContainer}>
                <Navigation color={COLORS.primary} size={24} />
              </View>
              <Text style={styles.optionTitle}>Live Train Status</Text>
              <Text style={styles.optionDescription}>
                Track trains in real-time with current location
              </Text>
            </TouchableOpacity>
          </View>
        </View>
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
  content: {
    flex: 1,
  },
  title: {
    ...FONTS.h4,
    color: COLORS.dark,
    marginBottom: 8,
  },
  subtitle: {
    ...FONTS.fontSm,
    color: COLORS.gray,
    marginBottom: 24,
  },
  optionsContainer: {
    gap: 16,
  },
  option: {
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
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  icon: {
    width: 24,
    height: 24,
    tintColor: COLORS.primary,
  },
  optionTitle: {
    ...FONTS.h5,
    color: COLORS.dark,
    marginBottom: 4,
  },
  optionDescription: {
    ...FONTS.fontSm,
    color: COLORS.gray,
  },
});

export default Trains; 