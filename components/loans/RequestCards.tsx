import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { Calendar, User, Check, X, Send } from 'lucide-react-native';
import { lightTheme } from '@/constants/theme';
import { LoanRequestWithDetails } from '@/types/database';

const formatDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

// ── Received request card ─────────────────────────────────────────────────────
type ReceivedProps = {
  item: LoanRequestWithDetails;
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
  theme: typeof lightTheme;
};

export function ReceivedRequestCard({
  item,
  onAccept,
  onReject,
  theme,
}: ReceivedProps) {
  const styles: Record<string, any> = createStyles(theme);

  const requesterName = item.requester_profile
    ? [item.requester_profile.first_name, item.requester_profile.last_name]
        .filter(Boolean)
        .join(' ') || 'Utilisateur'
    : 'Utilisateur';

  const statusConfig = {
    pending: {
      label: 'En attente',
      color: theme.warning,
      bg: theme.warning + '20',
    },
    accepted: {
      label: 'Acceptée',
      color: theme.success,
      bg: theme.success + '20',
    },
    rejected: { label: 'Refusée', color: theme.error, bg: theme.error + '20' },
  }[item.status];

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleContainer}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {item.book?.title || 'Livre inconnu'}
          </Text>
          <View
            style={[styles.statusBadge, { backgroundColor: statusConfig.bg }]}
          >
            <Text style={[styles.statusText, { color: statusConfig.color }]}>
              {statusConfig.label}
            </Text>
          </View>
        </View>
      </View>
      <View style={styles.cardInfo}>
        <View style={styles.infoRow}>
          <User size={16} color={theme.textSecondary} />
          <Text style={styles.infoText}>Demandé par {requesterName}</Text>
        </View>
        <View style={styles.infoRow}>
          <Calendar size={16} color={theme.textSecondary} />
          <Text style={styles.infoText}>{formatDate(item.created_at)}</Text>
        </View>
        {item.message && (
          <View style={styles.messageContainer}>
            <Text style={styles.messageText}>« {item.message} »</Text>
          </View>
        )}
      </View>
      {item.status === 'pending' && (
        <View style={styles.requestActions}>
          <TouchableOpacity
            style={[styles.requestActionButton, styles.acceptButton]}
            onPress={() => onAccept(item.id)}
          >
            <Check size={18} color="#FFFFFF" />
            <Text style={styles.requestActionText}>Accepter</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.requestActionButton, styles.rejectButton]}
            onPress={() => onReject(item.id)}
          >
            <X size={18} color="#FFFFFF" />
            <Text style={styles.requestActionText}>Refuser</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

// ── Sent request card ─────────────────────────────────────────────────────────
type SentProps = {
  item: any;
  theme: typeof lightTheme;
};

export function SentRequestCard({ item, theme }: SentProps) {
  const styles: Record<string, any> = createStyles(theme);

  const statusConfig = (
    {
      pending: {
        label: 'En attente',
        color: theme.warning,
        bg: theme.warning + '20',
      },
      accepted: {
        label: 'Acceptée',
        color: theme.success,
        bg: theme.success + '20',
      },
      rejected: {
        label: 'Refusée',
        color: theme.error,
        bg: theme.error + '20',
      },
    } as Record<string, { label: string; color: string; bg: string }>
  )[item.status] || {
    label: item.status,
    color: theme.textSecondary,
    bg: theme.surface,
  };

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleContainer}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {item.book?.title || 'Livre inconnu'}
          </Text>
          <View
            style={[styles.statusBadge, { backgroundColor: statusConfig.bg }]}
          >
            <Text style={[styles.statusText, { color: statusConfig.color }]}>
              {statusConfig.label}
            </Text>
          </View>
        </View>
      </View>
      <View style={styles.cardInfo}>
        <View style={styles.infoRow}>
          <Send size={16} color={theme.textSecondary} />
          <Text style={styles.infoText}>
            Envoyée le {formatDate(item.created_at)}
          </Text>
        </View>
        {item.message && (
          <View style={styles.messageContainer}>
            <Text style={styles.messageText}>« {item.message} »</Text>
          </View>
        )}
      </View>
    </View>
  );
}

// ── Shared styles ─────────────────────────────────────────────────────────────
const createStyles = (theme: typeof lightTheme) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.card,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: theme.border,
      shadowColor: Platform.OS === 'ios' ? '#000' : undefined,
      shadowOffset: Platform.OS === 'ios' ? { width: 0, height: 2 } : undefined,
      shadowOpacity: Platform.OS === 'ios' ? 0.04 : undefined,
      shadowRadius: Platform.OS === 'ios' ? 8 : undefined,
      elevation: Platform.OS === 'android' ? 2 : undefined,
    },
    cardHeader: { marginBottom: 12 },
    cardTitleContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: 8,
    },
    cardTitle: {
      flex: 1,
      fontSize: 16,
      fontWeight: '600' as const,
      color: theme.text,
    },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    statusText: { fontSize: 12, fontWeight: '600' as const },
    cardInfo: { gap: 8, marginBottom: 12 },
    infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    infoText: { fontSize: 14, color: theme.textSecondary },
    messageContainer: {
      backgroundColor: theme.surface,
      borderRadius: 10,
      padding: 12,
      marginTop: 4,
    },
    messageText: {
      fontSize: 13,
      color: theme.textSecondary,
      fontStyle: 'italic' as const,
      lineHeight: 18,
    },
    requestActions: { flexDirection: 'row', gap: 10 },
    requestActionButton: {
      flex: 1,
      flexDirection: 'row',
      paddingVertical: 12,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },
    acceptButton: { backgroundColor: theme.success },
    rejectButton: { backgroundColor: theme.error },
    requestActionText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '600' as const,
    },
  });
