<script setup>
defineProps({ celda: { type: Object, required: true } });
const emit = defineEmits(['seleccionar']);
</script>
<template><button class="slot" :class="`slot-${celda.estado}`" :title="`${celda.cancha.nombre} ${celda.hora}: ${celda.estado}`" :disabled="celda.estado === 'mantenimiento'" @click="emit('seleccionar', celda)"><span>{{ celda.estado === 'libre' ? 'Libre' : celda.estado }}</span></button></template>
