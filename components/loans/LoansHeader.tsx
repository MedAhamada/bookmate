import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  StyleProp,
} from 'react-native';
import {
  ArrowUpRight,
  ArrowDownLeft,
  Bell,
  Plus,
  BookMarked,
  BookUp,
  Send,
} from 'lucide-react-native';
import { lightTheme } from '@/constants/theme';
import { MainTab } from '@/types/loans';
import ActionMenuBottomSheet from '@/components/ActionMenuBottomSheet';

type Props = {
  mainTab: MainTab;
  setMainTab: (tab: MainTab) => void;
  pendingCount: number;
  onAddLoan: () => void;
  onAddBorrowing: () => void;
  onAddRequest: () => void;
  theme: typeof lightTheme;
};

export function LoansHeader({
  mainTab,
  setMainTab,
  pendingCount,
  onAddLoan,
  onAddBorrowing,
  onAddRequest,
  theme,
}: Props) {
  const styles: StyleProp<any> = createStyles(theme);
  const [sheetVisible, setSheetVisible] = useState(false);

  const tabs: {
    key: MainTab;
    label: string;
    icon: (active: boolean) => React.ReactNode;
    count?: number;
  }[] = [
    {
      key: 'lent',
      label: 'Prêtés',
      icon: (active) => (
        <ArrowUpRight
          size={18}
          color={active ? theme.primary : theme.textTertiary}
        />
      ),
    },
    {
      key: 'borrowed',
      label: 'Empruntés',
      icon: (active) => (
        <ArrowDownLeft
          size={18}
          color={active ? theme.primary : theme.textTertiary}
        />
      ),
    },
    {
      key: 'requests',
      label: 'Demandes',
      icon: (active) => (
        <Bell size={18} color={active ? theme.primary : theme.textTertiary} />
      ),
      count: pendingCount,
    },
  ];

  const sheetActions = [
    {
      key: 'loan',
      label: 'Ajouter un prêt',
      icon: <BookUp size={22} color={theme.primary} />,
      color: theme.primary,
      onPress: onAddLoan,
    },
    {
      key: 'borrowing',
      label: 'Enregistrer un emprunt',
      icon: <BookMarked size={22} color={theme.secondary} />,
      color: theme.secondary,
      onPress: onAddBorrowing,
    },
    {
      key: 'request',
      label: 'Faire une demande',
      icon: <Send size={22} color={theme.warning} />,
      color: theme.warning,
      onPress: onAddRequest,
    },
  ];

  return (
    <>
      <View>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Mes Prêts</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setSheetVisible(true)}
          >
            <Plus size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
        <View style={styles.mainTabContainer}>
          {tabs.map((tab) => {
            const isActive = mainTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={styles.mainTab}
                onPress={() => setMainTab(tab.key)}
                activeOpacity={0.7}
              >
                <View style={styles.mainTabInner}>
                  {tab.icon(isActive)}
                  <Text
                    style={[
                      styles.mainTabText,
                      isActive ? styles.mainTabTextActive : null,
                    ]}
                  >
                    {tab.label}
                  </Text>
                  {(tab.count ?? 0) > 0 && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{tab.count}</Text>
                    </View>
                  )}
                </View>
                <View
                  style={[
                    styles.mainTabUnderline,
                    isActive ? styles.mainTabUnderlineActive : null,
                  ]}
                />
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <ActionMenuBottomSheet
        visible={sheetVisible}
        onClose={() => setSheetVisible(false)}
        actions={sheetActions}
        theme={theme}
        title="Nouvelle entrée"
      />
    </>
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
    mainTabContainer: {
      flexDirection: 'row',
      marginHorizontal: 20,
      marginBottom: 4,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    mainTab: {
      flex: 1,
      paddingVertical: 10,
      paddingHorizontal: 4,
      alignItems: 'center',
      justifyContent: 'center',
    },
    mainTabInner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    mainTabText: {
      fontSize: 14,
      fontWeight: '600' as const,
      color: theme.textTertiary,
    },
    mainTabTextActive: {
      color: theme.primary,
      fontWeight: '700' as const,
    },
    mainTabUnderline: {
      marginTop: 8,
      height: 3,
      width: '70%',
      borderRadius: 2,
      backgroundColor: 'transparent',
    },
    mainTabUnderlineActive: {
      backgroundColor: theme.primary,
    },
    badge: {
      backgroundColor: theme.error,
      minWidth: 18,
      height: 18,
      borderRadius: 9,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 4,
    },
    badgeText: {
      color: '#FFFFFF',
      fontSize: 10,
      fontWeight: 'bold' as const,
    },
  });
