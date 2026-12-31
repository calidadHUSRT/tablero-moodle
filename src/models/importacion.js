/** MODELO: convierte la tabla Consulta1 (copiada de Power BI o en CSV) en el datos.json del tablero. */
import { cifrar } from './cifrado.js'
import { resumir } from './ResultadosModel.js'

const COLUMNAS = ['Nombre_Completo', 'Cedula', 'nombre_del_test', 'nota_obtenida', 'fecha_realizacion']

/** Lee texto separado por tabulaciones, punto y coma o comas, con comillas opcionales. */
export function leerTabla(texto) {
  const limpio = texto.replace(/^\uFEFF/, '')
  const encabezado = limpio.split(/\r?\n/, 1)[0]
  const separador = ['\t', ';', ','].find((s) => encabezado.includes(s)) ?? '\t'
  const filas = [['']]
  let comillas = false
  for (let i = 0; i < limpio.length; i += 1) {
    const c = limpio[i]
    const fila = filas.at(-1)
    if (comillas) {
      if (c !== '"') fila[fila.length - 1] += c
      else if (limpio[i + 1] === '"') { fila[fila.length - 1] += '"'; i += 1 } else comillas = false
    } else if (c === '"' && fila.at(-1) === '') comillas = true
    else if (c === separador) fila.push('')
    else if (c === '\n') filas.push([''])
    else if (c !== '\r') fila[fila.length - 1] += c
  }
  return filas.filter((f) => f.some((v) => v.trim() !== ''))
}

const fechaIso = (texto) => {
  const [, d, m, a] = texto.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/) ?? []
  return a ? `${a}-${m.padStart(2, '0')}-${d.padStart(2, '0')}` : ''
}

export function interpretar(texto) {
  const [encabezado = [], ...filas] = leerTabla(texto)
  const nombres = encabezado.map((n) => n.trim().toLowerCase())
  const posicion = COLUMNAS.map((c) => nombres.indexOf(c.toLowerCase()))
  const faltan = COLUMNAS.filter((_, i) => posicion[i] < 0)
  if (faltan.length) throw new Error(`Faltan columnas: ${faltan.join(', ')}. Copia la tabla completa, con encabezados.`)

  return agrupar(filas.map((fila) => Object.fromEntries(COLUMNAS.map((c, i) => [c, fila[posicion[i]]]))))
}

/** Recibe un objeto por fila, con las columnas de la consulta. */
export function agrupar(filas) {
  const personas = new Map()
  const tests = new Map()
  const indice = (mapa, llave, valor) => {
    if (!mapa.has(llave)) mapa.set(llave, { i: mapa.size, valor })
    return mapa.get(llave).i
  }
  let corte = ''
  const registros = filas.map((fila, n) => {
    const [nombre, cedula, test, notaTexto, fecha] = COLUMNAS.map((c) => String(fila[c] ?? '').trim())
    const nota = Number(notaTexto.replace(',', '.'))
    if (!nombre || !test || notaTexto === '' || !(nota >= 0 && nota <= 10)) {
      throw new Error(`La fila ${n + 2} no tiene nombre, test o una nota entre 0 y 10.`)
    }
    const iso = fechaIso(fecha)
    if (!iso) throw new Error(`La fila ${n + 2} no tiene una fecha dd/mm/aaaa.`)
    if (iso > corte) corte = iso
    // El Power BI cuenta personas por nombre completo.
    return [indice(personas, nombre, [nombre, cedula]), indice(tests, test, test), nota, iso]
  })
  if (!registros.length) throw new Error('No hay filas de datos.')
  const valores = (mapa) => [...mapa.values()].map((v) => v.valor)
  return { corte, detalle: { personas: valores(personas), tests: valores(tests), filas: registros } }
}

export const empaquetar = async ({ corte, detalle }, clave) => ({
  corte,
  resumen: resumir(detalle),
  detalle: await cifrar(detalle, clave),
})
