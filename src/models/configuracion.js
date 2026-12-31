/** MODELO: reglas del tablero, iguales a las de MOODLE.pbix. */
export const NOTA_APROBATORIA = 8
export const TAMANO_RANKING = 30

/** Color de la barra según su proporción frente al test con más personas. */
export const nivelRanking = (proporcion) =>
  proporcion >= 0.8 ? 'verde' : proporcion >= 0.5 ? 'amarillo' : 'rojo'

export const LARGO_MINIMO_CLAVE = 16
