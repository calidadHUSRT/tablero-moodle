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

## Actualizar los datos

No requiere instalar nada.

1. En Power BI Desktop, actualiza `MOODLE.pbix`. En la vista de tabla, clic derecho sobre **Consulta1** > **Copiar tabla**.
2. Abre `https://calidadhusrt.github.io/tablero-moodle/preparar.html`, pega la tabla, escribe la clave y descarga `datos.json`.
3. En GitHub, entra a la carpeta `public`, **Add file > Upload files**, sube `datos.json` y confirma.

La misma página permite cambiar la clave. Las versiones anteriores de `datos.json` quedan en el historial y siguen abriendo con la clave anterior.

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
