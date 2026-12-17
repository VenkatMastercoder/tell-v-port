import { useTheme } from "@react-navigation/native";
import React, { useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
} from "react-native";
import Header from "../../layout/Header";
import RBSheet from "react-native-raw-bottom-sheet";
import RequestSheet from "../../components/BottomSheet/RequestSheet";
import ShimmerPlaceHolder from "react-native-shimmer-placeholder";
import useUserStore from "../../store/useStore";
import Button from "../../components/Button/Button";
import { COLORS, FONTS } from "../../constants/theme";
import { GlobalStyleSheet } from "../../constants/StyleSheet";
import { fetchDummyIdByUserIdApi } from "../../api/requestId/queries";
import { fetchChildrenByParentId } from "../../api/teams/queries";
import { useQueries } from "@tanstack/react-query";

const RequestID = () => {
  const theme = useTheme();
  const { colors }: { colors: any } = theme;
  const user = useUserStore((state) => state.user);
  const sheetRef = useRef<RBSheet | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [Teampage, setTeampage] = useState(1);
  const [RequestIdpage, setRequestIdpage] = useState(1);

  const handleOpenSheet = () => {
    sheetRef.current?.open();
  };

  const limit = 5;
  const userId = user?.user_id;
  const role = user?.role;

  const [teamsQuery, requestsQuery] = useQueries({
    queries: [
      {
        queryKey: ["children", userId, Teampage],
        queryFn: () =>
          fetchChildrenByParentId({
            parent_id: userId!,
            role: user?.role!,
            limit: limit,
            page: Teampage,
          }),
        staleTime: 50000,
        enabled: !!userId,
      },
      {
        queryKey: ["dummyIdRequests", userId, RequestIdpage],
        queryFn: () =>
          fetchDummyIdByUserIdApi({
            user_id: userId!,
            role: role!,
            limit: limit,
            page: RequestIdpage,
          }),
        staleTime: 50000,
        enabled: !!userId,
      },
    ],
  });

  const isTeamLoading = teamsQuery.isLoading || teamsQuery.isFetching;
  const teamsData = teamsQuery?.data?.data || [];
  const teamsCountData = teamsQuery?.data?.counts || {};
  const totalTeamPages = teamsQuery?.data?.meta?.pagination?.total_pages || 1;

  const isRequestDummyIdLoading =
    requestsQuery.isLoading || requestsQuery.isFetching;
  const requestsData = requestsQuery?.data?.data || [];
  const requestCountData = requestsQuery?.data?.counts || {};
  const requestLimit = requestsQuery?.data?.limits || {};
  const totalRequestIdPages =
    requestsQuery?.data?.meta?.pagination?.total_pages || 1;
  const handlePreviousPageTeam = () =>
    setTeampage((prev) => Math.max(prev - 1, 1));
  const handleNextPageTeam = () => {
    if (totalTeamPages > Teampage) {
      setTeampage((prev) => prev + 1);
    }
  };

  const handlePreviousPageRequestId = () =>
    setRequestIdpage((prev) => Math.max(prev - 1, 1));
  const handleNextPageRequestId = () => {
    if (totalRequestIdPages > RequestIdpage) {
      setRequestIdpage((prev) => prev + 1);
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    Promise.all([requestsQuery.refetch(), teamsQuery.refetch()]).finally(() => {
      setIsRefreshing(false);
    });
  };

  return (
    <View style={{ backgroundColor: colors.background, flex: 1 }}>
      <Header title="Dealer" leftIcon="back" titleRight />
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
      >
        {user?.role === "ZONAL" || user?.role === "FRANCHISE_PARTNER" ? (
          <>
            <View
              style={{
                flex: 1,
                flexDirection: "row",
                justifyContent: "flex-end",
              }}
            >
              <View
                style={{
                  flex: 1,
                  justifyContent: "flex-end",
                  alignItems: "flex-end",
                  marginBottom: 5,
                }}
              >
                <RBSheet
                  ref={sheetRef}
                  closeOnDragDown={true}
                  height={250}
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
                  }}
                >
                  <RequestSheet sheetRef={sheetRef} />
                </RBSheet>
                <Button
                  title="Request IDs"
                  disabled={
                    requestLimit.user_limit <=
                      requestCountData.total_requested ||
                    isRequestDummyIdLoading
                  }
                  onPress={handleOpenSheet}
                  style={{
                    backgroundColor: COLORS.secondary,
                    borderRadius: 5,
                    marginTop: 10,
                    marginRight: 10,
                  }}
                  size={"sm"}
                />
              </View>
            </View>
            <View style={{ marginTop: 10 }}>
              <Text
                style={{ ...FONTS.h5, color: colors.title, marginLeft: 15 }}
              >
                My Request ID
              </Text>

              <View
                style={{
                  borderBottomWidth: 1,
                  borderBottomColor: COLORS.primaryLight,
                  paddingHorizontal: 10,
                  width: "100%",
                  paddingTop: 10,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    width: "100%",
                    paddingTop: 5,
                  }}
                >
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
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          ...FONTS.fontMedium,
                          fontSize: 16,
                          color: colors.title,
                        }}
                      >
                        {"My Total Request ID"}
                      </Text>
                      <Text
                        style={{
                          ...FONTS.fontRegular,
                          fontSize: 14,
                          color: colors.title,
                          opacity: 0.6,
                        }}
                      >
                        {(requestCountData.total_requested || 0) +
                          "/" +
                          (requestLimit.user_limit || 0)}
                      </Text>
                    </View>
                  </View>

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
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          ...FONTS.fontMedium,
                          fontSize: 16,
                          color: colors.title,
                        }}
                      >
                        {"My Total Pending ID"}
                      </Text>
                      <Text
                        style={{
                          ...FONTS.fontRegular,
                          fontSize: 14,
                          color: colors.title,
                          opacity: 0.6,
                        }}
                      >
                        {requestCountData.total_pending || 0}
                      </Text>
                    </View>
                  </View>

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
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          ...FONTS.fontMedium,
                          fontSize: 16,
                          color: colors.title,
                        }}
                      >
                        {"My Total Approved ID"}
                      </Text>
                      <Text
                        style={{
                          ...FONTS.fontRegular,
                          fontSize: 14,
                          color: colors.title,
                          opacity: 0.6,
                        }}
                      >
                        {requestCountData.total_approved || 0}
                      </Text>
                    </View>
                  </View>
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
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          ...FONTS.fontMedium,
                          fontSize: 16,
                          color: colors.title,
                        }}
                      >
                        {"My Total Rejected ID"}
                      </Text>
                      <Text
                        style={{
                          ...FONTS.fontRegular,
                          fontSize: 14,
                          color: colors.title,
                          opacity: 0.6,
                        }}
                      >
                        {requestCountData.total_rejected || 0}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              <View>
                <View
                  style={{
                    ...GlobalStyleSheet.card,
                    padding: 5,
                    backgroundColor: theme.dark
                      ? colors.card
                      : colors.background,
                  }}
                >
                  <View
                    style={{
                      flex: 1,
                      alignSelf: "stretch",
                      flexDirection: "row",
                    }}
                  >
                    <Text
                      style={{
                        ...styles.theadItem,
                        color: colors.text,
                        flex: 0.7,
                        paddingLeft: 15,
                      }}
                    >
                      My Request ID
                    </Text>
                    <Text style={{ ...styles.theadItem, color: colors.text }}>
                      Requested ID Count
                    </Text>
                    <Text
                      style={{
                        ...styles.theadItem,
                        color: colors.text,
                        flex: 0.5,
                        textAlign: "right",
                        paddingRight: 20,
                      }}
                    >
                      Status
                    </Text>
                  </View>
                  {isRequestDummyIdLoading ? (
                    [1, 2, 3, 4, 5].map((_, index) => (
                      <ShimmerPlaceHolder
                        key={index}
                        style={{
                          width: "100%",
                          height: 50,
                          marginBottom: 10,
                          borderRadius: 5,
                        }}
                      />
                    ))
                  ) : requestsData.length > 0 ? (
                    requestsData.map((data: any, index: number) => {
                      return (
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
                          ]}
                        >
                          <Text
                            style={[
                              {
                                ...styles.tbodyItem,
                                color: colors.title,
                                flex: 0.7,
                                paddingLeft: 15,
                              },
                            ]}
                          >
                            {data.request_dummy_id.substring(0, 10)}
                          </Text>
                          <Text
                            numberOfLines={1}
                            style={[
                              {
                                ...styles.tbodyItem,
                                color: colors.title,
                                flex: 0.2,
                                textAlign: "right",
                                paddingRight: 15,
                              },
                            ]}
                          >
                            {data.requested_count}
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
                            ]}
                          >
                            {data.status}
                          </Text>
                        </View>
                      );
                    })
                  ) : (
                    <Text
                      style={{
                        ...styles.tbodyItem,
                        color: colors.title,
                        padding: 15,
                        textAlign: "center",
                      }}
                    >
                      No requests found for this user.
                    </Text>
                  )}
                </View>
              </View>
            </View>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginTop: 20,
                marginHorizontal: 20,
                marginBottom: 20,
              }}
            >
              <Button
                title="Previous"
                onPress={handlePreviousPageRequestId}
                disabled={RequestIdpage === 1}
              />

              {isRequestDummyIdLoading ? (
                <></>
              ) : (
                <Text style={{ ...FONTS.h5, color: colors.text }}>
                  Page {RequestIdpage} of {totalRequestIdPages}
                </Text>
              )}

              <Button
                title="Next"
                onPress={handleNextPageRequestId}
                disabled={
                  RequestIdpage === (totalRequestIdPages || 1) ||
                  isRequestDummyIdLoading
                }
              />
            </View>
          </>
        ) : null}

        <View style={{ marginTop: 10 }}>
          <Text style={{ ...FONTS.h5, color: colors.title, marginLeft: 15 }}>
            My Team
          </Text>

          <View
            style={{
              borderBottomWidth: 1,
              borderBottomColor: COLORS.primaryLight,
              paddingHorizontal: 10,
              width: "100%",
              paddingTop: 10,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-around",
                width: "100%",
                paddingTop: 5,
              }}
            >
              <View
                style={{
                  width: user?.role === "COMPANY" ? "48%" : "100%",
                  height: 78,
                  borderRadius: 12,
                  backgroundColor: theme.dark
                    ? "rgba(255,255,255,.1)"
                    : colors.card,
                  padding: 10,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 40,
                  marginBottom: 15,
                  marginHorizontal: 5,
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      ...FONTS.fontMedium,
                      fontSize: 16,
                      color: colors.title,
                    }}
                  >
                    My Total Team{" "}
                  </Text>
                  <Text
                    style={{
                      ...FONTS.fontRegular,
                      fontSize: 14,
                      color: colors.title,
                      opacity: 0.6,
                    }}
                  >
                    {teamsCountData.my_total_team || 0}
                  </Text>
                </View>
              </View>
              {user?.role === "COMPANY" && (
                <View
                  style={{
                    height: 78,
                    width: "48%",
                    borderRadius: 12,
                    backgroundColor: theme.dark
                      ? "rgba(255,255,255,.1)"
                      : colors.card,
                    padding: 10,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 40,
                    marginBottom: 15,
                    marginHorizontal: 5,
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        ...FONTS.fontMedium,
                        fontSize: 16,
                        color: colors.title,
                      }}
                    >
                      My Total Referred{" "}
                    </Text>
                    <Text
                      style={{
                        ...FONTS.fontRegular,
                        fontSize: 14,
                        color: colors.title,
                        opacity: 0.6,
                      }}
                    >
                      {teamsCountData.my_total_referred || 0}
                    </Text>
                  </View>
                </View>
              )}
            </View>
          </View>

          <View>
            <View
              style={{
                ...GlobalStyleSheet.card,
                padding: 5,
                backgroundColor: theme.dark ? colors.card : colors.background,
              }}
            >
              <View
                style={{
                  flex: 1,
                  alignSelf: "stretch",
                  flexDirection: "row",
                }}
              >
                <Text
                  style={{
                    ...styles.theadItem,
                    color: colors.text,
                    flex: 0.6,
                    paddingLeft: 15,
                  }}
                >
                  User Id
                </Text>
                <Text style={{ ...styles.theadItem, color: colors.text }}>
                  User Name
                </Text>
                <Text
                  style={{
                    ...styles.theadItem,
                    color: colors.text,
                    flex: 0.5,
                    textAlign: "right",
                    paddingRight: 20,
                  }}
                >
                  Referred
                </Text>
              </View>

              {isTeamLoading ? (
                [1, 2, 3, 4, 5].map((_, index) => (
                  <ShimmerPlaceHolder
                    key={index}
                    style={{
                      width: "100%",
                      height: 50,
                      marginBottom: 10,
                      borderRadius: 5,
                    }}
                  />
                ))
              ) : teamsData && teamsData.length > 0 ? (
                teamsData.map((child: any, index: any) => (
                  <View
                    key={child.user_id}
                    style={[
                      {
                        flex: 1,
                        alignSelf: "stretch",
                        flexDirection: "row",
                      },
                      index % 2 === 0 && { backgroundColor: colors.card },
                    ]}
                  >
                    <Text
                      style={{
                        ...styles.tbodyItem,
                        color: colors.title,
                        flex: 0.6,
                        paddingLeft: 15,
                      }}
                    >
                      {child.user_id}
                    </Text>
                    <Text
                      style={{
                        ...styles.tbodyItem,
                        color: colors.title,
                        flex: 1,
                      }}
                      numberOfLines={1}
                    >
                      {child.user_name}
                    </Text>
                    <Text
                      style={{
                        ...styles.tbodyItem,
                        color: colors.title,
                        flex: 0.5,
                        textAlign: "right",
                        paddingRight: 5,
                      }}
                    >
                      {child.child_count}
                    </Text>
                  </View>
                ))
              ) : (
                <Text
                  style={{
                    ...styles.tbodyItem,
                    color: colors.title,
                    padding: 15,
                    textAlign: "center",
                  }}
                >
                  No Team found for this user.
                </Text>
              )}
            </View>
          </View>
        </View>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginTop: 20,
            marginHorizontal: 20,
            marginBottom: 20,
          }}
        >
          <Button
            title="Previous"
            onPress={handlePreviousPageTeam}
            disabled={Teampage === 1}
          />
          {isTeamLoading ? (
            <></>
          ) : (
            <Text style={{ ...FONTS.h5, color: colors.text }}>
              Page {Teampage} of {totalTeamPages || 1}
            </Text>
          )}

          <Button
            title="Next"
            onPress={handleNextPageTeam}
            disabled={Teampage === (totalTeamPages || 1) || isTeamLoading}
          />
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

export default RequestID;
