import React, { useEffect, useState } from "react";
import { View, ScrollView, StyleSheet, TouchableOpacity, Image } from "react-native";
import { useTheme } from "@react-navigation/native";
import { StackScreenProps } from "@react-navigation/stack";
import { Feather } from "@expo/vector-icons";
import { Text } from "react-native";
import Header from "../../layout/Header";
import { GlobalStyleSheet } from "../../constants/StyleSheet";
import { COLORS, FONTS, SIZES } from "../../constants/theme";
import useWishListStore from "../../store/useWishList";
import { RootStackParamList } from "../../navigation/RootStackParamList";
import { useCheckNetwork } from "../../hooks/useCheckNetwork";
import * as Network from "expo-network";

// Icons import
import {
  Train,
  Clock,
  Ticket,
  UsersRound,
  Coffee,
  ParkingSquare,
  LogIn,
  LogOut,
  Bath
} from "lucide-react-native";

type WishlistScreenProps = StackScreenProps<RootStackParamList, "Amenities">;

const Amenities = ({ navigation }: WishlistScreenProps) => {
  const theme = useTheme();
  const { colors } = theme;
  const wishList = useWishListStore((state) => state.wishList);

  const [showAlert, setShowAlert] = useState(false);
  const [isConnected, setIsConnected] = useState(null);
  const [refershNet, setRefershNet] = useState(false);
  const checkNetworkConnection = useCheckNetwork();

  const amenitiesItems = [
    {
      id: 1,
      label: "TRAINS",
      icon: <Train color="#2F2F8F" size={32} />,
      screen: "Trains",
    },
    {
      id: 2,
      label: "PLATFORM",
      icon: <Train color="#2F2F8F" size={32} />,
      screen: "Platform",
    },
    {
      id: 3,
      label: "CLOAK ROOM",
      icon: <Clock color="#2F2F8F" size={32} />,
      screen: "CloakRoom",
    },
    {
      id: 4,
      label: "COUNTER",
      icon: <Ticket color="#2F2F8F" size={32} />,
      screen: "Counter",
    },
    {
      id: 5,
      label: "RESTROOM",
      icon: <Bath color="#2F2F8F" size={32} />,
      screen: "Restroom",
    },
    {
      id: 6,
      label: "FOOD COURT",
      icon: <Coffee color="#2F2F8F" size={32} />,
      screen: "FoodCourt",
    },
    {
      id: 7,
      label: "PARKING",
      icon: <ParkingSquare color="#2F2F8F" size={32} />,
      screen: "Parking",
    },
    {
      id: 8,
      label: "STATION ENTRY",
      icon: <LogIn color="#2F2F8F" size={32} />,
      screen: "StationEntry",
    },
    {
      id: 9,
      label: "STATION EXIT",
      icon: <LogOut color="#2F2F8F" size={32} />,
      screen: "StationExit",
    },
  ];

  useEffect(() => {
    const checkConnection = async () => {
      try {
        const networkState: any = await Network.getNetworkStateAsync();
        setIsConnected(networkState.isConnected);
        if (networkState.isInternetReachable === false) {
          setShowAlert(true);
        }
        else {
          setShowAlert(false);
        }
      } catch (error) {
        console.error("Error checking network status:", error);
        setShowAlert(true);
      }
    };
    checkConnection();
  }, [refershNet]);

  const navigateToAmenity = async (screenName: string) => {
    if (!(await checkNetworkConnection())) return;
    
    switch(screenName) {
      case "Trains":
        navigation.navigate("Trains");
        break;
      case "Platform":
        navigation.navigate("Platform");
        break;
      case "CloakRoom":
        navigation.navigate("CloakRoom");
        break;
      case "Counter":
        navigation.navigate("Counter");
        break;
      case "Restroom":
        navigation.navigate("Restroom");
        break;
      case "FoodCourt":
        navigation.navigate("FoodCourt");
        break;
      case "Parking":
        navigation.navigate("Parking");
        break;
      case "StationEntry":
        navigation.navigate("StationEntry");
        break;
      case "StationExit":
        navigation.navigate("StationExit");
        break;
      default:
        navigation.navigate("Home");
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Station Amenities"
        leftIcon={"back"}
        titleLeft
      />
      
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.cardsContainer}>
          {amenitiesItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.card}
              onPress={() => navigateToAmenity(item.screen)}
              activeOpacity={0.8}
            >
              <View style={styles.iconContainer}>
                {item.icon}
              </View>
              <Text style={styles.cardLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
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
    padding: 15,
  },
  cardsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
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
    height: 70,
    width: 70,
    borderRadius: 35,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  cardLabel: {
    ...FONTS.fontSm,
    fontWeight: '600',
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    ...FONTS.h5,
    marginBottom: 8,
  },
  emptyText: {
    ...FONTS.fontSm,
    textAlign: "center",
    paddingHorizontal: 40,
    marginBottom: 30,
  },
});

export default Amenities;
