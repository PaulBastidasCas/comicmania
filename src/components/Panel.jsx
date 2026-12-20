import { useMemo, useState } from 'react'
import Cover from './Cover'
import { IconMinus, IconPlus, IconSearch } from './Icons'
import { money, useStore } from '../store'

const STATUSES = ['Esperando comprobante', 'Pagado', 'Preparando', 'Enviado', 'Entregado']

export default function Panel() {
  const { products, updateProduct, orders, setOrderStatus, users, resetDemo } = useStore()
  const [tab, setTab] = useState('inventario')
  const [q, setQ] = useState('')

  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return products.filter((p) => !s || `${p.title} ${p.vol || ''} ${p.publisher}`.toLowerCase().includes(s))
  }, [products, q])

  const units = products.reduce((s, p) => s + Math.max(0, p.stock), 0)
  const outCount = products.filter((p) => p.stock <= 0).length
  const sales = orders.reduce((s, o) => s + o.totals.total, 0)

  return (
    <section className="container panel-page">
      <div className="panel-head">
        <div>
          <span className="eyebrow">Panel de la tienda</span>
          <h1>Inventario y pedidos</h1>
          <p className="muted">Cada cambio se refleja al instante en la tienda. Ábrela en otra pestaña para verlo en vivo.</p>
        </div>
        <div className="hero-cta">
          <a className="btn btn-ghost" href="/" target="_blank" rel="noreferrer">Abrir la tienda en otra pestaña</a>
          <button className="btn btn-ghost" onClick={() => { if (confirm('¿Reiniciar todos los datos de la demostración?')) resetDemo() }}>Reiniciar demo</button>
        </div>
      </div>

      <div className="kpis">
        <div><span>Unidades en stock</span><strong>{units}</strong></div>
        <div><span>Títulos agotados</span><strong>{outCount}</strong></div>
        <div><span>Pedidos</span><strong>{orders.length}</strong></div>
        <div><span>Socios del Club</span><strong>{Object.keys(users).length}</strong></div>
        <div><span>Ventas registradas</span><strong>{money(sales)}</strong></div>
      </div>

      <div className="seg seg-inline">
        <button className={tab === 'inventario' ? 'is-on' : ''} onClick={() => setTab('inventario')}>Inventario</button>
        <button className={tab === 'pedidos' ? 'is-on' : ''} onClick={() => setTab('pedidos')}>Pedidos {orders.length ? `(${orders.length})` : ''}</button>
      </div>

      {tab === 'inventario' && (
        <div className="panel">
          <div className="search search-inline">
            <IconSearch width={18} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar en el inventario" />
          </div>
          <ul className="inv">
            {list.map((p) => (
              <li key={p.id}>
                <div className="inv-cover"><Cover product={p} size="sm" /></div>
                <div className="inv-info">
                  <strong>{p.title}{p.vol ? ` · ${p.vol}` : ''}</strong>
                  <span className="muted small">{p.publisher}{p.preorder ? ' · Preventa' : ''}</span>
                </div>
                <label className="inv-price">
                  <span className="muted small">Precio</span>
                  <input type="number" step="0.01" min="0" value={p.price}
                    onChange={(e) => updateProduct(p.id, { price: Math.max(0, parseFloat(e.target.value) || 0) })} />
                </label>
                <div className="inv-stock">
                  <span className="muted small">{p.preorder ? 'Cupos' : 'Stock'}</span>
                  <div className="stepper stepper-sm">
                    <button onClick={() => updateProduct(p.id, { stock: Math.max(0, p.stock - 1) })} aria-label="Restar"><IconMinus width={14} /></button>
                    <span className={p.stock <= 0 ? 'danger' : ''}>{p.stock}</span>
                    <button onClick={() => updateProduct(p.id, { stock: p.stock + 1 })} aria-label="Sumar"><IconPlus width={14} /></button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === 'pedidos' && (
        <div className="panel">
          {orders.length === 0 ? (
            <p className="muted">Aún no hay pedidos. Haz una compra de prueba en la tienda y aparecerá aquí al instante.</p>
          ) : (
            <ul className="orders orders-admin">
              {orders.map((o) => (
                <li key={o.id}>
                  <div>
                    <strong>{o.id}</strong>
                    <span className="muted small">
                      {o.customer.name} · {o.customer.phone} · {o.delivery.method === 'envio' ? `${o.delivery.city}, ${o.delivery.province}` : 'Entrega coordinada'}
                    </span>
                    <span className="small">{o.items.map((i) => `${i.qty}× ${i.title}${i.vol ? ' ' + i.vol : ''}${i.preorder ? ' (reserva)' : ''}`).join(' · ')}</span>
                    <span className="muted small">{o.payment === 'card' ? 'Paymentez' : 'Transferencia'} · {o.customerEmail ? 'Socio del Club' : 'Invitado'}</span>
                  </div>
                  <strong>{money(o.totals.total)}</strong>
                  <select value={o.status} onChange={(e) => setOrderStatus(o.id, e.target.value)}>
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}
