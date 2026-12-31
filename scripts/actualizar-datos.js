/**
 * Consulta Moodle y reescribe public/datos.json. Lo ejecuta GitHub Actions.
 * El registro de Actions es público: aquí solo se escriben totales y códigos de error.
 */
import { readFile, writeFile } from 'node:fs/promises'
import mysql from 'mysql2/promise'
import { LARGO_MINIMO_CLAVE } from '../src/models/configuracion.js'
import { agrupar, empaquetar } from '../src/models/importacion.js'

const { DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, CLAVE_TABLERO = '' } = process.env
const AYUDA = {
  ETIMEDOUT: 'El servidor no respondió: su firewall no acepta conexiones desde GitHub.',
  ECONNREFUSED: 'El servidor rechazó la conexión: revisa DB_HOST y DB_PORT.',
  ENOTFOUND: 'No existe ese servidor: revisa DB_HOST.',
  ER_ACCESS_DENIED_ERROR: 'Usuario o contraseña incorrectos, o el usuario no puede conectarse desde GitHub.',
  ER_DBACCESS_DENIED_ERROR: 'El usuario no tiene permiso sobre DB_NAME.',
  ER_BAD_DB_ERROR: 'No existe la base DB_NAME.',
  ER_TABLEACCESS_DENIED_ERROR: 'El usuario no puede leer alguna de las tablas de la consulta.',
  HANDSHAKE_NO_SSL_SUPPORT: 'El servidor no admite conexiones cifradas (TLS).',
}

function terminar(mensaje) {
  console.error(`::error::${mensaje}`)
  process.exit(1)
}

async function consultar() {
  const sql = await readFile(new URL('./consulta.sql', import.meta.url), 'utf8')
  const conexion = await mysql.createConnection({
    host: DB_HOST.trim(), port: Number(DB_PORT || 3306), database: DB_NAME.trim(),
    user: DB_USER.trim(), password: DB_PASSWORD, connectTimeout: 20_000,
    // Cifra siempre; no valida el certificado porque MySQL suele usar uno propio.
    ssl: { rejectUnauthorized: false },
  })
  try {
    const [filas] = await conexion.query({ sql, timeout: 120_000 })
    return filas
  } finally {
    conexion.destroy()
  }
}

const requeridos = { DB_HOST, DB_NAME, DB_USER, DB_PASSWORD, CLAVE_TABLERO }
const faltan = Object.keys(requeridos).filter((k) => !requeridos[k])
if (faltan.length === Object.keys(requeridos).length) {
  console.log('Sin secretos configurados: se publica el datos.json del repositorio.')
  process.exit(0)
}
if (faltan.length) terminar(`Faltan secretos: ${faltan.join(', ')}.`)
if (CLAVE_TABLERO.trim().length < LARGO_MINIMO_CLAVE) terminar(`CLAVE_TABLERO debe tener al menos ${LARGO_MINIMO_CLAVE} caracteres.`)

let filas
try {
  filas = await consultar()
} catch (e) {
  terminar(`No se pudo consultar Moodle (${e.code ?? 'sin código'}). ${AYUDA[e.code] ?? ''}`)
}
try {
  const paquete = await empaquetar(agrupar(filas), CLAVE_TABLERO)
  await writeFile(new URL('../public/datos.json', import.meta.url), JSON.stringify(paquete))
  const { registros, personas, tests } = paquete.resumen
  console.log(`${registros} registros, ${personas} personas y ${tests.length} tests, hasta ${paquete.corte}.`)
} catch (e) {
  terminar(e.message)
}
