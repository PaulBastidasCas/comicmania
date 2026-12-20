import { useEffect, useMemo, useState } from 'react'
import { CATEGORIES } from './data/products'
import { LOYALTY, PROMO, SHIPPING, STORE } from './config'
import { isPromoActive, money, unitPrice, useStore } from './store'
import { ProductCard, ProductModal } from './components/Product'
import CartDrawer from './components/Cart'
import Checkout from './components/Checkout'
import AuthModal from './components/Auth'
import Club from './components/Club'
import Panel from './components/Panel'
import { IconArrow, IconBag, IconSearch, IconStar, IconTruck, IconUser, IconWhatsApp } from './components/Icons'

function useRoute() {
  const get = () => (window.location.hash.replace('#/', '') || 'tienda')
  const [route, setRoute] = useState(get)
  useEffect(() => {
    const on = () => { setRoute(get()); window.scrollTo({ top: 0 }) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const go = (r) => { window.location.hash = r === 'tienda' ? '/' : `/${r}` }
  return [route, go]
}

function daysLeft() {
  const ms = new Date(PROMO.endsAt) - new Date()
  return Math.max(0, Math.ceil(ms / 86400000))
}

export default function App() {
  const { products, cartCount, user, toasts } = useStore()
  const [route, go] = useRoute()
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState('all')
  const [sort, setSort] = useState('featured')
  const [open, setOpen] = useState(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [checkout, setCheckout] = useState(null) // { couponId }
  const [auth, setAuth] = useState(null) // opciones del modal de cuenta

  const promo = isPromoActive()

  const visible = useMemo(() => {
    const s = query.trim().toLowerCase()
    let list = products.filter((p) => {
      if (cat === 'preorder') { if (!p.preorder) return false }
      else if (cat !== 'all' && p.category !== cat) return false
      if (!s) return true
      return `${p.title} ${p.vol || ''} ${p.author} ${p.publisher}`.toLowerCase().includes(s)
    })
    const avail = (p) => (p.stock > 0 ? 0 : 1)
    if (sort === 'featured') list = [...list].sort((a, b) => avail(a) - avail(b) || (b.featured ? 1 : 0) - (a.featured ? 1 : 0))
    if (sort === 'new') list = [...list].sort((a, b) => avail(a) - avail(b) || (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0))
    if (sort === 'asc') list = [...list].sort((a, b) => unitPrice(a) - unitPrice(b))
    if (sort === 'desc') list = [...list].sort((a, b) => unitPrice(b) - unitPrice(a))
    return list
  }, [products, query, cat, sort])

  const openAuth = (opts = {}) => { setCartOpen(false); setAuth(opts) }
  const isPanel = route === 'panel'

  return (
    <div className="app">
      {promo && !isPanel && (
        <div className="strip">
          <span><strong>{PROMO.title}:</strong> {PROMO.percent}% de descuento en todo el stock</span>
          <span className="dot" />
          <span>Envío gratis desde {money(SHIPPING.freeFrom)}</span>
          <span className="dot" />
          <span>{daysLeft() <= 1 ? 'Último día' : `Termina en ${daysLeft()} días`}</span>
        </div>
      )}

      <header className="header">
        <div className="container header-in">
          <button className="brand" onClick={() => go('tienda')} aria-label="Inicio">
            <img src="/logo.png" alt="" />
            <span>Comic<b>Mania</b></span>
          </button>

          {!isPanel && (
            <div className="search">
              <IconSearch width={18} />
              <input
                value={query}
                onChange={(e) => { setQuery(e.target.value); if (route !== 'tienda') go('tienda') }}
                placeholder="Busca un título, autor o editorial"
                aria-label="Buscar"
              />
            </div>
          )}

          <nav className="nav">
            {isPanel ? (
              <button className="btn btn-ghost btn-sm" onClick={() => go('tienda')}>Volver a la tienda</button>
            ) : (
              <>
                <button className={`nav-link ${route === 'club' ? 'is-on' : ''}`} onClick={() => go('club')}>
                  <IconStar width={18} /><span className="hide-sm">Club</span>
                </button>
                {user ? (
                  <button className="account" onClick={() => go('club')} title="Mi cuenta">
                    <span className="avatar">{user.name.trim()[0]?.toUpperCase()}</span>
                    <span className="hide-sm">{user.points} pts</span>
                  </button>
                ) : (
                  <button className="nav-link" onClick={() => openAuth({ mode: 'login' })}>
                    <IconUser width={18} /><span className="hide-sm">Ingresar</span>
                  </button>
                )}
                <button className="cart-btn" onClick={() => setCartOpen(true)} aria-label="Carrito">
                  <IconBag />
                  {cartCount > 0 && <span className="count">{cartCount}</span>}
                </button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main>
        {route === 'tienda' && (
          <>
            <section className="hero container">
              <div className="hero-copy">
                <span className="live"><i /> Stock actualizado en tiempo real</span>
                <h1>Tus mangas y cómics favoritos, con precio y disponibilidad a la vista.</h1>
                <p className="lead">Originales en español e inglés, preventas y box sets. Compra en minutos y recibe en cualquier ciudad del Ecuador.</p>
                <div className="hero-cta">
                  <a className="btn btn-primary" href="#catalogo" onClick={(e) => { e.preventDefault(); document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' }) }}>
                    Ver catálogo <IconArrow width={18} />
                  </a>
                  {!user && (
                    <button className="btn btn-ghost" onClick={() => go('club')}>Conoce el Club · +{LOYALTY.welcomeBonus} pts</button>
                  )}
                </div>
              </div>
              <div className="hero-perks">
                <div><IconTruck /><div><strong>Envíos a todo el país</strong><span>Gratis desde {money(SHIPPING.freeFrom)}</span></div></div>
                <div><IconStar /><div><strong>Club ComicMania</strong><span>Puntos y cupones en cada compra</span></div></div>
                <div><IconWhatsApp width={20} height={20} /><div><strong>Atención directa</strong><span>Te acompañamos por WhatsApp</span></div></div>
              </div>
            </section>

            <section className="container catalog" id="catalogo">
              <div className="toolbar">
                <div className="chips" role="tablist">
                  {CATEGORIES.map((c) => (
                    <button key={c.id} role="tab" aria-selected={cat === c.id} className={`chip ${cat === c.id ? 'is-on' : ''}`} onClick={() => setCat(c.id)}>
                      {c.label}
                    </button>
                  ))}
                </div>
                <select className="sort" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Ordenar">
                  <option value="featured">Destacados</option>
                  <option value="new">Novedades</option>
                  <option value="asc">Menor precio</option>
                  <option value="desc">Mayor precio</option>
                </select>
              </div>

              {visible.length === 0 ? (
                <div className="empty">
                  <p>No encontramos “{query}”.</p>
                  <a className="btn btn-ghost" target="_blank" rel="noreferrer"
                    href={`https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(`Hola ComicMania, ¿pueden conseguirme "${query}"?`)}`}>
                    <IconWhatsApp /> Pedir este título por WhatsApp
                  </a>
                </div>
              ) : (
                <div className="grid">
                  {visible.map((p) => <ProductCard key={p.id} product={p} onOpen={setOpen} />)}
                </div>
              )}
            </section>

            {!user && (
              <section className="container">
                <div className="club-band">
                  <div>
                    <span className="eyebrow">Club ComicMania</span>
                    <h2>Compra, suma puntos y vuelve por tu próximo tomo con descuento.</h2>
                  </div>
                  <button className="btn btn-light" onClick={() => openAuth({ mode: 'register' })}>Crear mi cuenta gratis</button>
                </div>
              </section>
            )}
          </>
        )}

        {route === 'club' && <Club onAuth={openAuth} onShop={() => go('tienda')} />}
        {isPanel && <Panel />}
      </main>

      <footer className="footer">
        <div className="container footer-in">
          <div>
            <div className="brand brand-sm"><img src="/logo.png" alt="" /><span>Comic<b>Mania</b> EC</span></div>
            <p className="muted small">{STORE.tagline} · Envíos a nivel nacional</p>
          </div>
          <div className="footer-links">
            <a href={`https://wa.me/${STORE.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp 096 093 7405</a>
            <a href={STORE.instagram} target="_blank" rel="noreferrer">Instagram</a>
            <button className="link" onClick={() => go('panel')}>Panel de la tienda</button>
          </div>
        </div>
        <div className="container proto">Prototipo de demostración · Precios y existencias referenciales · Los datos se guardan solo en este navegador</div>
      </footer>

      {open && <ProductModal product={open} onClose={() => setOpen(null)} />}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onAuth={() => openAuth({ mode: 'register' })}
        onCheckout={(couponId) => { setCartOpen(false); setCheckout({ couponId }) }}
      />
      {checkout && <Checkout couponId={checkout.couponId} onClose={() => setCheckout(null)} onAuth={(opts) => openAuth({ mode: opts?.claimOrderId ? 'register' : 'login', ...(opts || {}) })} />}
      {auth && <AuthModal options={auth} onClose={(ok) => { setAuth(null); if (ok && auth.claimOrderId) setCheckout(null) }} />}

      <div className="toasts" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className={`toast toast-${t.tone}`}>{t.tone === 'live' && <i className="live-dot" />}{t.text}</div>)}
      </div>
    </div>
  )
}
