<script setup>
/** VISTA principal: distribuye los componentes y los conecta con el controlador. */
import { useTableroController } from '../controllers/useTableroController.js'
import logo from '../assets/logo-gpc.png'
import { fecha } from './formato.js'
import BarraFiltros from './components/BarraFiltros.vue'
import TarjetasIndicadores from './components/TarjetasIndicadores.vue'
import TablaResultados from './components/TablaResultados.vue'
import AccesoDetalle from './components/AccesoDetalle.vue'
import RankingCursos from './components/RankingCursos.vue'

const {
  inicio, corte, errorCarga, filtros, opciones, indicadores, ranking, rankingCompleto, tabla, orden, hayFiltros, acceso,
  abrir, cerrar, cambiarFiltro, alternarTest, limpiarFiltros, alternarRanking, ordenar,
} = useTableroController()
</script>

<template>
  <p v-if="errorCarga" class="aviso">No se pudieron cargar los datos. Recarga la página.</p>
  <main v-else-if="indicadores" class="tablero">
    <header class="panel encabezado">
      <img :src="logo" alt="Programa de Guías de Práctica Clínica, E.S.E. Hospital Universitario San Rafael de Tunja" width="132" height="132" />
      <div class="contenido">
        <div>
          <h1>Post-test de Guías de Práctica Clínica</h1>
          <p>Resultados en Moodle hasta el {{ fecha(corte) }}</p>
        </div>
        <BarraFiltros
          :filtros="filtros" :opciones="opciones" :hay-filtros="hayFiltros" :detalle-abierto="acceso.abierto"
          :inicio="inicio" :corte="corte"
          @cambiar="cambiarFiltro" @limpiar="limpiarFiltros"
        />
      </div>
    </header>
    <TarjetasIndicadores :indicadores="indicadores" />
    <TablaResultados v-if="acceso.abierto" :filas="tabla" :orden="orden" @ordenar="ordenar" @cerrar="cerrar" />
    <AccesoDetalle v-else :verificando="acceso.verificando" :error="acceso.error" @abrir="abrir" />
    <RankingCursos
      :ranking="ranking" :completo="rankingCompleto" :seleccionado="filtros.test"
      @elegir="alternarTest" @alternar="alternarRanking"
    />
  </main>
</template>

<style scoped>
.aviso { padding: 32px; text-align: center; }
.tablero { display: grid; gap: 12px; padding: 12px; max-width: 1920px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
.encabezado { display: flex; align-items: center; gap: 18px; padding: 14px 16px; }
.encabezado img { flex: none; }
.contenido { flex: 1; min-width: 0; display: grid; gap: 12px; }
h1 { font-size: 22px; line-height: 1.15; font-weight: 750; color: var(--indigo); text-wrap: balance; }
.contenido p { margin-top: 4px; font-size: 13px; color: var(--tinta-suave); }

@media (min-width: 1000px) {
  .tablero {
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr);
    height: 100vh; min-height: 620px;
  }
}
@media (max-width: 620px) {
  .encabezado { flex-direction: column; align-items: stretch; }
  .encabezado img { width: 96px; height: 96px; }
}
</style>
