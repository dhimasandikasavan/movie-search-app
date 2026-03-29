import React, {useCallback, useMemo} from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useQueryClient} from '@tanstack/react-query';
import useAppStore from '../stores/useAppStore';
import type {Language} from '../stores/useAppStore';
import useTheme from '../hooks/useTheme';
import type {Theme} from '../theme';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const APP_VERSION: string = require('../../package.json').version;

const SettingsScreen: React.FC = () => {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const queryClient = useQueryClient();

  const isDarkMode = useAppStore(state => state.isDarkMode);
  const toggleDarkMode = useAppStore(state => state.toggleDarkMode);
  const language = useAppStore(state => state.language);
  const setLanguage = useAppStore(state => state.setLanguage);
  const favorites = useAppStore(state => state.favorites);
  const clearFavorites = useAppStore(state => state.clearFavorites);

  const handleLanguageChange = useCallback(
    (lang: Language) => {
      setLanguage(lang);
      queryClient.clear();
    },
    [setLanguage, queryClient],
  );

  const handleClearFavorites = useCallback(() => {
    Alert.alert(
      'Clear All Favorites',
      `Remove all ${favorites.length} favorited movie${favorites.length !== 1 ? 's' : ''}? This cannot be undone.`,
      [
        {text: 'Cancel', style: 'cancel'},
        {text: 'Clear All', style: 'destructive', onPress: clearFavorites},
      ],
    );
  }, [favorites.length, clearFavorites]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}>
      {/* ─── Appearance ─── */}
      <Text style={styles.sectionHeader}>Appearance</Text>
      <View style={styles.group}>
        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <Text style={styles.rowIcon}>🌙</Text>
            <Text style={styles.rowLabel}>Dark Mode</Text>
          </View>
          <Switch
            value={isDarkMode}
            onValueChange={toggleDarkMode}
            trackColor={{false: theme.colors.border, true: theme.colors.secondary}}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      {/* ─── Language ─── */}
      <Text style={styles.sectionHeader}>Language</Text>
      <View style={styles.group}>
        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <Text style={styles.rowIcon}>🌐</Text>
            <Text style={styles.rowLabel}>Content Language</Text>
          </View>
          <View style={styles.langRow}>
            <TouchableOpacity
              style={[
                styles.langBtn,
                language === 'en-US' && styles.langBtnActive,
              ]}
              onPress={() => handleLanguageChange('en-US')}>
              <Text
                style={[
                  styles.langBtnText,
                  language === 'en-US' && styles.langBtnActiveText,
                ]}>
                EN
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.langBtn,
                language === 'id-ID' && styles.langBtnActive,
              ]}
              onPress={() => handleLanguageChange('id-ID')}>
              <Text
                style={[
                  styles.langBtnText,
                  language === 'id-ID' && styles.langBtnActiveText,
                ]}>
                ID
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* ─── Data ─── */}
      <Text style={styles.sectionHeader}>Data</Text>
      <View style={styles.group}>
        <TouchableOpacity
          style={[styles.row, favorites.length === 0 && styles.rowDisabled]}
          onPress={handleClearFavorites}
          disabled={favorites.length === 0}
          activeOpacity={0.7}>
          <View style={styles.rowLeft}>
            <Text style={styles.rowIcon}>🗑️</Text>
            <View>
              <Text
                style={[
                  styles.rowLabel,
                  favorites.length === 0 && styles.rowLabelMuted,
                ]}>
                Clear All Favorites
              </Text>
              <Text style={styles.rowSub}>
                {favorites.length} movie{favorites.length !== 1 ? 's' : ''} saved
              </Text>
            </View>
          </View>
          {favorites.length > 0 && (
            <Text style={styles.chevron}>›</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* ─── About ─── */}
      <Text style={styles.sectionHeader}>About</Text>
      <View style={styles.group}>
        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <Text style={styles.rowIcon}>📱</Text>
            <Text style={styles.rowLabel}>App Version</Text>
          </View>
          <Text style={styles.rowValue}>{APP_VERSION}</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      paddingBottom: theme.spacing.xxxl,
    },
    sectionHeader: {
      ...theme.typography.label,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      fontSize: 11,
      marginTop: theme.spacing.xxl,
      marginBottom: theme.spacing.xs,
      marginHorizontal: theme.spacing.lg,
    },
    group: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.colors.border,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.colors.border,
      backgroundColor: theme.colors.card,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
    },
    rowDisabled: {
      opacity: 0.5,
    },
    rowLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.md,
    },
    rowIcon: {
      fontSize: 20,
    },
    rowLabel: {
      ...theme.typography.body,
    },
    rowLabelMuted: {
      color: theme.colors.text.secondary,
    },
    rowSub: {
      ...theme.typography.caption,
      marginTop: 2,
    },
    rowValue: {
      ...theme.typography.body,
      color: theme.colors.text.secondary,
    },
    chevron: {
      fontSize: 22,
      color: theme.colors.text.secondary,
    },
    langRow: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
    },
    langBtn: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.borderRadius.full,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    langBtnActive: {
      backgroundColor: theme.colors.secondary,
      borderColor: theme.colors.secondary,
    },
    langBtnText: {
      ...theme.typography.caption,
      fontWeight: '600' as const,
      color: theme.colors.text.secondary,
    },
    langBtnActiveText: {
      color: theme.colors.text.inverse,
    },
  });

export default SettingsScreen;
