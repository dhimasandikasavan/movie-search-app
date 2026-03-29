import {useInfiniteQuery} from '@tanstack/react-query';
import {getPopularMovies} from '../api/movies';
import type {Movie, PaginatedResponse} from '../types/movie';

export const movieKeys = {
  all: ['movies'] as const,
  popular: () => [...movieKeys.all, 'popular'] as const,
};

const useMovies = () => {
  return useInfiniteQuery<PaginatedResponse<Movie>>({
    queryKey: movieKeys.popular(),
    queryFn: ({pageParam = 1}) => getPopularMovies(pageParam as number),
    getNextPageParam: lastPage =>
      lastPage.page < lastPage.total_pages ? lastPage.page + 1 : undefined,
  });
};

export default useMovies;
