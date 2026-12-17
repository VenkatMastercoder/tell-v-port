// WishlistProductCard.tsx
import React, { useState } from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import { COLORS, FONTS } from "../../constants/theme";
import { useTheme } from "@react-navigation/native";
import LikeBtn from "../LikeBtn";
import useWishListStore from "../../store/useWishList";
import * as Burnt from "burnt";
import { useCheckNetwork } from "../../hooks/useCheckNetwork";
type Props = {
  id: string;
  title: string;
  color: any;
  price: string;
  image?: any;
  offer: string;
  hascolor?: any;
  brand?: any;
  discount?: any;
  wishlist?: any;
  borderTop?: any;
  onPress?: () => void;
  onPress3?: () => void;
  onPress4?: () => void;
};

const ProductCard = ({
  id,
  title,
  price,
  image,
  offer,
  color,
  hascolor,
  onPress,
  brand,
  discount,
  wishlist,
  borderTop,
  onPress3,
  onPress4,
}: Props) => {
  const theme = useTheme();
  const { colors } = theme;
  const [show, setshow] = useState(false);

  const { wishList, removeFromWishList } = useWishListStore();

    const inWishlist = () => {
    return wishList.map((item) => item.id);
  };

  const removeItemFromWishList = async () => {
    const checkNetworkConnection = useCheckNetwork();
    if (!(await checkNetworkConnection())) return;
    removeFromWishList(id);
    Burnt.toast({
      title: "Item removed from wishlist",
      preset: "done",
      haptic: "success",
    });
    2;
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      style={[
        styles.container,
        {
          backgroundColor: theme.dark ? "rgba(255,255,255,.1)" : colors.card,
          borderTopWidth: hascolor ? 1 : borderTop ? 1 : 0,
        },
      ]}
      onPress={onPress}
    >
      <View style={styles.imageContainer}>
        <Image style={styles.image} source={{ uri: image }} />
      </View>
      <TouchableOpacity style={styles.likeButton}>
        <LikeBtn
          id={id}
          onPress={
            inWishlist().includes(id) ? removeItemFromWishList : onPress3
          }
          inWishlist={inWishlist}
        />
      </TouchableOpacity>
      <View
        style={[
          styles.content,
          {
            paddingHorizontal: hascolor ? 20 : 20,
            marginTop: hascolor ? -20 : -10,
          },
        ]}
      >
        <Text style={styles.brand}>{brand}</Text>
        <Text numberOfLines={1} style={[styles.title, { color: COLORS.title }]}>
          {title}
        </Text>
        <View style={styles.priceContainer}>
          <Text style={[styles.discount, { color: COLORS.title }]}>
            ₹{discount}
          </Text>
          <Text style={[styles.price, { color: COLORS.title }]}>₹{price}</Text>
          <Text style={styles.offer}>{offer}</Text>
        </View>
      </View>
      {wishlist && (
        <View style={styles.cartContainer}>
          <TouchableOpacity
            onPress={async () => {
              const checkNetworkConnection = useCheckNetwork();
              if (!(await checkNetworkConnection())) return;
              onPress4?.();
            }}
            activeOpacity={0.5}
            style={[
              styles.cartButton,
              {
                borderColor: COLORS.primaryLight,
                backgroundColor: colors.card,
              },
            ]}
          >
            <Text
              style={[
                styles.cartText,
                {
                  color: COLORS.primary,
                },
              ]}
            >
              View Product
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    borderRightWidth: 1,
    borderRightColor: COLORS.primaryLight,
    borderTopColor: COLORS.primaryLight,
    paddingBottom: 15,
  },
  imageContainer: {
    width: "100%",
    aspectRatio: 1 / 1,
    alignItems: "center",
    justifyContent: "center",
  },
  image: {
    height: "70%",
    width: "100%",
    aspectRatio: 1 / 1,
    resizeMode: "contain",
  },
  likeButton: {
    position: "absolute",
    right: 0,
    top: -5,
  },
  content: {
    paddingHorizontal: 20,
  },
  brand: {
    ...FONTS.fontMedium,
    fontSize: 12,
    color: COLORS.primary,
    paddingRight: 30,
  },
  title: {
    ...FONTS.fontMedium,
    fontSize: 12,
    marginTop: 5,
    paddingRight: 10,
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
    gap: 5,
  },
  discount: {
    ...FONTS.fontMedium,
    fontSize: 14,
  },
  price: {
    ...FONTS.fontJostLight,
    fontSize: 12,
    textDecorationLine: "line-through",
    opacity: 0.6,
  },
  offer: {
    ...FONTS.fontRegular,
    fontSize: 12,
    color: COLORS.danger,
  },
  cartContainer: {
    paddingHorizontal: 15,
    marginTop: 10,
  },
  cartButton: {
    height: 40,
    width: "100%",
    borderWidth: 2,
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  cartText: {
    ...FONTS.fontMedium,
    fontSize: 14,
  },
});

export default ProductCard;
