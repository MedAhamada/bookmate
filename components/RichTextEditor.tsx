import React, { useRef, useEffect, useCallback } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import {
  RichEditor,
  RichToolbar,
  actions,
} from 'react-native-pell-rich-editor';
import { Theme } from '@/constants/theme';

interface RichTextEditorProps {
  value?: string;
  onChange: (html: string) => void;
  placeholder?: string;
  theme: Theme;
  minHeight?: number;
  autoFocus?: boolean;
}

export default function RichTextEditor({
  value = '',
  onChange,
  placeholder = 'Commencez à écrire...',
  theme,
  minHeight = 180,
  autoFocus = false,
}: RichTextEditorProps) {
  const editorMinHeight = minHeight ?? 180;
  const styles = createStyles(theme, editorMinHeight);
  const richText = useRef<RichEditor | null>(null);
  const scrollRef = useRef<ScrollView | null>(null);

  useEffect(() => {
    if (autoFocus) {
      setTimeout(() => {
        richText.current?.focusContentEditor();
      }, 300);
    }
  }, [autoFocus]);

  const handleCursorPosition = (scrollY: number) => {
    // Scroll to cursor position
    scrollRef.current?.scrollTo({ y: scrollY - 30, animated: true });
  };

  // Fonction getter pour le toolbar - c'est la méthode recommandée
  const getEditor = useCallback(() => richText.current!, []);

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        style={styles.scrollContainer}
        nestedScrollEnabled
        keyboardDismissMode="none"
      >
        <RichEditor
          ref={richText}
          style={styles.richEditor}
          editorStyle={{
            backgroundColor: theme.surface,
            color: theme.text,
            placeholderColor: theme.textTertiary,
            contentCSSText: `
              font-size: 16px;
              line-height: 24px;
              padding: 12px;
              min-height: ${editorMinHeight}px;
            `,
          }}
          placeholder={placeholder}
          initialContentHTML={value}
          onChange={onChange}
          onCursorPosition={handleCursorPosition}
          pasteAsPlainText={false}
          initialFocus={false}
          useContainer={true}
        />
      </ScrollView>
      <View style={styles.toolbarContainer}>
        <RichToolbar
          getEditor={getEditor}
          style={styles.toolbar}
          iconTint={theme.textSecondary}
          selectedIconTint={theme.primary}
          selectedButtonStyle={{ backgroundColor: theme.primary + '20' }}
          actions={[
            actions.setBold,
            actions.setItalic,
            actions.setUnderline,
            actions.setStrikethrough,
            actions.insertBulletsList,
            actions.insertOrderedList,
            actions.blockquote,
            actions.undo,
            actions.redo,
          ]}
        />
      </View>
    </View>
  );
}

const createStyles = (theme: Theme, minHeight: number) =>
  StyleSheet.create({
    container: {
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: theme.border,
      backgroundColor: theme.surface,
      overflow: 'hidden',
    },
    scrollContainer: {
      minHeight: minHeight,
      maxHeight: minHeight + 100,
    },
    richEditor: {
      minHeight: minHeight,
      backgroundColor: theme.surface,
    },
    toolbarContainer: {
      borderTopWidth: 1,
      borderTopColor: theme.border,
      backgroundColor: theme.background,
    },
    toolbar: {
      backgroundColor: theme.background,
      borderTopWidth: 0,
    },
  });
