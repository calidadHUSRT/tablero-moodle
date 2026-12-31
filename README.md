# Tablero de post-test de Guías de Práctica Clínica (Moodle)

Versión web de `MOODLE.pbix`, hecha con Vue 3 y Vite. Es un sitio estático: no necesita servidor ni base de datos.

## Qué se ve con y sin clave

| | Sin clave | Con clave |
|---|---|---|
| Tarjetas, ranking y filtro por test | Sí | Sí |
| Tabla por persona, filtros por nombre, cédula y fecha | No | Sí |

GitHub Pages es público, así que los nombres, cédulas y notas van cifrados (AES-256) dentro de `public/datos.json`. El correo no se incluye. La clave no está en el repositorio.

Para incrustarlo ya abierto en una página con acceso restringido, usa `https://calidadhusrt.github.io/tablero-moodle/#clave=LA_CLAVE`. Quien tenga ese enlace ve los datos personales.

## Publicar en GitHub Pages

1. **Settings > General > Danger Zone > Change visibility**: público (el plan gratuito de Pages lo exige).
2. **Settings > Pages > Source**: **GitHub Actions**.
3. **Actions > Publicar en GitHub Pages > Run workflow**.

GitHub compila el proyecto; no hace falta tener Node. Cada cambio en `main` vuelve a publicar.

## Actualización automática desde Moodle

El servidor de Moodle no acepta conexiones desde GitHub, así que la consulta se hace desde un equipo de la red autorizada. No usa Power BI. Requiere Python 3.9 o superior y Git.

1. `git clone https://github.com/calidadHUSRT/tablero-moodle.git`
2. Doble clic en `equipo/actualizar.bat`. La primera vez instala lo necesario y pide servidor, base, usuario, contraseña y clave del tablero; quedan en el Administrador de credenciales de Windows.
3. Doble clic en `equipo/programar.bat`: crea la tarea **Tablero Moodle**, cada 3 horas de 7:00 a 19:00.

- La tarea corre con el equipo encendido y la sesión de Windows abierta.
- El resultado de cada ejecución queda en `equipo/actualizar.log`.
- Solo publica si hay resultados nuevos. Si algo falla, el tablero conserva los datos anteriores.
- Para cambiar los datos de conexión: `actualizar.bat --cambiar`.
- La consulta está en `scripts/consulta.sql`.

Si algún día el firewall admite a GitHub, se puede consultar desde **Actions > Run workflow** marcando la casilla, con los secretos `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` y `CLAVE_TABLERO`.

## Actualización manual

En Power BI Desktop, clic derecho sobre **Consulta1** > **Copiar tabla**; pégala en `https://calidadhusrt.github.io/tablero-moodle/preparar.html`, descarga `datos.json` y súbelo a la carpeta `public`.

## Arquitectura

| Capa | Ubicación | Responsabilidad |
|---|---|---|
| Modelo | `src/models/` | Reglas, cálculos, cifrado, importación y acceso a los datos. No depende de Vue. |
| Controlador | `src/controllers/` | Guarda los filtros, atiende las acciones y entrega los resultados del modelo. |
| Vista | `src/views/` | Componentes que solo muestran datos y emiten eventos. |

## Reglas de cálculo

| Elemento | Regla | Medida DAX |
|---|---|---|
| Registros | Número de filas | `REGISTROS` |
| Personas | Conteo distinto de nombre completo | `PERSONAS` |
| Post-test | Conteo distinto de test | `TOTAL GUIAS` |
| Promedio de notas | Promedio simple | `PROMEDIO NOTAS` |
| Estado | Aprobó con nota de 8 o más | `estado_final` |
| Fecha | La del último intento terminado; la nota es la mejor de todos los intentos | `fecha_realizacion` |
| Ranking | 30 tests con más personas. Verde desde 80 % del primero, amarillo desde 50 %, rojo por debajo | `Grafico_HTML` |

## Desarrollo

Requiere [Node.js](https://nodejs.org) 22: `npm install`, `npm run dev`, `npm test`.
