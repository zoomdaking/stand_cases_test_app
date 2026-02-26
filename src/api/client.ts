import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://81.163.27.191:8000',
  timeout: 10000,
  headers: {
    Accept: 'application/json',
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
