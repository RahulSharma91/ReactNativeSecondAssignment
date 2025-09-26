import axios, { AxiosRequestConfig, AxiosError, InternalAxiosRequestConfig } from 'axios';
import EncryptedStorage from 'react-native-encrypted-storage';

const BASE_URL = 'https://dummyjson.com';

// const axiosInstance = axios.create({ baseURL: BASE_URL, timeout: 10000 });
const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  withCredentials: true, 
});

// Attach token automatically on requests
axiosInstance.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await EncryptedStorage.getItem('user_token');
    if (token) {
      config.headers.set('Authorization', `Bearer ${token}`);
    }
    config.headers.set('Content-Type', 'application/json');
    return config;
  }
);

axiosInstance.interceptors.response.use(
  response => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      await EncryptedStorage.removeItem('user_token');
      console.log('Unauthorized! Token removed.');
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
