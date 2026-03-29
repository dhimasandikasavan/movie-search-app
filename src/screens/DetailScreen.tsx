import React, {useCallback, useLayoutEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {RootStackParamList} from '../navigation/RootNavigator';
import useMovieDetail from '../hooks/useMovieDetail';
import useAppStore from '../stores/useAppStore';
import ReviewBottomSheet from '../components/ReviewBottomSheet';
import useTheme from '../hooks/useTheme';
import type {Theme} from '../theme';
import type {CastMember, Review} from '../types/movie';

type Props = NativeStackScreenProps<RootStackParamList, 'Detail'>;

const formatRuntime = (minutes: number | null) => {
  if (!minutes) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

const formatDate = (dateStr: string) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const DetailScreen = ({route, navigation}: Props) => {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const {movieId} = route.params;
  const {movie, cast, reviews, isLoading, isError} = useMovieDetail(movieId);

  const [showSheet, setShowSheet] = useState(false);

  const isFav = useAppStore(state =>
    state.favorites.some(f => f.id === movieId),
  );
  const toggleFavorite = useAppStore(state => state.toggleFavorite);

  const handleToggleFav = useCallback(() => {
    if (!movie) return;
    toggleFavorite(movie);
  }, [movie, toggleFavorite]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={handleToggleFav}
          style={styles.headerBtn}
          disabled={!movie}>
          <Icon
            name={isFav ? 'heart' : 'heart-outline'}
            size={24}
            color={isFav ? theme.colors.error : theme.colors.text.inverse}
          />
        </TouchableOpacity>
      ),
    });
  }, [navigation, isFav, movie, handleToggleFav, styles]);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.secondary} />
      </View>
    );
  }

  if (isError || !movie) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Something went wrong.</Text>
      </View>
    );
  }

  const backdropUrl = movie.backdrop_path
    ? `https://image.tmdb.org/t/p/w780${movie.backdrop_path}`
    : null;
  const posterUrl = movie.poster_path
    ? `https://image.tmdb.org/t/p/w342${movie.poster_path}`
    : null;

  const year = movie.release_date ? new Date(movie.release_date).getFullYear().toString() : '';
  const meta = [formatRuntime(movie.runtime), year, movie.original_language.toUpperCase()]
    .filter(Boolean)
    .join('  ·  ');

  const renderCastItem = ({item}: {item: CastMember}) => {
    const photo = item.profile_path
      ? `https://image.tmdb.org/t/p/w185${item.profile_path}`
      : null;
    return (
      <View style={styles.castItem}>
        {photo ? (
          <Image source={{uri: photo}} style={styles.castPhoto} resizeMode="cover" />
        ) : (
          <View style={[styles.castPhoto, styles.castPhotoPlaceholder]} />
        )}
        <Text style={styles.castName} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.castChar} numberOfLines={2}>{item.character}</Text>
      </View>
    );
  };

  const renderReview = (review: Review) => (
    <View key={review.id} style={styles.reviewCard}>
      <View style={styles.reviewHeader}>
        <Text style={styles.reviewAuthor} numberOfLines={1}>{review.author}</Text>
        {review.author_details.rating !== null && (
          <View style={styles.reviewRatingRow}>
            <Icon name="star" size={12} color={theme.colors.rating} />
            <Text style={styles.reviewRating}> {review.author_details.rating}/10</Text>
          </View>
        )}
      </View>
      <Text style={styles.reviewDate}>{formatDate(review.created_at)}</Text>
      <Text style={styles.reviewContent} numberOfLines={4}>{review.content}</Text>
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {backdropUrl ? (
        <Image source={{uri: backdropUrl}} style={styles.backdrop} resizeMode="cover" />
      ) : (
        <View style={styles.backdrop} />
      )}

      {/* Poster + info */}
      <View style={styles.infoRow}>
        <View style={styles.posterShadow}>
          {posterUrl ? (
            <Image
              source={{uri: posterUrl}}
              style={styles.poster}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.poster} />
          )}
        </View>
        <View style={styles.infoText}>
          <Text style={styles.title}>{movie.title}</Text>
          {!!movie.tagline && (
            <Text style={styles.tagline}>{movie.tagline}</Text>
          )}
          <View style={styles.ratingBadgeRow}>
            <Icon name="star" size={14} color={theme.colors.rating} />
            <Text style={styles.ratingBadge}> {movie.vote_average.toFixed(1)} / 10</Text>
          </View>
          <Text style={styles.meta}>{meta}</Text>
          <Text style={styles.meta}>{formatDate(movie.release_date)}</Text>
        </View>
      </View>

      {/* Genres */}
      {movie.genres.length > 0 && (
        <View style={styles.genresRow}>
          {movie.genres.map(genre => (
            <View key={genre.id} style={styles.genreChip}>
              <Text style={styles.genreText}>{genre.name}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Overview */}
      {!!movie.overview && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <Text style={styles.overview}>{movie.overview}</Text>
        </View>
      )}

      {/* Cast */}
      {cast.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cast</Text>
          <FlatList
            data={cast.slice(0, 15)}
            keyExtractor={item => item.id.toString()}
            renderItem={renderCastItem}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.castList}
          />
        </View>
      )}

      {/* Rate this Movie */}
      <View style={styles.section}>
        <View style={styles.rateRow}>
          <Text style={styles.sectionTitle}>Rate this Movie</Text>
          <TouchableOpacity
            style={styles.rateBtn}
            onPress={() => setShowSheet(true)}>
            <View style={styles.rateBtnInner}>
              <Icon name="star" size={14} color={theme.colors.text.inverse} />
              <Text style={styles.rateBtnText}> Rate</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* TMDB Reviews */}
      {reviews.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Reviews ({reviews.length})
          </Text>
          {reviews.slice(0, 5).map(renderReview)}
        </View>
      )}

      <View style={styles.bottomPad} />

      <ReviewBottomSheet
        visible={showSheet}
        onClose={() => setShowSheet(false)}
        movieId={movieId}
      />
    </ScrollView>
  );
};

const createStyles = (theme: Theme) => StyleSheet.create({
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
  errorText: {
    ...theme.typography.body,
    color: theme.colors.error,
  },
  headerBtn: {
    marginRight: theme.spacing.sm,
  },
  backdrop: {
    width: '100%',
    height: 210,
    backgroundColor: theme.colors.skeleton,
  },
  // Poster + info row
  infoRow: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.lg,
    marginTop: -56,
    marginBottom: theme.spacing.lg,
    alignItems: 'flex-end',
  },
  posterShadow: {
    ...theme.shadows.card,
    borderRadius: theme.borderRadius.md,
  },
  poster: {
    width: 100,
    height: 150,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.skeleton,
  },
  infoText: {
    flex: 1,
    marginLeft: theme.spacing.md,
    paddingBottom: theme.spacing.xs,
  },
  title: {
    ...theme.typography.subheading,
    marginBottom: theme.spacing.xs,
  },
  tagline: {
    ...theme.typography.caption,
    fontStyle: 'italic',
    marginBottom: theme.spacing.xs,
  },
  favIcon: {
    marginRight: theme.spacing.sm,
  },
  ratingBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  ratingBadge: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: theme.colors.rating,
    marginBottom: theme.spacing.xs,
  },
  meta: {
    ...theme.typography.caption,
    marginBottom: 2,
  },
  genresRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  genreChip: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  genreText: {
    ...theme.typography.caption,
    color: theme.colors.text.primary,
  },
  section: {
    paddingHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    ...theme.typography.subheading,
    marginBottom: theme.spacing.md,
  },
  overview: {
    ...theme.typography.body,
    lineHeight: 22,
    color: theme.colors.text.secondary,
  },
  castList: {
    paddingRight: theme.spacing.lg,
  },
  castItem: {
    width: 80,
    marginRight: theme.spacing.md,
    alignItems: 'center',
  },
  castPhoto: {
    width: 72,
    height: 72,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.skeleton,
    marginBottom: theme.spacing.xs,
  },
  castPhotoPlaceholder: {
    backgroundColor: theme.colors.skeleton,
  },
  castName: {
    ...theme.typography.caption,
    fontWeight: '600' as const,
    color: theme.colors.text.primary,
    textAlign: 'center',
  },
  castChar: {
    ...theme.typography.caption,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
  // Reviews
  reviewCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  reviewAuthor: {
    ...theme.typography.body,
    fontWeight: '600' as const,
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  reviewRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reviewRating: {
    ...theme.typography.caption,
    color: theme.colors.rating,
    fontWeight: '600' as const,
  },
  reviewDate: {
    ...theme.typography.caption,
    marginBottom: theme.spacing.sm,
  },
  reviewContent: {
    ...theme.typography.body,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
  bottomPad: {
    height: theme.spacing.xxxl,
  },
  rateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 0,
  },
  rateBtn: {
    backgroundColor: theme.colors.secondary,
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
  },
  rateBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rateBtnText: {
    ...theme.typography.caption,
    color: theme.colors.text.inverse,
    fontWeight: '600' as const,
  },
});

export default DetailScreen;
