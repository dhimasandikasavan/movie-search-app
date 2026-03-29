import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import MovieCard from '../components/MovieCard';
import useSearchMovies from '../hooks/useSearchMovies';
import useTheme from '../hooks/useTheme';
import useAppStore from '../stores/useAppStore';
import type {Theme} from '../theme';
import type {Movie} from '../types/movie';
import type {RootStackParamList} from '../navigation/RootNavigator';

type SearchNav = NativeStackNavigationProp<RootStackParamList, 'Tabs'>;

const SearchScreen = () => {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation<SearchNav>();
  const inputRef = useRef<TextInput>(null);
  const [inputValue, setInputValue] = useState('');
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);

  const {recentSearches, addRecentSearch, removeRecentSearch} = useAppStore();

  const {data, isLoading, isFetchingNextPage, fetchNextPage, hasNextPage} = useSearchMovies(query);

  useEffect(() => {
    const t = setTimeout(() => setQuery(inputValue.trim()), 400);
    return () => clearTimeout(t);
  }, [inputValue]);

  const movies = useMemo(
    () => data?.pages.flatMap(page => page.results) ?? [],
    [data],
  );

  const handlePress = useCallback(
    (movie: Movie) => {
      if (query) addRecentSearch(query);
      navigation.navigate('Detail', {movieId: movie.id});
    },
    [navigation, query, addRecentSearch],
  );

  const handleSubmit = useCallback(() => {
    const val = inputValue.trim();
    if (val) addRecentSearch(val);
    Keyboard.dismiss();
  }, [inputValue, addRecentSearch]);

  const handleClear = useCallback(() => {
    setInputValue('');
    setQuery('');
    inputRef.current?.focus();
  }, []);

  const handleCancel = useCallback(() => {
    setInputValue('');
    setQuery('');
    setFocused(false);
    Keyboard.dismiss();
  }, []);

  const handleRecentPress = useCallback((keyword: string) => {
    setInputValue(keyword);
    setQuery(keyword);
    Keyboard.dismiss();
  }, []);

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const renderFooter = useCallback(() => {
    if (!isFetchingNextPage) {
      return null;
    }
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color={theme.colors.secondary} />
      </View>
    );
  }, [isFetchingNextPage, styles, theme]);

  const showRecent = focused && inputValue.trim().length === 0 && recentSearches.length > 0;
  const showIdle = !focused && inputValue.trim().length === 0;
  const showLoading = isLoading && query.length > 0;
  const showEmpty = !isLoading && query.length > 0 && movies.length === 0;
  const showResults = movies.length > 0;

  const renderBody = () => {
    if (showRecent) {
      return (
        <View style={styles.recentContainer}>
          <Text style={styles.sectionTitle}>Recent Searches</Text>
          {recentSearches.map(keyword => (
            <TouchableOpacity
              key={keyword}
              style={styles.recentItem}
              onPress={() => handleRecentPress(keyword)}>
              <Icon name="time-outline" size={18} color={theme.colors.text.secondary} style={styles.recentIcon} />
              <Text style={styles.recentText} numberOfLines={1}>
                {keyword}
              </Text>
              <TouchableOpacity
                hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}
                onPress={() => removeRecentSearch(keyword)}>
                <Icon name="close" size={14} color={theme.colors.text.secondary} />
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </View>
      );
    }

    if (showIdle) {
      return (
        <View style={styles.center}>
          <Icon name="search-outline" size={52} color={theme.colors.text.secondary} style={styles.idleIcon} />
          <Text style={styles.idleTitle}>Find your next movie</Text>
          <Text style={styles.idleSubtitle}>
            Search by title, actor or keyword
          </Text>
        </View>
      );
    }

    if (showLoading) {
      return (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.secondary} />
        </View>
      );
    }

    if (showEmpty) {
      return (
        <View style={styles.center}>
          <Icon name="film-outline" size={52} color={theme.colors.text.secondary} style={styles.idleIcon} />
          <Text style={styles.idleTitle}>No results found</Text>
          <Text style={styles.idleSubtitle}>
            Try a different keyword
          </Text>
        </View>
      );
    }

    if (showResults) {
      return (
        <FlatList
          data={movies}
          keyExtractor={item => item.id.toString()}
          renderItem={({item}) => (
            <MovieCard movie={item} onPress={handlePress} />
          )}
          contentContainerStyle={styles.list}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.5}
          ListFooterComponent={renderFooter}
          keyboardShouldPersistTaps="handled"
        />
      );
    }

    return null;
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <View style={styles.inputWrapper}>
          <Icon name="search-outline" size={18} color={theme.colors.text.secondary} style={styles.searchIcon} />
          <TextInput
            ref={inputRef}
            style={styles.input}
            placeholder="Search movies..."
            placeholderTextColor={theme.colors.text.secondary}
            value={inputValue}
            onChangeText={setInputValue}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onSubmitEditing={handleSubmit}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
          />
          {inputValue.length > 0 && (
            <TouchableOpacity
              onPress={handleClear}
              hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
              <Icon name="close-circle" size={18} color={theme.colors.text.secondary} />
            </TouchableOpacity>
          )}
        </View>
        {(focused || inputValue.length > 0) && (
          <TouchableOpacity
            onPress={handleCancel}
            style={styles.cancelButton}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        )}
      </View>

      {renderBody()}
    </View>
  );
};

const createStyles = (theme: Theme) =>
  StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.md,
    height: 40,
  },
  searchIcon: {
    marginRight: theme.spacing.xs,
  },
  input: {
    flex: 1,
    ...theme.typography.body,
    color: theme.colors.text.primary,
    paddingVertical: 0,
  },
  cancelButton: {
    marginLeft: theme.spacing.md,
  },
  cancelText: {
    ...theme.typography.body,
    color: theme.colors.secondary,
  },
  recentContainer: {
    paddingTop: theme.spacing.lg,
  },
  sectionTitle: {
    ...theme.typography.label,
    paddingHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border,
  },
  recentIcon: {
    marginRight: theme.spacing.md,
  },
  recentText: {
    flex: 1,
    ...theme.typography.body,
    color: theme.colors.text.primary,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xxxl,
  },
  idleIcon: {
    marginBottom: theme.spacing.lg,
  },
  idleTitle: {
    ...theme.typography.subheading,
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
  },
  idleSubtitle: {
    ...theme.typography.body,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
  list: {
    paddingVertical: theme.spacing.sm,
  },
  footer: {
    paddingVertical: theme.spacing.sm,
    alignItems: 'center',
  },
});

export default SearchScreen;
