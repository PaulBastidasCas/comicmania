import { useEffect, useState } from 'react'
import Cover from './Cover'
import { IconBag, IconClose, IconMinus, IconPlus, IconStar, IconTruck } from './Icons'
import { money, pointsFor, useStore } from '../store'
import { LOYALTY, SHIPPING } from '../config'

export function Totals({ t }) {
  return (
    <div className="totals">
      {t.listSubtotal > 0 && <Row label="Productos" value={money(t.listSubtotal)} />}
      {t.promoDiscount > 0 && <Row label="Promo navideña" value={`−${money(t.promoDiscount)}`} accent />}
      {t.deposits > 0 && <Row label="Abonos de reserva" value={money(t.deposits)} />}
      {t.couponDiscount > 0 && <Row label={`Cupón · ${t.coupon.label}`} value={`−${money(t.couponDiscount)}`} accent />}
      {t.needsShipping && (
        <Row label={t.coupon?.type === 'shipping' ? 'Envío (cupón)' : 'Envío nacional'} value={t.shipping === 0 ? 'Gratis' : money(t.shipping)} accent={t.shipping === 0} />
      )}
      <Row label="Total a pagar hoy" value={money(t.total)} strong />
    </div>
  )
}

function Row({ label, value, strong, accent }) {
  return (
    <div className={`row ${strong ? 'row-strong' : ''}`}>
      <span>{label}</span>
      <span className={accent ? 'accent' : ''}>{value}</span>
    </div>
  )
}

export default function CartDrawer({ open, onClose, onCheckout, onAuth }) {
  const { cartLines, setQty, computeTotals, user } = useStore()
  const available = user ? user.coupons.filter((c) => !c.used) : []
  const [couponId, setCouponId] = useState('')
  const availableKey = available.map((c) => c.id).join(',')
  useEffect(() => {
    if (couponId && !availableKey.split(',').includes(couponId)) setCouponId('')
  }, [availableKey, couponId])
  const t = computeTotals(couponId)
  const progress = Math.min(100, (t.merchandise / SHIPPING.freeFrom) * 100)
  const pts = pointsFor(t.pointsBase, user?.lifetime || 0)

  return (
    <>
      <div className={`scrim ${open ? 'is-open' : ''}`} onClick={onClose} />
      <aside className={`drawer ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <header className="drawer-head">
          <h3>Tu carrito</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Cerrar"><IconClose /></button>
        </header>

        {cartLines.length === 0 ? (
          <div className="empty">
            <IconBag width={36} height={36} />
            <p>Tu carrito está vacío.</p>
            <button className="btn btn-ghost" onClick={onClose}>Explorar catálogo</button>
          </div>
        ) : (
          <>
            {t.needsShipping && (
              <div className="ship-meter">
                <div className="ship-text">
                  <IconTruck width={18} />
                  {t.missingForFree > 0 ? (
                    <span>Te faltan <strong>{money(t.missingForFree)}</strong> para envío gratis</span>
                  ) : (
                    <span><strong>¡Envío gratis!</strong> a todo Ecuador</span>
                  )}
                </div>
                <div className="bar"><div style={{ width: `${progress}%` }} /></div>
              </div>
            )}

            <ul className="lines">
              {cartLines.map((l) => (
                <li key={l.id} className="line">
                  <div className="line-cover"><Cover product={l.product} size="sm" /></div>
                  <div className="line-info">
                    <div className="line-title">{l.product.title}{l.product.vol ? ` · ${l.product.vol}` : ''}</div>
                    <div className="muted small">
                      {l.product.preorder ? `Abono de reserva · saldo ${money((l.unit - l.payNow) * l.qty)} al llegar` : `${money(l.unit)} c/u`}
                    </div>
                    <div className="stepper stepper-sm">
                      <button onClick={() => setQty(l.id, l.qty - 1)} aria-label="Menos"><IconMinus width={14} /></button>
                      <span>{l.qty}</span>
                      <button onClick={() => setQty(l.id, l.qty + 1)} disabled={l.qty >= l.product.stock} aria-label="Más"><IconPlus width={14} /></button>
                    </div>
                  </div>
                  <div className="line-price">{money(l.lineNow)}</div>
                </li>
              ))}
            </ul>

            <div className="drawer-foot">
              {user && available.length > 0 && (
                <label className="field">
                  <span>Usar un cupón del Club</span>
                  <select value={couponId} onChange={(e) => setCouponId(e.target.value)}>
                    <option value="">Sin cupón</option>
                    {available.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                  </select>
                </label>
              )}

              <Totals t={t} />

              {user ? (
                <div className="pm-points"><IconStar width={16} /><span>Sumarás <strong>{pts} puntos</strong> con este pedido.</span></div>
              ) : (
                <button className="club-nudge" onClick={onAuth}>
                  <IconStar width={16} />
                  <span>Crea tu cuenta gratis y gana <strong>{LOYALTY.welcomeBonus + pts} puntos</strong> con este pedido</span>
                </button>
              )}

              <button className="btn btn-primary btn-block" onClick={() => onCheckout(couponId)}>
                Continuar al pago
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  )
}
