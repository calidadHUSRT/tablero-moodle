/** CONTROLADOR de preparar.html: convierte la tabla pegada en el datos.json que se sube al repositorio. */
import { reactive } from 'vue'
import { LARGO_MINIMO_CLAVE } from '../models/configuracion.js'
import { descifrar } from '../models/cifrado.js'
import { empaquetar, interpretar } from '../models/importacion.js'
import { cargarDatos } from '../models/repositorio.js'

export function usePrepararController() {
  const estado = reactive({ trabajando: false, error: '', resultado: null })

  async function preparar(texto, clave, cambiarClave) {
    Object.assign(estado, { trabajando: true, error: '', resultado: null })
    try {
      const datos = interpretar(texto)
      if (clave.trim().length < LARGO_MINIMO_CLAVE) throw new Error(`La clave debe tener al menos ${LARGO_MINIMO_CLAVE} caracteres.`)
      if (!cambiarClave) {
        const publicados = await cargarDatos()
        if (!(await descifrar(publicados.detalle, clave))) {
          throw new Error('Esta no es la clave actual del tablero. Si quieres cambiarla, marca la casilla.')
        }
      }
      const paquete = await empaquetar(datos, clave)
      const { registros, personas, tests } = paquete.resumen
      estado.resultado = {
        registros, personas, tests: tests.length, corte: paquete.corte,
        enlace: URL.createObjectURL(new Blob([JSON.stringify(paquete)], { type: 'application/json' })),
      }
    } catch (e) {
      estado.error = e.message
    } finally {
      estado.trabajando = false
    }
  }
  return { estado, preparar }
}
