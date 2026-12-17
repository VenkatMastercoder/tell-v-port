import { useTheme } from "@react-navigation/native";
import React, { useState } from "react";
import { View } from "react-native";
import { IMAGES } from "../../constants/Images";
import { StackScreenProps } from "@react-navigation/stack";
import { RootStackParamList } from "../../navigation/RootStackParamList";
import { ScrollView } from "react-native-gesture-handler";
import Header from "../../layout/Header";
import ProductImageSwiper from "../../components/Products/ProductImageSwiper";
import ProductOffer from "../../components/Products/ProductOffer";
import ProductDescription from "../../components/Products/ProductDescription";
import ProductSpecs from "../../components/Products/ProductSpecs";
import SimilarProducts from "../../components/Products/SimilarProducts";

const offerData = [
  {
    image: IMAGES.deliverytruck,
    title: "Free Shipping",
    text: "For all orders over ₹99",
  },
  {
    image: IMAGES.check3,
    title: "Secure Payment",
    text: "We ensure secure payment",
  },
  {
    image: IMAGES.savemoney,
    title: "Money Back Guarantee",
    text: "Any back within 30 days",
  },
  {
    image: IMAGES.technicalsupport,
    title: "Customer Support",
    text: "Call or email us 24/7",
  },
  {
    image: IMAGES.wallet2,
    title: "Flexible Payment",
    text: "Pay with Multiple Credit Card",
  },
];

const ListwithiconData = [
  {
    title: "GENERAL",
    data: [
      {
        title: "Country of Origin",
        text: "China",
      },
      {
        title: "Sim Type",
        text: "Dual Sim, GSM+GSM",
      },
      {
        title: "Dual Sim",
        text: "Yes",
      },
      {
        title: "Sim Size",
        text: "Nano + eSIM",
      },
      {
        title: "Device Type",
        text: "Smartphone",
      },
      {
        title: "Release Date",
        text: "September 07, 2022",
      },
    ],
  },
  {
    title: "DESIGN",
    data: [
      {
        title: "Dimensions",
        text: "71.5 x 146.7 x 7.8 mm",
      },
      {
        title: "Weight",
        text: "172 g",
      },
      {
        title: "Colors",
        text: "Blue, Purple, Yellow, Midnight",
      },
    ],
  },
  {
    title: "DISPLAY",
    data: [
      {
        title: "Type",
        text: "Color OLED Screen (16M Colors)",
      },
      {
        title: "Touch",
        text: "Yes",
      },
      {
        title: "Size",
        text: "6.1inches, 1170x2532pixels",
      },
      {
        title: "Aspect Ratio",
        text: "19.5:9",
      },
      {
        title: "PPI",
        text: "~ 460PPI",
      },
      {
        title: "Glass Type",
        text: "Ceramic Shield Front, Glass Back",
      },
      {
        title: "Features",
        text: "HDR Display",
      },
      {
        title: "Notch",
        text: "Yes, Small Notch",
      },
    ],
  },
];

const card2Data = [
  {
    id: "20",
    image: IMAGES.item1,
    title: "APPLE iPhone 14 (Bluetooth)",
    price: "₹199",
    discount: "₹112",
    offer: "70% OFF",
    brand: "Apple",
    color: false,
    //hascolor:false
  },
  {
    id: "21",
    image: IMAGES.item2,
    title: "APPLE iPhone 11 (Bluetooth)",
    price: "₹149",
    discount: "₹114",
    offer: "50% OFF",
    brand: "Apple",
    color: false,
    // hascolor:true
  },
  {
    id: "22",
    image: IMAGES.item1,
    title: "APPLE iPhone 13 (Bluetooth)",
    price: "₹299",
    discount: "₹116",
    offer: "70% OFF",
    color: false,
    brand: "Apple",
    //hascolor:true
  },
  {
    id: "23",
    image: IMAGES.item2,
    title: "APPLE iPhone 15 (Bluetooth)",
    price: "₹99",
    discount: "₹118",
    offer: "70% OFF",
    color: true,
    brand: "Apple",
    //hascolor:false
  },
];

const ItemImages = [
  IMAGES.product12,
  IMAGES.product12,
  IMAGES.product12,
  IMAGES.product13,
  IMAGES.product14,
  IMAGES.product15,
];

type ProductsDetailsScreenProps = StackScreenProps<
  RootStackParamList,
  "ProductsDetails"
>;

const ProductsDetails = ({ route, navigation }: ProductsDetailsScreenProps) => {
  const theme = useTheme();
  const { colors }: { colors: any } = theme;

  return (
    <View style={{ backgroundColor: colors.background, flex: 1 }}>
      <Header
        title="Product Details"
        leftIcon="back"
        rightIcon2={"cart"}
        rightIcon1={"search"}
      />
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}>
        {/* Product Image Swiper */}
        <ProductImageSwiper images={ItemImages} />

        {/* Product Offer */}
        <ProductOffer data={offerData} />

        {/* Product Description */}
        <ProductDescription data={ListwithiconData} />

        {/*ProductSpecs */}
        <ProductSpecs data={ListwithiconData} />
      </ScrollView>

      {/* Similar Products */}
      <SimilarProducts navigation={navigation} products={card2Data} />
    </View>
  );
};

export default ProductsDetails;
