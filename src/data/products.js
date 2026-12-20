// Catálogo de ejemplo para el prototipo. Precios y existencias son referenciales:
// en la versión final se cargan desde el panel de la tienda.
// "tone" define los colores de la portada tipográfica generada.

export const CATEGORIES = [
  { id: 'all', label: 'Todo' },
  { id: 'manga', label: 'Manga' },
  { id: 'comic', label: 'Cómics' },
  { id: 'boxset', label: 'Box sets' },
  { id: 'preorder', label: 'Preventa' },
]

export const SEED_PRODUCTS = [
  { id: 'berserk-me-1', title: 'Berserk Edición Maestra', vol: '1', publisher: 'Panini', author: 'Kentaro Miura', category: 'manga', language: 'Español', format: 'Tapa dura · 696 págs.', price: 54.99, stock: 3, featured: true, isNew: true, tone: ['#2B2B2E', '#C8372D'] },
  { id: 'berserk-me-2', title: 'Berserk Edición Maestra', vol: '2', publisher: 'Panini', author: 'Kentaro Miura', category: 'manga', language: 'Español', format: 'Tapa dura · 680 págs.', price: 54.99, stock: 2, featured: true, tone: ['#2B2B2E', '#C8372D'] },
  { id: 'spyfamily-15', title: 'Spy × Family', vol: '15', publisher: 'Ivrea', author: 'Tatsuya Endo', category: 'manga', language: 'Español', format: 'Rústica · 192 págs.', price: 9.99, stock: 8, isNew: true, tone: ['#F3EEE4', '#2F4A6D'] },
  { id: 'blackclover-37', title: 'Black Clover', vol: '37', publisher: 'Ivrea', author: 'Yūki Tabata', category: 'manga', language: 'Español', format: 'Rústica · 200 págs.', price: 9.99, stock: 5, isNew: true, tone: ['#16171B', '#7A8B4F'] },
  { id: 'nobleza-flores-1', title: 'La nobleza de las flores', vol: '1', publisher: 'Ivrea', author: 'Saka Mikami', category: 'manga', language: 'Español', format: 'Rústica · 192 págs.', price: 10.99, stock: 6, isNew: true, tone: ['#F6E9EC', '#B4536B'] },
  { id: 'bluelock-20', title: 'Blue Lock', vol: '20', publisher: 'Ivrea', author: 'Muneyuki Kaneshiro', category: 'manga', language: 'Español', format: 'Rústica · 192 págs.', price: 9.99, stock: 0, tone: ['#0F2A4A', '#4FA3E0'] },
  { id: 'chainsaw-14', title: 'Chainsaw Man', vol: '14', publisher: 'Ivrea', author: 'Tatsuki Fujimoto', category: 'manga', language: 'Español', format: 'Rústica · 192 págs.', price: 9.99, stock: 4, tone: ['#F1E4D3', '#D04A2B'] },
  { id: 'onepiece-1', title: 'One Piece', vol: '1', publisher: 'Ivrea', author: 'Eiichirō Oda', category: 'manga', language: 'Español', format: 'Rústica · 208 págs.', price: 8.99, stock: 12, featured: true, tone: ['#F4EBDD', '#2E6FB7'] },
  { id: 'frieren-1', title: 'Frieren', vol: '1', publisher: 'Ivrea', author: 'Kanehito Yamada', category: 'manga', language: 'Español', format: 'Rústica · 192 págs.', price: 9.99, stock: 7, tone: ['#E9EFF2', '#4E7C74'] },
  { id: 'saintseiya-kk', title: 'Saint Seiya Kanzenban', vol: '1', publisher: 'Ivrea', author: 'Masami Kurumada', category: 'manga', language: 'Español', format: 'Rústica · 288 págs.', price: 14.99, stock: 3, tone: ['#1D1A2E', '#D9B44A'] },
  { id: 'watchmen', title: 'Watchmen', vol: null, publisher: 'Panini', author: 'Alan Moore · Dave Gibbons', category: 'comic', language: 'Español', format: 'Tapa dura · 448 págs.', price: 39.99, stock: 2, featured: true, tone: ['#F2D23C', '#1B1B1B'] },
  { id: 'kingdom-come', title: 'Kingdom Come', vol: null, publisher: 'Panini', author: 'Mark Waid · Alex Ross', category: 'comic', language: 'Español', format: 'Tapa dura · 232 págs.', price: 34.99, stock: 4, tone: ['#E8E1D3', '#6B2F2A'] },
  { id: 'secret-wars-alfa', title: 'Secret Wars: Alfa', vol: null, publisher: 'Panini', author: 'Jonathan Hickman', category: 'comic', language: 'Español', format: 'Tapa dura · 280 págs.', price: 29.99, stock: 5, isNew: true, tone: ['#101826', '#E25A3A'] },
  { id: 'secret-wars-omega', title: 'Secret Wars: Omega', vol: null, publisher: 'Panini', author: 'Jonathan Hickman', category: 'comic', language: 'Español', format: 'Tapa dura · 280 págs.', price: 29.99, stock: 5, isNew: true, tone: ['#101826', '#3F8EDB'] },
  { id: 'absolute-batman-1', title: 'Absolute Batman', vol: '1', publisher: 'DC · Ovni Press', author: 'Scott Snyder', category: 'comic', language: 'Español', format: 'Rústica · 168 págs.', price: 24.99, stock: 1, isNew: true, tone: ['#0B0B0D', '#9AA3AE'] },
  { id: 'supergirl-manana', title: 'Supergirl: La mujer del mañana', vol: null, publisher: 'Panini', author: 'Tom King', category: 'comic', language: 'Español', format: 'Tapa dura · 200 págs.', price: 27.99, stock: 3, tone: ['#F5F0E6', '#2C5BA8'] },
  { id: 'dc-compact-box', title: 'DC Compact Comics Box Set', vol: null, publisher: 'DC Comics', author: '6 novelas gráficas', category: 'boxset', language: 'Inglés', format: 'Estuche · 6 tomos compactos', price: 89.99, stock: 1, featured: true, tone: ['#12355B', '#8FC3EA'] },
  { id: 'berserk-box', title: 'Berserk Edición Maestra · Pack 1–3', vol: null, publisher: 'Panini', author: 'Kentaro Miura', category: 'boxset', language: 'Español', format: 'Pack · 3 tomos tapa dura', price: 159.99, stock: 1, tone: ['#4A4A4F', '#C8372D'] },
  { id: 'spiderman-94-annual', title: "Spider-Man '94 Annual", vol: '1', publisher: 'Marvel', author: 'John Semper Jr.', category: 'comic', language: 'Inglés', format: 'Grapa · Cover A · 1st printing', price: 11.04, regularPrice: 12.99, stock: 15, preorder: { deposit: 4.99, until: '2026-12-31', eta: 'Febrero 2027' }, tone: ['#1F3B66', '#E33B3B'] },
  { id: 'absolute-wonder-1', title: 'Absolute Wonder Woman', vol: '1', publisher: 'DC Comics', author: 'Kelly Thompson', category: 'comic', language: 'Inglés', format: 'TPB · 168 págs.', price: 21.99, regularPrice: 24.99, stock: 10, preorder: { deposit: 4.99, until: '2027-01-15', eta: 'Marzo 2027' }, tone: ['#1A1414', '#C9A24A'] },
]
