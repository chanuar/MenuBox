import { useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigation, useRevalidator } from 'react-router';
import FoodHeader from '../components/FoodHeader';
import FoodMark from '../components/FoodMark';
import OrderGuide from '../components/OrderGuide';
import { publicPageAt } from '../model/publicPages';
import '../food.css';

export function Component() {
  const navigation = useNavigation();
  return (
    <>
      {navigation.state !== 'idle' && (
        <div className="route-loading" role="status" aria-live="polite">
          <span className="sr-only">Cargando página…</span>
        </div>
      )}
      <Outlet />
    </>
  );
}

export function ErrorBoundary() {
  const revalidator = useRevalidator();
  const intro = publicPageAt(useLocation().pathname);
  useEffect(() => {
    document.getElementById('main-content')?.focus();
    return () => document.getElementById('main-content')?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="food-shell">
      <FoodHeader compact />
      <main id="main-content" className="food-state food-state--centered" tabIndex={-1}>
        <div className="food-state__symbol">
          <FoodMark />
        </div>
        <p className="food-kicker">{intro ? 'La mesa del equipo' : 'Una pausa en la cocina'}</p>
        <h1>{intro?.heading ?? 'No hemos podido cargar MenuBox'}</h1>
        {intro && <p>{intro.description}</p>}
        <p role="alert" className={intro ? 'food-state__notice' : undefined}>
          No se ha podido recuperar la información. Comprueba tu conexión y vuelve a cargar la
          página.
        </p>
        <div className="food-state__actions">
          <button
            className="food-button"
            type="button"
            disabled={revalidator.state !== 'idle'}
            onClick={() => revalidator.revalidate()}
          >
            {revalidator.state === 'idle' ? 'Volver a cargar' : 'Cargando…'}
          </button>
          <Link className="food-button food-button--quiet" to="/">
            Ir a mi pedido
          </Link>
        </div>
        {intro && <OrderGuide />}
      </main>
    </div>
  );
}
