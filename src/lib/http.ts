import axios from 'axios';
import audit from '../utils/audit';

const http = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

http.interceptors.request.use((config) => {
  audit.record('http_request', {
    method: config.method,
    url: config.url,
    baseURL: config.baseURL,
  });
  return config;
});

http.interceptors.response.use(
  (response) => {
    audit.record('http_response', {
      status: response.status,
      url: response.config.url,
    });
    return response;
  },
  (error) => {
    audit.record('http_error', {
      message: error.message,
      status: error.response?.status,
      url: error.config?.url,
    });
    return Promise.reject(error);
  }
);

export default http;