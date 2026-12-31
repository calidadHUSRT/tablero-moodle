<script setup>
import { oracion } from '../formato.js'

defineProps({
  filtros: { type: Object, required: true },
  opciones: { type: Array, required: true },
  hayFiltros: { type: Boolean, required: true },
  detalleAbierto: { type: Boolean, required: true },
  inicio: { type: String, required: true },
  corte: { type: String, required: true },
})
const emit = defineEmits(['cambiar', 'limpiar'])
</script>

<template>
  <section class="marco" aria-label="Filtros"><div class="filtros">
    <label class="campo test">
      <span>Test</span>
      <select :value="filtros.test" @change="emit('cambiar', 'test', $event.target.value)">
        <option value="">Todos</option>
        <!-- Conserva el elegido aunque la búsqueda por persona lo deje sin resultados. -->
        <option v-if="filtros.test && !opciones.includes(filtros.test)" :value="filtros.test">{{ oracion(filtros.test) }}</option>
        <option v-for="o in opciones" :key="o" :value="o">{{ oracion(o) }}</option>
      </select>
    </label>
    <label class="campo" :title="detalleAbierto ? 'Fecha del último intento' : 'Requiere clave'">
      <span>Desde</span>
      <input
        type="date" :value="filtros.desde" :disabled="!detalleAbierto" :min="inicio" :max="filtros.hasta || corte"
        @change="emit('cambiar', 'desde', $event.target.value)"
      />
    </label>
    <label class="campo" :title="detalleAbierto ? 'Fecha del último intento' : 'Requiere clave'">
      <span>Hasta</span>
      <input
        type="date" :value="filtros.hasta" :disabled="!detalleAbierto" :min="filtros.desde || inicio" :max="corte"
        @change="emit('cambiar', 'hasta', $event.target.value)"
      />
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
    <button type="button" class="boton limpiar" :disabled="!hayFiltros" @click="emit('limpiar')">Limpiar</button>
  </div></section>
</template>

<style scoped>
.marco { container-type: inline-size; }
.filtros { display: grid; gap: 10px; align-items: end; grid-template-columns: 1fr 1fr 128px 128px; }
.test, .limpiar { grid-column: span 2; }
input[type='date'] { padding: 0 8px; }
@container (max-width: 500px) {
  .filtros { grid-template-columns: 1fr 1fr; }
}
</style>
