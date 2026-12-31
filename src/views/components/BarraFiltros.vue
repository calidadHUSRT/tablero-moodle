<script setup>
import { oracion } from '../formato.js'

defineProps({
  filtros: { type: Object, required: true },
  opciones: { type: Array, required: true },
  hayFiltros: { type: Boolean, required: true },
  detalleAbierto: { type: Boolean, required: true },
})
const emit = defineEmits(['cambiar', 'limpiar'])
</script>

<template>
  <section class="filtros" aria-label="Filtros">
    <label class="campo test">
      <span>Test</span>
      <select :value="filtros.test" @change="emit('cambiar', 'test', $event.target.value)">
        <option value="">Todos</option>
        <!-- Conserva el elegido aunque la búsqueda por persona lo deje sin resultados. -->
        <option v-if="filtros.test && !opciones.includes(filtros.test)" :value="filtros.test">{{ oracion(filtros.test) }}</option>
        <option v-for="o in opciones" :key="o" :value="o">{{ oracion(o) }}</option>
      </select>
    </label>
    <label class="campo">
      <span>Nombre</span>
      <input
        type="search" :value="filtros.nombre" :disabled="!detalleAbierto" autocomplete="off"
        :placeholder="detalleAbierto ? 'Buscar nombre' : 'Requiere clave'"
        @input="emit('cambiar', 'nombre', $event.target.value)"
      />
    </label>
    <label class="campo">
      <span>Cédula</span>
      <input
        type="search" inputmode="numeric" :value="filtros.cedula" :disabled="!detalleAbierto" autocomplete="off"
        :placeholder="detalleAbierto ? 'Buscar cédula' : 'Requiere clave'"
        @input="emit('cambiar', 'cedula', $event.target.value)"
      />
    </label>
    <button type="button" class="boton" :disabled="!hayFiltros" @click="emit('limpiar')">Limpiar</button>
  </section>
</template>

<style scoped>
.filtros { display: grid; gap: 10px; align-items: end; grid-template-columns: 1fr 1fr auto; }
.test { grid-column: 1 / -1; }
@media (max-width: 460px) {
  .filtros { grid-template-columns: 1fr; }
}
</style>
