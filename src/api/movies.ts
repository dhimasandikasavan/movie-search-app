import apiClient from './client';
import {getGuestSessionId} from './guestSession';
import type {
  Movie,
  MovieDetail,
  CreditsResponse,
  Review,
  PaginatedResponse,
} from '../types/movie';

export const getPopularMovies = async (
  page: number = 1,
): Promise<PaginatedResponse<Movie>> => {
  const response = await apiClient.get<PaginatedResponse<Movie>>(
    '/movie/popular',
    {params: {page}},
  );
  return response.data;
};

export const searchMovies = async (
  query: string,
  page: number = 1,
): Promise<PaginatedResponse<Movie>> => {
  const response = await apiClient.get<PaginatedResponse<Movie>>(
    '/search/movie',
    {params: {query, page}},
  );
  return response.data;
};

export const getMovieDetail = async (
  movieId: number,
): Promise<MovieDetail> => {
  const response = await apiClient.get<MovieDetail>(`/movie/${movieId}`);
  return response.data;
};

export const getMovieCredits = async (
  movieId: number,
): Promise<CreditsResponse> => {
  const response = await apiClient.get<CreditsResponse>(
    `/movie/${movieId}/credits`,
  );
  return response.data;
};

export const getMovieReviews = async (
  movieId: number,
): Promise<PaginatedResponse<Review>> => {
  const response = await apiClient.get<PaginatedResponse<Review>>(
    `/movie/${movieId}/reviews`,
  );
  return response.data;
};

// POST /movie/{movie_id}/rating — uses guest session for unauthenticated writes
export const postMovieRating = async (
  movieId: number,
  value: number,
): Promise<void> => {
  const guestSessionId = await getGuestSessionId();
  await apiClient.post(
    `/movie/${movieId}/rating`,
    {value},
    {params: {guest_session_id: guestSessionId}},
  );
};
