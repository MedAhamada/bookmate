import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  LayoutAnimation,
  UIManager,
  Platform,
  StyleProp,
} from 'react-native';
import {
  Search,
  BookMarked,
  BookOpen,
  BookCheck,
  RotateCcw,
  BookCopy,
  SlidersHorizontal,
} from 'lucide-react-native';
import { lightTheme } from '@/constants/theme';
import {
  LibraryFilterStatus,
  LibraryFilterReadingStatus,
} from '@/hooks/useLibraryFilters';
import { ReadingStatus } from '@/hooks/useBookLocalData';
import SearchableSelect from '@/components/SearchableSelect';

// Activer LayoutAnimation sur Android
if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type Props = {
  // Recherche
  searchQuery: string;
  onSearchChange: (v: string) => void;

  // Filtres
  filterStatus: LibraryFilterStatus;
  onFilterStatusChange: (v: LibraryFilterStatus) => void;
  filterGenre: string;
  onFilterGenreChange: (v: string) => void;
  filterAuthor: string;
  onFilterAuthorChange: (v: string) => void;
  filterReadingStatus: LibraryFilterReadingStatus;
  onFilterReadingStatusChange: (v: LibraryFilterReadingStatus) => void;

  // Données dynamiques
  uniqueGenres: string[];
  uniqueAuthors: string[];

  // Compteurs pour chips statiques
  availableCount: number;
  borrowedCount: number;
  totalCount: number;

  // Contrôle affichage
  expanded: boolean;
  onExpandToggle: () => void;
  activeFilterCount: number;
  onReset: () => void;

  theme: typeof lightTheme;
};

// ─── Chip générique ──────────────────────────────────────────────────────────
function FilterChip({
  active,
  label,
  onPress,
  icon,
  styles,
}: {
  active: boolean;
  label: string;
  onPress: () => void;
  icon?: React.ReactNode;
  styles: any;
}) {
  return (
    <TouchableOpacity
      style={[styles.chip, active && styles.chipActive]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.chipInner}>
        {icon}
        <Text style={[styles.chipText, active && styles.chipTextActive]}>
          {label}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

// ─── Config statut de lecture ─────────────────────────────────────────────────
const READING_STATUS_CONFIG: {
  value: ReadingStatus;
  label: string;
  icon: (color: string) => React.ReactNode;
}[] = [
  {
    value: 'to_read',
    label: 'À lire',
    icon: (c) => <BookMarked size={13} color={c} />,
  },
  {
    value: 'reading',
    label: 'En cours',
    icon: (c) => <BookOpen size={13} color={c} />,
  },
  {
    value: 'read',
    label: 'Lu',
    icon: (c) => <BookCheck size={13} color={c} />,
  },
];

// ─── Composant principal ──────────────────────────────────────────────────────
export function LibraryFilterBar({
  searchQuery,
  onSearchChange,
  filterStatus,
  onFilterStatusChange,
  filterGenre,
  onFilterGenreChange,
  filterAuthor,
  onFilterAuthorChange,
  filterReadingStatus,
  onFilterReadingStatusChange,
  uniqueGenres,
  uniqueAuthors,
  availableCount,
  borrowedCount,
  totalCount,
  expanded,
  onExpandToggle,
  activeFilterCount,
  onReset,
  theme,
}: Props) {
  const styles: StyleProp<any> = createStyles(theme);

  // Animer l'ouverture/fermeture
  const prevExpanded = useRef(expanded);
  useEffect(() => {
    if (prevExpanded.current !== expanded) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      prevExpanded.current = expanded;
    }
  }, [expanded]);

  // Convertir les listes en items pour SearchableSelect
  const genreItems = uniqueGenres.map((g) => ({ id: g, label: g }));
  const authorItems = uniqueAuthors.map((a) => ({ id: a, label: a }));

  // ─── Section statut ───────────────────────────────────────────────────────
  const StatusSection = () => (
    <View style={styles.sectionRow}>
      <Text style={styles.sectionLabel}>Statut</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        <FilterChip
          active={filterStatus === 'all'}
          label={`Tous (${totalCount})`}
          onPress={() => onFilterStatusChange('all')}
          styles={styles}
        />
        <FilterChip
          active={filterStatus === 'available'}
          label={`Disponible (${availableCount})`}
          onPress={() => onFilterStatusChange('available')}
          styles={styles}
        />
        <FilterChip
          active={filterStatus === 'borrowed'}
          label={`Emprunté (${borrowedCount})`}
          onPress={() => onFilterStatusChange('borrowed')}
          styles={styles}
        />
      </ScrollView>
    </View>
  );

  // ─── Section statut de lecture ────────────────────────────────────────────
  const ReadingStatusSection = () => (
    <View style={styles.sectionRow}>
      <Text style={styles.sectionLabel}>Lecture</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        <FilterChip
          active={filterReadingStatus === 'all'}
          label="Tous"
          onPress={() => onFilterReadingStatusChange('all')}
          icon={
            <BookCopy
              size={13}
              color={
                filterReadingStatus === 'all'
                  ? theme.primary
                  : theme.textSecondary
              }
            />
          }
          styles={styles}
        />
        {READING_STATUS_CONFIG.map(({ value, label, icon }) => {
          const active = filterReadingStatus === value;
          return (
            <FilterChip
              key={value}
              active={active}
              label={label}
              onPress={() => onFilterReadingStatusChange(value)}
              icon={icon(active ? theme.primary : theme.textSecondary)}
              styles={styles}
            />
          );
        })}
      </ScrollView>
    </View>
  );

  // ─── Section genre (SearchableSelect) ────────────────────────────────────
  const GenreSection = () =>
    uniqueGenres.length === 0 ? null : (
      <View style={styles.sectionRow}>
        <Text style={styles.sectionLabel}>Genre</Text>
        <View style={styles.selectWrapper}>
          <SearchableSelect
            items={genreItems}
            selectedId={filterGenre}
            onSelect={onFilterGenreChange}
            placeholder="Tous les genres"
            searchPlaceholder="Rechercher un genre..."
            theme={theme}
            noItemsText="Aucun genre trouvé"
          />
        </View>
      </View>
    );

  // ─── Section auteur (SearchableSelect) ───────────────────────────────────
  const AuthorSection = () =>
    uniqueAuthors.length === 0 ? null : (
      <View style={styles.sectionRow}>
        <Text style={styles.sectionLabel}>Auteur</Text>
        <View style={styles.selectWrapper}>
          <SearchableSelect
            items={authorItems}
            selectedId={filterAuthor}
            onSelect={onFilterAuthorChange}
            placeholder="Tous les auteurs"
            searchPlaceholder="Rechercher un auteur..."
            theme={theme}
            noItemsText="Aucun auteur trouvé"
          />
        </View>
      </View>
    );

  return (
    <View>
      {/* ── Barre de recherche + bouton filtre ───────────────────────── */}
      <View style={styles.searchWrapper}>
        <View style={styles.searchInputContainer}>
          <Search size={18} color={theme.textTertiary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher par titre, auteur, genre..."
            placeholderTextColor={theme.textTertiary}
            value={searchQuery}
            onChangeText={onSearchChange}
            returnKeyType="search"
          />
        </View>
        <TouchableOpacity
          style={[styles.filterToggle, expanded && styles.filterToggleActive]}
          onPress={onExpandToggle}
          activeOpacity={0.7}
        >
          <SlidersHorizontal
            size={20}
            color={activeFilterCount > 0 ? theme.primary : theme.textSecondary}
          />
          {activeFilterCount > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* ── Panel expandable ──────────────────────────────────────────── */}
      {expanded && (
        <View style={styles.filterPanel}>
          <View style={styles.divider} />
          <StatusSection />
          <ReadingStatusSection />
          <GenreSection />
          <AuthorSection />

          {activeFilterCount > 0 && (
            <TouchableOpacity
              style={styles.resetButton}
              onPress={onReset}
              activeOpacity={0.7}
            >
              <RotateCcw size={14} color={theme.error} />
              <Text style={styles.resetText}>
                Réinitialiser les filtres ({activeFilterCount})
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

const createStyles = (theme: typeof lightTheme) =>
  StyleSheet.create({
    // ── Recherche
    searchWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingBottom: 12,
      gap: 10,
    },
    searchInputContainer: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface,
      borderRadius: 12,
      paddingHorizontal: 14,
      height: 46,
      gap: 10,
      borderWidth: 1,
      borderColor: theme.border,
    },
    searchInput: {
      flex: 1,
      fontSize: 15,
      color: theme.text,
    },
    filterToggle: {
      width: 46,
      height: 46,
      borderRadius: 12,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      justifyContent: 'center',
      alignItems: 'center',
    },
    filterToggleActive: {
      backgroundColor: theme.primary + '12',
      borderColor: theme.primary,
    },
    filterBadge: {
      position: 'absolute',
      top: -5,
      right: -5,
      minWidth: 16,
      height: 16,
      borderRadius: 8,
      backgroundColor: theme.primary,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 3,
      borderWidth: 1.5,
      borderColor: theme.background,
    },
    filterBadgeText: {
      color: '#FFFFFF',
      fontSize: 9,
      fontWeight: 'bold' as const,
    },

    // ── Panel filtres
    filterPanel: {
      paddingBottom: 8,
    },
    divider: {
      height: 1,
      backgroundColor: theme.border,
      marginHorizontal: 20,
      marginBottom: 10,
    },

    // ── Section ligne
    sectionRow: {
      marginBottom: 10,
    },
    sectionLabel: {
      fontSize: 11,
      fontWeight: '700' as const,
      color: theme.textTertiary,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      paddingHorizontal: 20,
      marginBottom: 6,
    },
    chipsRow: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      gap: 8,
      paddingRight: 28,
    },
    selectWrapper: {
      paddingHorizontal: 20,
    },

    // ── Chips
    chip: {
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 8,
      backgroundColor: theme.surface,
      borderWidth: 1.5,
      borderColor: theme.border,
    },
    chipActive: {
      backgroundColor: theme.primary + '12',
      borderColor: theme.primary,
    },
    chipInner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    chipText: {
      fontSize: 13,
      color: theme.textSecondary,
      fontWeight: '500' as const,
    },
    chipTextActive: {
      color: theme.primary,
      fontWeight: '600' as const,
    },

    // ── Réinitialiser
    resetButton: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'center',
      gap: 6,
      marginTop: 6,
      marginBottom: 4,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 8,
      backgroundColor: theme.error + '10',
      borderWidth: 1,
      borderColor: theme.error + '30',
    },
    resetText: {
      fontSize: 13,
      color: theme.error,
      fontWeight: '600' as const,
    },
  });
