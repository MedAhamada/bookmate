import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  StyleProp,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { lightTheme, darkTheme } from '@/constants/theme';
import { Calendar } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';

import { MainTab, RequestSubTab } from '@/types/loans';
import { useLoansData } from '@/hooks/useLoansData';
import { LoansHeader } from '@/components/loans/LoansHeader';
import { LoansFilterBar } from '@/components/loans/LoansFilterBar';
import { LoanCard } from '@/components/loans/LoanCard';
import { BorrowingCard } from '@/components/loans/BorrowingCard';
import {
  ReceivedRequestCard,
  SentRequestCard,
} from '@/components/loans/RequestCards';

export default function LoansScreen() {
  const { colorScheme } = useAuth();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const router = useRouter();

  const [mainTab, setMainTab] = useState<MainTab>('lent');
  const [requestSubTab, setRequestSubTab] = useState<RequestSubTab>('received');

  const {
    loans,
    loanFilter,
    setLoanFilter,
    loadingLoans,
    getFilteredLoans,
    isLoanOverdue,
    markLoanAsReturned,
    borrowings,
    borrowingFilter,
    setBorrowingFilter,
    loadingBorrowings,
    getFilteredBorrowings,
    isBorrowingOverdue,
    markBorrowingReturned,
    receivedRequests,
    sentRequests,
    loadingRequests,
    pendingCount,
    handleAcceptRequest,
    handleRejectRequest,
    refreshing,
    onRefresh,
  } = useLoansData();

  const styles: StyleProp<any> = createStyles(theme);

  function handleAddLoan() {
    router.push('/loan/add');
  }
  function handleAddBorrowing() {
    router.push('/borrowing/add');
  }
  function handleAddRequest() {
    router.push('/loan-request/add');
  }

  const isLoading =
    (mainTab === 'lent' && loadingLoans) ||
    (mainTab === 'borrowed' && loadingBorrowings) ||
    (mainTab === 'requests' && loadingRequests);

  const renderEmptyState = (message: string) => (
    <View style={styles.emptyState}>
      <Calendar size={64} color={theme.textTertiary} />
      <Text style={styles.emptyTitle}>Rien à afficher</Text>
      <Text style={styles.emptySubtitle}>{message}</Text>
    </View>
  );

  function renderContent() {
    if (mainTab === 'lent') {
      return (
        <FlatList
          data={getFilteredLoans()}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <LoanCard
              item={item}
              isOverdue={isLoanOverdue(item)}
              onMarkReturned={markLoanAsReturned}
              theme={theme}
            />
          )}
          ListEmptyComponent={renderEmptyState(
            loanFilter === 'active'
              ? "Vous n'avez aucun prêt en cours"
              : loanFilter === 'returned'
                ? "Aucun livre n'a été retourné"
                : 'Commencez par prêter des livres',
          )}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={theme.primary}
            />
          }
        />
      );
    }

    if (mainTab === 'borrowed') {
      return (
        <FlatList
          data={getFilteredBorrowings()}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <BorrowingCard
              item={item}
              isOverdue={isBorrowingOverdue(item)}
              onMarkReturned={markBorrowingReturned}
              theme={theme}
            />
          )}
          ListEmptyComponent={renderEmptyState(
            borrowingFilter === 'active'
              ? "Vous n'avez aucun emprunt en cours"
              : borrowingFilter === 'returned'
                ? "Aucun livre n'a été rendu"
                : 'Commencez par enregistrer un emprunt',
          )}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={theme.primary}
            />
          }
        />
      );
    }

    if (requestSubTab === 'received') {
      return (
        <FlatList
          data={receivedRequests}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <ReceivedRequestCard
              item={item}
              onAccept={handleAcceptRequest}
              onReject={handleRejectRequest}
              theme={theme}
            />
          )}
          ListEmptyComponent={renderEmptyState('Aucune demande de prêt reçue')}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={theme.primary}
            />
          }
        />
      );
    }

    return (
      <FlatList
        data={sentRequests}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => <SentRequestCard item={item} theme={theme} />}
        ListEmptyComponent={renderEmptyState(
          "Vous n'avez envoyé aucune demande de prêt",
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.primary}
          />
        }
      />
    );
  }

  if (isLoading && !refreshing) {
    return (
      <SafeAreaView style={styles.container} edges={['top'] as Edge[]}>
        <LoansHeader
          mainTab={mainTab}
          setMainTab={setMainTab}
          pendingCount={pendingCount}
          onAddLoan={handleAddLoan}
          onAddBorrowing={handleAddBorrowing}
          onAddRequest={handleAddRequest}
          theme={theme}
        />
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top'] as Edge[]}>
      <LoansHeader
        mainTab={mainTab}
        setMainTab={setMainTab}
        pendingCount={pendingCount}
        onAddLoan={handleAddLoan}
        onAddBorrowing={handleAddBorrowing}
        onAddRequest={handleAddRequest}
        theme={theme}
      />
      <LoansFilterBar
        mainTab={mainTab}
        loans={loans}
        loanFilter={loanFilter}
        setLoanFilter={setLoanFilter}
        borrowings={borrowings}
        borrowingFilter={borrowingFilter}
        setBorrowingFilter={setBorrowingFilter}
        receivedRequests={receivedRequests}
        sentRequests={sentRequests}
        requestSubTab={requestSubTab}
        setRequestSubTab={setRequestSubTab}
        theme={theme}
      />
      {renderContent()}
    </SafeAreaView>
  );
}

const createStyles = (theme: typeof lightTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    centerContent: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    listContent: {
      paddingHorizontal: 20,
      paddingBottom: 20,
    },
    emptyState: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 60,
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: '600',
      color: theme.text,
      marginTop: 16,
      marginBottom: 8,
    },
    emptySubtitle: {
      fontSize: 14,
      color: theme.textSecondary,
      textAlign: 'center',
    },
  });
