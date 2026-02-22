import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  StatusBar,
} from 'react-native';
import Animated from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useAuth } from '@/contexts/AuthContext';
import { lightTheme, darkTheme } from '@/constants/theme';
import { findBook, deleteBook, updateBook } from '@/lib/api';
import { Book } from '@/types/database';
import { Quote, FileText, History, Info } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';

// Components
import BookDetailTabs, { TabKey } from '@/components/BookDetailTabs';
import AddContentModal from '@/components/AddContentModal';
import EditPurchaseInfoModal from '@/components/EditPurchaseInfoModal';
import ChangeCoverImageModal from '@/components/ChangeCoverImageModal';
import BookDetailHeader, { HEADER_MAX_HEIGHT } from '@/components/book/BookDetailHeader';
import BookInfoCard from '@/components/book/BookInfoCard';
import { DetailsTab, QuotesTab, NotesTab, LoansTab } from '@/components/book/BookDetailTabContent';

// Hooks
import { useBookLocalData } from '@/hooks/useBookLocalData';
import { useBookDetailAnimations } from '@/hooks/useBookDetailAnimations';

const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);

export default function BookDetailScreen() {
  const { id } = useLocalSearchParams();
  const { colorScheme } = useAuth();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const styles = createStyles(theme);
  const router = useRouter();

  // Book data
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);

  // UI states
  const [activeTab, setActiveTab] = useState<TabKey>('details');
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<'quote' | 'note'>('quote');
  const [purchaseModalVisible, setPurchaseModalVisible] = useState(false);
  const [coverModalVisible, setCoverModalVisible] = useState(false);
  const [coverLoading, setCoverLoading] = useState(false);

  // Custom hooks
  const {
    rating,
    currentPage,
    totalPages,
    quotes,
    notes,
    setRating,
    setCurrentPage,
    setTotalPages,
    addQuote,
    addNote,
    deleteQuote,
    deleteNote,
    clearLocalData,
    readingStatus,
    setReadingStatus,
    purchaseInfo,
    setPurchaseInfo,
  } = useBookLocalData(id as string);

  const {
    scrollHandler,
    headerAnimatedStyle,
    coverAnimatedStyle,
    titleAnimatedStyle,
  } = useBookDetailAnimations();

  useEffect(() => {
    if (id) {
      fetchBook();
    }
  }, [id]);

  const fetchBook = async () => {
    try {
      const { data, error } = await findBook(id as string);
      if (error) throw error;
      setBook(data);
    } catch (error) {
      console.error('Error fetching book:', error);
      Alert.alert('Erreur', 'Impossible de charger les détails du livre');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Supprimer le livre',
      'Êtes-vous sûr de vouloir supprimer ce livre ? Cette action est irréversible.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await deleteBook(id as string);
              if (error) throw error;
              await clearLocalData();
              Alert.alert('Succès', 'Le livre a été supprimé', [
                { text: 'OK', onPress: () => router.back() },
              ]);
            } catch (error: any) {
              Alert.alert('Erreur', error.message || 'Une erreur est survenue');
            }
          },
        },
      ]
    );
  };

  const handleDeleteQuote = (quoteId: string) => {
    Alert.alert('Supprimer', 'Supprimer cette citation ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => deleteQuote(quoteId) },
    ]);
  };

  const handleDeleteNote = (noteId: string) => {
    Alert.alert('Supprimer', 'Supprimer cette note ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => deleteNote(noteId) },
    ]);
  };

  const handleMarkAsRead = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setReadingStatus('read');
  };

  const handleChangeCover = async (newCoverUrl: string) => {
    if (!book) return;

    setCoverLoading(true);
    try {
      const { error } = await updateBook(id as string, {
        cover_image_url: newCoverUrl,
      });

      if (error) throw error;

      // Update local state
      setBook({
        ...book,
        cover_image_url: newCoverUrl,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Succès', 'La couverture a été mise à jour');
    } catch (error: any) {
      console.error('Error updating cover:', error);
      Alert.alert('Erreur', error.message || 'Impossible de mettre à jour la couverture');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setCoverLoading(false);
    }
  };

  const openModal = (type: 'quote' | 'note') => {
    setModalType(type);
    setModalVisible(true);
  };

  const tabs = [
    { key: 'details' as TabKey, label: 'Détails', icon: <Info size={16} color={activeTab === 'details' ? theme.primary : theme.textTertiary} /> },
    { key: 'quotes' as TabKey, label: 'Citations', icon: <Quote size={16} color={activeTab === 'quotes' ? theme.primary : theme.textTertiary} /> },
    { key: 'notes' as TabKey, label: 'Notes', icon: <FileText size={16} color={activeTab === 'notes' ? theme.primary : theme.textTertiary} /> },
    { key: 'loans' as TabKey, label: 'Prêts', icon: <History size={16} color={activeTab === 'loans' ? theme.primary : theme.textTertiary} /> },
  ];

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (!book) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.errorText}>Livre introuvable</Text>
      </View>
    );
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'details':
        return (
          <DetailsTab
            book={book}
            theme={theme}
            rating={rating}
            setRating={setRating}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            totalPages={totalPages}
            setTotalPages={setTotalPages}
            readingStatus={readingStatus}
            setReadingStatus={setReadingStatus}
            purchaseInfo={purchaseInfo}
            onEditPurchaseInfo={() => setPurchaseModalVisible(true)}
          />
        );
      case 'quotes':
        return (
          <QuotesTab
            theme={theme}
            quotes={quotes}
            onAddQuote={() => openModal('quote')}
            onDeleteQuote={handleDeleteQuote}
          />
        );
      case 'notes':
        return (
          <NotesTab
            theme={theme}
            notes={notes}
            onAddNote={() => openModal('note')}
            onDeleteNote={handleDeleteNote}
          />
        );
      case 'loans':
        return <LoansTab theme={theme} />;
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'}
        translucent
        backgroundColor="transparent"
      />

      {/* Animated Header with Parallax Cover */}
      <BookDetailHeader
        book={book}
        bookId={id as string}
        theme={theme}
        colorScheme={colorScheme}
        headerAnimatedStyle={headerAnimatedStyle}
        coverAnimatedStyle={coverAnimatedStyle}
        titleAnimatedStyle={titleAnimatedStyle}
        readingStatus={readingStatus}
        onDelete={handleDelete}
        onMarkAsRead={handleMarkAsRead}
        onChangeCover={() => setCoverModalVisible(true)}
      />

      {/* Scrollable Content */}
      <AnimatedScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        {/* Spacer for header */}
        <View style={{ height: HEADER_MAX_HEIGHT + 40 }} />

        {/* Book Info Card */}
        <BookInfoCard book={book} theme={theme} />

        {/* Tabs Navigation */}
        <BookDetailTabs
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          theme={theme}
        />

        {/* Tab Content */}
        {renderTabContent()}
      </AnimatedScrollView>

      {/* Add Content Modal */}
      <AddContentModal
        visible={modalVisible}
        type={modalType}
        onClose={() => setModalVisible(false)}
        onSubmit={modalType === 'quote' ? addQuote : addNote}
        theme={theme}
      />

      {/* Edit Purchase Info Modal */}
      <EditPurchaseInfoModal
        visible={purchaseModalVisible}
        purchaseInfo={purchaseInfo}
        onClose={() => setPurchaseModalVisible(false)}
        onSave={setPurchaseInfo}
        theme={theme}
      />

      {/* Change Cover Image Modal */}
      <ChangeCoverImageModal
        visible={coverModalVisible}
        currentCoverUrl={book.cover_image_url}
        onClose={() => setCoverModalVisible(false)}
        onSave={handleChangeCover}
        theme={theme}
      />
    </View>
  );
}

const createStyles = (theme: typeof lightTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    centerContent: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    errorText: {
      fontSize: 16,
      color: theme.textSecondary,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: 40,
    },
  });
