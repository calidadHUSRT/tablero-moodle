<script setup>
import { numero, oracion } from '../formato.js'

defineProps({
  ranking: { type: Object, required: true },
  completo: { type: Boolean, required: true },
  seleccionado: { type: String, required: true },
})
const emit = defineEmits(['elegir', 'alternar'])
</script>

<template>
  <section class="panel ranking">
    <header>
      <h2 class="titulo-panel">Ranking de cursos por personas que los realizaron</h2>
      <button v-if="completo || ranking.total > ranking.cursos.length" type="button" class="enlace" @click="emit('alternar')">
        {{ completo ? 'Ver los 30 primeros' : `Ver los ${ranking.total}` }}
      </button>
    </header>
    <ol tabindex="-1">
      <li v-for="c in ranking.cursos" :key="c.nombre">
        <button type="button" class="curso" :title="oracion(c.nombre)" :aria-pressed="c.nombre === seleccionado" @click="emit('elegir', c.nombre)">
          <span class="nombre">{{ oracion(c.nombre) }}</span>
          <span class="valor">{{ numero(c.personas) }} {{ c.personas === 1 ? 'persona' : 'personas' }}</span>
          <span class="pista"><span :style="{ width: `${c.proporcion * 100}%`, background: `var(--${c.nivel})` }"></span></span>
        </button>
      </li>
    </ol>
    <p v-if="!ranking.cursos.length">Ningún curso coincide con los filtros.</p>
  </section>
</template>

<style scoped>
.ranking { display: flex; flex-direction: column; overflow: hidden; }
header { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; padding: 12px 16px; border-bottom: 1px solid var(--linea); }
.enlace { margin-left: auto; padding: 0; border: 0; background: none; color: var(--indigo); font-size: 13px; text-decoration: underline; cursor: pointer; }
ol { flex: 1; min-height: 0; overflow: auto; padding: 6px 8px; list-style: none; }
.curso {
  display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 5px 12px; width: 100%;
  padding: 8px; border: 0; border-radius: 8px; background: none; text-align: left; cursor: pointer;
}
.curso:hover { background: #f4f6fa; }
.curso[aria-pressed='true'] { background: #ece8f5; }
.curso:focus-visible { outline-offset: -2px; }
.nombre { overflow: hidden; font-size: 13px; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
.valor { font-size: 13px; font-weight: 700; font-variant-numeric: tabular-nums; }
.pista { grid-column: 1 / -1; height: 14px; border-radius: 4px; background: var(--pista); overflow: hidden; }
.pista span { display: block; height: 100%; border-radius: 0 4px 4px 0; transition: width .25s; }
p { padding: 24px 16px; text-align: center; color: var(--tinta-suave); }
@media (max-width: 999px) { ol { max-height: 70vh; } }
@media (prefers-reduced-motion: reduce) { .pista span { transition: none; } }
</style>
