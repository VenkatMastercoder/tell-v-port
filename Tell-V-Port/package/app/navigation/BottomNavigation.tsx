import React, { useEffect } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { BottomTabParamList } from "./BottomTabParamList";
import WishlistScreen from "../screens/Wishlist/Wishlist";
import MyCart from "../screens/MyCart/MyCart";
import HomeScreen from "../screens/Home/Home";
import CategoryScreen from "../screens/Category/Category";
import ProfileScreen from "../screens/Profile/Profile";
import BottomMenu from "../layout/BottomMenu";
import { useCheckNetwork } from "../hooks/useCheckNetwork";
import * as Burnt from "burnt";
const Tab = createBottomTabNavigator<BottomTabParamList>();

const BottomNavigation = () => {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        lazy: true,
      }}
      tabBar={(props: any) => <BottomMenu {...props} />}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      {/* <Tab.Screen
        name="Category"
        listeners={networkListener()}
        component={CategoryScreen}
      /> */}

      <Tab.Screen name="Amenities" component={WishlistScreen} />
      {/* <Tab.Screen name="MyCart" component={MyCart} />
      <Tab.Screen name="Profile" component={ProfileScreen} /> */}
    </Tab.Navigator>
  );
};

export default BottomNavigation;
