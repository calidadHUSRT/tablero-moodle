/** MODELO: acceso a los datos publicados y a la clave recordada en el navegador. */
const LLAVE = 'tablero-moodle:clave'

export async function cargarDatos() {
  const respuesta = await fetch('./datos.json', { cache: 'no-cache' })
  if (!respuesta.ok) throw new Error(`datos.json respondió ${respuesta.status}`)
  return respuesta.json()
}

// Dentro de un iframe el navegador puede bloquear el almacenamiento: no debe romper el tablero.
const intentar = (accion) => { try { return accion() } catch { return null } }

export const claveGuardada = {
  leer: () => intentar(() => localStorage.getItem(LLAVE)),
  guardar: (clave) => intentar(() => localStorage.setItem(LLAVE, clave)),
  borrar: () => intentar(() => localStorage.removeItem(LLAVE)),
}

/** Clave puesta en el enlace (…/#clave=XXXX). Lo que va tras # no se envía al servidor. */
export const claveDelEnlace = () => new URLSearchParams(location.hash.slice(1)).get('clave')
