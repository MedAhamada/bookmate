import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Animated,
  Pressable,
  TextStyle,
} from 'react-native';
import { Theme } from '@/constants/theme';

export type AlertButtonStyle = 'default' | 'cancel' | 'destructive';

export interface AlertButton {
  text: string;
  style?: AlertButtonStyle;
  onPress?: () => void;
}

export interface CustomAlertProps {
  visible: boolean;
  title: string;
  message?: string;
  buttons?: AlertButton[];
  theme: Theme;
  onDismiss?: () => void;
}

export default function CustomAlert({
  visible,
  title,
  message,
  buttons = [{ text: 'OK' }],
  theme,
  onDismiss,
}: CustomAlertProps) {
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          damping: 20,
          stiffness: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0.85);
      opacityAnim.setValue(0);
    }
  }, [visible]);

  const styles = createStyles(theme);

  const getButtonTextStyle = (style?: AlertButtonStyle): TextStyle => {
    if (style === 'destructive')
      return { color: theme.error, fontWeight: '600' };
    if (style === 'cancel')
      return { color: theme.textSecondary, fontWeight: '500' };
    return { color: theme.primary, fontWeight: '600' };
  };

  const resolvedButtons = buttons ?? [{ text: 'OK' }];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onDismiss}
    >
      <Animated.View style={[styles.overlay, { opacity: opacityAnim }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onDismiss} />
        <Animated.View
          style={[
            styles.card,
            { transform: [{ scale: scaleAnim }], opacity: opacityAnim },
          ]}
        >
          <Text style={styles.title as TextStyle}>{title}</Text>
          {message ? (
            <Text style={styles.message as TextStyle}>{message}</Text>
          ) : null}

          <View
            style={[
              styles.buttonsContainer,
              resolvedButtons.length > 1 && styles.buttonsRow,
            ]}
          >
            {resolvedButtons.map((btn, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.button,
                  resolvedButtons.length > 1 && styles.buttonFlex,
                  index > 0 &&
                    resolvedButtons.length > 1 &&
                    styles.buttonDividerLeft,
                  index > 0 &&
                    resolvedButtons.length === 1 &&
                    styles.buttonDividerTop,
                ]}
                onPress={() => {
                  btn.onPress?.();
                  onDismiss?.();
                }}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.buttonText as TextStyle,
                    getButtonTextStyle(btn.style),
                  ]}
                >
                  {btn.text}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 32,
    },
    card: {
      width: '100%',
      backgroundColor: theme.card,
      borderRadius: 16,
      overflow: 'hidden',
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15,
      shadowRadius: 24,
      elevation: 10,
    },
    title: {
      fontSize: 17,
      fontWeight: '700',
      color: theme.text,
      textAlign: 'center',
      paddingTop: 24,
      paddingHorizontal: 20,
    },
    message: {
      fontSize: 14,
      color: theme.textSecondary,
      textAlign: 'center',
      paddingTop: 8,
      paddingHorizontal: 20,
      paddingBottom: 4,
      lineHeight: 20,
    },
    buttonsContainer: {
      marginTop: 20,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    buttonsRow: {
      flexDirection: 'row',
    },
    button: {
      paddingVertical: 14,
      paddingHorizontal: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonFlex: {
      flex: 1,
    },
    buttonDividerLeft: {
      borderLeftWidth: 1,
      borderLeftColor: theme.border,
    },
    buttonDividerTop: {
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    buttonText: {
      fontSize: 16,
    },
  });
