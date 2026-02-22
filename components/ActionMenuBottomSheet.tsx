import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Dimensions,
  TextStyle,
  StyleProp,
} from 'react-native';
import { Theme } from '@/constants/theme';
import * as Haptics from 'expo-haptics';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export interface ActionMenuItem {
  key: string;
  label: string;
  icon: React.ReactNode;
  onPress: () => void;
  color?: string;
  disabled?: boolean;
  disabledLabel?: string;
}

interface ActionMenuBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  actions: ActionMenuItem[];
  theme: Theme;
  title?: string;
}

export default function ActionMenuBottomSheet({
  visible,
  onClose,
  actions,
  theme,
  title,
}: ActionMenuBottomSheetProps) {
  const styles = createStyles(theme);

  const handleActionPress = (action: ActionMenuItem) => {
    if (action.disabled) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onClose();
    // Petit délai pour laisser le modal se fermer avant l'action
    setTimeout(() => {
      action.onPress();
    }, 150);
  };

  const getActionLabelStyle = (action: ActionMenuItem): TextStyle => {
    const baseStyle = styles.actionLabel as TextStyle;
    return {
      ...baseStyle,
      ...(action.color && { color: action.color }),
      ...(action.disabled && (styles.actionLabelDisabled as TextStyle)),
    };
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.container}>
              {/* Handle bar */}
              <View style={styles.handleBar} />

              {/* Title */}
              {title && <Text style={styles.title as TextStyle}>{title}</Text>}

              {/* Actions */}
              <View style={styles.actionsContainer}>
                {actions.map((action, index) => (
                  <TouchableOpacity
                    key={action.key}
                    style={[
                      styles.actionItem,
                      index < actions.length - 1 && styles.actionItemBorder,
                      action.disabled && styles.actionItemDisabled,
                    ]}
                    onPress={() => handleActionPress(action)}
                    activeOpacity={action.disabled ? 1 : 0.7}
                  >
                    <View
                      style={[
                        styles.actionIconContainer,
                        {
                          backgroundColor:
                            (action.color || theme.primary) + '15',
                        },
                        action.disabled && styles.actionIconDisabled,
                      ]}
                    >
                      {action.icon}
                    </View>
                    <View style={styles.actionTextContainer}>
                      <Text style={getActionLabelStyle(action)}>
                        {action.label}
                      </Text>
                      {action.disabled && action.disabledLabel && (
                        <Text style={styles.disabledLabel as TextStyle}>
                          {action.disabledLabel}
                        </Text>
                      )}
                    </View>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Cancel button */}
              <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
                <Text style={styles.cancelText as TextStyle}>Annuler</Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'flex-end',
    },
    container: {
      backgroundColor: theme.card,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingBottom: 34, // Safe area bottom
      maxHeight: SCREEN_HEIGHT * 0.7,
    },
    handleBar: {
      width: 40,
      height: 4,
      backgroundColor: theme.border,
      borderRadius: 2,
      alignSelf: 'center',
      marginTop: 12,
      marginBottom: 16,
    },
    title: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.text,
      textAlign: 'center',
      marginBottom: 16,
      paddingHorizontal: 20,
    },
    actionsContainer: {
      paddingHorizontal: 16,
    },
    actionItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 14,
      paddingHorizontal: 8,
    },
    actionItemBorder: {
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    actionItemDisabled: {
      opacity: 0.5,
    },
    actionIconContainer: {
      width: 44,
      height: 44,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 14,
    },
    actionIconDisabled: {
      backgroundColor: theme.border + '30',
    },
    actionTextContainer: {
      flex: 1,
    },
    actionLabel: {
      fontSize: 16,
      fontWeight: '500',
      color: theme.text,
    },
    actionLabelDisabled: {
      color: theme.textTertiary,
    },
    disabledLabel: {
      fontSize: 13,
      color: theme.textTertiary,
      marginTop: 2,
    },
    cancelButton: {
      marginTop: 12,
      marginHorizontal: 16,
      paddingVertical: 14,
      backgroundColor: theme.surface,
      borderRadius: 12,
      alignItems: 'center',
    },
    cancelText: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textSecondary,
    },
  });
