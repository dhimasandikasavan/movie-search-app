import React, {useCallback, useMemo} from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import MovieCard from '../components/MovieCard';
import useMovies from '../hooks/useMovies';
import useTheme from '../hooks/useTheme';
import type {Theme} from '../theme';
import type {Movie} from '../types/movie';
import type {RootStackParamList} from '../navigation/RootNavigator';

type HomeNav = NativeStackNavigationProp<RootStackParamList, 'Tabs'>;

const HomeScreen = () => {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation<HomeNav>();
  const {data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage} = useMovies();

  const movies = useMemo(() => data?.pages.flatMap(p => p.results) ?? [], [data]);

  const handlePress = useCallback(
    (movie: Movie) => navigation.navigate('Detail', {movieId: movie.id}),
    [navigation],
  );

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

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.secondary} />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Something went wrong.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={movies}
        keyExtractor={item => item.id.toString()}
        renderItem={({item}) => <MovieCard movie={item} onPress={handlePress} />}
        contentContainerStyle={styles.list}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
      />
    </View>
  );
};

const createStyles = (theme: Theme) =>
  StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  list: {
    paddingVertical: theme.spacing.sm,
  },
  footer: {
    paddingVertical: theme.spacing.sm,
    alignItems: 'center',
  },
  errorText: {
    ...theme.typography.body,
    color: theme.colors.error,
  },
});

export default HomeScreen;
