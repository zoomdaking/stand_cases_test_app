import axios from 'axios';

export const api = axios.create({
  baseURL: 'https://api.football-data.org/v4',
  timeout: 10000,
  headers: {
    'X-Auth-Token': '86fb703758d940a9934d4d195a30bd89',
  },
});

api.interceptors.request.use(config => {
  return config;
});

api.interceptors.response.use(
  response => response,
  error => {
    return Promise.reject(error);
  },
);

export default api;
