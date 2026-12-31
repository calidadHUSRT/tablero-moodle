/**
 * CONTROLADOR: carga los datos, guarda los filtros, atiende las acciones de la vista
 * y le entrega los resultados que calcula el modelo.
 */
import { computed, reactive, ref, shallowRef } from 'vue'
import { ResultadosModel, filtrosVacios } from '../models/ResultadosModel.js'
import { descifrar } from '../models/cifrado.js'
import { cargarDatos, claveDelEnlace, claveGuardada } from '../models/repositorio.js'

export function useTableroController() {
  const datos = shallowRef(null)
  const modelo = shallowRef(null)
  const errorCarga = ref(false)
  const filtros = reactive(filtrosVacios())
  const orden = reactive({ columna: 'nombre', ascendente: true })
  const rankingCompleto = ref(false)
  const acceso = reactive({ abierto: false, verificando: false, error: '' })

  const calcular = (funcion, vacio) => computed(() => (modelo.value ? funcion(modelo.value) : vacio))
  const opciones = calcular((m) => m.opcionesTest(filtros), [])
  const indicadores = calcular((m) => m.indicadores(filtros), null)
  const ranking = calcular((m) => m.ranking(filtros, rankingCompleto.value), { total: 0, cursos: [] })
  const tabla = calcular((m) => m.tabla(filtros, orden), [])
  const hayFiltros = computed(() => Object.values(filtros).some(Boolean))
  const inicio = calcular((m) => m.inicio, '')
  const corte = computed(() => datos.value?.corte ?? '')

  async function abrir(clave, recordar) {
    acceso.verificando = true
    acceso.error = ''
    try {
      const detalle = await descifrar(datos.value.detalle, clave)
      if (!detalle) {
        acceso.error = 'La clave no es correcta.'
        return false
      }
      modelo.value = new ResultadosModel(datos.value.resumen, detalle)
      acceso.abierto = true
      if (recordar) claveGuardada.guardar(clave)
      return true
    } finally {
      acceso.verificando = false
    }
  }
  function cerrar() {
    claveGuardada.borrar()
    limpiarFiltros()
    modelo.value = new ResultadosModel(datos.value.resumen)
    acceso.abierto = false
  }

  const cambiarFiltro = (campo, valor) => { filtros[campo] = valor }
  const alternarTest = (test) => { filtros.test = filtros.test === test ? '' : test }
  const limpiarFiltros = () => Object.assign(filtros, filtrosVacios())
  const alternarRanking = () => { rankingCompleto.value = !rankingCompleto.value }
  const ordenar = (columna) => {
    orden.ascendente = orden.columna === columna ? !orden.ascendente : true
    orden.columna = columna
  }

  async function iniciar() {
    try {
      datos.value = await cargarDatos()
      modelo.value = new ResultadosModel(datos.value.resumen)
    } catch {
      errorCarga.value = true
      return
    }
    const guardada = claveGuardada.leer()
    const clave = claveDelEnlace() ?? guardada
    if (clave && !(await abrir(clave, false)) && clave === guardada) {
      claveGuardada.borrar()
      acceso.error = 'La clave guardada ya no sirve. Escribe la nueva.'
    }
  }
  iniciar()

  return {
    inicio, corte, errorCarga, filtros, opciones, indicadores, ranking, rankingCompleto, tabla, orden, hayFiltros, acceso,
    abrir, cerrar, cambiarFiltro, alternarTest, limpiarFiltros, alternarRanking, ordenar,
  }
}
