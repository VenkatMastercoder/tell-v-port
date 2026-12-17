import { useTheme } from "@react-navigation/native";
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import Header from "../../layout/Header";
import { COLORS, SIZES, FONTS } from "../../constants/theme";
import { GlobalStyleSheet } from "../../constants/StyleSheet";
import { IMAGES } from "../../constants/Images";
import { Feather } from "@expo/vector-icons";
import Cardstyle2 from "../../components/Card/Cardstyle2";
import { StackScreenProps } from "@react-navigation/stack";
import { RootStackParamList } from "../../navigation/RootStackParamList";
import { useOrders } from "../../api/orders/orderQuery";
import OrderCard from "../../components/Orders/OrderCard";
import useUserStore from "../../store/useStore";
import { OrderPagination } from "../../components/Orders/OrderPagination";
import { RefreshControl } from "react-native";
import { useCheckNetwork } from "../../hooks/useCheckNetwork";
import ErrorState from "../../components/ErrorState/ErrorState";
import { BackHandler } from 'react-native';

const MyorderData = [
  {
    image: IMAGES.item9,
    title: "Echo Vibe Urban Runners",
    price: "₹179",
    delevery: "FREE Delivery",
    offer: "40% OFF",
    btntitle: "Track Order",
    brand: "Apple",
    trackorder: true,
    status: "ongoing",
  },
  {
    image: IMAGES.item05,
    title: "Polka dot wrap blouse dress",
    price: "₹99",
    discount: "₹118",
    offer: "70% OFF",
    hascolor: true,
    completed: true,
    status: "completed",
  },
  {
    image: IMAGES.item10,
    title: "Swift Glide Sprinter Soles",
    price: "₹199",
    delevery: "FREE Delivery",
    offer: "40% OFF",
    btntitle: "Track Order",
    brand: "OLG",
    EditReview: true,
    completed: true,
    status: "completed",
  },
  {
    image: IMAGES.item11,
    title: "Sky Burst Skyline Burst Shoes",
    price: "₹149",
    delevery: "FREE Delivery",
    offer: "40% OFF",
    btntitle: "Track Order",
    brand: "Sony",
    completed: true,
    status: "completed",
  },
  {
    image: IMAGES.item12,
    title: "Zen Dash Active Flex Shoes",
    price: "₹299",
    delevery: "FREE Delivery",
    offer: "40% OFF",
    btntitle: "Track Order",
    brand: "Deslar",
    trackorder: true,
    status: "ongoing",
  },
  {
    image: IMAGES.item13,
    title: "Nova Stride Street Stompers",
    price: "₹99",
    delevery: "FREE Delivery",
    offer: "40% OFF",
    btntitle: "Track Order",
    brand: "Apple",
    trackorder: true,
    status: "ongoing",
  },
];

type MyorderScreenProps = StackScreenProps<RootStackParamList, "Myorder">;

const Myorder = ({ navigation }: MyorderScreenProps) => {
  const theme = useTheme();
  const { colors }: { colors: any } = theme;
  const user = useUserStore((state) => state.user);
  if (!user) {
    navigation.navigate("SingIn");
  }

  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const backAction = () => {
      // Define your custom navigation logic here
      navigation.navigate('DrawerNavigation', { screen: 'Home' }); // Navigate to the desired page
      return true; // Prevent default back behavior (exit the app)
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );

    return () => backHandler.remove();
  }, [navigation]);

  const {
    data: orders,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useOrders(user?.user_id as string, currentPage, limit);
  
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleRefresh = async () => {
    const checkNetworkConnection = useCheckNetwork();
    if (!(await checkNetworkConnection())) {
      return;
    }
    setIsRefreshing(true);
    refetch().finally(() => setIsRefreshing(false));
  };

  const isOrderLoading = isLoading || isFetching;

  if (isOrderLoading) {
    return (
      <View
        style={{
          display: "flex",
          justifyContent: "center",
          alignContent: "center",
          height: "100%",
        }}
      >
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

  if (!orders?.data?.length) {
    return (
      <View style={{ backgroundColor: colors.background, flex: 1 }}>
        <Header title="My Order" leftIcon="back" titleRight goBackHome />
        <View style={[GlobalStyleSheet.container, styles.emptyContainer]}>
          <View style={styles.emptyIconContainer}>
            <Feather color={COLORS.primary} size={24} name="shopping-bag" />
          </View>
          <Text style={styles.emptyTitle}>No Orders Found</Text>
          <Text style={styles.emptyText}>
            Your order history will appear here.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={{ backgroundColor: colors.background, flex: 1 }}>
      <Header title="My Order" leftIcon="back" titleRight goBackHome />
      {/* <View
        style={[
          {
            padding: 0,
            //paddingHorizontal:15,
            backgroundColor: theme.dark ? "rgba(255,255,255,.1)" : colors.card,
            shadowColor: "#000",
            shadowOffset: {
              width: 0,
              height: 4,
            },
            shadowOpacity: 0.35,
            shadowRadius: 6.27,
            elevation: 5,
            height: 40,
            width: "100%",
          },
        ]}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}>
          <TouchableOpacity
            onPress={() => filterData("all")}
            style={{
              width: "20%",
              justifyContent: "center",
              alignItems: "center",
            }}>
            <Text
              style={[
                FONTS.fontMedium,
                {
                  fontSize: 15,
                  color: activeFilter === "all" ? COLORS.primary : colors.title,
                },
              ]}>
              All
            </Text>
          </TouchableOpacity>
          <View
            style={{
              width: 1,
              height: 40,
              backgroundColor: COLORS.primaryLight,
            }}
          />
          <TouchableOpacity
            onPress={() => filterData("ongoing")}
            activeOpacity={0.5}
            style={styles.TopbarCenterLine}>
            <Image
              style={{
                height: 16,
                width: 16,
                resizeMode: "contain",
                tintColor:
                  activeFilter === "ongoing" ? COLORS.primary : colors.title,
              }}
              source={IMAGES.deliverytruck2}
            />
            <Text
              style={[
                FONTS.fontMedium,
                {
                  fontSize: 15,
                  color:
                    activeFilter === "ongoing" ? COLORS.primary : colors.title,
                },
              ]}>
              Ongoing
            </Text>
          </TouchableOpacity>
          <View
            style={{
              width: 1,
              height: 40,
              backgroundColor: COLORS.primaryLight,
            }}
          />
          <TouchableOpacity
            onPress={() => filterData("completed")}
            activeOpacity={0.5}
            style={styles.TopbarCenterLine}>
            <Image
              style={{
                height: 16,
                width: 16,
                resizeMode: "contain",
                tintColor:
                  activeFilter === "completed" ? COLORS.primary : colors.title,
              }}
              source={IMAGES.savecheck}
            />
            <Text
              style={[
                FONTS.fontMedium,
                {
                  fontSize: 15,
                  color:
                    activeFilter === "completed"
                      ? COLORS.primary
                      : colors.title,
                },
              ]}>
              Completed
            </Text>
          </TouchableOpacity>
        </View>
      </View> */}
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: orders?.data?.length === 0 ? "center" : "flex-start",
        }}
      >
        <View style={[GlobalStyleSheet.container, { paddingTop: 15 }]}>
          <View style={{ marginHorizontal: -15 }}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View>
                {orders?.data?.map((order) => (
                  <View key={order.order_id} style={{ paddingHorizontal: 15 }}>
                    <OrderCard
                      order={order}
                      onPress={async () => {
                        const checkNetworkConnection = useCheckNetwork();
                        if (!(await checkNetworkConnection())) {
                          return;
                        }
                        navigation.navigate("OrderDetails", {
                          orderId: order.order_id,
                        });
                      }}
                    />
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
        {/* Orders list */}
        {orders?.meta?.pagination?.total_pages > 1 && (
          <OrderPagination
            currentPage={orders.meta.pagination.current_page}
            totalPages={orders.meta.pagination.total_pages}
            onPageChange={handlePageChange}
          />
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  TopbarCenterLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    width: "40%",
    justifyContent: "center",
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  emptyIconContainer: {
    height: 60,
    width: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  emptyTitle: {
    ...FONTS.h5,
    color: COLORS.title,
    marginBottom: 8,
  },
  emptyText: {
    ...FONTS.fontSm,
    color: COLORS.text,
    textAlign: "center",
  },
});

export default Myorder;
