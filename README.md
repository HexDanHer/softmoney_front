# SoftMoney

Aplicación frontend unificada para los módulos de Contabilidad e Inventario y
Recursos Humanos. Los proyectos `rest-web` y `aguasdemalambo-rhhv1` se mantienen
como referencias independientes; este proyecto contiene copias adaptadas de sus
vistas, modelos locales y recursos públicos.

## Arquitectura

- `src/modules/accounting`: inventario, catálogo, proveedores y movimientos.
- `src/modules/hr`: vistas, formularios, componentes UI y datos de RRHH.
- `src/shared`: autenticación cliente, sesión, navegación y componentes comunes.
- `src/app`: entrada única de Next.js y estilos globales compartidos.

## Unificación técnica

Se conserva Next.js 15/React 19 de `rest-web` como base. Tailwind CSS 4,
Lucide y Base UI se incorporan para soportar RRHH; TypeScript conserva modo
estricto y un alias común `@/*`. Se omiten Next 16, Analytics, el CLI de shadcn
no esencial y la configuración que ocultaba errores de TypeScript.

El CSS de inventario se limita al contenedor del módulo para que no altere las
vistas de RRHH. Ambos módulos comparten una única barra lateral (`#12231f`),
barra superior unificada, paleta verde esmeralda (`#187a58`) con acentos cálidos
y tipografía del sistema.

## Sesión y datos de presentación

El login es único y el contexto centralizado conserva una sesión de presentación
en `localStorage`, con permisos tipados para ambos módulos y espacio para un
token JWT futuro. Para esta fase, cualquier usuario y contraseña no vacíos
permiten entrar; el botón de presentación usa una cuenta de demostración. Esto
no es autenticación segura ni debe usarse en producción.

El inventario usa un servicio mock local persistente y no contacta a Django.
Los datos de RRHH se mantienen centralizados en `HrProvider` (en memoria durante
la sesión) para conservar los cambios al navegar entre Contabilidad y RRHH. La
conexión real con servicios, persistencia compartida, JWT y autorización de
backend queda fuera de esta fase.

## Comandos

```sh
npm install
npm run dev
npm run typecheck
npm run lint
npm run build
```

## Rendimiento

Mediciones con Lighthouse antes y después de optimizar, y cómo repetirlas:
[docs/rendimiento](docs/rendimiento/README.md).
