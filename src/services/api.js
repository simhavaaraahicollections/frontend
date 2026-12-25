import axios from 'axios';
import { API_URL } from './constants';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add interceptor to add token dynamically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const get = async (endpoint) => {
  const response = await api.get(endpoint);
  return response.data;
};

export const post = async (endpoint, data) => {
  const response = await api.post(endpoint, data);
  return response.data;
};

export const put = async (endpoint, data) => {
  const response = await api.put(endpoint, data);
  return response.data;
};

export const del = async (endpoint) => {
  const response = await api.delete(endpoint);
  return response.data;
};

export const upload = async (endpoint, file) => {
  const formData = new FormData();
  formData.append('image', file);

  const response = await axios.post(API_URL + endpoint, formData);
  return response.data;
};

export const uploadMultiple = async (endpoint, files) => {
  const formData = new FormData();
  files.forEach(file => {
    formData.append('images', file);
  });

  const response = await axios.post(API_URL + endpoint, formData);
  return response.data;
};