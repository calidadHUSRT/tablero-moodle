<script setup>
/** VISTA de preparar.html. Todo ocurre en el navegador: la tabla pegada no se envía a ningún lado. */
import { ref } from 'vue'
import { usePrepararController } from '../controllers/usePrepararController.js'
import { fecha, numero } from './formato.js'

const { estado, preparar } = usePrepararController()
const texto = ref('')
const clave = ref('')
const cambiarClave = ref(false)
const leerArchivo = async ({ target }) => { if (target.files[0]) texto.value = await target.files[0].text() }
</script>

<template>
  <main>
    <h1>Actualizar datos del tablero</h1>
    <p>En Power BI Desktop, actualiza MOODLE.pbix, abre la vista de tabla, haz clic derecho sobre <b>Consulta1</b> y elige <b>Copiar tabla</b>. La conversión se hace en este navegador; la tabla no se envía a ningún lado.</p>
    <form class="panel" @submit.prevent="preparar(texto, clave, cambiarClave)">
      <label class="campo">
        <span>Pega aquí la tabla</span>
        <textarea v-model="texto" rows="8" required spellcheck="false"></textarea>
      </label>
      <label class="campo"><span>O elige un CSV en UTF-8</span><input type="file" accept=".csv,.tsv,.txt" @change="leerArchivo" /></label>
      <label class="campo"><span>Clave del tablero</span><input v-model="clave" type="password" required autocomplete="off" /></label>
      <label class="casilla"><input v-model="cambiarClave" type="checkbox" /> Cambiar la clave por la que escribí</label>
      <button class="boton" :disabled="estado.trabajando">{{ estado.trabajando ? 'Preparando…' : 'Preparar datos.json' }}</button>
      <p class="error" role="alert">{{ estado.error }}</p>
    </form>
    <section v-if="estado.resultado" class="panel">
      <p><b>{{ numero(estado.resultado.registros) }}</b> registros, <b>{{ numero(estado.resultado.personas) }}</b> personas y <b>{{ estado.resultado.tests }}</b> tests, hasta el {{ fecha(estado.resultado.corte) }}.</p>
      <a class="boton" :href="estado.resultado.enlace" download="datos.json">Descargar datos.json</a>
      <p>Súbelo a la carpeta <b>public</b> del repositorio, reemplazando el anterior. El tablero se actualiza en uno o dos minutos.</p>
    </section>
  </main>
</template>

<style scoped>
main { display: grid; gap: 14px; max-width: 680px; margin: 0 auto; padding: 24px 16px; }
h1 { font-size: 22px; color: var(--indigo); }
.panel { display: grid; gap: 14px; padding: 16px; }
textarea { width: 100%; padding: 8px 10px; border: 1px solid var(--borde-campo); border-radius: 7px; font: 12px/1.4 ui-monospace, Consolas, monospace; white-space: pre; }
input[type='file'] { padding: 5px 8px; }
.casilla { display: flex; align-items: center; gap: 8px; }
.boton { justify-self: start; line-height: 36px; text-decoration: none; }
.error:empty { display: none; }
</style>
