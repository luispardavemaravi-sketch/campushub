import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
export const api = axios.create({ baseURL: API_BASE_URL });

// Se lee el token vigente para adjuntarlo a las operaciones privadas.
api.interceptors.request.use(config => {
  const token = typeof window === 'undefined' ? null : localStorage.getItem('sporthub_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401 && !error.config?.url?.endsWith('/auth/login') && typeof window !== 'undefined') {
      localStorage.removeItem('sporthub_usuario');
      localStorage.removeItem('sporthub_token');
      window.dispatchEvent(new Event('sporthub:session-expirada'));
    }
    return Promise.reject(new Error(
      error.response?.data?.error || error.response?.data?.message ||
      (error.response ? `Error ${error.response.status}: no se pudo completar la solicitud.` : 'No se pudo conectar con SportHub. Verifica que el API esté activo.')
    ));
  }
);

export async function listarCanchas({ q = '', complejo = '' } = {}) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (complejo) params.set('complejo', complejo);
  const response = await fetch(`${API_BASE_URL}/canchas?${params}`);
  if (!response.ok) throw new Error(`No se pudo cargar el catálogo (${response.status}).`);
  return response.json();
}

export async function obtenerCancha(id) {
  const response = await fetch(`${API_BASE_URL}/canchas/${id}`);
  if (!response.ok) throw new Error(response.status === 404 ? 'Cancha no encontrada.' : `Error ${response.status} al cargar la cancha.`);
  return response.json();
}

export async function loginApi(identificador, password) {
  const valor = identificador.trim();
  const datos = valor.includes('@') ? { correo: valor.toLowerCase() } : { codigo: valor.toUpperCase() };
  const { data } = await api.post('/auth/login', { ...datos, password });
  if (data.usuario.rol !== 'estudiante') throw new Error('Esta cuenta corresponde al administrador.');
  return data;
}

export const crearReservaApi = async datos => (await api.post('/reservas', datos)).data;
export const cancelarReservaApi = async id => (await api.delete(`/reservas/${id}`)).data;
export const listarReservasApi = async usuarioId => (await api.get('/reservas', { params: { usuarioId } })).data;
