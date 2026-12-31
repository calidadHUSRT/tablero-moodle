const entero = new Intl.NumberFormat('es-CO')
const decimal = new Intl.NumberFormat('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const numero = (v) => entero.format(v)
export const nota = (v) => (v === null ? '–' : decimal.format(v))
export const fecha = (iso) =>
  iso ? new Date(`${iso}T12:00:00`).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' }) : ''
export const fechaCorta = (iso) => iso.split('-').reverse().join('/')
/** Moodle los entrega en minúscula. */
export const oracion = (t) => t.charAt(0).toUpperCase() + t.slice(1)
