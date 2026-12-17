import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTheme } from '@react-navigation/native';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/RootStackParamList';
import Header from '../../layout/Header';
import { COLORS, FONTS } from '../../constants/theme';
import { ArrowRight } from 'lucide-react-native';
import { useStationMapStore } from '../../store/useStationMapStore';

interface FacilityFeature {
  properties: {
    id: string;
    name: string;
    type: string;
    description?: string;
    facilityType: string;
  };
  geometry: {
    type: string;
    coordinates: number[];
  };
}

type CloakRoomScreenProps = StackScreenProps<RootStackParamList, 'CloakRoom'>;

const CloakRoom = ({ navigation }: CloakRoomScreenProps) => {
  const theme = useTheme();
  const { colors } = theme;
  const [facilityData, setFacilityData] = useState<FacilityFeature[]>([]);
  
  const mapData = useStationMapStore((state) => state.mapData);
  const setSelectedDestination = useStationMapStore((state) => state.setSelectedDestination);

  useEffect(() => {
    if (mapData?.features) {
      // Filter cloakrooms from the map data
      setFacilityData(mapData.features.filter((item: any) =>
        item.properties.facilityType === "cloakroom"
      ) as FacilityFeature[]);
    }
  }, [mapData]);

  const handleLocate = (facility: FacilityFeature) => {
    // Log the facility being selected for debugging
    console.log('Selecting facility:', facility.properties.name, facility.properties.facilityType);
    
    // In the map paths, cloakroom might be called "Cloakroom" or "Cloak room"
    // Try to normalize the facility name to match path endpoints
    const facilityName = facility.properties.name;
    
    // Set the selected destination
    setSelectedDestination(facilityName);
    
    // Navigate to home screen where the map is
    navigation.navigate('Home');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Cloak Rooms"
        leftIcon="back"
        titleLeft
      />

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {facilityData.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No cloak rooms available</Text>
          </View>
        ) : (
          <View style={styles.cardsContainer}>
            {facilityData.map((facility) => (
              <View 
                key={facility.properties.id} 
                style={styles.card}
              >
                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}>{facility.properties.name}</Text>
                  <View style={styles.divider} />
                  <Text style={styles.description}>
                    <Text style={styles.bold}>Description: </Text>
                    {facility.properties.description || "No description available"}
                  </Text>
                </View>
                
                <TouchableOpacity
                  style={styles.locateButton}
                  onPress={() => handleLocate(facility)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.locateText}>Locate</Text>
                  <ArrowRight size={16} color={COLORS.primary} />
                </TouchableOpacity>
              </View>
            ))}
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
    padding: 15,
  },
  cardsContainer: {
    gap: 16,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  cardContent: {
    padding: 16,
  },
  cardTitle: {
    ...FONTS.h5,
    color: COLORS.primary,
    marginBottom: 12,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.gray,
    marginBottom: 12,
  },
  description: {
    ...FONTS.fontSm,
    color: COLORS.gray,
  },
  bold: {
    fontWeight: '700',
  },
  locateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: COLORS.primaryLight,
  },
  locateText: {
    ...FONTS.fontSm,
    fontWeight: '600',
    color: COLORS.primary,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    ...FONTS.font,
    color: COLORS.gray,
  },
});

export default CloakRoom; 