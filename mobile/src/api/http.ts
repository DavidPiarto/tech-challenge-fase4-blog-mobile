import axios from 'axios';

import { getAuthData } from '../storage/auth.storage';

export const api = axios.create({
  baseURL: 'http://localhost:3000',
  timeout: 10000,
  headers: {
    'Cache-Control': 'no-cache',
  },
});

api.interceptors.request.use(async (config) => {
  const authData = await getAuthData();

  if (authData.token) {
    config.headers.Authorization = `Bearer ${authData.token}`;
  }

  return config;
});