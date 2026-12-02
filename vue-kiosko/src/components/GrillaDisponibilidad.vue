<script setup>
import { computed } from 'vue';
import CeldaHorario from './CeldaHorario.vue';
import { Reserva } from '../../../core-js/modelos.js';
const props = defineProps({ canchas: { type: Array, required: true }, reservas: { type: Array, required: true } });
const emit = defineEmits(['seleccionar']);
const horas = Array.from({ length: 15 }, (_, i) => `${String(i + 7).padStart(2, '0')}:00`);
const grilla = computed(() => props.canchas.map(cancha => ({ cancha, celdas: horas.map(hora => {
  const intervalo = new Reserva({ canchaId: Number(cancha.id), fecha: new Date().toISOString().slice(0, 10), horaInicio: hora, horaFin: `${String(Number(hora.slice(0, 2)) + 1).padStart(2, '0')}:00` });
  const reserva = props.reservas.find(r => ['pendiente', 'aprobada'].includes(r.estado) && new Reserva(r).seCruzaCon(intervalo));
  return { cancha, hora, reserva, estado: reserva ? reserva.estado : 'libre' };
}) })));
</script>
<template><div class="grid-wrap"><table><thead><tr><th>Cancha</th><th v-for="hora in horas" :key="hora">{{ hora }}</th></tr></thead><tbody><tr v-for="fila in grilla" :key="fila.cancha.id"><th>{{ fila.cancha.nombre }}</th><td v-for="celda in fila.celdas" :key="celda.hora"><CeldaHorario :celda="celda" @seleccionar="emit('seleccionar', $event)" /></td></tr></tbody></table></div></template>
