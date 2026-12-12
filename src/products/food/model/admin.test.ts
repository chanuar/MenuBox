import { describe, expect, it } from 'vitest';
import { aggregateItems, feeShareCents, parseServiceFee } from './admin';

it('distributes leftover cents in order without losing money', () => {
  expect([0, 1, 2].map((index) => feeShareCents(250, 3, index))).toEqual([84, 83, 83]);
  expect(feeShareCents(0, 1, 0)).toBe(0);
  expect(feeShareCents(250, 0, 0)).toBe(0);
});

describe('administrator item grouping', () => {
  it('aggregates quantities, totals, and attributed notes', () => {
    const result = aggregateItems([
      {
        id: '1',
        displayName: 'Ana',
        note: '',
        createdAt: '',
        updatedAt: '',
        isPaid: false,
        totalCents: 800,
        items: [
          {
            id: '1',
            menuItemId: 'a',
            name: 'Croquetas',
            quantity: 2,
            unitPriceCents: 400,
            currency: 'EUR',
            note: 'Sin salsa',
          },
        ],
      },
      {
        id: '2',
        displayName: 'Luis',
        note: '',
        createdAt: '',
        updatedAt: '',
        isPaid: false,
        totalCents: 400,
        items: [
          {
            id: '2',
            menuItemId: 'a',
            name: 'Croquetas',
            quantity: 1,
            unitPriceCents: 400,
            currency: 'EUR',
            note: '',
          },
        ],
      },
    ]);
    expect(result).toEqual([
      { name: 'Croquetas', quantity: 3, totalCents: 1200, notes: ['Ana: Sin salsa'] },
    ]);
  });

  it('lists the most ordered dishes first and breaks ties in Spanish alphabetical order', () => {
    const line = (menuItemId: string, name: string, quantity: number) => ({
      id: menuItemId,
      menuItemId,
      name,
      quantity,
      unitPriceCents: 100,
      currency: 'EUR',
      note: '',
    });
    const result = aggregateItems([
      {
        id: '1',
        displayName: 'Ana',
        note: '',
        createdAt: '',
        updatedAt: '',
        isPaid: false,
        totalCents: 0,
        items: [
          line('olives', 'Olivas', 1),
          line('gnocchi', 'Ñoquis', 1),
          line('juice', 'Zumo', 3),
        ],
      },
    ]);
    expect(result.map((item) => item.name)).toEqual(['Zumo', 'Ñoquis', 'Olivas']);
  });

  it('parses service fees as integer cents and rejects malformed amounts', () => {
    expect(parseServiceFee('2,50')).toBe(250);
    expect(parseServiceFee('12.9')).toBe(1290);
    expect(parseServiceFee('1,234')).toBeNull();
    expect(parseServiceFee('-1')).toBeNull();
  });

  it('avoids float drift and caps service fees at the database limit', () => {
    expect(parseServiceFee('1.15')).toBe(115);
    expect(parseServiceFee(' 10 000 ')).toBe(1_000_000);
    expect(parseServiceFee('10000.01')).toBeNull();
    expect(parseServiceFee('')).toBeNull();
  });
});
