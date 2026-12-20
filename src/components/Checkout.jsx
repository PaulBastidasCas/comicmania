import { useEffect, useState } from 'react'
import { IconCheck, IconClose, IconStar, IconWhatsApp } from './Icons'
import { Totals } from './Cart'
import { money, useStore } from '../store'
import { LOYALTY, PROVINCES, STORE } from '../config'

const STEPS = ['Entrega', 'Pago', 'Listo']

export default function Checkout({ couponId, onClose, onAuth }) {
  const { user, computeTotals, placeOrder, cartLines, notify } = useStore()
  const t = computeTotals(couponId)
  const [step, setStep] = useState(0)
  const [gateway, setGateway] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [order, setOrder] = useState(null)
  const [form, setForm] = useState({
    name: user?.name || '', email: user?.email || '', phone: user?.phone || '',
    province: 'Pichincha', city: user?.city || '', address: '', reference: '',
    method: t.needsShipping ? 'envio' : 'coordinar', payment: 'card',
  })
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  // Si el cliente inicia sesión a mitad del pago, se completan sus datos
  useEffect(() => {
    if (user) setForm((f) => ({ ...f, name: f.name || user.name, email: f.email || user.email, phone: f.phone || user.phone, city: f.city || user.city }))
  }, [user?.email])

  const needsAddress = form.method === 'envio'
  const validStep0 =
    form.name.trim().length > 2 && /\S+@\S+\.\S+/.test(form.email) && form.phone.replace(/\D/g, '').length >= 9 &&
    (!needsAddress || (form.city.trim() && form.address.trim()))

  function finish() {
    try {
      const o = placeOrder({
        customer: { name: form.name, email: form.email, phone: form.phone },
        delivery: { method: form.method, province: form.province, city: form.city, address: form.address, reference: form.reference },
        payment: form.payment,
        couponId,
      })
      setOrder(o)
      setGateway(false)
      setStep(2)
    } catch (e) {
      notify(e.message)
      setGateway(false)
    }
  }

  function pay() {
    if (form.payment === 'card') return setGateway(true)
    finish()
  }

  function approve() {
    setProcessing(true)
    setTimeout(() => { setProcessing(false); finish() }, 1400)
  }

  if (!order && cartLines.length === 0) {
    return null
  }

  return (
    <div className="overlay" onClick={step === 2 ? onClose : undefined}>
      <div className="modal modal-checkout" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="icon-btn modal-close" onClick={onClose} aria-label="Cerrar"><IconClose /></button>

        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s} className={i === step ? 'is-active' : i < step ? 'is-done' : ''}>
              <span>{i < step ? <IconCheck width={14} /> : i + 1}</span>{s}
            </li>
          ))}
        </ol>

        {step === 0 && (
          <div className="co-grid">
            <div className="co-form">
              {!user && (
                <div className="note note-soft">
                  ¿Ya eres socio del Club? <button className="link" onClick={() => onAuth()}>Inicia sesión</button> para sumar puntos. También puedes comprar como invitado.
                </div>
              )}
              <h3>Tus datos</h3>
              <div className="fields">
                <label className="field field-wide"><span>Nombre y apellido</span><input value={form.name} onChange={set('name')} autoComplete="name" /></label>
                <label className="field"><span>Correo</span><input type="email" value={form.email} onChange={set('email')} autoComplete="email" /></label>
                <label className="field"><span>WhatsApp</span><input value={form.phone} onChange={set('phone')} placeholder="09XXXXXXXX" inputMode="tel" autoComplete="tel" /></label>
              </div>

              <h3>Entrega</h3>
              <div className="choice">
                {t.needsShipping && (
                  <label className={form.method === 'envio' ? 'is-on' : ''}>
                    <input type="radio" name="method" value="envio" checked={form.method === 'envio'} onChange={set('method')} />
                    <div><strong>Envío a domicilio</strong><span>A cualquier provincia del Ecuador · {t.shipping === 0 ? 'gratis' : money(t.shipping)}</span></div>
                  </label>
                )}
                <label className={form.method === 'coordinar' ? 'is-on' : ''}>
                  <input type="radio" name="method" value="coordinar" checked={form.method === 'coordinar'} onChange={set('method')} />
                  <div><strong>Entrega coordinada</strong><span>Acordamos punto y hora por WhatsApp · sin costo</span></div>
                </label>
              </div>

              {needsAddress && (
                <div className="fields">
                  <label className="field"><span>Provincia</span>
                    <select value={form.province} onChange={set('province')}>{PROVINCES.map((p) => <option key={p}>{p}</option>)}</select>
                  </label>
                  <label className="field"><span>Ciudad</span><input value={form.city} onChange={set('city')} /></label>
                  <label className="field field-wide"><span>Dirección</span><input value={form.address} onChange={set('address')} placeholder="Calle principal, número y secundaria" /></label>
                  <label className="field field-wide"><span>Referencia (opcional)</span><input value={form.reference} onChange={set('reference')} /></label>
                </div>
              )}
              <button className="btn btn-primary btn-block" disabled={!validStep0} onClick={() => setStep(1)}>Continuar</button>
            </div>
            <Summary t={t} />
          </div>
        )}

        {step === 1 && !gateway && (
          <div className="co-grid">
            <div className="co-form">
              <h3>Método de pago</h3>
              <div className="choice">
                <label className={form.payment === 'card' ? 'is-on' : ''}>
                  <input type="radio" name="payment" value="card" checked={form.payment === 'card'} onChange={set('payment')} />
                  <div><strong>Tarjeta de crédito o débito</strong><span>Pago seguro con Paymentez, el botón que ya usan</span></div>
                </label>
                <label className={form.payment === 'transfer' ? 'is-on' : ''}>
                  <input type="radio" name="payment" value="transfer" checked={form.payment === 'transfer'} onChange={set('payment')} />
                  <div><strong>Transferencia bancaria</strong><span>Recibes los datos y envías el comprobante por WhatsApp</span></div>
                </label>
              </div>
              <div className="co-actions">
                <button className="btn btn-ghost" onClick={() => setStep(0)}>Volver</button>
                <button className="btn btn-primary grow" onClick={pay}>
                  {form.payment === 'card' ? `Pagar ${money(t.total)}` : 'Confirmar pedido'}
                </button>
              </div>
            </div>
            <Summary t={t} />
          </div>
        )}

        {step === 1 && gateway && (
          <div className="gateway">
            <div className="gateway-head">
              <span className="gateway-brand">Paymentez</span>
              <span className="tag">Modo demostración</span>
            </div>
            <p className="muted">
              Aquí se abre la ventana segura de Paymentez. En el prototipo no se cobra ni se piden datos de tarjeta: elige el resultado para ver cómo responde la tienda.
            </p>
            <div className="gateway-amount">{money(t.total)}</div>
            <div className="muted small">Comercio: {STORE.name}</div>
            <div className="co-actions">
              <button className="btn btn-ghost" disabled={processing} onClick={() => { setGateway(false); notify('Pago rechazado: tu carrito sigue intacto') }}>
                Simular rechazo
              </button>
              <button className="btn btn-primary grow" disabled={processing} onClick={approve}>
                {processing ? 'Procesando…' : 'Simular pago aprobado'}
              </button>
            </div>
          </div>
        )}

        {step === 2 && order && (
          <div className="done">
            <div className="done-icon"><IconCheck width={28} height={28} /></div>
            <h2>¡Pedido confirmado!</h2>
            <p className="muted">Pedido <strong>{order.id}</strong> · {order.status}</p>
            <p>
              Enviamos el resumen a <strong>{order.customer.email}</strong>.{' '}
              {order.payment === 'transfer' ? 'Te escribiremos por WhatsApp con los datos de transferencia.' : 'Te avisaremos por WhatsApp cuando salga tu paquete.'}
            </p>

            {order.customerEmail && order.pointsEarned > 0 && (
              <div className="done-points"><IconStar width={18} /> Sumaste <strong>{order.pointsEarned} puntos</strong> al Club ComicMania.</div>
            )}

            {!order.customerEmail && (
              <div className="claim">
                <div>
                  <strong>Esta compra vale {order.potentialPoints} puntos.</strong>
                  <span className="muted"> Crea tu cuenta ahora y te los acreditamos, más {LOYALTY.welcomeBonus} de bienvenida.</span>
                </div>
                <button className="btn btn-primary" onClick={() => onAuth({ claimOrderId: order.id, prefill: order.customer })}>
                  Reclamar mis puntos
                </button>
              </div>
            )}

            <div className="co-actions center">
              <a className="btn btn-ghost" target="_blank" rel="noreferrer"
                href={`https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(`Hola ComicMania, acabo de hacer el pedido ${order.id}.`)}`}>
                <IconWhatsApp /> Escribir sobre mi pedido
              </a>
              <button className="btn btn-primary" onClick={onClose}>Seguir comprando</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function Summary({ t }) {
  const { cartLines } = useStore()
  return (
    <aside className="co-summary">
      <h3>Resumen</h3>
      <ul>
        {cartLines.map((l) => (
          <li key={l.id}>
            <span>{l.qty} × {l.product.title}{l.product.vol ? ` ${l.product.vol}` : ''}{l.product.preorder ? ' (reserva)' : ''}</span>
            <span>{money(l.lineNow)}</span>
          </li>
        ))}
      </ul>
      <Totals t={t} />
    </aside>
  )
}
