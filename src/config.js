// Ajustes del negocio en un solo lugar. Todo lo que el dueño querría cambiar vive aquí.
export const STORE = {
  name: 'ComicMania EC',
  tagline: 'Mangas y cómics originales',
  whatsapp: '593960937405', // 0960937405 en formato internacional
  instagram: 'https://instagram.com/comicmaniaec',
  currency: 'USD',
}

// Promoción vigente. Se apaga sola al pasar la fecha de fin.
export const PROMO = {
  title: 'Promo navideña',
  percent: 10,
  endsAt: '2026-12-31T23:59:59-05:00',
  appliesToPreorders: false,
}

export const SHIPPING = {
  flatRate: 4.5, // tarifa de ejemplo para envío nacional
  freeFrom: 60, // envío gratis desde este monto, ya aplicado el descuento
}

// Club ComicMania: reglas del programa de fidelidad.
export const LOYALTY = {
  pointsPerDollar: 1,
  welcomeBonus: 50,
  tiers: [
    { id: 'lector', name: 'Lector', from: 0, multiplier: 1 },
    { id: 'coleccionista', name: 'Coleccionista', from: 300, multiplier: 1.25 },
    { id: 'leyenda', name: 'Leyenda', from: 800, multiplier: 1.5 },
  ],
  rewards: [
    { id: 'r5', cost: 100, label: 'Cupón de $5', type: 'amount', value: 5 },
    { id: 'r15', cost: 250, label: 'Cupón de $15', type: 'amount', value: 15 },
    { id: 'rship', cost: 80, label: 'Envío gratis', type: 'shipping', value: 0 },
  ],
}

export const PROVINCES = [
  'Azuay', 'Bolívar', 'Cañar', 'Carchi', 'Chimborazo', 'Cotopaxi', 'El Oro', 'Esmeraldas',
  'Galápagos', 'Guayas', 'Imbabura', 'Loja', 'Los Ríos', 'Manabí', 'Morona Santiago', 'Napo',
  'Orellana', 'Pastaza', 'Pichincha', 'Santa Elena', 'Santo Domingo de los Tsáchilas',
  'Sucumbíos', 'Tungurahua', 'Zamora Chinchipe',
]
