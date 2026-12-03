import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createServer } from 'node:http';

let server;
let baseUrl;
let carpetaTemporal;
let tokenEstudiante;
let tokenAdmin;

async function solicitud(ruta, { token, ...opciones } = {}) {
  const headers = { ...(opciones.body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...opciones.headers };
  return fetch(`${baseUrl}${ruta}`, { ...opciones, headers, body: opciones.body ? JSON.stringify(opciones.body) : undefined });
}

before(async () => {
  process.env.JWT_SECRETO = 'secreto-solo-para-las-pruebas-de-SportHub';
  carpetaTemporal = await mkdtemp(path.join(tmpdir(), 'sporthub-api-test-'));
  process.env.SPORTHUB_DB_PATH = path.join(carpetaTemporal, 'db.json');
  const origen = JSON.parse(await readFile(new URL('../../api-mock/db.json', import.meta.url), 'utf8'));
  for (const usuario of origen.usuarios) usuario.password = await bcrypt.hash(usuario.password, 4);
  await writeFile(process.env.SPORTHUB_DB_PATH, JSON.stringify(origen), 'utf8');
  const { app } = await import('../src/app.js');
  server = createServer(app);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  if (carpetaTemporal) await rm(carpetaTemporal, { recursive: true, force: true });
  delete process.env.SPORTHUB_DB_PATH;
  delete process.env.JWT_SECRETO;
});

test('catálogo público y rutas inexistentes', async () => {
  const lista = await solicitud('/canchas');
  assert.equal(lista.status, 200);
  assert.equal((await lista.json()).length >= 8, true);
  assert.equal((await solicitud('/canchas/99999')).status, 404);
  assert.equal((await solicitud('/reservas')).status, 401);
  const horariosPublicos = await solicitud('/reservas/publicas');
  assert.equal(horariosPublicos.status, 200);
  const reservasPublicas = await horariosPublicos.json();
  assert.equal(reservasPublicas.some(reserva => reserva.estado === 'pendiente'), true);
  assert.equal(reservasPublicas.every(reserva => !('usuarioId' in reserva)), true);
  const consultaPublica = await solicitud('/reservas/publicas?codigo=RES-0001');
  assert.equal(consultaPublica.status, 200);
  assert.equal((await consultaPublica.json())[0].codigo, 'RES-0001');
  assert.equal((await solicitud('/reservas?usuarioId=5')).status, 401);
  assert.equal((await solicitud('/usuarios')).status, 401);
  assert.equal((await solicitud('/ruta-inexistente')).status, 404);
});

test('login genera tokens con rol y bloquea credenciales incorrectas', async () => {
  assert.equal((await solicitud('/auth/login', { method: 'POST', body: { correo: 'luis@utp.edu.pe', password: 'no-es' } })).status, 401);
  const estudiante = await solicitud('/auth/login', { method: 'POST', body: { codigo: 'U20231234', password: 'cliente123' } });
  const datosEstudiante = await estudiante.json();
  assert.equal(estudiante.status, 200);
  assert.equal(datosEstudiante.usuario.password, undefined);
  assert.equal(datosEstudiante.usuario.rol, 'estudiante');
  tokenEstudiante = datosEstudiante.token;
  const admin = await solicitud('/auth/login', { method: 'POST', body: { correo: 'u24254899@utp.edu.pe', password: 'admin123' } });
  tokenAdmin = (await admin.json()).token;
  assert.equal(admin.status, 200);
});

test('JWT, permisos, validación, cruce y ciclo de reserva', async () => {
  assert.equal((await solicitud('/reservas', { method: 'POST', body: {} })).status, 401);
  assert.equal((await solicitud('/estadisticas', { token: tokenEstudiante })).status, 403);
  assert.equal((await solicitud('/canchas', { method: 'POST', token: tokenEstudiante, body: {} })).status, 403);
  const perfil = await solicitud('/usuarios/5', { token: tokenEstudiante });
  assert.equal(perfil.status, 200);
  assert.equal((await perfil.json()).password, undefined);
  const usuariosAdmin = await solicitud('/usuarios', { token: tokenAdmin });
  assert.equal(usuariosAdmin.status, 200);
  assert.equal((await usuariosAdmin.json()).every(usuario => !('password' in usuario)), true);
  const usuarioPorCorreo = await solicitud('/usuarios?correo=u24254899@utp.edu.pe', { token: tokenAdmin });
  assert.equal((await usuarioPorCorreo.json()).length, 1);
  const usuariosEstudiante = await solicitud('/usuarios?codigo=U20231234', { token: tokenEstudiante });
  assert.equal(usuariosEstudiante.status, 200);
  assert.equal((await usuariosEstudiante.json()).length, 1);

  const nueva = { canchaId: 1, fecha: '2099-12-01', horaInicio: '08:00', horaFin: '09:00', motivo: 'Prueba automatizada' };
  const invalida = await solicitud('/reservas', { method: 'POST', token: tokenEstudiante, body: { ...nueva, horaFin: '07:00' } });
  assert.equal(invalida.status, 400);
  assert.equal((await invalida.json()).errores.length > 0, true);
  const creada = await solicitud('/reservas', { method: 'POST', token: tokenEstudiante, body: nueva });
  assert.equal(creada.status, 201);
  const reserva = await creada.json();
  assert.match(reserva.codigo, /^RES-\d{4}$/);
  const reservasPropias = await solicitud('/reservas', { token: tokenEstudiante });
  assert.equal((await reservasPropias.json()).every(item => item.usuarioId === 5), true);
  assert.equal((await solicitud(`/reservas/${reserva.id}`)).status, 401);
  assert.equal((await solicitud(`/reservas/${reserva.id}`, { token: tokenEstudiante })).status, 200);
  assert.equal((await solicitud('/reservas/99999', { token: tokenEstudiante })).status, 404);
  const cruce = await solicitud('/reservas', { method: 'POST', token: tokenEstudiante, body: { ...nueva, horaInicio: '08:30', horaFin: '09:30' } });
  assert.equal(cruce.status, 409);

  const aprobada = await solicitud(`/reservas/${reserva.id}`, { method: 'PATCH', token: tokenAdmin, body: { estado: 'aprobada' } });
  assert.equal(aprobada.status, 200);
  const enKiosko = await solicitud('/reservas/publicas?canchaId=1');
  const reservaKiosko = (await enKiosko.json()).find(item => item.id === reserva.id);
  assert.equal(reservaKiosko.estado, 'aprobada');
  assert.equal('usuarioId' in reservaKiosko, false);
  const consultaSSR = await solicitud(`/reservas/publicas?codigo=${reserva.codigo}`);
  assert.equal((await consultaSSR.json())[0].estado, 'aprobada');
  assert.equal((await solicitud('/reservas')).status, 401);
  const cancelada = await solicitud(`/reservas/${reserva.id}`, { method: 'DELETE', token: tokenEstudiante });
  assert.equal(cancelada.status, 200);
  assert.equal((await cancelada.json()).estado, 'cancelada');

  const segunda = await solicitud('/reservas', { method: 'POST', token: tokenEstudiante, body: { ...nueva, horaInicio: '10:00', horaFin: '11:00' } });
  const reservaSegunda = await segunda.json();
  const canceladaPorAdmin = await solicitud(`/reservas/${reservaSegunda.id}`, { method: 'PATCH', token: tokenAdmin, body: { estado: 'cancelada' } });
  assert.equal(canceladaPorAdmin.status, 200);
  assert.equal((await canceladaPorAdmin.json()).estado, 'cancelada');
});

test('CRUD administrativo de canchas y estadísticas', async () => {
  const datos = { nombre: 'Cancha de Prueba', complejo: 'Complejo de Prueba', capacidad: 8, implementos: ['Balones'], estado: 'disponible' };
  const creada = await solicitud('/canchas', { method: 'POST', token: tokenAdmin, body: datos });
  assert.equal(creada.status, 201);
  const cancha = await creada.json();
  const editada = await solicitud(`/canchas/${cancha.id}`, { method: 'PUT', token: tokenAdmin, body: { ...datos, nombre: 'Cancha Editada' } });
  assert.equal((await editada.json()).nombre, 'Cancha Editada');
  const estadisticas = await solicitud('/estadisticas', { token: tokenAdmin });
  assert.equal(estadisticas.status, 200);
  assert.equal(typeof (await estadisticas.json()).totalesPorEstado.aprobada, 'number');
  assert.equal((await solicitud(`/canchas/${cancha.id}`, { method: 'DELETE', token: tokenAdmin })).status, 204);
});

test('malformed JSON returns 400 with an error list', async () => {
  const response = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"correo":'
  });
  assert.equal(response.status, 400);
  assert.equal((await response.json()).errores.length > 0, true);
});
