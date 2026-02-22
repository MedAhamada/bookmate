import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
} from 'react-native';
import { ChevronDown, X } from 'lucide-react-native';

interface SearchableSelectProps {
  items: Array<{ id: string; label: string; subtitle?: string }>;
  selectedId: string;
  onSelect: (id: string) => void;
  placeholder: string;
  searchPlaceholder: string;
  theme: any;
  disabled?: boolean;
  error?: boolean;
  noItemsText?: string;
}

export default function SearchableSelect({
  items,
  selectedId,
  onSelect,
  placeholder,
  searchPlaceholder,
  theme,
  disabled = false,
  error = false,
  noItemsText = 'Aucun élément trouvé',
}: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredItems, setFilteredItems] = useState(items);

  const selectedItem = items.find((item) => item.id === selectedId);

  useEffect(() => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const filtered = items.filter(
        (item) =>
          item.label.toLowerCase().includes(query) ||
          item.subtitle?.toLowerCase().includes(query),
      );
      setFilteredItems(filtered);
    } else {
      setFilteredItems(items);
    }
  }, [searchQuery, items]);

  const handleOpen = () => {
    if (!disabled) {
      setIsOpen(true);
      setSearchQuery('');
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleSelect = (id: string) => {
    onSelect(id);
    handleClose();
  };

  const handleClear = () => {
    onSelect('');
  };

  return (
    <>
      <TouchableOpacity
        style={[
          styles.selectButton,
          {
            backgroundColor: theme.surface,
            borderColor: error ? theme.error : theme.border,
          },
          disabled && styles.selectButtonDisabled,
        ]}
        onPress={handleOpen}
        disabled={disabled}
      >
        <View style={styles.selectContent}>
          {selectedItem ? (
            <View style={styles.selectedItemContainer}>
              <View style={styles.selectedItemText}>
                <Text
                  style={[styles.selectedLabel, { color: theme.text }]}
                  numberOfLines={1}
                >
                  {selectedItem.label}
                </Text>
                {selectedItem.subtitle && (
                  <Text
                    style={[
                      styles.selectedSubtitle,
                      { color: theme.textSecondary },
                    ]}
                    numberOfLines={1}
                  >
                    {selectedItem.subtitle}
                  </Text>
                )}
              </View>
              {!disabled && (
                <TouchableOpacity
                  style={styles.clearButton}
                  onPress={handleClear}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <X size={18} color={theme.textTertiary} />
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <Text style={[styles.placeholder, { color: theme.textTertiary }]}>
              {placeholder}
            </Text>
          )}
        </View>
        {!disabled && <ChevronDown size={20} color={theme.textTertiary} />}
      </TouchableOpacity>

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={handleClose}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={handleClose}
        >
          <View
            style={[styles.modalContent, { backgroundColor: theme.surface }]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                {placeholder}
              </Text>
              <TouchableOpacity
                onPress={handleClose}
                style={styles.closeButton}
              >
                <X size={24} color={theme.text} />
              </TouchableOpacity>
            </View>

            <View
              style={[styles.searchContainer, { borderColor: theme.border }]}
            >
              <TextInput
                style={[styles.searchInput, { color: theme.text }]}
                placeholder={searchPlaceholder}
                placeholderTextColor={theme.textTertiary}
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus
              />
            </View>

            {filteredItems.length === 0 ? (
              <View style={styles.noItemsContainer}>
                <Text
                  style={[styles.noItemsText, { color: theme.textSecondary }]}
                >
                  {noItemsText}
                </Text>
              </View>
            ) : (
              <FlatList
                data={filteredItems}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.item,
                      { borderBottomColor: theme.border },
                      item.id === selectedId && {
                        backgroundColor: theme.primary + '10',
                      },
                    ]}
                    onPress={() => handleSelect(item.id)}
                  >
                    <Text
                      style={[
                        styles.itemLabel,
                        { color: theme.text },
                        item.id === selectedId && { fontWeight: '600' },
                      ]}
                      numberOfLines={1}
                    >
                      {item.label}
                    </Text>
                    {item.subtitle && (
                      <Text
                        style={[
                          styles.itemSubtitle,
                          { color: theme.textSecondary },
                        ]}
                        numberOfLines={1}
                      >
                        {item.subtitle}
                      </Text>
                    )}
                  </TouchableOpacity>
                )}
                keyboardShouldPersistTaps="handled"
                style={styles.list}
              />
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  selectButton: {
    height: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectButtonDisabled: {
    opacity: 0.6,
  },
  selectContent: {
    flex: 1,
    marginRight: 8,
  },
  selectedItemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectedItemText: {
    flex: 1,
    marginRight: 8,
  },
  selectedLabel: {
    fontSize: 16,
  },
  selectedSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  clearButton: {
    padding: 4,
  },
  placeholder: {
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    borderRadius: 16,
    maxHeight: '80%',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  closeButton: {
    padding: 4,
  },
  searchContainer: {
    margin: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 48,
    justifyContent: 'center',
  },
  searchInput: {
    fontSize: 16,
    flex: 1,
  },
  list: {
    maxHeight: 400,
  },
  item: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  itemLabel: {
    fontSize: 16,
  },
  itemSubtitle: {
    fontSize: 13,
    marginTop: 4,
  },
  noItemsContainer: {
    padding: 32,
    alignItems: 'center',
  },
  noItemsText: {
    fontSize: 14,
    fontStyle: 'italic',
  },
});
