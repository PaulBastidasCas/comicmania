import { useState } from 'react'
import { IconCheck, IconClose } from './Icons'
import { useStore } from '../store'
import { LOYALTY } from '../config'

export default function AuthModal({ options = {}, onClose }) {
  const { register, login, notify } = useStore()
  const [mode, setMode] = useState(options.mode || 'register')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: options.prefill?.name || '', email: options.prefill?.email || '', phone: options.prefill?.phone || '',
    city: '', password: '', accept: false,
  })
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const canRegister =
    form.name.trim().length > 2 && /\S+@\S+\.\S+/.test(form.email) && form.phone.replace(/\D/g, '').length >= 9 &&
    form.password.length >= 6 && form.accept
  const canLogin = /\S+@\S+\.\S+/.test(form.email) && form.password.length >= 6

  async function submit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (mode === 'register') {
        const u = await register({ ...form, claimOrderId: options.claimOrderId })
        notify(`¡Bienvenido al Club, ${u.name.split(' ')[0]}! Tienes ${u.points} puntos.`, 'ok')
      } else {
        const u = await login(form.email, form.password)
        notify(`Hola de nuevo, ${u.name.split(' ')[0]}`, 'ok')
      }
      onClose(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="overlay" onClick={() => onClose(false)}>
      <div className="modal modal-auth" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="icon-btn modal-close" onClick={() => onClose(false)} aria-label="Cerrar"><IconClose /></button>

        <aside className="auth-side">
          <img src="/logo.png" alt="" className="auth-logo" />
          <h3>Club ComicMania</h3>
          <ul>
            <li><IconCheck width={16} /> {LOYALTY.welcomeBonus} puntos de bienvenida</li>
            <li><IconCheck width={16} /> 1 punto por cada dólar de compra</li>
            <li><IconCheck width={16} /> Cupones canjeables y envíos gratis</li>
            <li><IconCheck width={16} /> Historial de pedidos y reservas</li>
          </ul>
          {options.claimOrderId && <p className="auth-claim">Al crear tu cuenta se acreditan los puntos de tu compra.</p>}
        </aside>

        <form className="auth-form" onSubmit={submit}>
          <div className="seg">
            <button type="button" className={mode === 'register' ? 'is-on' : ''} onClick={() => setMode('register')}>Crear cuenta</button>
            <button type="button" className={mode === 'login' ? 'is-on' : ''} onClick={() => setMode('login')}>Ingresar</button>
          </div>

          {mode === 'register' && (
            <>
              <label className="field"><span>Nombre y apellido</span><input value={form.name} onChange={set('name')} autoComplete="name" /></label>
              <label className="field"><span>WhatsApp</span><input value={form.phone} onChange={set('phone')} placeholder="09XXXXXXXX" inputMode="tel" autoComplete="tel" /></label>
              <label className="field"><span>Ciudad (opcional)</span><input value={form.city} onChange={set('city')} autoComplete="address-level2" /></label>
            </>
          )}
          <label className="field"><span>Correo</span><input type="email" value={form.email} onChange={set('email')} autoComplete="email" /></label>
          <label className="field"><span>Contraseña</span><input type="password" value={form.password} onChange={set('password')} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} placeholder="Mínimo 6 caracteres" /></label>

          {mode === 'register' && (
            <label className="check">
              <input type="checkbox" checked={form.accept} onChange={set('accept')} />
              <span>Acepto el reglamento del Club y el uso de mis datos para gestionar pedidos y puntos.</span>
            </label>
          )}

          {error && <div className="error">{error}</div>}

          <button className="btn btn-primary btn-block" disabled={busy || (mode === 'register' ? !canRegister : !canLogin)}>
            {busy ? 'Un momento…' : mode === 'register' ? `Crear cuenta y recibir ${LOYALTY.welcomeBonus} puntos` : 'Ingresar'}
          </button>
          <p className="muted small center">Prototipo: las cuentas se guardan solo en este navegador.</p>
        </form>
      </div>
    </div>
  )
}
