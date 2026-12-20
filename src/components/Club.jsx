import { IconGift, IconStar, IconTruck, IconUser } from './Icons'
import { money, tierFor, useStore } from '../store'
import { LOYALTY } from '../config'

const fmtDate = (iso) => new Date(iso).toLocaleDateString('es-EC', { day: 'numeric', month: 'short', year: 'numeric' })

export default function Club({ onAuth, onShop }) {
  const { user } = useStore()
  return user ? <Member onShop={onShop} /> : <Guest onAuth={onAuth} onShop={onShop} />
}

function Guest({ onAuth, onShop }) {
  return (
    <section className="club container">
      <div className="club-hero">
        <div>
          <span className="eyebrow">Club ComicMania</span>
          <h1>Cada cómic que compras te acerca al siguiente.</h1>
          <p className="lead">Suma puntos en cada pedido, sube de nivel y cámbialos por cupones o envíos gratis. Registrarse es gratis y toma menos de un minuto.</p>
          <div className="hero-cta">
            <button className="btn btn-primary" onClick={() => onAuth({ mode: 'register' })}>Unirme y recibir {LOYALTY.welcomeBonus} puntos</button>
            <button className="btn btn-ghost" onClick={() => onAuth({ mode: 'login' })}>Ya soy socio</button>
          </div>
        </div>
        <div className="member-card member-card-empty">
          <div className="mc-top"><img src="/logo.png" alt="" /><span>Club ComicMania</span></div>
          <div className="mc-points">—</div>
          <div className="mc-name">Tu tarjeta de socio te espera</div>
        </div>
      </div>

      <div className="steps-3">
        <div><span className="n">1</span><h4>Crea tu cuenta</h4><p>Recibes {LOYALTY.welcomeBonus} puntos de bienvenida al instante.</p></div>
        <div><span className="n">2</span><h4>Compra y suma</h4><p>Ganas {LOYALTY.pointsPerDollar} punto por cada dólar, también en abonos de preventa.</p></div>
        <div><span className="n">3</span><h4>Canjea</h4><p>Cambia tus puntos por cupones que se aplican directo en el carrito.</p></div>
      </div>

      <TiersAndRewards />
      <div className="center"><button className="btn btn-ghost" onClick={onShop}>Ver el catálogo</button></div>
    </section>
  )
}

function TiersAndRewards({ user, onRedeem }) {
  return (
    <div className="club-cols">
      <div className="panel">
        <h3>Niveles</h3>
        <ul className="tiers">
          {LOYALTY.tiers.map((t) => {
            const active = user && tierFor(user.lifetime).current.id === t.id
            return (
              <li key={t.id} className={active ? 'is-on' : ''}>
                <div><strong>{t.name}</strong><span className="muted small">{t.from === 0 ? 'Desde el registro' : `Desde ${t.from} puntos acumulados`}</span></div>
                <span className="mult">×{t.multiplier}</span>
              </li>
            )
          })}
        </ul>
        <p className="muted small">El multiplicador aumenta los puntos que ganas en cada compra.</p>
      </div>
      <div className="panel">
        <h3>Recompensas</h3>
        <ul className="rewards">
          {[...LOYALTY.rewards].sort((a, b) => a.cost - b.cost).map((r) => {
            const can = user && user.points >= r.cost
            return (
              <li key={r.id}>
                <span className="r-icon">{r.type === 'shipping' ? <IconTruck width={18} /> : <IconGift width={18} />}</span>
                <div className="grow"><strong>{r.label}</strong><span className="muted small">{r.cost} puntos</span></div>
                {user ? (
                  <button className="btn btn-sm btn-ghost" disabled={!can} onClick={() => onRedeem(r.id)}>{can ? 'Canjear' : `Faltan ${r.cost - user.points}`}</button>
                ) : null}
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

function Member({ onShop }) {
  const { user, redeem, logout, orders } = useStore()
  const { current, next } = tierFor(user.lifetime)
  const progress = next ? ((user.lifetime - current.from) / (next.from - current.from)) * 100 : 100
  const myOrders = orders.filter((o) => o.customerEmail === user.email)
  const coupons = user.coupons.filter((c) => !c.used)

  return (
    <section className="club container">
      <div className="club-hero">
        <div>
          <span className="eyebrow">Mi cuenta</span>
          <h1>Hola, {user.name.split(' ')[0]}.</h1>
          <p className="lead">
            {next ? <>Te faltan <strong>{next.from - user.lifetime} puntos</strong> para ser <strong>{next.name}</strong> y ganar ×{next.multiplier} en cada compra.</> : <>Eres <strong>{current.name}</strong>: el nivel más alto del Club.</>}
          </p>
          <div className="tier-bar"><div style={{ width: `${progress}%` }} /></div>
          <div className="hero-cta">
            <button className="btn btn-primary" onClick={onShop}>Seguir comprando</button>
            <button className="btn btn-ghost" onClick={logout}>Cerrar sesión</button>
          </div>
        </div>
        <div className="member-card">
          <div className="mc-top"><img src="/logo.png" alt="" /><span>{current.name}</span></div>
          <div className="mc-points">{user.points}<small>puntos</small></div>
          <div className="mc-name"><IconUser width={14} /> {user.name}</div>
        </div>
      </div>

      <TiersAndRewards user={user} onRedeem={redeem} />

      <div className="club-cols">
        <div className="panel">
          <h3>Mis cupones</h3>
          {coupons.length === 0 ? (
            <p className="muted">Aún no tienes cupones. Canjea tus puntos arriba.</p>
          ) : (
            <ul className="coupons">
              {coupons.map((c) => (
                <li key={c.id}><IconGift width={16} /><div className="grow"><strong>{c.label}</strong><span className="muted small">Código {c.id}</span></div><span className="tag">Listo para usar</span></li>
              ))}
            </ul>
          )}
        </div>
        <div className="panel">
          <h3>Movimientos de puntos</h3>
          <ul className="history">
            {user.history.slice(0, 8).map((h) => (
              <li key={h.id}><div><span>{h.label}</span><span className="muted small">{fmtDate(h.date)}</span></div><strong className={h.points > 0 ? 'accent' : ''}>{h.points > 0 ? '+' : ''}{h.points}</strong></li>
            ))}
          </ul>
        </div>
      </div>

      <div className="panel">
        <h3>Mis pedidos</h3>
        {myOrders.length === 0 ? (
          <p className="muted">Todavía no tienes pedidos. Tu primera compra suma puntos desde ya.</p>
        ) : (
          <ul className="orders">
            {myOrders.map((o) => (
              <li key={o.id}>
                <div>
                  <strong>{o.id}</strong>
                  <span className="muted small">{fmtDate(o.date)} · {o.items.reduce((s, i) => s + i.qty, 0)} artículos{o.items.some((i) => i.preorder) ? ' · incluye reserva' : ''}</span>
                </div>
                <span className="tag">{o.status}</span>
                <strong>{money(o.totals.total)}</strong>
                {o.pointsEarned > 0 && <span className="accent small"><IconStar width={12} /> +{o.pointsEarned}</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
