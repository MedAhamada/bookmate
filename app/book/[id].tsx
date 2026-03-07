import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import Animated from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useAuth } from '@/contexts/AuthContext';
import { lightTheme, darkTheme } from '@/constants/theme';
import {
  findBook,
  deleteBook,
  updateBook,
  pickAndUploadBookCover,
} from '@/lib/api';
import { Book } from '@/types/database';
import {
  BookOpen,
  FileText,
  History,
  Info,
  Camera,
  Image as ImageIcon,
  Trash2,
  Link,
} from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import ActionMenuBottomSheet, {
  ActionMenuItem,
} from '@/components/ActionMenuBottomSheet';
import CoverUrlModal from '@/components/CoverUrlModal';

// Components
import BookDetailTabs, { TabKey } from '@/components/BookDetailTabs';
import AddContentModal from '@/components/AddContentModal';
import EditPurchaseInfoModal from '@/components/EditPurchaseInfoModal';
import EditDescriptionModal from '@/components/EditDescriptionModal';
import EditBookInfoModal, {
  BookInfoData,
} from '@/components/EditBookInfoModal';
import BookDetailHeader, {
  HEADER_MAX_HEIGHT,
} from '@/components/book/BookDetailHeader';
import BookInfoCard from '@/components/book/BookInfoCard';
import {
  DetailsTab,
  ReadingTab,
  NotesTab,
  LoansTab,
} from '@/components/book/BookDetailTabContent';

// Hooks
import { useBookLocalData } from '@/hooks/useBookLocalData';
import { useBookDetailAnimations } from '@/hooks/useBookDetailAnimations';
import { useAlert } from '@/hooks/useAlert';
import CustomAlert from '@/components/ui/CustomAlert';

const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);

export default function BookDetailScreen() {
  const { id } = useLocalSearchParams();
  const { user, colorScheme } = useAuth();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const styles = createStyles(theme);
  const router = useRouter();

  // Book data
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);

  // UI states
  const [activeTab, setActiveTab] = useState<TabKey>('details');
  const [noteModalVisible, setNoteModalVisible] = useState(false);
  const [purchaseModalVisible, setPurchaseModalVisible] = useState(false);
  const [descriptionModalVisible, setDescriptionModalVisible] = useState(false);
  const [bookInfoModalVisible, setBookInfoModalVisible] = useState(false);
  const [coverLoading, setCoverLoading] = useState(false);
  const [coverMenuVisible, setCoverMenuVisible] = useState(false);
  const [coverUrlModalVisible, setCoverUrlModalVisible] = useState(false);
  const { alertProps, showAlert } = useAlert();

  // Custom hooks
  const {
    rating,
    currentPage,
    totalPages,
    notes,
    setRating,
    setCurrentPage,
    setTotalPages,
    addNote,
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
      showAlert({
        title: 'Erreur',
        message: 'Impossible de charger les détails du livre',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    showAlert({
      title: 'Supprimer le livre',
      message:
        'Êtes-vous sûr de vouloir supprimer ce livre ? Cette action est irréversible.',
      buttons: [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await deleteBook(id as string);
              if (error) throw error;
              await clearLocalData();
              showAlert({
                title: 'Succès',
                message: 'Le livre a été supprimé',
                buttons: [{ text: 'OK', onPress: () => router.back() }],
              });
            } catch (error: any) {
              showAlert({
                title: 'Erreur',
                message: error.message || 'Une erreur est survenue',
              });
            }
          },
        },
      ],
    });
  };

  const handleDeleteNote = (noteId: string) => {
    showAlert({
      title: 'Supprimer',
      message: 'Supprimer cette note ?',
      buttons: [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => deleteNote(noteId),
        },
      ],
    });
  };

  const handleMarkAsRead = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setReadingStatus('read');
  };

  const handleChangeCover = () => {
    if (!book || !user) return;
    setCoverMenuVisible(true);
  };

  const handleDeleteCover = () => {
    showAlert({
      title: 'Supprimer la couverture',
      message: 'Êtes-vous sûr de vouloir supprimer la couverture de ce livre ?',
      buttons: [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            if (!book) return;
            setCoverLoading(true);
            try {
              const { error } = await updateBook(id as string, {
                cover_image_url: null,
              });
              if (error) throw error;
              setBook({ ...book, cover_image_url: undefined });
              Haptics.notificationAsync(
                Haptics.NotificationFeedbackType.Success,
              );
            } catch (error: any) {
              console.error('Error deleting cover:', error);
              showAlert({
                title: 'Erreur',
                message:
                  error.message || 'Impossible de supprimer la couverture',
              });
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            } finally {
              setCoverLoading(false);
            }
          },
        },
      ],
    });
  };

  const handleCoverFromUrl = async (url: string) => {
    if (!book) return;
    setCoverLoading(true);
    try {
      const { error } = await updateBook(id as string, {
        cover_image_url: url,
      });
      if (error) throw error;
      setBook({ ...book, cover_image_url: url });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error: any) {
      console.error('Error updating cover from URL:', error);
      showAlert({
        title: 'Erreur',
        message: error.message || 'Impossible de mettre à jour la couverture',
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setCoverLoading(false);
    }
  };

  const coverMenuActions: ActionMenuItem[] = [
    {
      key: 'camera',
      label: 'Caméra',
      icon: <Camera size={22} color={theme.primary} />,
      onPress: () => uploadCover('camera'),
    },
    {
      key: 'gallery',
      label: 'Galerie',
      icon: <ImageIcon size={22} color={theme.primary} />,
      onPress: () => uploadCover('gallery'),
    },
    {
      key: 'url',
      label: 'Lien internet',
      icon: <Link size={22} color={theme.primary} />,
      onPress: () => setCoverUrlModalVisible(true),
    },
    {
      key: 'deleteCover',
      label: 'Supprimer',
      icon: <Trash2 size={22} color={theme.error} />,
      onPress: handleDeleteCover,
      color: theme.error,
      disabled: !book?.cover_image_url,
      disabledLabel: 'Aucune couverture à supprimer',
    },
  ];

  const uploadCover = async (source: 'camera' | 'gallery') => {
    if (!book || !user) return;

    setCoverLoading(true);
    try {
      const newCoverUrl = await pickAndUploadBookCover(
        user.id,
        id as string,
        source,
      );
      if (newCoverUrl) {
        const { error } = await updateBook(id as string, {
          cover_image_url: newCoverUrl,
        });

        if (error) throw error;

        setBook({
          ...book,
          cover_image_url: newCoverUrl,
        });

        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error: any) {
      console.error('Error updating cover:', error);
      showAlert({
        title: 'Erreur',
        message: error.message || 'Impossible de mettre à jour la couverture',
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setCoverLoading(false);
    }
  };

  const handleSaveDescription = async (description: string) => {
    if (!book) return;
    try {
      const { error } = await updateBook(id as string, {
        description: description || undefined,
      });
      if (error) throw error;
      setBook({ ...book, description: description || undefined });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error: any) {
      console.error('Error updating description:', error);
      showAlert({
        title: 'Erreur',
        message: error.message || 'Impossible de mettre à jour la description',
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleSaveBookInfo = async (info: BookInfoData) => {
    if (!book) return;
    try {
      const { error } = await updateBook(id as string, {
        genre: info.genre,
        language: info.language,
        condition: info.condition,
        copies: info.copies,
      });
      if (error) throw error;
      setBook({
        ...book,
        genre: info.genre,
        language: info.language,
        condition: info.condition,
        copies: info.copies,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error: any) {
      console.error('Error updating book info:', error);
      showAlert({
        title: 'Erreur',
        message:
          error.message || 'Impossible de mettre à jour les informations',
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const tabs = [
    {
      key: 'details' as TabKey,
      label: 'Détails',
      icon: (
        <Info
          size={16}
          color={activeTab === 'details' ? theme.primary : theme.textTertiary}
        />
      ),
    },
    {
      key: 'reading' as TabKey,
      label: 'Lecture',
      icon: (
        <BookOpen
          size={16}
          color={activeTab === 'reading' ? theme.primary : theme.textTertiary}
        />
      ),
    },
    {
      key: 'notes' as TabKey,
      label: 'Notes',
      icon: (
        <FileText
          size={16}
          color={activeTab === 'notes' ? theme.primary : theme.textTertiary}
        />
      ),
    },
    {
      key: 'loans' as TabKey,
      label: 'Prêts',
      icon: (
        <History
          size={16}
          color={activeTab === 'loans' ? theme.primary : theme.textTertiary}
        />
      ),
    },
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
            purchaseInfo={purchaseInfo}
            onEditPurchaseInfo={() => setPurchaseModalVisible(true)}
            onEditDescription={() => setDescriptionModalVisible(true)}
            onEditBookInfo={() => setBookInfoModalVisible(true)}
          />
        );
      case 'reading':
        return (
          <ReadingTab
            theme={theme}
            rating={rating}
            setRating={setRating}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            totalPages={totalPages}
            setTotalPages={setTotalPages}
            readingStatus={readingStatus}
            setReadingStatus={setReadingStatus}
          />
        );
      case 'notes':
        return (
          <NotesTab
            theme={theme}
            notes={notes}
            onAddNote={() => setNoteModalVisible(true)}
            onDeleteNote={handleDeleteNote}
          />
        );
      case 'loans':
        return <LoansTab theme={theme} bookId={id as string} />;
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
        onChangeCover={handleChangeCover}
        coverLoading={coverLoading}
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
        <BookInfoCard
          book={book}
          theme={theme}
          onChangeCover={handleChangeCover}
          coverLoading={coverLoading}
        />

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

      {/* Add Note Modal */}
      <AddContentModal
        visible={noteModalVisible}
        type={'note'}
        onClose={() => setNoteModalVisible(false)}
        onSubmit={addNote}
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

      {/* Edit Description Modal */}
      <EditDescriptionModal
        visible={descriptionModalVisible}
        description={book?.description || ''}
        onClose={() => setDescriptionModalVisible(false)}
        onSave={handleSaveDescription}
        theme={theme}
      />

      {/* Edit Book Info Modal */}
      <EditBookInfoModal
        visible={bookInfoModalVisible}
        bookInfo={{
          genre: book?.genre || '',
          language: book?.language ?? 'fr',
          condition: book?.condition ?? 'good',
          copies: book?.copies ?? 1,
        }}
        onClose={() => setBookInfoModalVisible(false)}
        onSave={handleSaveBookInfo}
        theme={theme}
      />

      {/* Cover Change Bottom Sheet */}
      <ActionMenuBottomSheet
        visible={coverMenuVisible}
        onClose={() => setCoverMenuVisible(false)}
        actions={coverMenuActions}
        theme={theme}
        title="Changer la couverture"
      />

      {/* Cover URL Modal */}
      <CoverUrlModal
        visible={coverUrlModalVisible}
        onClose={() => setCoverUrlModalVisible(false)}
        onSave={handleCoverFromUrl}
        theme={theme}
      />

      <CustomAlert {...alertProps} theme={theme} />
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
