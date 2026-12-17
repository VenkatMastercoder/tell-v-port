import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { COLORS, FONTS } from "../../constants/theme";
import { GlobalStyleSheet } from "../../constants/StyleSheet";
import axiosInstance from "../../api/axiosInstance";

const ParentChildList = () => {
  const [loading, setLoading] = useState(true);
  const [children, setChildren] = useState<{ user_id: string, role: string, childRelations: { child: { user_id: string, name: string } }[] }[]>([]);
  const [totalChildrenCount, setTotalChildrenCount] = useState(0);
  const [pagination, setPagination] = useState({
    total_pages: 1,
    current_page: 1,
  });

  // Fetch children data from the API
  const fetchChildren = async (parent_id:string, page:string) => {
    try {
      setLoading(true);
      const response = await axiosInstance.get(`/your-api-endpoint`, {
        params: {
          parent_id: parent_id,
          page: page || 1,
          limit: 10,
        },
      });

      const data = response.data.data;
      setChildren(data.children);
      setTotalChildrenCount(data.total_children_count);
      setPagination(data.meta.pagination);
    } catch (error) {
      console.error("Failed to fetch children:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const parentId = "QfVqwd";
    fetchChildren(parentId, pagination.current_page.toString());
  }, []);

  const handleNextPage = () => {
    if (pagination.current_page < pagination.total_pages) {
      fetchChildren("QfVqwd", (pagination.current_page + 1).toString());
    }
  };

  const handlePrevPage = () => {
    if (pagination.current_page > 1) {
      fetchChildren("QfVqwd", (pagination.current_page - 1).toString());
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.primary }}>
      <View style={GlobalStyleSheet.container}>
        <Text style={[FONTS.fontMedium, { fontSize: 24, color: COLORS.card }]}>
          Children List
        </Text>
        <ScrollView contentContainerStyle={{ paddingVertical: 20 }}>
          {children.length > 0 ? (
            children.map((child, index) => (
              <View
                key={child.user_id}
                style={{
                  backgroundColor: COLORS.card,
                  marginBottom: 15,
                  padding: 15,
                  borderRadius: 10,
                }}
              >
                {child.childRelations.length > 0 && (
                  <View>
                    <Text style={[FONTS.fontMedium, { fontSize: 16, marginTop: 10 }]}>
                      Child Relations:
                    </Text>
                    {child.childRelations.map((relation, relIndex) => (
                      <Text key={relation.child.user_id} style={[FONTS.fontRegular, { fontSize: 14 }]}>
                        {relIndex + 1}. {relation.child.name} (ID: {relation.child.user_id})
                      </Text>
                    ))}
                  </View>
                )}
              </View>
            ))
          ) : (
            <Text>No children found.</Text>
          )}
        </ScrollView>

        {/* Pagination Controls */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            paddingBottom: 20,
          }}
        >
          <TouchableOpacity
            onPress={handlePrevPage}
            disabled={pagination.current_page === 1}
           
          >
            <Text style={[FONTS.fontMedium, { color: COLORS.card }]}>Previous</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleNextPage}
            disabled={pagination.current_page === pagination.total_pages}
            style={{
              padding: 10,
              borderRadius: 5,
            }}
          >
            <Text style={[FONTS.fontMedium, { color: COLORS.card }]}>Next</Text>
          </TouchableOpacity>
        </View>
        
      </View>
    </SafeAreaView>
  );
};

export default ParentChildList;