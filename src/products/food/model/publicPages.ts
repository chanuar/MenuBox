export const PUBLIC_PAGES = {
  '/': {
    heading: 'Pedidos de comida en equipo',
    description:
      'Organiza el pedido semanal de comida con MenuBox. Cada persona elige sus platos y quien llama al restaurante tiene todo el pedido en un solo resumen.',
  },
  '/options': {
    heading: 'Cartas y horarios de restaurantes',
    description:
      'Consulta los horarios de los restaurantes del equipo, abre cada carta y busca platos y precios antes de elegir dónde comer.',
  },
} as const;

export function publicPageAt(pathname: string) {
  return pathname in PUBLIC_PAGES ? PUBLIC_PAGES[pathname as keyof typeof PUBLIC_PAGES] : null;
}
