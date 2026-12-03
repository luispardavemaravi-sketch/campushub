<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import GrillaDisponibilidad from './components/GrillaDisponibilidad.vue';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const fechaLocal = () => {
  const ahora = new Date();
  return `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${String(ahora.getDate()).padStart(2, '0')}`;
};
const fechaHoy = fechaLocal();
const canchas = ref([]);
const reservas = ref([]);
const sede = ref('Todas');
const fecha = ref(fechaHoy);
const error = ref('');
const detalle = ref(null);
const actualizando = ref(false);
const ultimaActualizacion = ref('');
const sedes = computed(() => ['Todas', ...new Set(canchas.value.map(cancha => cancha.complejo))]);
const filtradas = computed(() => sede.value === 'Todas'
  ? canchas.value
  : canchas.value.filter(cancha => cancha.complejo === sede.value));

let timer;
let cargando = false;

async function cargar() {
  if (cargando) return;
  cargando = true;
  actualizando.value = true;
  try {
    const [respuestaCanchas, respuestaReservas] = await Promise.all([
      fetch(`${API}/canchas`),
      fetch(`${API}/reservas/publicas`)
    ]);
    if (!respuestaCanchas.ok || !respuestaReservas.ok) throw new Error('El API respondio con error.');
    canchas.value = await respuestaCanchas.json();
    reservas.value = await respuestaReservas.json();
    error.value = '';
    ultimaActualizacion.value = new Intl.DateTimeFormat('es-PE', {
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).format(new Date());
  } catch (errorCarga) {
    error.value = `${errorCarga.message} Inicia el API Express en el puerto 3000.`;
  } finally {
    cargando = false;
    actualizando.value = false;
  }
}

function verCelda(celda) {
  detalle.value = celda;
}

onMounted(() => {
  cargar();
  timer = window.setInterval(cargar, 30000);
});

onUnmounted(() => window.clearInterval(timer));
</script>

<template>
  <main class="kiosk">
    <header class="kiosk-header">
      <div>
        <small>SPORT HUB · CAMPUS</small>
        <h1>Disponibilidad de canchas</h1>
        <p>Inicia en hoy; elige la fecha de tu reserva. Se actualiza automaticamente cada 30 segundos.</p>
      </div>
      <div class="controls">
        <label>Fecha
          <input v-model="fecha" type="date" :min="fechaHoy" />
        </label>
        <label>Sede
          <select v-model="sede">
            <option v-for="item in sedes" :key="item" :value="item">{{ item }}</option>
          </select>
        </label>
        <button class="refresh" type="button" :disabled="actualizando" @click="cargar">
          {{ actualizando ? 'Actualizando...' : 'Actualizar ahora' }}
        </button>
      </div>
    </header>

    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <p v-else-if="!canchas.length" class="loading" role="status">Cargando disponibilidad...</p>
    <p v-if="ultimaActualizacion" class="updated">Ultima actualizacion: {{ ultimaActualizacion }}</p>

    <div v-if="canchas.length" class="legend" aria-label="Estados de disponibilidad">
      <span><i class="dot libre"></i> Libre</span>
      <span><i class="dot pendiente"></i> Pendiente</span>
      <span><i class="dot ocupada"></i> Ocupada</span>
      <span><i class="dot mantenimiento"></i> Mantenimiento</span>
    </div>

    <GrillaDisponibilidad
      v-if="canchas.length"
      :canchas="filtradas"
      :reservas="reservas"
      :fecha="fecha"
      @seleccionar="verCelda"
    />

    <aside v-if="detalle" class="detail" aria-live="polite">
      <button type="button" @click="detalle = null">Cerrar</button>
      <b>{{ detalle.cancha.nombre }} · {{ detalle.hora }}</b>
      <span>{{ detalle.reserva ? `${detalle.reserva.codigo} · ${detalle.reserva.estado}` : 'Horario libre' }}</span>
    </aside>
  </main>
</template>
