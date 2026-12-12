alter table food.orders add column is_paid boolean not null default false;

comment on column food.order_cycles.service_fee_cents is
  'Split across orders in the admin UI without changing item prices.';

create or replace function food._food_cycle_summary(p_cycle_id uuid)
returns jsonb
language sql
security definer
set search_path = pg_catalog, public
as $$
  select jsonb_build_object(
    'cycle', jsonb_build_object(
      'id', c.id,
      'status', c.status,
      'opened_at', c.opened_at,
      'closed_at', c.closed_at,
      'service_fee_cents', c.service_fee_cents
    ),
    'id', c.id,
    'status', c.status,
    'opened_at', c.opened_at,
    'closed_at', c.closed_at,
    'restaurant', jsonb_build_object('id', r.id, 'name', r.name, 'image_url', r.image_url),
    'subtotal_cents', totals.subtotal_cents,
    'service_fee_cents', c.service_fee_cents,
    'total_cents', totals.subtotal_cents + c.service_fee_cents,
    'orders', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', o.id,
        'display_name', o.display_name,
        'is_paid', o.is_paid,
        'note', o.note,
        'created_at', o.created_at,
        'updated_at', o.updated_at,
        'total_cents', coalesce((
          select sum(oi.quantity * oi.unit_price_cents)
          from food.order_items oi
          where oi.order_id = o.id
        ), 0),
        'items', coalesce((
          select jsonb_agg(jsonb_build_object(
            'id', oi.id,
            'menu_item_id', oi.menu_item_id,
            'item_name', oi.item_name,
            'unit_price_cents', oi.unit_price_cents,
            'currency', oi.currency,
            'quantity', oi.quantity,
            'note', oi.note
          ) order by oi.created_at)
          from food.order_items oi
          where oi.order_id = o.id
        ), '[]'::jsonb)
      ) order by o.created_at, o.id)
      from food.orders o
      where o.cycle_id = c.id
    ), '[]'::jsonb)
  )
  from food.order_cycles c
  join food.restaurants r on r.id = c.restaurant_id
  cross join lateral (
    select coalesce(sum(oi.quantity * oi.unit_price_cents), 0) as subtotal_cents
    from food.orders o
    join food.order_items oi on oi.order_id = o.id
    where o.cycle_id = c.id
  ) totals
  where c.id = p_cycle_id;
$$;

create function public.food_admin_set_order_paid(p_order_id uuid, p_paid boolean)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  perform food._food_require_admin();

  update food.orders o
  set is_paid = p_paid
  from food.order_cycles c
  where o.id = p_order_id and o.cycle_id = c.id
    and c.status = 'closed' and p_paid is not null;

  if not found then
    raise exception using errcode = 'P0001', message = 'FOOD_INVALID_INPUT';
  end if;
end;
$$;

revoke all on function public.food_admin_set_order_paid(uuid, boolean) from public, anon;
grant execute on function public.food_admin_set_order_paid(uuid, boolean) to authenticated;
