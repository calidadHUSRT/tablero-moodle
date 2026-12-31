<script setup>
import { ref } from 'vue'

defineProps({ verificando: { type: Boolean, required: true }, error: { type: String, required: true } })
const emit = defineEmits(['abrir'])
const clave = ref('')
const recordar = ref(true)
</script>

<template>
  <section class="panel acceso">
    <form @submit.prevent="emit('abrir', clave, recordar)">
      <h2 class="titulo-panel">Resultados por persona</h2>
      <p>Contienen datos personales. Escribe la clave del programa para ver la tabla y filtrar por nombre, cédula o fecha.</p>
      <label class="campo">
        <span>Clave</span>
        <input v-model="clave" type="password" required autocomplete="off" />
      </label>
      <label class="recordar"><input v-model="recordar" type="checkbox" /> Recordar en este equipo</label>
      <button class="boton" :disabled="verificando">{{ verificando ? 'Verificando…' : 'Ver resultados' }}</button>
      <p class="error" role="alert">{{ error }}</p>
    </form>
  </section>
</template>

<style scoped>
.acceso { display: grid; place-items: center; padding: 24px 16px; overflow: auto; }
form { display: grid; gap: 12px; width: min(100%, 340px); }
p { color: var(--tinta-suave); }
.recordar { display: flex; align-items: center; gap: 8px; }
.recordar input { width: 16px; height: 16px; margin: 0; accent-color: var(--indigo); }
.error { min-height: 1.4em; color: var(--rojo); }
</style>
