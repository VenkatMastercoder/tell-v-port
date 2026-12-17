import React, { useEffect } from "react";
import {
  createStackNavigator,
  CardStyleInterpolators,
  StackNavigationProp,
} from "@react-navigation/stack";
import { RootStackParamList } from "./RootStackParamList";
import { View } from "react-native";
import { useNavigation, useTheme } from "@react-navigation/native";
import SignUp from "../screens/Auth/SignUp";
import SingIn from "../screens/Auth/SingIn";
import OTPAuthentication from "../screens/Auth/OTPAuthentication";
import BottomNavigation from "./BottomNavigation";
import DrawerNavigation from "./DrawerNavigation";
import Search from "../screens/Search/Search";
import Notification from "../screens/Notification/Notification";
import DeliveryAddress from "../screens/Payment/DeliveryAddress";
import AddDeliveryAddress from "../screens/Payment/AddDeliveryAddress";
import Payment from "../screens/Payment/Payment";
import Addcard from "../screens/Payment/Addcard";
import Checkout from "../screens/Payment/Checkout";
import Myorder from "../screens/Myorder/Myorder";
import Trackorder from "../screens/Myorder/Trackorder";
import Writereview from "../screens/Myorder/Writereview";
import ProductsDetails from "../screens/ProductDetails/index";
import Coupons from "../screens/Profile/Coupons";
import EditProfile from "../screens/Profile/EditProfile";
import Language from "../screens/Language/Language";
import Questions from "../screens/Profile/Questions";
import Components from "../screens/Components/Components";
import Chat from "../screens/Chat/Chat";
import Singlechat from "../screens/Chat/Singlechat";
import Call from "../screens/Chat/Call";
import AccordionScreen from "../screens/Components/Accordion";
import BottomSheet from "../screens/Components/BottomSheet";
import ModalBox from "../screens/Components/ModalBox";
import Buttons from "../screens/Components/Buttons";
import Badges from "../screens/Components/Badges";
import Charts from "../screens/Components/Charts";
import Headers from "../screens/Components/Headers";
import Footers from "../screens/Components/Footers";
import TabStyle1 from "../components/Footers/FooterStyle1";
import TabStyle2 from "../components/Footers/FooterStyle2";
import TabStyle3 from "../components/Footers/FooterStyle3";
import TabStyle4 from "../components/Footers/FooterStyle4";
import ListScreen from "../screens/Components/lists";
import Pricings from "../screens/Components/Pricings";
import DividerElements from "../screens/Components/DividerElements";
import Snackbars from "../screens/Components/Snackbars";
import Socials from "../screens/Components/Socials";
import SwipeableScreen from "../screens/Components/Swipeable";
import Tabs from "../screens/Components/Tabs";
import Tables from "../screens/Components/Tables";
import Toggles from "../screens/Components/Toggles";
import Inputs from "../screens/Components/Inputs";
import PhoneNumberVerification from "../screens/Auth/PhoneNumberVerification";
import RequestID from "../screens/RequestID/RequestID";
import Earning from "../screens/Profile/Earning";
import useUserStore from "../store/useStore";
import SupportScreen from "../screens/Profile/Support";
import LegalPoliciesScreen from "../screens/Profile/LegalPoliciesScreens/LegalPoliciesScreen";
import SavedAddress from "../screens/SavedAddress/SavedAddress";
import BuyProduct from "../screens/BuyProduct/BuyProduct";
import MyCart from "../screens/MyCart/MyCart";
import OrderDetails from "../screens/Myorder/OrderDetails";
import TermsScreen from "../screens/Profile/LegalPoliciesScreens/Terms";
import PrivacyScreen from "../screens/Profile/LegalPoliciesScreens/Privacy";
import RefundScreen from "../screens/Profile/LegalPoliciesScreens/Refund";
import ShippingScreen from "../screens/Profile/LegalPoliciesScreens/Shipping";
import CategoryProducts from "../screens/Category/CategoryProducts";
import DeliveryAddressCheckout from "../screens/Payment/DeliveryAddressCheckout";
import Platform from "../screens/Platform/Platform";
import Restroom from "../screens/Restroom/Restroom";
import Parking from "../screens/Parking/Parking";
import CloakRoom from "../screens/CloakRoom/CloakRoom";
import Counter from "../screens/Counter/Counter";
import FoodCourt from "../screens/FoodCourt/FoodCourt";
import StationEntry from "../screens/StationEntry/StationEntry";
import StationExit from "../screens/StationExit/StationExit";
import Trains from "../screens/Trains/Trains";
import PnrStatus from "../screens/Trains/PnrStatus";
import TrainInfo from "../screens/Trains/TrainInfo";
import LiveTrainStatus from "../screens/Trains/LiveTrainStatus";

const Stack = createStackNavigator<RootStackParamList>();

const StackNavigator = () => {
  const theme = useTheme();

  const { tokens } = useUserStore((state) => state);

  return (
    <View style={{ width: "100%", flex: 1 }}>
      <Stack.Navigator
        initialRouteName="DrawerNavigation"
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: "transparent" },
          cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
        }}
      >
        <Stack.Screen name="SignUp" component={SignUp} />
        <Stack.Screen name="SingIn" component={SingIn} />
        <Stack.Screen name="OTPAuthentication" component={OTPAuthentication} />
        <Stack.Screen
          name="PhoneNumberVerification"
          component={PhoneNumberVerification}
        />
        <Stack.Screen name="BottomNavigation" component={BottomNavigation} />
        <Stack.Screen name="DrawerNavigation" component={DrawerNavigation} />
        <Stack.Screen name="Search" component={Search} />
        <Stack.Screen name="Notification" component={Notification} />
        <Stack.Screen name="DeliveryAddress" component={DeliveryAddress} />
        <Stack.Screen
          name="DeliveryAddressCheckout"
          component={DeliveryAddressCheckout}
        />
        <Stack.Screen
          name="AddDeliveryAddress"
          component={AddDeliveryAddress}
        />
        <Stack.Screen name="Platform" component={Platform} />
        <Stack.Screen name="BuyProduct" component={BuyProduct} />
        <Stack.Screen name="MyCart" component={MyCart} />
        <Stack.Screen name="Payment" component={Payment} />
        <Stack.Screen name="Addcard" component={Addcard} />
        <Stack.Screen name="Checkout" component={Checkout} />
        <Stack.Screen name="Myorder" component={Myorder}  />
        <Stack.Screen name="OrderDetails" component={OrderDetails} />
        <Stack.Screen name="Trackorder" component={Trackorder} />
        <Stack.Screen name="Writereview" component={Writereview} />
        <Stack.Screen name="CategoryProducts" component={CategoryProducts} />
        <Stack.Screen name="ProductsDetails" component={ProductsDetails} />
        <Stack.Screen name="SavedAddress" component={SavedAddress} />
        <Stack.Screen name="Coupons" component={Coupons} />
        <Stack.Screen name="Earning" component={Earning} />
        <Stack.Screen name="EditProfile" component={EditProfile} />
        <Stack.Screen name="Language" component={Language} />
        <Stack.Screen name="Questions" component={Questions} />
        <Stack.Screen name="Support" component={SupportScreen} />
        <Stack.Screen name="Chat" component={Chat} />
        <Stack.Screen name="Singlechat" component={Singlechat} />
        <Stack.Screen name="Call" component={Call} />
        <Stack.Screen name="RequestID" component={RequestID} />
        <Stack.Screen name="Components" component={Components} />
        <Stack.Screen name="Accordion" component={AccordionScreen} />
        <Stack.Screen name="BottomSheet" component={BottomSheet} />
        <Stack.Screen name="LegalPolicy" component={LegalPoliciesScreen} />
        <Stack.Screen name="Terms" component={TermsScreen} />
        <Stack.Screen name="Privacy" component={PrivacyScreen} />
        <Stack.Screen name="Refund" component={RefundScreen} />
        <Stack.Screen name="Shipping" component={ShippingScreen} />
        <Stack.Screen name="Restroom" component={Restroom} />
        <Stack.Screen name="Parking" component={Parking} />
        <Stack.Screen name="CloakRoom" component={CloakRoom} />
        <Stack.Screen name="Counter" component={Counter} />
        <Stack.Screen name="FoodCourt" component={FoodCourt} />
        <Stack.Screen name="StationEntry" component={StationEntry} />
        <Stack.Screen name="StationExit" component={StationExit} />
        <Stack.Screen name="Trains" component={Trains} />
        <Stack.Screen name="PnrStatus" component={PnrStatus} />
        <Stack.Screen name="TrainInfo" component={TrainInfo} />
        <Stack.Screen name="LiveTrainStatus" component={LiveTrainStatus} />
        <Stack.Screen name="ModalBox" component={ModalBox} />
        <Stack.Screen name="Buttons" component={Buttons} />
        <Stack.Screen name="Badges" component={Badges} />
        <Stack.Screen name="Charts" component={Charts} />
        <Stack.Screen name="Headers" component={Headers} />
        <Stack.Screen name="Footers" component={Footers} />
        <Stack.Screen name="TabStyle1" component={TabStyle1} />
        <Stack.Screen name="TabStyle2" component={TabStyle2} />
        <Stack.Screen name="TabStyle3" component={TabStyle3} />
        <Stack.Screen name="TabStyle4" component={TabStyle4} />
        <Stack.Screen name="Inputs" component={Inputs} />
        <Stack.Screen name="lists" component={ListScreen} />
        <Stack.Screen name="Pricings" component={Pricings} />
        <Stack.Screen name="DividerElements" component={DividerElements} />
        <Stack.Screen name="Snackbars" component={Snackbars} />
        <Stack.Screen name="Socials" component={Socials} />
        <Stack.Screen name="Swipeable" component={SwipeableScreen} />
        <Stack.Screen name="Tabs" component={Tabs} />
        <Stack.Screen name="Tables" component={Tables} />
        <Stack.Screen name="Toggles" component={Toggles} />
      </Stack.Navigator>
    </View>
  );
};

export default StackNavigator;
