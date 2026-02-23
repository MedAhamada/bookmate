import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  StyleProp,
} from 'react-native';
import { Plus } from 'lucide-react-native';
import { lightTheme } from '@/constants/theme';

type Props = {
  onAddPress: () => void;
  theme: typeof lightTheme;
};

export function LibraryHeader({ onAddPress, theme }: Props) {
  const styles: StyleProp<any> = createStyles(theme);

  return (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>Ma Bibliothèque</Text>
      <TouchableOpacity style={styles.addButton} onPress={onAddPress}>
        <Plus size={22} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
}

const createStyles = (theme: typeof lightTheme) =>
  StyleSheet.create({
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 16,
    },
    headerTitle: {
      fontSize: 28,
      fontWeight: 'bold' as const,
      color: theme.text,
    },
    addButton: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: theme.primary,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: Platform.OS === 'ios' ? theme.primary : undefined,
      shadowOffset: Platform.OS === 'ios' ? { width: 0, height: 4 } : undefined,
      shadowOpacity: Platform.OS === 'ios' ? 0.3 : undefined,
      shadowRadius: Platform.OS === 'ios' ? 6 : undefined,
      elevation: Platform.OS === 'android' ? 6 : undefined,
    },
  });
