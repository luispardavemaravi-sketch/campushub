<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import GrillaDisponibilidad from './components/GrillaDisponibilidad.vue';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const canchas = ref([]), reservas = ref([]), sede = ref('Todas'), error = ref(''), detalle = ref(null);
const sedes = computed(() => ['Todas', ...new Set(canchas.value.map(c => c.complejo))]);
const filtradas = computed(() => sede.value === 'Todas' ? canchas.value : canchas.value.filter(c => c.complejo === sede.value));
let timer;
async function cargar() {
  try {
    const [c, r] = await Promise.all([fetch(`${API}/canchas`), fetch(`${API}/reservas`)]);
    if (!c.ok || !r.ok) throw new Error('El API respondió con error.');
    canchas.value = await c.json(); reservas.value = await r.json(); error.value = '';
  } catch (e) { error.value = `${e.message} Inicia JSON Server en el puerto 3000.`; }
}
function verCelda(celda) { detalle.value = celda; }
onMounted(() => { cargar(); timer = setInterval(cargar, 30000); });
onUnmounted(() => clearInterval(timer));
</script>

<template>
  <main class="kiosk">
    <header><div><small>SPORT HUB · CAMPUS</small><h1>Disponibilidad de canchas</h1><p>Vista en vivo · actualización cada 30 segundos</p></div><label>Sede<select v-model="sede"><option v-for="item in sedes" :key="item">{{ item }}</option></select></label></header>
    <p v-if="error" class="error">{{ error }}</p>
    <p v-else-if="!canchas.length">Cargando disponibilidad…</p>
    <GrillaDisponibilidad v-else :canchas="filtradas" :reservas="reservas" @seleccionar="verCelda" />
    <aside v-if="detalle" class="detail"><button @click="detalle=null">Cerrar</button><b>{{ detalle.cancha.nombre }} · {{ detalle.hora }}</b><span>{{ detalle.reserva ? `${detalle.reserva.codigo} · ${detalle.reserva.estado}` : 'Horario libre' }}</span></aside>
  </main>
</template>
