/** Pruebas con datos inventados: el repositorio no lleva resultados reales sin cifrar. */
import assert from 'node:assert/strict'
import test from 'node:test'
import { ResultadosModel, filtrosVacios } from '../src/models/ResultadosModel.js'
import { descifrar } from '../src/models/cifrado.js'
import { empaquetar, interpretar } from '../src/models/importacion.js'

const TABLA = [
  'Nombre_Completo\tCedula\tcorreo\tnombre_del_test\tnota_obtenida\tfecha_realizacion\testado_final',
  'ana peña\t100\ta@x.co\tasma\t9,5\t02/01/2026\tAprobó',
  'ana peña\t100\ta@x.co\tasma\t9,5\t02/01/2026\tAprobó',
  'ana peña\t100\ta@x.co\tcefalea\t7\t15/12/2025\tNo aprobado (Debe repetir)',
  'luis gil\t200\tl@x.co\tasma\t8\t01/02/2026\tAprobó',
].join('\r\n')
const CLAVE = 'clave-de-prueba-123'
const con = (f) => ({ ...filtrosVacios(), ...f })
const { corte, detalle } = interpretar(TABLA)
const paquete = await empaquetar({ corte, detalle }, CLAVE)
const publico = new ResultadosModel(paquete.resumen)
const abierto = new ResultadosModel(paquete.resumen, detalle)
const porNombre = { columna: 'nombre', ascendente: true }

test('indicadores iguales con y sin clave', () => {
  assert.equal(corte, '2026-02-01')
  assert.deepEqual(publico.indicadores(con()), { registros: 4, personas: 2, tests: 2, promedio: 8.5 })
  for (const t of ['', 'asma', 'cefalea']) assert.deepEqual(publico.indicadores(con({ test: t })), abierto.indicadores(con({ test: t })))
  assert.deepEqual(publico.ranking(con()), abierto.ranking(con()))
})
test('busca sin tildes y por cédula', () => {
  assert.equal(abierto.indicadores(con({ nombre: 'PENA' })).registros, 3)
  assert.equal(abierto.indicadores(con({ cedula: '200' })).personas, 1)
  assert.equal(abierto.indicadores(con({ nombre: 'nadie' })).promedio, null)
  assert.deepEqual(abierto.opcionesTest(con({ nombre: 'luis' })), ['asma'])
})
test('filtra por fecha con ambos extremos incluidos', () => {
  assert.equal(abierto.inicio, '2025-12-15')
  assert.equal(abierto.indicadores(con({ desde: '2026-01-02' })).registros, 3)
  assert.equal(abierto.indicadores(con({ hasta: '2026-01-02' })).registros, 3)
  assert.equal(abierto.indicadores(con({ desde: '2026-01-02', hasta: '2026-01-31' })).personas, 1)
  assert.deepEqual(abierto.opcionesTest(con({ hasta: '2025-12-31' })), ['cefalea'])
})
test('la tabla agrupa filas idénticas y aprueba desde 8', () => {
  const filas = abierto.tabla(con(), porNombre)
  assert.equal(filas.length, 3)
  assert.equal(filas.find((f) => f.nombre === 'luis gil').estado, 'Aprobó')
  assert.deepEqual(publico.tabla(con(), porNombre), [])
})
test('lo publicado no expone personas y solo abre con la clave', async () => {
  const texto = JSON.stringify(paquete)
  for (const dato of ['ana', 'luis', '"100"', 'x.co']) assert.ok(!texto.includes(dato))
  assert.equal(await descifrar(paquete.detalle, 'otra-clave'), null)
  assert.deepEqual(await descifrar(paquete.detalle, CLAVE), detalle)
  assert.ok(!JSON.stringify(detalle).includes('x.co'))
})
test('acepta CSV con comillas y rechaza tablas incompletas', () => {
  const csv = 'Nombre_Completo,Cedula,nombre_del_test,nota_obtenida,fecha_realizacion\n"gil, luis",1,"a ""b""",10,01/01/2026\n'
  assert.deepEqual(interpretar(csv).detalle.personas, [['gil, luis', '1']])
  assert.throws(() => interpretar('Nombre_Completo\tCedula\nana\t1'), /Faltan columnas/)
})
