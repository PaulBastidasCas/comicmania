import { useState } from 'react'
import Cover from './Cover'
import { IconClose, IconMinus, IconPlus, IconStar, IconWhatsApp } from './Icons'
import { money, pointsFor, unitPrice, useStore } from '../store'
import { STORE } from '../config'

export function StockBadge({ product }) {
  if (product.preorder) return <span className="badge badge-pre">Preventa</span>
  if (product.stock <= 0) return <span className="badge badge-out">Agotado</span>
  if (product.stock <= 3) return <span className="badge badge-low">Quedan {product.stock}</span>
  return <span className="badge badge-ok">Disponible</span>
}

export function Price({ product, large }) {
  const unit = unitPrice(product)
  const reference = product.regularPrice || (unit < product.price ? product.price : null)
  return (
    <div className={`price ${large ? 'price-lg' : ''}`}>
      <span className="price-now">{money(unit)}</span>
      {reference && <span className="price-was">{money(reference)}</span>}
    </div>
  )
}

export function ProductCard({ product, onOpen }) {
  const { addToCart, pulse } = useStore()
  const out = product.stock <= 0
  return (
    <article className={`card ${pulse[product.id] ? 'card-pulse' : ''} ${out ? 'card-out' : ''}`}>
      <button className="card-media" onClick={() => onOpen(product)} aria-label={`Ver ${product.title}`}>
        <Cover product={product} />
        <div className="card-badges">
          <StockBadge product={product} />
          {product.isNew && !product.preorder && <span className="badge badge-new">Nuevo</span>}
        </div>
      </button>
      <div className="card-body">
        <button className="card-title" onClick={() => onOpen(product)}>
          {product.title}{product.vol ? <span className="muted"> · Vol. {product.vol}</span> : null}
        </button>
        <div className="card-meta">{product.publisher} · {product.language}</div>
        <div className="card-foot">
          <Price product={product} />
          <button
            className="btn btn-ghost btn-sm"
            disabled={out}
            onClick={() => addToCart(product.id)}
          >
            {out ? 'Agotado' : product.preorder ? 'Reservar' : 'Agregar'}
          </button>
        </div>
      </div>
    </article>
  )
}

export function ProductModal({ product, onClose }) {
  const { addToCart, user, products } = useStore()
  const [qty, setQty] = useState(1)
  const live = products.find((p) => p.id === product.id) || product
  const out = live.stock <= 0
  const unit = unitPrice(live)
  const pts = pointsFor((live.preorder ? live.preorder.deposit : unit) * qty, user?.lifetime || 0)
  const waText = encodeURIComponent(`Hola ComicMania, tengo una consulta sobre: ${live.title}${live.vol ? ' Vol. ' + live.vol : ''}`)

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal modal-product" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="icon-btn modal-close" onClick={onClose} aria-label="Cerrar"><IconClose /></button>
        <div className="pm-media"><Cover product={live} size="lg" /></div>
        <div className="pm-info">
          <div className="pm-top">
            <StockBadge product={live} />
            <span className="muted small">{live.publisher}</span>
          </div>
          <h2 className="pm-title">{live.title}{live.vol ? ` · Vol. ${live.vol}` : ''}</h2>
          <p className="muted">{live.author}</p>
          <Price product={live} large />

          <dl className="pm-specs">
            <div><dt>Idioma</dt><dd>{live.language}</dd></div>
            <div><dt>Formato</dt><dd>{live.format}</dd></div>
            <div><dt>Existencias</dt><dd>{live.preorder ? 'Cupos de reserva: ' + live.stock : out ? 'Sin stock por ahora' : `${live.stock} en tienda`}</dd></div>
          </dl>

          {live.preorder && (
            <div className="note">
              Reserva hoy con <strong>{money(live.preorder.deposit)}</strong> y paga el saldo de{' '}
              <strong>{money(unit - live.preorder.deposit)}</strong> cuando llegue ({live.preorder.eta}). Reservas abiertas hasta el{' '}
              {new Date(live.preorder.until + 'T12:00:00').toLocaleDateString('es-EC', { day: 'numeric', month: 'long' })}.
            </div>
          )}

          {!out && (
            <div className="pm-actions">
              <div className="stepper">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Menos"><IconMinus width={16} /></button>
                <span>{qty}</span>
                <button onClick={() => setQty((q) => Math.min(live.stock, q + 1))} aria-label="Más"><IconPlus width={16} /></button>
              </div>
              <button className="btn btn-primary grow" onClick={() => { addToCart(live.id, qty); onClose() }}>
                {live.preorder ? `Reservar · ${money(live.preorder.deposit * qty)}` : `Agregar · ${money(unit * qty)}`}
              </button>
            </div>
          )}

          <div className="pm-points">
            <IconStar width={16} />
            {user ? (
              <span>Con esta compra sumas <strong>{pts} puntos</strong> en el Club.</span>
            ) : (
              <span>Los socios del Club sumarían <strong>{pts} puntos</strong> con esta compra.</span>
            )}
          </div>

          <a className="link-wa" href={`https://wa.me/${STORE.whatsapp}?text=${waText}`} target="_blank" rel="noreferrer">
            <IconWhatsApp /> ¿Dudas? Pregunta por este título en WhatsApp
          </a>
        </div>
      </div>
    </div>
  )
}
