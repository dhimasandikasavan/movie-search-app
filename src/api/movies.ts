import apiClient from './client';
import type {Movie, PaginatedResponse} from '../types/movie';

export const getPopularMovies = async (): Promise<PaginatedResponse<Movie>> => {
  const response = await apiClient.get<PaginatedResponse<Movie>>(
    '/movie/popular',
  );
  return response.data;
};
