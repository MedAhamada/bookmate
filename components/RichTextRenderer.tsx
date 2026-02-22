import React, { useMemo } from 'react';
import { useWindowDimensions, StyleSheet, View } from 'react-native';
import RenderHtml, {
  defaultSystemFonts,
  MixedStyleRecord,
} from 'react-native-render-html';
import { Theme } from '@/constants/theme';

interface RichTextRendererProps {
  html: string;
  theme: Theme;
  numberOfLines?: number;
  baseStyle?: object;
}

/**
 * Convertit du texte brut en HTML simple si nécessaire
 * (pour la rétro-compatibilité avec les anciennes données)
 */
function ensureHtml(content: string): string {
  if (!content) return '<p></p>';

  // Si le contenu commence par une balise HTML, on considère que c'est déjà du HTML
  const trimmed = content.trim();
  if (trimmed.startsWith('<')) {
    return trimmed;
  }

  // Sinon, on wrap le texte brut dans des paragraphes
  const paragraphs = content
    .split('\n\n')
    .map((p) => p.trim())
    .filter(Boolean);
  if (paragraphs.length === 0) {
    return `<p>${content}</p>`;
  }
  return paragraphs.map((p) => `<p>${p.replace(/\n/g, '<br/>')}</p>`).join('');
}

export default function RichTextRenderer({
  html,
  theme,
  numberOfLines,
  baseStyle,
}: RichTextRendererProps) {
  const { width } = useWindowDimensions();
  const styles = createStyles();

  const source = useMemo(
    () => ({
      html: ensureHtml(html),
    }),
    [html],
  );

  const tagsStyles: MixedStyleRecord = useMemo(
    () => ({
      body: {
        color: theme.textSecondary,
        fontSize: 14,
        lineHeight: 20,
        margin: 0,
        padding: 0,
        ...baseStyle,
      },
      p: {
        marginTop: 0,
        marginBottom: 8,
      },
      strong: {
        color: theme.text,
        fontWeight: '600',
      },
      em: {
        fontStyle: 'italic',
      },
      u: {
        textDecorationLine: 'underline',
      },
      s: {
        textDecorationLine: 'line-through',
      },
      blockquote: {
        borderLeftWidth: 3,
        borderLeftColor: theme.primary,
        paddingLeft: 12,
        marginLeft: 0,
        marginVertical: 8,
        fontStyle: 'italic',
        color: theme.textSecondary,
      },
      ul: {
        marginVertical: 4,
        paddingLeft: 16,
      },
      ol: {
        marginVertical: 4,
        paddingLeft: 16,
      },
      li: {
        marginBottom: 4,
      },
      h1: {
        fontSize: 20,
        fontWeight: '700',
        color: theme.text,
        marginTop: 12,
        marginBottom: 8,
      },
      h2: {
        fontSize: 18,
        fontWeight: '600',
        color: theme.text,
        marginTop: 10,
        marginBottom: 6,
      },
      h3: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.text,
        marginTop: 8,
        marginBottom: 4,
      },
      a: {
        color: theme.primary,
        textDecorationLine: 'underline',
      },
    }),
    [theme, baseStyle],
  );

  return (
    <View style={styles.container}>
      <RenderHtml
        contentWidth={width - 64}
        source={source}
        tagsStyles={tagsStyles}
        systemFonts={defaultSystemFonts}
        defaultTextProps={{
          numberOfLines: numberOfLines,
          ellipsizeMode: 'tail',
        }}
      />
    </View>
  );
}

const createStyles = () =>
  StyleSheet.create({
    container: {
      overflow: 'hidden',
    },
  });
