import {useInfiniteQuery} from '@tanstack/react-query';
import {searchMovies} from '../api/movies';
import type {Movie, PaginatedResponse} from '../types/movie';

export const searchKeys = {
  all: ['search'] as const,
  results: (query: string) => [...searchKeys.all, query] as const,
};

const useSearchMovies = (query: string) => {
  return useInfiniteQuery<PaginatedResponse<Movie>>({
    queryKey: searchKeys.results(query),
    queryFn: ({pageParam = 1}) => searchMovies(query, pageParam as number),
    getNextPageParam: lastPage =>
      lastPage.page < lastPage.total_pages ? lastPage.page + 1 : undefined,
    enabled: query.trim().length > 0,
  });
};

export default useSearchMovies;
