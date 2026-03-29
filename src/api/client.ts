import axios from 'axios';
import {TMDB_API_KEY} from '@env';
import useAppStore from '../stores/useAppStore';

const apiClient = axios.create({
  baseURL: 'https://api.themoviedb.org/3',
  params: {
    api_key: TMDB_API_KEY,
  },
  headers: {
    'Content-Type': 'application/json;charset=utf-8',
  },
  timeout: 10000,
});

// Dynamically inject the selected language on every request
apiClient.interceptors.request.use(config => {
  const language = useAppStore.getState().language;
  config.params = {...config.params, language};
  return config;
});

apiClient.interceptors.response.use(
  response => response,
  error => {
    if (error.response) {
      console.error(
        `API Error [${error.response.status}]:`,
        error.response.data?.status_message || 'Unknown error',
      );
    } else if (error.request) {
      console.error('Network Error: No response received');
    }
    return Promise.reject(error);
  },
);

export default apiClient;
