import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  ...['landing/home', 'landing/cotizaciones'].map(path => ({
    path,
    renderMode: RenderMode.Server as const
  })),
  ...['', 'landing', 'landing/portafolio',
    'login', 'register', 'recuperar-contrasena'].map(path => ({
      path,
      renderMode: RenderMode.Prerender as const
    })),
  ...['portal', 'portal/cotizaciones', 'portal/cotizaciones/:quoteId', 'portal/pedidos', 'portal/perfil'].map(path => ({
    path,
    renderMode: RenderMode.Client as const
  })),
  {
    path: '**',
    renderMode: RenderMode.Server,
    status: 404
  }
];
