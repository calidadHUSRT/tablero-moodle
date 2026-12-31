<script setup>
import { computed } from 'vue'
import { nota, numero } from '../formato.js'

const props = defineProps({ indicadores: { type: Object, required: true } })
const tarjetas = computed(() => [
  { titulo: 'Registros', valor: numero(props.indicadores.registros), color: 'azul', trazo: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6' },
  { titulo: 'Personas', valor: numero(props.indicadores.personas), color: 'verde', trazo: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.6c2.2.8 3.5 2.8 3.5 5.4' },
  { titulo: 'Post-test', valor: numero(props.indicadores.tests), color: 'naranja', trazo: 'M5 4.5A1.5 1.5 0 0 1 6.5 3H19v14H6.5A1.5 1.5 0 0 0 5 18.5zM5 18.5A1.5 1.5 0 0 0 6.5 21H19v-4M12 7v6M9 10h6' },
  { titulo: 'Promedio de notas', valor: nota(props.indicadores.promedio), color: 'rojo', trazo: 'M4 4v16h16M8 15l3.5-4 3 2.5L20 7' },
])
</script>

<template>
  <section class="tarjetas" aria-label="Indicadores">
    <div v-for="t in tarjetas" :key="t.titulo" class="panel tarjeta">
      <svg viewBox="0 0 24 24" :style="{ background: `var(--${t.color})` }" aria-hidden="true"><path :d="t.trazo" /></svg>
      <div>
        <strong>{{ t.valor }}</strong>
        <span>{{ t.titulo }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.tarjetas { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.tarjeta { display: flex; align-items: center; gap: 14px; padding: 12px 16px; }
svg { flex: none; width: 52px; height: 52px; padding: 12px; border-radius: 12px; fill: none; stroke: #fff; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
strong { display: block; font-size: 32px; line-height: 1; font-weight: 750; }
span { display: block; margin-top: 5px; font-size: 13.5px; line-height: 1.2; color: var(--tinta-suave); }
@media (max-width: 460px) {
  .tarjeta { gap: 10px; padding: 12px; }
  svg { width: 40px; height: 40px; padding: 9px; }
  strong { font-size: 25px; }
}
</style>
