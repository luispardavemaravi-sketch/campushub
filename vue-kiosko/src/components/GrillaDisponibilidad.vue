<script setup>
import { computed } from 'vue';
import CeldaHorario from './CeldaHorario.vue';
import { Reserva } from '../../../core-js/modelos.js';

const props = defineProps({
  canchas: { type: Array, required: true },
  reservas: { type: Array, required: true },
  fecha: { type: String, required: true }
});
const emit = defineEmits(['seleccionar']);
const horas = Array.from({ length: 15 }, (_, indice) => `${String(indice + 7).padStart(2, '0')}:00`);

// Matriz cancha x hora. Los cruces se calculan con el modelo compartido de core-js.
const grilla = computed(() => props.canchas.map(cancha => ({
  cancha,
  celdas: horas.map(hora => {
    const siguienteHora = `${String(Number(hora.slice(0, 2)) + 1).padStart(2, '0')}:00`;
    const intervalo = new Reserva({
      canchaId: Number(cancha.id), fecha: props.fecha, horaInicio: hora, horaFin: siguienteHora
    });
    const reserva = props.reservas.find(item =>
      ['pendiente', 'aprobada'].includes(item.estado) && new Reserva(item).seCruzaCon(intervalo)
    );
    const estado = cancha.estado === 'mantenimiento'
      ? 'mantenimiento'
      : reserva?.estado === 'pendiente'
        ? 'pendiente'
        : reserva?.estado === 'aprobada'
          ? 'ocupada'
          : 'libre';
    return { cancha, hora, reserva, estado };
  })
})));
</script>

<template>
  <div class="grid-wrap">
    <table>
      <caption>Franjas de una hora · 07:00 a 22:00 · fecha {{ fecha }}</caption>
      <thead>
        <tr>
          <th scope="col">Cancha</th>
          <th v-for="hora in horas" :key="hora" scope="col">{{ hora }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="fila in grilla" :key="fila.cancha.id">
          <th scope="row">{{ fila.cancha.nombre }}</th>
          <td v-for="celda in fila.celdas" :key="celda.hora">
            <CeldaHorario :celda="celda" @seleccionar="emit('seleccionar', $event)" />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
