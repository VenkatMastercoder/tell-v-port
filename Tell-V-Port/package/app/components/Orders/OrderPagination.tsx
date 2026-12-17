import { Feather } from "@expo/vector-icons";
import { Text } from "react-native";
import { TouchableOpacity, View } from "react-native";
import { COLORS, FONTS } from '../../constants/theme';
import { StyleSheet } from "react-native";
// components/Pagination.tsx
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const OrderPagination = ({ currentPage, totalPages, onPageChange }: PaginationProps) => {
  return (
    <View style={styles.paginationContainer}>
      <TouchableOpacity
        onPress={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        style={[styles.pageButton, currentPage <= 1 && styles.disabledButton]}
      >
        <Feather name="chevron-left" size={20} color={currentPage <= 1 ? '#999' : COLORS.primary} />
      </TouchableOpacity>

      <Text style={styles.pageText}>Page {currentPage} of {totalPages}</Text>

      <TouchableOpacity
        onPress={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        style={[styles.pageButton, currentPage >= totalPages && styles.disabledButton]}
      >
        <Feather name="chevron-right" size={20} color={currentPage >= totalPages ? '#999' : COLORS.primary} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    marginHorizontal: 15,
    gap: 10,
    paddingHorizontal: 15,
    marginTop: 10
  },
  pageButton: {
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.primary
  },
  disabledButton: {
    borderColor: '#999',
    opacity: 0.5
  },
  pageText: {
    ...FONTS.fontMedium,
    fontSize: 14
  }
});

