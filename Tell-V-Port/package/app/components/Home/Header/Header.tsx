import React from "react";
import { View, Image, TouchableOpacity } from "react-native";
import { useDispatch } from "react-redux";
import { openDrawer } from "../../../redux/actions/drawerAction";
import { IMAGES } from "../../../constants/Images";
import { COLORS } from "../../../constants/theme";
import { GlobalStyleSheet } from "../../../constants/StyleSheet";
import { StackScreenProps } from "@react-navigation/stack";
import { RootStackParamList } from "../../../navigation/RootStackParamList";

type HomeScreenProps = StackScreenProps<RootStackParamList, "Home">;

const Header = ({ navigation }: HomeScreenProps) => {
  const dispatch = useDispatch();

  return (
    <>
      <View style={{ height: 60, backgroundColor: COLORS.primary }}>
        <View style={[GlobalStyleSheet.container, { paddingHorizontal: 20 }]}>
          <View
            style={[
              GlobalStyleSheet.row,
              { alignItems: "center", justifyContent: "space-between" },
            ]}>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <TouchableOpacity
                style={{ margin: 5 }}
                onPress={() => dispatch(openDrawer())}>
                <Image
                  style={{
                    height: 22,
                    width: 22,
                    tintColor: COLORS.card,
                    resizeMode: "contain",
                  }}
                  source={IMAGES.grid5}
                />
              </TouchableOpacity>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "center",
                  alignItems: "center",
                }}>
                <Image
                  style={{ resizeMode: "contain", width: 120, height: 35 }}
                  source={IMAGES.appname}
                />
              </View>
            </View>
            {/* <View style={{ flexDirection: "row", alignItems: "center" }}>
              <TouchableOpacity
                onPress={() => navigation.navigate("Search")}
                style={{
                  height: 35,
                  width: 35,
                  // borderRadius:8,
                  // backgroundColor:theme.dark ? 'rgba(255,255,255,0.10)' : COLORS.background,
                  alignItems: "center",
                  justifyContent: "center",
                }}>
                <Image
                  style={{
                    height: 22,
                    width: 22,
                    tintColor: COLORS.card,
                    resizeMode: "contain",
                  }}
                  source={IMAGES.search}
                />
              </TouchableOpacity>
            </View> */}
          </View>
        </View>
      </View>
    </>
  );
};

export default Header;
