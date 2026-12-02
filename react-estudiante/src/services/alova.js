import { createAlova } from 'alova';
import adapterFetch from 'alova/fetch';
import ReactHook from 'alova/react';
import { API_BASE_URL } from './api.js';

export const alova = createAlova({
  baseURL: API_BASE_URL,
  statesHook: ReactHook,
  requestAdapter: adapterFetch(),
  responded: async response => {
    if (!response.ok) {
      const detalle = await response.json().catch(() => ({}));
      throw new Error(detalle.message || `Error ${response.status} al consultar el API.`);
    }
    return response.json();
  },
  cacheFor: { GET: 5000 }
});
