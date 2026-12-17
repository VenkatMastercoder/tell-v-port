import React from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Platform,
  Share,
  StyleSheet,
} from "react-native";
import { IMAGES } from "../../constants/Images";
import { GlobalStyleSheet } from "../../constants/StyleSheet";
import { COLORS, FONTS, SIZES } from "../../constants/theme";
import Swiper from "react-native-swiper/src";
import { useTheme } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";

const ProductImageSwiper = ({ data }: any) => {
  const theme = useTheme();
  const { colors }: { colors: any } = theme;

  // const onShare = async () => {
  //   try {
  //     const result = await Share.share({
  //       message: "www.example.com",
  //     });
  //     if (result.action === Share.sharedAction) {
  //       if (result.activityType) {
  //         // shared with activity type of result.activityType
  //       } else {
  //         // shared
  //       }
  //     } else if (result.action === Share.dismissedAction) {
  //       // dismissed
  //     }
  //   } catch (error: any) {
  //     //alert(error.message);
  //   }
  // };

  const {
    images,
    product_discount_price,
    product_original_price,
    product_title,
    total_stock_count,
    refund_policy,
    free_delivery,
    product_brand,
  } = data;

  return (
    <>
      <View
        style={[
          GlobalStyleSheet.container,
          {
            width: "100%",
            height: SIZES.height / 2,
            paddingTop: 40,
            backgroundColor: theme.dark ? "rgba(255,255,255,.1)" : colors.card,
            paddingBottom: 30,
            padding: 0,
          },
        ]}>
        <Swiper
          showsPagination={true}
          loop={false}
          paginationStyle={{
            bottom: 20,
          }}
          dotStyle={{
            height: 8,
            width: 8,
            backgroundColor: COLORS.primary,
            opacity: 0.2,
          }}
          activeDotStyle={{
            height: 8,
            width: 8,
            backgroundColor: COLORS.primary,
          }}>
          {images.map((data: any, index: any) => (
            <View key={index}>
              <Image
                style={{
                  height: 350,
                  width: "100%",
                  resizeMode: "contain",
                  marginTop: 50,
                }}
                source={{ uri: data.image_url }}
              />
            </View>
          ))}
        </Swiper>

        <View
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            paddingHorizontal: 0,
            paddingLeft: 10,
            paddingVertical: 10,
            flexDirection: "row",
            //alignItems:'center',
            justifyContent: "space-between",
          }}>
          <View style={{}}>
            <View
              style={{
                marginTop: 10,
                backgroundColor: COLORS.success,
                paddingHorizontal: 5,
                paddingVertical: 2,
              }}>
              <Text
                style={[
                  FONTS.fontSemiBold,
                  { fontSize: 12, color: COLORS.card },
                ]}>
                {`${Math.round(
                  ((product_original_price - product_discount_price) /
                    product_original_price) *
                    100
                )}% OFF`}
              </Text>
            </View>
          </View>
          <View>
            {/* <TouchableOpacity
              style={{
                height: 38,
                width: 38,
                alignItems: "center",
                justifyContent: "center",
                marginRight: 8,
              }}
              onPress={onShare}>
              <Feather size={22} color={colors.text} name={"share-2"} />
               <FeatherIcon size={20} color={COLORS.white} name="share-2" />
            </TouchableOpacity> */}
          </View>
        </View>
      </View>
      <View style={[GlobalStyleSheet.container, { padding: 0 }]}>
        <View
          style={{
            height: 45,
            backgroundColor: COLORS.primary,
            marginVertical: 10,
            flexDirection: "row",
            alignItems: "center",
            width: "100%",
            justifyContent: "space-between",
            paddingLeft: 15,
          }}>
          <View>
            <Text
              style={[
                FONTS.fontRegular,
                { fontSize: 15, color: COLORS.white },
              ]}>
              You're saving
              <Text style={[FONTS.fontSemiBold, { color: COLORS.secondary }]}>
                {" "}
                ₹{product_original_price - product_discount_price}{" "}
              </Text>
              on this time
            </Text>
          </View>
          <View>
            <Image
              style={{
                height: 45,
                resizeMode: "contain",
                marginRight: Platform.OS === "android" ? -35 : 0,
              }}
              source={IMAGES.background}
            />
            <Image
              style={{
                position: "absolute",
                height: 28,
                width: 28,
                top: 10,
                right: 15,
              }}
              source={IMAGES.gift}
            />
          </View>
        </View>
      </View>
      <View
        style={[
          GlobalStyleSheet.container,
          {
            backgroundColor: theme.dark ? "rgba(255,255,255,.1)" : colors.card,
          },
        ]}>
        <Text
          style={[FONTS.fontMedium, styles.title]}>
          {product_title}
        </Text>
        <Text
          style={styles.brand}>
          {product_brand}
        </Text>
        {/* <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            marginTop: 2,
          }}>
          <Image style={{ height: 14, width: 74 }} source={IMAGES.star7} />
          <Text
            style={[
              FONTS.fontRegular,
              { fontSize: 14, color: colors.title, opacity: 0.5 },
            ]}>
            (270 Review)
          </Text>
        </View> */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginTop: 2,
            gap: 5,
          }}>
          <Text
            style={[
              FONTS.fontSemiBold,
              { fontSize: 20, color: COLORS.success },
            ]}>
            ₹{product_discount_price}
          </Text>
          <Text
            style={[
              FONTS.fontMedium,
              {
                fontSize: 20,
                color: colors.title,
                textDecorationLine: "line-through",
                opacity: 0.6,
              },
            ]}>
            ₹{product_original_price}
          </Text>
          <Text
            style={[FONTS.fontMedium, { fontSize: 14, color: COLORS.danger }]}>
            {" "}
            {`${Math.round(
              ((product_original_price - product_discount_price) /
                product_original_price) *
                100
            )}% OFF`}
          </Text>
          {total_stock_count > 0 ? (
            <Text
              style={[
                FONTS.fontMedium,
                { fontSize: 15, color: COLORS.success },
              ]}>
              {" "}
              In Stock{" "}
            </Text>
          ) : (
            <Text
              style={[
                FONTS.fontMedium,
                { fontSize: 15, color: COLORS.danger },
              ]}>
              {" "}
              Out Stock{" "}
            </Text>
          )}
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 5,
            marginTop: 10,
          }}>
          {refund_policy ? (
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
              <Image
                style={{ height: 14, width: 14 }}
                source={IMAGES.leftarrow}
              />
              <Text
                style={[
                  FONTS.fontRegular,
                  { fontSize: 15, color: colors.text },
                ]}>
                14 Days return available
              </Text>
            </View>
          ) : null}

          {free_delivery ? (
            <Text
              style={[
                FONTS.fontSemiBold,
                { fontSize: 15, color: COLORS.success },
              ]}>
              {" "}
              Free delivery
            </Text>
          ) : null}
        </View>
      </View>
    </>
  );
};

export default ProductImageSwiper;

const styles = StyleSheet.create({
  brand: {
    ...FONTS.fontMedium,
    fontSize: 12,
    color: COLORS.primary,
    paddingRight: 30,
  },
  title: {
    ...FONTS.fontMedium,
    fontSize: 18,
    color: COLORS.title,
    flex:1,
    flexWrap:'wrap',
  }
})