import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const api = axios.create({ baseURL: API_BASE_URL });

api.interceptors.response.use(
  response => response,
  error => Promise.reject(new Error(
    error.response?.data?.message ||
    (error.response ? `Error ${error.response.status}: no se pudo completar la solicitud.` : 'No se pudo conectar con SportHub. Verifica que el API esté activo.')
  ))
);

export async function listarCanchas({ q = '', complejo = '' } = {}) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (complejo) params.set('complejo', complejo);
  const response = await fetch(`${API_BASE_URL}/canchas?${params}`);
  if (!response.ok ) throw new Error(`No se pudo cargar el catálogo (${response.status}).`);
  return response.json();
}

export async function obtenerCancha(id) {
  const response = await fetch(`${API_BASE_URL}/canchas/${id}`);
  if (!response.ok) throw new Error(response.status === 404 ? 'Cancha no encontrada.' : `Error ${response.status} al cargar la cancha.`);
  return response.json();
}

export async function loginApi(identificador, password) {
  const correo = identificador.includes('@') ? identificador.trim().toLowerCase() : '';
  const codigo = identificador.trim().toUpperCase();
  const { data } = await api.get('/usuarios', { params: correo ? { correo } : { codigo } });
  const usuario = data.find(item => item.password === password);
  if (!usuario) throw new Error('El código, correo o contraseña son incorrectos.');
  if (usuario.rol !== 'estudiante') throw new Error('Esta cuenta corresponde al administrador.');
  const { password: _password, ...seguro } = usuario;
  return seguro;
}

export const crearReservaApi = async datos => (await api.post('/reservas', datos)).data;
export const cancelarReservaApi = async id => (await api.delete(`/reservas/${id}`)).data;
export const listarReservasApi = async usuarioId => (await api.get('/reservas', { params: { usuarioId } })).data;
