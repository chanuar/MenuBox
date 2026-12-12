import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { rpc, signInWithPassword } = vi.hoisted(() => ({
  rpc: vi.fn(),
  signInWithPassword: vi.fn(),
}));

vi.mock('../../../shared/config/supabase', () => ({
  supabaseEnvironment: {
    configured: true,
    url: 'https://example.supabase.co',
    publishableKey: 'publishable',
  },
}));

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    rpc,
    auth: {
      getSession: vi.fn(),
      onAuthStateChange: vi.fn(),
      signInWithPassword,
      signOut: vi.fn(),
    },
  }),
}));

import {
  foodAdminApi,
  foodAuth,
  getOrder,
  getRestaurantOptions,
  getRestaurantMenu,
} from './foodApi';

afterEach(() => vi.useRealTimers());

describe('food API normalization', () => {
  beforeEach(() => {
    rpc.mockReset();
    signInWithPassword.mockReset();
  });

  it('only calls credentials invalid when the auth service identifies that failure', async () => {
    signInWithPassword.mockResolvedValueOnce({
      data: { session: null },
      error: { code: 'invalid_credentials', message: 'Invalid login credentials' },
    });
    await expect(foodAuth.signIn('admin@example.com', 'wrong')).rejects.toMatchObject({
      code: 'FOOD_AUTH_FAILED',
      message: 'El correo o la contraseña no son correctos.',
    });
    signInWithPassword.mockResolvedValueOnce({
      data: { session: null },
      error: { message: 'Failed to fetch' },
    });
    await expect(foodAuth.signIn('admin@example.com', 'secret')).rejects.toMatchObject({
      message: 'No hemos podido conectar con el servicio de pedidos. Inténtalo de nuevo.',
    });
  });

  it('keeps snake_case admin payloads out of the UI model', async () => {
    rpc.mockResolvedValue({
      data: {
        cycle: { id: 'cycle-1', status: 'open', opened_at: '2026-08-11T12:00:00Z' },
        restaurant: { id: 'restaurant-1', name: 'La Cocina', image_url: '/restaurant.jpg' },
        total_cents: 700,
        orders: [
          {
            id: 'order-1',
            display_name: 'Ana',
            is_paid: true,
            total_cents: 700,
            updated_at: '2026-08-11T12:01:00Z',
            items: [
              {
                id: 'line-1',
                menu_item_id: 'dish-1',
                item_name: 'Tortilla',
                unit_price_cents: 700,
                quantity: 1,
              },
            ],
          },
        ],
      },
      error: null,
    });

    await expect(foodAdminApi.current()).resolves.toMatchObject({
      id: 'cycle-1',
      openedAt: '2026-08-11T12:00:00Z',
      subtotalCents: 700,
      restaurant: { id: 'restaurant-1', imageUrl: '/restaurant.jpg' },
      orders: [
        {
          displayName: 'Ana',
          isPaid: true,
          items: [{ menuItemId: 'dish-1', name: 'Tortilla', unitPriceCents: 700 }],
        },
      ],
    });
  });

  it('turns an empty order response into the existing not-found contract', async () => {
    rpc.mockResolvedValue({ data: null, error: null });
    await expect(getOrder('missing', 'token')).rejects.toMatchObject({
      code: 'FOOD_ORDER_NOT_FOUND',
    });
  });

  it('shares catalog requests, expires after a minute, retries failures and invalidates edited hours', async () => {
    vi.useFakeTimers();
    const restaurant = { id: 'restaurant-1', name: 'La Cocina' };
    rpc.mockResolvedValue({ data: [restaurant], error: null });
    const results = await Promise.all([getRestaurantOptions(), getRestaurantOptions()]);
    expect(results[0]).toEqual(results[1]);
    expect(results[0]).toMatchObject([{ id: restaurant.id, openingHours: [] }]);
    await getRestaurantOptions();
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(rpc).toHaveBeenLastCalledWith('food_restaurant_options', {});

    vi.advanceTimersByTime(60_000);
    rpc.mockResolvedValueOnce({ data: null, error: { message: 'Failed to fetch' } });
    await expect(getRestaurantOptions()).rejects.toThrow();
    await expect(getRestaurantOptions()).resolves.toHaveLength(1);
    expect(rpc).toHaveBeenCalledTimes(3);

    const hours = [{ day: 1, periods: [{ open: '12:00', close: '23:30' }] }];
    rpc.mockResolvedValueOnce({ data: { ...restaurant, opening_hours: hours }, error: null });
    await foodAdminApi.updateRestaurantHours(restaurant.id, hours);
    rpc.mockResolvedValueOnce({ data: [{ ...restaurant, opening_hours: hours }], error: null });
    await expect(getRestaurantOptions()).resolves.toMatchObject([{ openingHours: hours }]);
    expect(rpc).toHaveBeenCalledTimes(5);
  });
});

it('validates the public menu and normalizes its presentation fields', async () => {
  rpc.mockResolvedValueOnce({
    data: [{ id: 'dish', name: 'Tortilla', price_cents: 700, image_url: 'javascript:bad' }],
    error: null,
  });
  await expect(getRestaurantMenu('restaurant')).resolves.toMatchObject([
    {
      id: 'dish',
      name: 'Tortilla',
      restaurantId: 'restaurant',
      priceCents: 700,
      currency: 'EUR',
      imageUrl: null,
    },
  ]);
  expect(rpc).toHaveBeenLastCalledWith('food_restaurant_menu', { p_restaurant_id: 'restaurant' });
  rpc.mockResolvedValueOnce({
    data: [{ id: 'dish', name: 'Bad price', price_cents: -1 }],
    error: null,
  });
  await expect(getRestaurantMenu('restaurant')).rejects.toMatchObject({
    code: 'FOOD_INVALID_RESPONSE',
  });
  rpc.mockResolvedValueOnce({ data: {}, error: null });
  await expect(getRestaurantMenu('restaurant')).rejects.toMatchObject({
    code: 'FOOD_INVALID_RESPONSE',
  });
});
