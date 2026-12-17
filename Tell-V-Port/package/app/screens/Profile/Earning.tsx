import { StyleSheet, View, Text, ScrollView } from "react-native";
import React, { useRef, useState } from "react";
import { useTheme } from "@react-navigation/native";
import Header from "../../layout/Header";
import { GlobalStyleSheet } from "../../constants/StyleSheet";
import Button from "../../components/Button/Button";
import { COLORS, FONTS } from "../../constants/theme";
import RBSheet from "react-native-raw-bottom-sheet";
import RequestSheet from "../../components/BottomSheet/RequestSheet";
import { useUserCommissions } from "../../api/earning/mutation";
import useUserStore from "../../store/useStore";
import ShimmerPlaceholder from "react-native-shimmer-placeholder";
import { RefreshControl } from "react-native-gesture-handler";

const Earning = () => {
  const theme = useTheme();
  const { colors }: { colors: any } = theme;
  const sheetRef = useRef<RBSheet | null>(null);

  // Put ALL hooks at the top
  const [showBottomSheet, setShowBottomSheet] = useState(false);
  const [earningPage, setEarningPage] = useState(1);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const user = useUserStore((state) => state.user);
  const limit = 5;

  // Always call this hook, regardless of loading/error state
  const { data, isLoading, isError, isFetching, refetch } = useUserCommissions(
    user?.user_id,
    earningPage,
    limit
  );

  // If data is loading, render a loading message
  // if (isLoading) {
  //   return <Text style={{ margin: 16 }}>Loading user commissions...</Text>;
  // }

  // If there's an error, render an error message
  if (isError) {
    return <Text style={{ margin: 16 }}>Failed to load data.</Text>;
  }

  // Destructure your data safely
  const {
    total_earnings = 0,
    today_earnings = 0,
    yesterday_earnings = 0,
    weekly_earnings = 0,
    earning_history,
  } = data || {};

  // Earning history + pagination
  const earningHistory = earning_history?.data || [];
  const paginationInfo = earning_history?.meta?.pagination || {};
  const totalEarningPages = paginationInfo.total_pages || 1;

  // Refresh Control
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  // Pagination
  const handlePreviousPage = () => {
    setEarningPage((prev) => Math.max(prev - 1, 1));
  };
  const handleNextPage = () => {
    if (earningPage < totalEarningPages) {
      setEarningPage((prev) => prev + 1);
    }
  };

  // Example bottom sheet
  const handleOpenSheet = () => {
    setShowBottomSheet(true);
    sheetRef.current?.open();
  };

  // Example placeholder for your own data
  const WithdrawalHistoryData: any[] = [];

  return (
    <View style={{ backgroundColor: colors.background, flex: 1 }}>
      <Header title="Earning" leftIcon="back" titleRight />

      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }>
        {/* Withdraw Now Button */}
        <View
          style={{
            flexDirection: "column",
            justifyContent: "flex-end",
            alignItems:"flex-end",
            marginTop: 10,
            marginRight: 10,
          }}>
          <View style={{ width: "40%" }}>
            {showBottomSheet && (
              <RBSheet
                ref={sheetRef}
                closeOnDragDown={true}
                height={435}
                openDuration={100}
                customStyles={{
                  container: {
                    backgroundColor: COLORS.card,
                  },
                  draggableIcon: {
                    marginTop: 10,
                    marginBottom: 5,
                    height: 5,
                    width: 80,
                    backgroundColor: COLORS.borderColor,
                  },
                }}>
                <RequestSheet sheetRef={sheetRef} />
              </RBSheet>
            )}
            <Button
              title="Withdraw Now"
              size="sm"
              // onPress={handleOpenSheet}
              text={COLORS.title}
              color={COLORS.secondary}
              disabled={true}
            />
          </View>
          <View style={{ width: "95%" }}>
            <View>
              <Text
                style={{
                  ...FONTS.fontMedium,
                  fontSize: 12,
                  color: colors.title,
                  paddingTop: 10,
                }}>
                You can withdraw once every 30 days after your last successful withdrawal.
              </Text>
            </View>
          </View>
        </View>

        {/* Earnings Overview */}
        <View style={GlobalStyleSheet.container}>
          <View
            style={{
              marginVertical: 5,
              borderBottomWidth: 1,
              borderBottomColor: COLORS.primaryLight,
              marginHorizontal: -15,
              paddingHorizontal: 15,
              paddingBottom: 15,
            }}>
            <Text
              style={{
                ...FONTS.fontMedium,
                fontSize: 18,
                color: colors.title,
              }}>
              Earnings Overview
            </Text>
          </View>

          <View style={{ marginTop: 5 }}>
            <View
              style={{
                borderBottomWidth: 1,
                borderBottomColor: COLORS.primaryLight,
                paddingHorizontal: 10,
                width: "100%",
                paddingTop: 5,
              }}>
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  width: "100%",
                  paddingTop: 5,
                }}>
                {/* Total Earnings */}
                <View
                  style={{
                    flexBasis: "48%",
                    height: 78,
                    borderRadius: 12,
                    backgroundColor: theme.dark
                      ? "rgba(255,255,255,.1)"
                      : colors.card,
                    padding: 10,
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: 15,
                  }}>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        ...FONTS.fontMedium,
                        fontSize: 16,
                        color: colors.title,
                      }}>
                      Total Earnings
                    </Text>
                    <Text
                      style={{
                        ...FONTS.fontRegular,
                        fontSize: 14,
                        color: colors.title,
                        opacity: 0.6,
                      }}>
                      ₹{total_earnings}
                    </Text>
                  </View>
                </View>

                {/* Today Earnings */}
                <View
                  style={{
                    flexBasis: "48%",
                    height: 78,
                    borderRadius: 12,
                    backgroundColor: theme.dark
                      ? "rgba(255,255,255,.1)"
                      : colors.card,
                    padding: 10,
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: 15,
                  }}>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        ...FONTS.fontMedium,
                        fontSize: 16,
                        color: colors.title,
                      }}>
                      Today’s Earnings
                    </Text>
                    <Text
                      style={{
                        ...FONTS.fontRegular,
                        fontSize: 14,
                        color: colors.title,
                        opacity: 0.6,
                      }}>
                      ₹{today_earnings}
                    </Text>
                  </View>
                </View>

                {/* Yesterday Earnings */}
                <View
                  style={{
                    flexBasis: "48%",
                    height: 78,
                    borderRadius: 12,
                    backgroundColor: theme.dark
                      ? "rgba(255,255,255,.1)"
                      : colors.card,
                    padding: 10,
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: 15,
                  }}>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        ...FONTS.fontMedium,
                        fontSize: 16,
                        color: colors.title,
                      }}>
                      Yesterday’s Earnings
                    </Text>
                    <Text
                      style={{
                        ...FONTS.fontRegular,
                        fontSize: 14,
                        color: colors.title,
                        opacity: 0.6,
                      }}>
                      ₹{yesterday_earnings}
                    </Text>
                  </View>
                </View>

                {/* Weekly Earnings */}
                <View
                  style={{
                    flexBasis: "48%",
                    height: 78,
                    borderRadius: 12,
                    backgroundColor: theme.dark
                      ? "rgba(255,255,255,.1)"
                      : colors.card,
                    padding: 10,
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: 15,
                  }}>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        ...FONTS.fontMedium,
                        fontSize: 16,
                        color: colors.title,
                      }}>
                      Weekly Earnings
                    </Text>
                    <Text
                      style={{
                        ...FONTS.fontRegular,
                        fontSize: 14,
                        color: colors.title,
                        opacity: 0.6,
                      }}>
                      ₹{weekly_earnings}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* My Earning History */}
          <View style={{ marginTop: 5 }}>
            <View style={{ paddingVertical: 1 }}>
              <Text
                style={{
                  ...FONTS.fontMedium,
                  fontSize: 18,
                  color: colors.title,
                  paddingTop: 10,
                }}>
                My Earning History
              </Text>
            </View>
            <View
              style={{
                marginHorizontal: -15,
                borderBottomWidth: 1,
                borderBottomColor: COLORS.primaryLight,
                paddingBottom: 20,
                margin: 5,
              }}>
              <View
                style={{
                  ...GlobalStyleSheet.card,
                  padding: 5,
                  backgroundColor: theme.dark ? colors.card : colors.background,
                }}>
                {/* Table Header */}
                <View
                  style={{
                    flex: 1,
                    alignSelf: "stretch",
                    flexDirection: "row",
                  }}>
                  <Text
                    style={{
                      ...styles.theadItem,
                      color: colors.text,
                      flex: 3,
                      paddingLeft: 15,
                    }}>
                    Product Name
                  </Text>
                  <Text style={{ ...styles.theadItem, color: colors.text }}>
                    Amount
                  </Text>
                  <Text
                    style={{
                      ...styles.theadItem,
                      color: colors.text,
                      flex: 2,
                      textAlign: "right",
                      paddingRight: 15,
                    }}>
                    Status
                  </Text>
                </View>

                {/* Table Body */}
                {isFetching ? (
                  // Show shimmer placeholders while fetching
                  [1, 2, 3, 4, 5].map((_, idx) => (
                    <ShimmerPlaceholder
                      key={idx}
                      style={{
                        width: "100%",
                        height: 40,
                        marginBottom: 10,
                        borderRadius: 5,
                      }}
                    />
                  ))
                ) : earningHistory.length === 0 ? (
                  <Text
                    style={{
                      ...styles.tbodyItem,
                      color: colors.title,
                      padding: 15,
                      textAlign: "center",
                    }}>
                    No Earning History Yet
                  </Text>
                ) : (
                  earningHistory.map((item: any, index: number) => (
                    <View
                      key={index}
                      style={[
                        {
                          flex: 1,
                          alignSelf: "stretch",
                          flexDirection: "row",
                        },
                        index % 2 === 0 && {
                          backgroundColor: colors.card,
                        },
                      ]}>
                      <Text
                        style={[
                          {
                            ...styles.tbodyItem,
                            color: colors.title,
                            flex: 3,
                            paddingLeft: 15,
                          },
                        ]}>
                        {item.productName}
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={[{ ...styles.tbodyItem, color: colors.title }]}>
                        ₹{item.amount}
                      </Text>
                      <Text
                        style={[
                          {
                            ...styles.tbodyItem,
                            color: colors.title,
                            flex: 2,
                            textAlign: "right",
                            paddingRight: 15,
                          },
                        ]}>
                        {item.status}
                      </Text>
                    </View>
                  ))
                )}

                {/* Pagination Controls */}
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    marginTop: 10,
                  }}>
                  <Button
                    title="Previous"
                    onPress={handlePreviousPage}
                    disabled={earningPage === 1 || isLoading || isFetching}
                  />
                  {!isLoading && !isFetching && (
                    <Text
                      style={{
                        ...FONTS.h5,
                        color: colors.text,
                        alignSelf: "center",
                      }}>
                      Page {earningPage} of {totalEarningPages}
                    </Text>
                  )}
                  <Button
                    title="Next"
                    onPress={handleNextPage}
                    disabled={
                      earningPage === totalEarningPages ||
                      isLoading ||
                      isFetching
                    }
                  />
                </View>
              </View>
            </View>
          </View>

          <View
            style={{
              marginVertical: 5,
              borderBottomWidth: 1,
              borderBottomColor: COLORS.primaryLight,
              marginHorizontal: -15,
              paddingHorizontal: 15,
              paddingBottom: 15,
            }}>
            <Text
              style={{
                ...FONTS.fontMedium,
                fontSize: 18,
                color: colors.title,
              }}>
              Withdrawal Overview
            </Text>
          </View>

          <View style={{ marginTop: 5 }}>
            <View
              style={{
                borderBottomWidth: 1,
                borderBottomColor: COLORS.primaryLight,
                paddingHorizontal: 10,
                width: "100%",
                paddingTop: 5,
              }}>
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  width: "100%",
                  paddingTop: 5,
                }}>
                {/* Total Earnings */}
                <View
                  style={{
                    flexBasis: "48%",
                    height: 78,
                    borderRadius: 12,
                    backgroundColor: theme.dark
                      ? "rgba(255,255,255,.1)"
                      : colors.card,
                    padding: 10,
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: 15,
                  }}>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        ...FONTS.fontMedium,
                        fontSize: 16,
                        color: colors.title,
                      }}>
                      Current balance
                    </Text>
                    <Text
                      style={{
                        ...FONTS.fontRegular,
                        fontSize: 14,
                        color: colors.title,
                        opacity: 0.6,
                      }}>
                      ₹{0}
                    </Text>
                  </View>
                </View>

                {/* Today Earnings */}
                <View
                  style={{
                    flexBasis: "48%",
                    height: 78,
                    borderRadius: 12,
                    backgroundColor: theme.dark
                      ? "rgba(255,255,255,.1)"
                      : colors.card,
                    padding: 10,
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: 15,
                  }}>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        ...FONTS.fontMedium,
                        fontSize: 16,
                        color: colors.title,
                      }}>
                      Today’s Settlement Due
                    </Text>
                    <Text
                      style={{
                        ...FONTS.fontRegular,
                        fontSize: 14,
                        color: colors.title,
                        opacity: 0.6,
                      }}>
                      ₹{0}
                    </Text>
                  </View>
                </View>

                {/* Yesterday Earnings */}
                <View
                  style={{
                    flexBasis: "48%",
                    height: 78,
                    borderRadius: 12,
                    backgroundColor: theme.dark
                      ? "rgba(255,255,255,.1)"
                      : colors.card,
                    padding: 10,
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: 15,
                  }}>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        ...FONTS.fontMedium,
                        fontSize: 16,
                        color: colors.title,
                      }}>
                      Previous settlement
                    </Text>
                    <Text
                      style={{
                        ...FONTS.fontRegular,
                        fontSize: 14,
                        color: colors.title,
                        opacity: 0.6,
                      }}>
                      ₹{0}
                    </Text>
                  </View>
                </View>

                {/* Weekly Earnings */}
                <View
                  style={{
                    flexBasis: "48%",
                    height: 78,
                    borderRadius: 12,
                    backgroundColor: theme.dark
                      ? "rgba(255,255,255,.1)"
                      : colors.card,
                    padding: 10,
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: 15,
                  }}>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        ...FONTS.fontMedium,
                        fontSize: 16,
                        color: colors.title,
                      }}>
                      Upcoming Settlement
                    </Text>
                    <Text
                      style={{
                        ...FONTS.fontRegular,
                        fontSize: 14,
                        color: colors.title,
                        opacity: 0.6,
                      }}>
                      ₹{0}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* My Withdrawal History */}
          <View style={{ marginTop: 5 }}>
            <View style={{ paddingVertical: 1 }}>
              <Text
                style={{
                  ...FONTS.fontMedium,
                  fontSize: 18,
                  color: colors.title,
                  paddingTop: 10,
                }}>
                My Withdrawal History
              </Text>
            </View>
            <View
              style={{
                marginHorizontal: -15,
                borderBottomWidth: 1,
                borderBottomColor: COLORS.primaryLight,
                paddingBottom: 20,
                margin: 5,
              }}>
              <View
                style={{
                  ...GlobalStyleSheet.card,
                  padding: 5,
                  backgroundColor: theme.dark ? colors.card : colors.background,
                }}>
                {/* Table Header */}
                <View
                  style={{
                    flex: 1,
                    alignSelf: "stretch",
                    flexDirection: "row",
                  }}>
                  <Text
                    style={{
                      ...styles.theadItem,
                      color: colors.text,
                      flex: 0.7,
                      paddingLeft: 15,
                    }}>
                    Withdrawal Id
                  </Text>
                  <Text style={{ ...styles.theadItem, color: colors.text }}>
                    Amount
                  </Text>
                  <Text
                    style={{
                      ...styles.theadItem,
                      color: colors.text,
                      flex: 0.5,
                      textAlign: "right",
                      paddingRight: 15,
                    }}>
                    Status
                  </Text>
                </View>

                {/* Data (none yet) */}
                {WithdrawalHistoryData.length === 0 ? (
                  <Text
                    style={{
                      ...FONTS.fontMedium,
                      textAlign: "center",
                      fontSize: 12,
                      color: colors.title,
                      paddingTop: 10,
                    }}>
                    No withdrawals yet.
                  </Text>
                ) : (
                  WithdrawalHistoryData.map(
                    (withdrawal: any, index: number) => {
                      return (
                        <View
                          key={index}
                          style={[
                            {
                              flex: 0.8,
                              alignSelf: "stretch",
                              flexDirection: "row",
                            },
                            index % 2 === 0 && {
                              backgroundColor: colors.card,
                            },
                          ]}>
                          <Text
                            style={[
                              {
                                ...styles.tbodyItem,
                                color: colors.title,
                                flex: 0.6,
                                paddingLeft: 15,
                              },
                            ]}>
                            {withdrawal.withdrawalId}
                          </Text>
                          <Text
                            numberOfLines={1}
                            style={[
                              { ...styles.tbodyItem, color: colors.title },
                            ]}>
                            {withdrawal.amount}
                          </Text>
                          <Text
                            style={[
                              {
                                ...styles.tbodyItem,
                                color: colors.title,
                                flex: 0.5,
                                textAlign: "right",
                                paddingRight: 15,
                              },
                            ]}>
                            {withdrawal.status}
                          </Text>
                        </View>
                      );
                    }
                  )
                )}
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  theadItem: {
    flex: 1,
    alignSelf: "stretch",
    paddingHorizontal: 10,
    paddingVertical: 12,
    ...FONTS.font,
    color: COLORS.text,
  },
  tbodyItem: {
    flex: 1,
    alignSelf: "stretch",
    paddingHorizontal: 10,
    paddingVertical: 12,
    ...FONTS.font,
    ...FONTS.fontMedium,
    color: COLORS.title,
  },
});

export default Earning;
