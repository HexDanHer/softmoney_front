# Medición y mejora de rendimiento

Mediciones con Lighthouse 13.8 sobre la build de producción en local, con Chrome
sin interfaz. Cada valor es la mediana de 5 ejecuciones. La base de datos de
prueba tenía 5.001 productos, 20.000 movimientos y 105 empleados.

La versión «antes» es la original con `src/app/page.tsx` restaurado: el commit
`9b1d646` lo había reemplazado por el código de `http.ts` y no compilaba.

## Lighthouse

| Página | Dispositivo | Rendimiento | Accesibilidad | Buenas prácticas | LCP | TBT | Transferencia |
|---|---|---|---|---|---|---|---|
| Login | Móvil | 93 → 98 | 100 → 100 | 96 → 100 | 2560 ms → 767 ms | 226 ms → 163 ms | 249 KB → 136 KB |
| Contabilidad | Móvil | 85 → 89 | 96 → 100 | 96 → 100 | 2789 ms → 2436 ms | 435 ms → 301 ms | 1192 KB → 169 KB |
| Recursos Humanos | Móvil | 85 → 82 | 96 → 100 | 96 → 100 | 2660 ms → 3451 ms | 475 ms → 409 ms | 1172 KB → 260 KB |
| Login | Escritorio | 100 → 100 | 95 → 100 | 96 → 100 | 558 ms → 216 ms | 0 ms → 0 ms | 249 KB → 136 KB |
| Contabilidad | Escritorio | 100 → 100 | 96 → 100 | 96 → 100 | 723 ms → 706 ms | 0 ms → 14 ms | 1192 KB → 169 KB |
| Recursos Humanos | Escritorio | 100 → 100 | 96 → 100 | 96 → 100 | 609 ms → 743 ms | 0 ms → 4 ms | 1172 KB → 260 KB |

Datos completos: [antes](lighthouse-antes.json) y [después](lighthouse-despues.json).

### Por qué baja la puntuación móvil de Recursos Humanos

La versión original mostraba por un instante una tabla vacía («sin registros»)
antes de pedir los datos, y Lighthouse tomaba ese momento como carga principal.
Ahora el LCP corresponde al contenido real, que llega más tarde que una tabla
vacía. Por eso se midió también cuándo ve el usuario los datos.

## Tiempo hasta ver los datos

`scripts/datos-visibles.mjs`: móvil, 1,6 Mbps, 150 ms de latencia y CPU 4x más lenta.

| Página | Antes | Después |
|---|---|---|
| Contabilidad (productos) | 4.985 ms | 3.942 ms |
| Recursos Humanos (empleados) | 9.243 ms | 4.341 ms |

## API

Mediana de 15 peticiones con el cliente de pruebas de Django y SQLite.

| Endpoint | Tiempo antes | Tiempo después | Tamaño antes | Tamaño después |
|---|---|---|---|---|
| `/hr/employees/` | 60,6 ms | 78,1 ms | 921,1 KB | 70,6 KB |
| `/hr/leave-requests/` | 88,2 ms | 17,5 ms | 38,9 KB | 1,6 KB |
| `/stock-movements/` | 37,1 ms | 4,7 ms | 2,7 KB | 0,4 KB |
| `/products/` | 5,5 ms | 5,7 ms | 4,7 KB | 0,9 KB |

Comprimir `/hr/employees/` cuesta unos 17 ms de CPU y ahorra 850 KB de descarga.

## Cambios realizados

**Frontend**

- El JavaScript inicial baja de 227 KB a 114 KB: cada módulo, cada sección de RRHH y
  el menú de usuario se descargan solo cuando hacen falta.
- El login se incluye en el HTML estático y se pinta sin esperar a React.
- La búsqueda de productos espera 300 ms y hace 1 petición; antes hacía 5 por tecla.
- Los datos de RRHH solo se piden al entrar en ese módulo.
- Imágenes en WebP y logos ajenos a SoftMoney eliminados (1,1 MB).
- Contraste de textos, nombre accesible del menú y favicon corregidos.

**Backend**

- Compresión GZip, índices para movimientos y solicitudes, y consultas sin
  `JOIN` ni columnas innecesarias.
- Paginación ampliable con `?page_size=` (máximo 200).
- Conexiones persistentes con PostgreSQL y 4 hilos en Gunicorn.

## Repetir la medición

Con la API en el puerto 8000:

```sh
npm run build
npm start
npm run lighthouse -- docs/rendimiento/lighthouse-nuevo.json
node scripts/datos-visibles.mjs
```

## Pendiente

- Paginar `/hr/employees/`: hoy envía el expediente completo de cada empleado.
- Medir la versión publicada en Vercel; estos resultados son locales.
