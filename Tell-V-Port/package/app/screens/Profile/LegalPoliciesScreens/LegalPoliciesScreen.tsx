import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useTheme } from '@react-navigation/native';
import Header from '../../../layout/Header';
import { FONTS, COLORS } from '../../../constants/theme';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../../navigation/RootStackParamList';

type LegalPolicyScreenProps = StackScreenProps<RootStackParamList, 'LegalPolicy'>;

const LegalPoliciesScreen = ({ navigation }: LegalPolicyScreenProps) => {
  const theme = useTheme();
  const { colors } = theme;

  const legalPolicies = [
    {
      id: '2',
      title: 'Terms of Use',
      route: 'Terms',
    },
    {
      id: '3',
      title: 'Privacy Policy',
      route: 'Privacy',
    },
    {
      id: '4',
      title: 'Shipping Policy',
      route: 'Shipping',
    },
    {
      id: '5',
      title: 'Returns and Refund Policy',
      route: 'Refund',
    },
  ];

  const renderItem = ({ item }:{item:any}) => (
    <TouchableOpacity
      style={styles.item}
      onPress={() => navigation.navigate(item.route)}
    >
      <Text style={[FONTS.fontMedium, { fontSize: 14, color: COLORS.title }]}>
        {item.title}
      </Text>
    </TouchableOpacity>
  );

  return (
    <>
      <Header title="Legal Policies" leftIcon="back" titleRight />
      <View style={styles.container}>
        <FlatList
          data={legalPolicies}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          // ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  item: {
    paddingVertical: 15,
    marginTop: 10,
    paddingHorizontal: 10,
    backgroundColor: '#F8F8F8',
    borderRadius: 8,
  },
  separator: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 5,
  },
});

export default LegalPoliciesScreen;