# Urban Signs — landing y portal de clientes

Aplicación Angular 20 que presenta la landing pública de Urban Signs y el portal para clientes. Permite registro, inicio de sesión, recuperación de contraseña, consulta de cotizaciones y pedidos, y aceptación o rechazo de cotizaciones mediante la API del backend.

## Requisitos

- Node.js 20 LTS o superior.
- npm.
- API Urban Signs ejecutándose y accesible desde el navegador.

## Instalación y ejecución local

Desde esta carpeta:

```bash
npm ci
npm start -- --port 4300
```

Abre <http://localhost:4300>. La URL del backend se encuentra en `src/app/Core/config/api.config.ts` y por defecto es `http://localhost:8080`.

Si cambia el host o se publica en producción, reemplaza esa URL por la dirección HTTPS de la API y registra el origen en `CORS_ALLOWED_ORIGINS` del backend.

## Estructura principal

```text
src/
├── app/Public/            # landing, inicio, servicios, portafolio y páginas públicas
├── app/Core/              # autenticación, portal, guards, interceptores y servicios
├── app/Core/config/       # URL base de la API
├── app/Core/Models/       # modelos de portal y landing
└── app/Shared/            # componentes reutilizables
```

## Build, pruebas y SSR

```bash
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
npm run serve:ssr:LANDING-PAGE-US
```

El build queda en `dist/LANDING-PAGE-US`. El servidor SSR usa el puerto `4000` por defecto; puedes cambiarlo con `PORT=4300`.

## Despliegue

El contenido de `dist/LANDING-PAGE-US/browser` puede desplegarse como sitio estático, por ejemplo en GitHub Pages. Para SSR se necesita un hosting que ejecute Node.js. GitHub Pages no ejecuta la API Spring Boot ni PostgreSQL.

Antes de publicar, cambia la URL de API a HTTPS y configura CORS y cookies en el backend para el dominio final.

## Publicación segura

No subas `node_modules/`, `dist/`, `.angular/`, tokens, contraseñas ni configuraciones con secretos. Revisa antes del push:

```bash
git status --short
git diff --check
```

Activa Secret scanning y Push protection en GitHub y guarda la configuración de producción en los secretos del proveedor de despliegue.
