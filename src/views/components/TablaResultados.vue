<script setup>
import { computed, ref, useTemplateRef, watch } from 'vue'
import { fechaCorta, nota, numero, oracion } from '../formato.js'

const props = defineProps({ filas: { type: Array, required: true }, orden: { type: Object, required: true } })
const emit = defineEmits(['ordenar', 'cerrar'])

const columnas = [
  { campo: 'nombre', titulo: 'Nombre' },
  { campo: 'test', titulo: 'Test' },
  { campo: 'fecha', titulo: 'Fecha' },
  { campo: 'nota', titulo: 'Nota' },
  { campo: 'estado', titulo: 'Estado' },
]
// Con miles de filas se dibujan por tandas a medida que se baja.
const TANDA = 100
const limite = ref(TANDA)
const zona = useTemplateRef('zona')
const visibles = computed(() => props.filas.slice(0, limite.value))
watch(() => props.filas, () => {
  limite.value = TANDA
  if (zona.value) zona.value.scrollTop = 0
})
const alBajar = ({ target: t }) => {
  if (limite.value < props.filas.length && t.scrollTop + t.clientHeight > t.scrollHeight - 600) limite.value += TANDA
}
const sentido = (campo) => (props.orden.columna !== campo ? 'none' : props.orden.ascendente ? 'ascending' : 'descending')
</script>

<template>
  <section class="panel resultados">
    <header>
      <h2 class="titulo-panel">Resultados por persona</h2>
      <span>{{ numero(filas.length) }} {{ filas.length === 1 ? 'resultado' : 'resultados' }}</span>
      <button type="button" @click="emit('cerrar')">Ocultar y olvidar clave</button>
    </header>
    <div ref="zona" class="zona" tabindex="0" @scroll.passive="alBajar">
      <table>
        <thead>
          <tr>
            <th v-for="c in columnas" :key="c.campo" :class="c.campo" :aria-sort="sentido(c.campo)">
              <button type="button" @click="emit('ordenar', c.campo)">
                {{ c.titulo }}<i aria-hidden="true">{{ { ascending: '▲', descending: '▼', none: '' }[sentido(c.campo)] }}</i>
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="f in visibles" :key="f.id">
            <td class="nombre">{{ f.nombre }}</td>
            <td>{{ oracion(f.test) }}</td>
            <td class="fecha">{{ fechaCorta(f.fecha) }}</td>
            <td class="nota">{{ nota(f.nota) }}</td>
            <td><span class="insignia" :class="{ repite: f.estado !== 'Aprobó' }">{{ f.estado }}</span></td>
          </tr>
        </tbody>
      </table>
      <p v-if="!filas.length">Ningún resultado coincide con los filtros.</p>
    </div>
  </section>
</template>

<style scoped>
.resultados { display: flex; flex-direction: column; overflow: hidden; }
header { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; padding: 12px 16px; }
header span { color: var(--tinta-suave); font-size: 13px; }
header button { margin-left: auto; padding: 0; border: 0; background: none; color: var(--indigo); font-size: 13px; text-decoration: underline; cursor: pointer; }
.zona { flex: 1; min-height: 0; overflow: auto; border-top: 1px solid var(--linea); }
table { width: 100%; min-width: 620px; border-collapse: separate; border-spacing: 0; font-size: 13px; }
th { position: sticky; top: 0; padding: 0; background: #f7f9fc; border-bottom: 1px solid var(--linea); text-align: left; }
th button { width: 100%; padding: 9px 12px; border: 0; background: none; font-weight: 700; text-align: inherit; white-space: nowrap; cursor: pointer; }
th button:focus-visible { outline-offset: -2px; }
th i { margin-left: 5px; font-size: 9px; font-style: normal; }
td { padding: 8px 12px; border-bottom: 1px solid var(--linea); vertical-align: top; }
tbody tr:nth-child(even) { background: #f7f9fc; }
.nombre { text-transform: capitalize; }
th.nombre { width: 28%; }
.fecha { white-space: nowrap; font-variant-numeric: tabular-nums; }
.nota { text-align: right; font-variant-numeric: tabular-nums; }
.insignia { display: inline-block; padding: 1px 9px; border-radius: 9px; background: var(--aprobo); color: #14532d; }
.insignia.repite { background: var(--no-aprobo); color: #7f1d1d; }
p { padding: 24px 16px; text-align: center; color: var(--tinta-suave); }
@media (max-width: 999px) { .zona { max-height: 70vh; } }
</style>
