/**
 * MODELO: cálculos del tablero. No depende de Vue.
 *
 * Sin clave trabaja con `resumen` (totales por test, sin datos de personas).
 * Con clave recibe además `detalle` y puede filtrar por nombre, cédula y fecha.
 *
 * resumen: { registros, personas, sumaNotas, tests: [{ nombre, registros, personas, sumaNotas }] }
 * detalle: { tests: [nombre], personas: [[nombre, cedula]], filas: [[persona, test, nota, fecha ISO]] }
 */
import { NOTA_APROBATORIA, TAMANO_RANKING, nivelRanking } from './configuracion.js'

export const filtrosVacios = () => ({ test: '', nombre: '', cedula: '', desde: '', hasta: '' })

const orden = new Intl.Collator('es', { numeric: true })
export const comparar = (a, b) => (typeof a === 'number' ? a - b : orden.compare(a, b))
const normalizar = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

export function resumir({ tests, filas }) {
  const nuevo = () => ({ registros: 0, sumaNotas: 0, vistas: new Set() })
  const total = nuevo()
  const porTest = tests.map(nuevo)
  for (const [persona, test, nota] of filas) {
    for (const acumulado of [total, porTest[test]]) {
      acumulado.registros += 1
      acumulado.sumaNotas += nota
      acumulado.vistas.add(persona)
    }
  }
  const cerrar = ({ registros, sumaNotas, vistas }) => ({
    registros, personas: vistas.size, sumaNotas: Math.round(sumaNotas * 100) / 100,
  })
  return {
    ...cerrar(total),
    tests: porTest.map((t, i) => ({ nombre: tests[i], ...cerrar(t) })).filter((t) => t.registros > 0),
  }
}

export class ResultadosModel {
  constructor(resumen, detalle = null) {
    this.resumen = resumen
    this.detalle = detalle
    this.buscables = detalle?.personas.map(([nombre, cedula]) => [normalizar(nombre), cedula])
  }

  /** Filas que cumplen los filtros. Las fechas ISO se comparan como texto; ambos extremos se incluyen. */
  #filas({ test, nombre, cedula, desde, hasta }) {
    const { tests, filas } = this.detalle
    const indice = test ? tests.indexOf(test) : -1
    const n = normalizar(nombre)
    const c = cedula.trim()
    const incluida = this.buscables.map(([nom, ced]) => nom.includes(n) && ced.includes(c))
    return filas.filter(([p, t, , fecha]) => incluida[p] && (!test || t === indice)
      && (!desde || fecha >= desde) && (!hasta || fecha <= hasta))
  }

  #resumenFiltrado(filtros) {
    if (this.detalle) return resumir({ tests: this.detalle.tests, filas: this.#filas(filtros) })
    if (!filtros.test) return this.resumen
    const tests = this.resumen.tests.filter((t) => t.nombre === filtros.test)
    const { registros = 0, personas = 0, sumaNotas = 0 } = tests[0] ?? {}
    return { registros, personas, sumaNotas, tests }
  }

  /** Tests disponibles para las personas y fechas filtradas. */
  opcionesTest(filtros) {
    return this.#resumenFiltrado({ ...filtros, test: '' }).tests.map((t) => t.nombre).sort(comparar)
  }

  indicadores(filtros) {
    const { registros, personas, sumaNotas, tests } = this.#resumenFiltrado(filtros)
    return { registros, personas, tests: tests.length, promedio: registros ? sumaNotas / registros : null }
  }

  /** Como TOPN en DAX, conserva los empates del último puesto. */
  ranking(filtros, completo = false) {
    const lista = this.#resumenFiltrado(filtros).tests
      .map(({ nombre, personas }) => ({ nombre, personas }))
      .sort((a, b) => b.personas - a.personas || comparar(a.nombre, b.nombre))
    const maximo = lista[0]?.personas ?? 0
    const corte = lista[TAMANO_RANKING - 1]?.personas ?? 0
    const visibles = completo ? lista : lista.filter((t) => t.personas >= corte)
    return {
      total: lista.length,
      cursos: visibles.map((t) => {
        const proporcion = t.personas / maximo
        return { ...t, proporcion, nivel: nivelRanking(proporcion) }
      }),
    }
  }

  /** Primera fecha con resultados. */
  get inicio() {
    return this.detalle?.filas.reduce((min, [, , , f]) => (f < min ? f : min), '9999') ?? ''
  }

  /** La tabla del Power BI agrupa las filas idénticas; aquí también. */
  tabla(filtros, { columna, ascendente }) {
    if (!this.detalle) return []
    const { personas, tests } = this.detalle
    const unicas = new Map(this.#filas(filtros).map((f) => [f.join('|'), f]))
    const signo = ascendente ? 1 : -1
    return [...unicas]
      .map(([id, [p, t, nota, fecha]]) => ({
        id, nombre: personas[p][0], test: tests[t], nota, fecha,
        estado: nota >= NOTA_APROBATORIA ? 'Aprobó' : 'No aprobado (Debe repetir)',
      }))
      .sort((a, b) => signo * comparar(a[columna], b[columna])
        || comparar(a.nombre, b.nombre) || comparar(a.test, b.test) || b.nota - a.nota)
  }
}
