import { useEffect, useRef } from 'react';
import { Outlet, useLocation, useMatches } from 'react-router';
import FoodHeader from '../products/food/components/FoodHeader';
import FoodMark from '../products/food/components/FoodMark';

const SITE_URL = 'https://menubox.chanuar.com';

const META = {
  food: {
    title: 'MenuBox | Pedidos de comida en equipo',
    description:
      'Organiza el pedido semanal de comida con MenuBox. Cada persona elige sus platos y quien llama al restaurante tiene todo el pedido en un solo resumen.',
  },
  options: {
    title: 'Cartas, precios y horarios de restaurantes | MenuBox',
    description:
      'Consulta los horarios de los restaurantes del equipo, abre cada carta y busca platos y precios antes de elegir dónde comer.',
  },
  demo: {
    title: 'Demo | MenuBox',
    description:
      'Prueba MenuBox: elige platos, revisa el total y crea un ticket de ejemplo sin enviar un pedido real.',
  },
  admin: {
    title: 'Administración | MenuBox',
    description: 'Administración segura del pedido semanal del equipo.',
  },
  roulette: {
    title: 'Ruleta de restaurantes | MenuBox',
    description: 'Gira la ruleta y elige al azar entre los restaurantes de MenuBox.',
  },
  notFound: {
    title: 'Página no encontrada | MenuBox',
    description: 'La página que buscas no existe.',
  },
} as const;

const CANONICAL_PATH = { food: '/', options: '/options' } as const;
type Page = keyof typeof META;

export function RouteEnvironment({ loading = false }: { loading?: boolean }) {
  const matches = useMatches();
  const location = useLocation();
  const page = [...matches]
    .reverse()
    .find((match) => (match.handle as { page?: Page } | undefined)?.page);
  const name = (page?.handle as { page: Page } | undefined)?.page ?? 'notFound';
  const meta = META[name];
  const canonicalPath =
    name in CANONICAL_PATH ? CANONICAL_PATH[name as keyof typeof CANONICAL_PATH] : null;
  const pageUrl = new URL(canonicalPath ?? location.pathname, SITE_URL).href;
  const previousPath = useRef(location.pathname);
  const loadingHadFocus = useRef(false);

  useEffect(() => {
    document.documentElement.lang = 'es';
    document.body.className = 'food-page';
    return () => {
      if (loading && loadingHadFocus.current)
        document.getElementById('main-content')?.focus({ preventScroll: true });
    };
  }, [loading]);

  useEffect(() => {
    const routeChanged = previousPath.current !== location.pathname;
    previousPath.current = location.pathname;
    if (routeChanged) document.getElementById('main-content')?.focus();
  }, [location.pathname]);

  return (
    <>
      <title>{meta.title}</title>
      <meta name="description" content={meta.description} />
      <meta name="theme-color" content="#f7f1e7" />
      <meta property="og:title" content={meta.title} />
      <meta property="og:description" content={meta.description} />
      <meta property="og:type" content="website" />
      <meta property="og:locale" content="es_ES" />
      <meta property="og:site_name" content="MenuBox" />
      <meta property="og:url" content={pageUrl} />
      <meta property="og:image" content={`${SITE_URL}/food-og.png`} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={meta.title} />
      <meta name="twitter:description" content={meta.description} />
      <meta name="twitter:image" content={`${SITE_URL}/food-og.png`} />
      {canonicalPath ? (
        <link rel="canonical" href={pageUrl} />
      ) : (
        <meta name="robots" content="noindex, nofollow" />
      )}
      <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      {name === 'food' && (
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'MenuBox',
            url: pageUrl,
            inLanguage: 'es',
            creator: {
              '@type': 'Person',
              '@id': 'https://chanuar.com/#person',
              name: 'Carlos Chanuar',
              url: 'https://chanuar.com/',
            },
          })}
        </script>
      )}
      {loading ? (
        <div
          className="food-shell"
          onFocusCapture={() => {
            loadingHadFocus.current = true;
          }}
        >
          <FoodHeader compact />
          <main id="main-content" className="food-state food-state--centered" tabIndex={-1}>
            <div className="food-state__symbol food-loading-mark" aria-hidden="true">
              <FoodMark />
            </div>
            <p className="food-kicker">La mesa del equipo</p>
            <h1>
              {name === 'food'
                ? 'Pedidos de comida en equipo'
                : name === 'options'
                  ? 'Cartas y horarios de restaurantes'
                  : 'Preparando la mesa'}
            </h1>
            {canonicalPath && <p>{meta.description}</p>}
            <p role="status">Estamos cargando MenuBox.</p>
          </main>
        </div>
      ) : (
        <Outlet />
      )}
    </>
  );
}

export function HydrateFallback() {
  return <RouteEnvironment loading />;
}
