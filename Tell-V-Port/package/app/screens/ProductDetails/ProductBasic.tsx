import { useTheme } from "@react-navigation/native";
import React from "react";
import { View } from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import Header from "../../layout/Header";
import ProductImageSwiper from "../../components/Products/ProductImageSwiper";
import ProductOffer from "../../components/Products/ProductOffer";
import ProductDescription from "../../components/Products/ProductDescription";
import ProductSpecs from "../../components/Products/ProductSpecs";
import { GlobalStyleSheet } from "../../constants/StyleSheet";
import Button from "../../components/Button/Button";
import { COLORS } from "../../constants/theme";
import { useCartStore } from "../../store/useCart";
import { useBuyProductStore } from "../../store/useCart";
import useUserStore from "../../store/useStore";
import * as Burnt from "burnt";
import { useCheckNetwork } from "../../hooks/useCheckNetwork";

const ProductBasic = ({ data, navigation }: any) => {
  const theme = useTheme();
  const { colors }: { colors: any } = theme;

  const user = useUserStore((state) => state.user);

  const cart = useCartStore((state) => state.cart);

  const addToCart = useCartStore((state) => state.addToCart);
  const addToBuyProducts = useBuyProductStore((state) => state.addToBuyProduct);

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
        <ProductImageSwiper data={data} />

        {/* Product Offer */}
        <ProductOffer data={data} />

        {/* Product Description */}
        <ProductDescription data={data} />

        {/*ProductSpecs */}
        <ProductSpecs data={data} />

        {/* Similar Products */}
        {/* <SimilarProducts navigation={navigation} products={card2Data} /> */}
      </ScrollView>
      <View style={[GlobalStyleSheet.container, { padding: 0 }]}>
        <View
          style={{
            flexDirection: "row",
            width: "100%",
            alignItems: "center",
            justifyContent: "center",
          }}>
          <View style={{ width: "50%" }}>
            <Button
              onPress={async () => {
                const checkNetworkConnection = useCheckNetwork();
                if (!(await checkNetworkConnection())) return;
                addToCart(data);
                Burnt.toast({
                  title: "Added to Cart",
                  preset: "done",
                });
              }}
              title="Add To cart"
              color={COLORS.white}
              text={COLORS.primary}
              style={{ borderRadius: 0 }}
            />
          </View>
          {/* <View style={{ width: "50%" }}>
            <Button
              title="Buy Now"
              color={COLORS.secondary}
              text={COLORS.title}
              onPress={() =>
                navigation.navigate("DeliveryAddress", {
                  user_id: user?.user_id,
                })
              }
              style={{ borderRadius: 0 }}
              // onPress={()=> addToCart(data)}
            />
          </View> */}
          <View style={{ width: "50%" }}>
            <Button
              title="Buy Now"
              color={COLORS.secondary}
              text={COLORS.title}
              onPress={() => {
                if (user?.user_id) {
                  addToBuyProducts(data);
                  // addToCart(data)
                  navigation.navigate("BuyProduct");
                } else {
                  // Navigate to SignIn if user is not logged in
                  navigation.navigate("SingIn");
                }
              }}
              style={{ borderRadius: 0 }}
            />
          </View>
        </View>
      </View>
    </View>
  );
};

export default ProductBasic;
