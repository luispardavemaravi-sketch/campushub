import { createAlova } from 'alova';
import adapterFetch from 'alova/fetch';
import ReactHook from 'alova/react';
import { API_BASE_URL } from './api.js';

export const alova = createAlova({
  baseURL: API_BASE_URL,
  statesHook: ReactHook,
  requestAdapter: adapterFetch(),
  // Alova usa fetch directamente, por eso adjunta el JWT de forma independiente a Axios.
  beforeRequest: method => {
    const token = typeof window === 'undefined' ? null : localStorage.getItem('sporthub_token');
    if (token) method.config.headers.Authorization = `Bearer ${token}`;
  },
  responded: async response => {
    if (!response.ok) {
      const detalle = await response.json().catch(() => ({}));
      throw new Error(detalle.error || detalle.message || `Error ${response.status} al consultar el API.`);
    }
    return response.json();
  },
  cacheFor: { GET: 5000 }
});
