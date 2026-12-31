/** MODELO: cifra y descifra el detalle por persona (AES-GCM, clave derivada con PBKDF2). */
const ITERACIONES = 600_000

const aBase64 = (bytes) => {
  let texto = ''
  for (const b of new Uint8Array(bytes)) texto += String.fromCharCode(b)
  return btoa(texto)
}
const deBase64 = (texto) => Uint8Array.from(atob(texto), (c) => c.charCodeAt(0))

async function derivar(clave, sal, iteraciones) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(clave.trim()), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: iteraciones },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'],
  )
}

export async function cifrar(objeto, clave) {
  const sal = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const llave = await derivar(clave, sal, ITERACIONES)
  const datos = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, llave, new TextEncoder().encode(JSON.stringify(objeto)))
  return { iteraciones: ITERACIONES, sal: aBase64(sal), iv: aBase64(iv), datos: aBase64(datos) }
}

/** Devuelve el detalle, o null si la clave no es la correcta. */
export async function descifrar({ iteraciones, sal, iv, datos }, clave) {
  const llave = await derivar(clave, deBase64(sal), iteraciones)
  try {
    const plano = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deBase64(iv) }, llave, deBase64(datos))
    return JSON.parse(new TextDecoder().decode(plano))
  } catch {
    return null
  }
}
