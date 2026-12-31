# Tablero de post-test de Guías de Práctica Clínica (Moodle)

Versión web de `MOODLE.pbix`, hecha con Vue 3 y Vite. Es un sitio estático: no necesita servidor ni base de datos.

## Qué se ve con y sin clave

| | Sin clave | Con clave |
|---|---|---|
| Tarjetas, ranking y filtro por test | Sí | Sí |
| Tabla por persona, búsqueda por nombre y cédula | No | Sí |

GitHub Pages es público, así que los nombres, cédulas y notas van cifrados (AES-256) dentro de `public/datos.json`. El correo no se incluye. La clave no está en el repositorio.

Para incrustarlo ya abierto en una página con acceso restringido, usa `https://calidadhusrt.github.io/tablero-moodle/#clave=LA_CLAVE`. Quien tenga ese enlace ve los datos personales.

## Publicar en GitHub Pages

1. **Settings > General > Danger Zone > Change visibility**: público (el plan gratuito de Pages lo exige).
2. **Settings > Pages > Source**: **GitHub Actions**.
3. **Actions > Publicar en GitHub Pages > Run workflow**.

GitHub compila el proyecto; no hace falta tener Node. Cada cambio en `main` vuelve a publicar.

## Actualización automática desde Moodle

GitHub consulta la base de Moodle cinco veces al día (6:17, 9:17, 12:17, 15:17 y 18:17; puede tardar unos minutos más), cifra los datos y publica. No usa Power BI. Para actualizar en el momento: **Actions > Publicar en GitHub Pages > Run workflow**.

Se activa al crear estos secretos en **Settings > Secrets and variables > Actions > New repository secret**:

| Secreto | Contenido |
|---|---|
| `DB_HOST` | Servidor MySQL de Moodle |
| `DB_NAME` | Nombre de la base |
| `DB_USER` | Usuario, idealmente de solo lectura |
| `DB_PASSWORD` | Contraseña de ese usuario |
| `CLAVE_TABLERO` | Clave con la que se abre la tabla por persona |
| `DB_PORT` | Opcional; por defecto 3306 |

- La base debe aceptar conexiones desde internet y con TLS.
- Si la consulta falla, el tablero conserva los datos anteriores y GitHub avisa por correo.
- Tras 60 días sin cambios en el repositorio, GitHub pausa la programación y avisa. Se reactiva en **Actions > Enable workflow**.
- La consulta está en `scripts/consulta.sql`.

## Actualización manual

Solo aplica mientras no existan los secretos. En Power BI Desktop, clic derecho sobre **Consulta1** > **Copiar tabla**; pégala en `https://calidadhusrt.github.io/tablero-moodle/preparar.html`, descarga `datos.json` y súbelo a la carpeta `public`.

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
| Ranking | 30 tests con más personas. Verde desde 80 % del primero, amarillo desde 50 %, rojo por debajo | `Grafico_HTML` |

## Desarrollo

Requiere [Node.js](https://nodejs.org) 22: `npm install`, `npm run dev`, `npm test`.
