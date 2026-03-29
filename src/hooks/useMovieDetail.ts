import {useQueries} from '@tanstack/react-query';
import {getMovieDetail, getMovieCredits, getMovieReviews} from '../api/movies';
import type {
  MovieDetail,
  CastMember,
  Review,
} from '../types/movie';

export const detailKeys = {
  all: ['movieDetail'] as const,
  detail: (id: number) => [...detailKeys.all, id, 'detail'] as const,
  credits: (id: number) => [...detailKeys.all, id, 'credits'] as const,
  reviews: (id: number) => [...detailKeys.all, id, 'reviews'] as const,
};

const useMovieDetail = (movieId: number) => {
  const [detailQuery, creditsQuery, reviewsQuery] = useQueries({
    queries: [
      {
        queryKey: detailKeys.detail(movieId),
        queryFn: () => getMovieDetail(movieId),
      },
      {
        queryKey: detailKeys.credits(movieId),
        queryFn: () => getMovieCredits(movieId),
      },
      {
        queryKey: detailKeys.reviews(movieId),
        queryFn: () => getMovieReviews(movieId),
      },
    ],
  });

  return {
    movie: detailQuery.data as MovieDetail | undefined,
    cast: (creditsQuery.data?.cast ?? []) as CastMember[],
    reviews: (reviewsQuery.data?.results ?? []) as Review[],
    isLoading: detailQuery.isLoading,
    isError: detailQuery.isError,
  };
};

export default useMovieDetail;
