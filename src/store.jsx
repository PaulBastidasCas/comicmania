import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { SEED_PRODUCTS } from './data/products'
import { LOYALTY, PROMO, SHIPPING } from './config'

// ---------- utilidades ----------
const KEYS = {
  products: 'cm.products.v1',
  users: 'cm.users.v1',
  session: 'cm.session.v1',
  cart: 'cm.cart.v1',
  orders: 'cm.orders.v1',
}

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* almacenamiento no disponible: el prototipo sigue funcionando en memoria */
  }
}

export const money = (n) =>
  new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' }).format(n || 0)

export const round2 = (n) => Math.round(n * 100) / 100

export function isPromoActive(now = new Date()) {
  return now <= new Date(PROMO.endsAt)
}

export function unitPrice(p) {
  if (p.preorder && !PROMO.appliesToPreorders) return p.price
  return isPromoActive() ? round2(p.price * (1 - PROMO.percent / 100)) : p.price
}

export function tierFor(lifetime = 0) {
  const tiers = LOYALTY.tiers
  let current = tiers[0]
  for (const t of tiers) if (lifetime >= t.from) current = t
  const next = tiers.find((t) => t.from > lifetime) || null
  return { current, next }
}

export function pointsFor(amount, lifetime = 0) {
  const { current } = tierFor(lifetime)
  return Math.floor(amount * LOYALTY.pointsPerDollar * current.multiplier)
}

async function hash(text) {
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
  } catch {
    return btoa(unescape(encodeURIComponent(text)))
  }
}

const uid = (prefix) => `${prefix}-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`

// ---------- contexto ----------
const StoreCtx = createContext(null)
export const useStore = () => useContext(StoreCtx)

export function StoreProvider({ children }) {
  const [products, setProductsState] = useState(() => read(KEYS.products, SEED_PRODUCTS))
  const [users, setUsers] = useState(() => read(KEYS.users, {}))
  const [session, setSession] = useState(() => read(KEYS.session, null)) // nadie inicia sesión por defecto
  const [cart, setCart] = useState(() => read(KEYS.cart, []))
  const [orders, setOrders] = useState(() => read(KEYS.orders, []))
  const [toasts, setToasts] = useState([])
  const [pulse, setPulse] = useState({}) // productos que acaban de cambiar de stock
  const channel = useRef(null)
  const productsRef = useRef(products)
  productsRef.current = products

  // ---- avisos ----
  const notify = useCallback((text, tone = 'default') => {
    const id = Math.random().toString(36).slice(2)
    setToasts((t) => [...t, { id, text, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600)
  }, [])

  // ---- catálogo en tiempo real (entre pestañas y dispositivos del mismo navegador) ----
  const applyRemoteProducts = useCallback(
    (next) => {
      const prev = productsRef.current
      const changed = next.filter((n) => {
        const o = prev.find((p) => p.id === n.id)
        return !o || o.stock !== n.stock || o.price !== n.price
      })
      setProductsState(next)
      if (changed.length) {
        const ids = Object.fromEntries(changed.map((c) => [c.id, Date.now()]))
        setPulse((p) => ({ ...p, ...ids }))
        setTimeout(() => setPulse({}), 2200)
        const first = changed[0]
        notify(
          changed.length === 1
            ? `Actualizado en vivo: ${first.title}${first.vol ? ' ' + first.vol : ''} · ${first.stock > 0 ? first.stock + ' disponibles' : 'agotado'}`
            : `Catálogo actualizado en vivo (${changed.length} productos)`,
          'live',
        )
      }
    },
    [notify],
  )

  useEffect(() => {
    if ('BroadcastChannel' in window) {
      channel.current = new BroadcastChannel('cm-live')
      channel.current.onmessage = (e) => {
        if (e.data?.type === 'products') applyRemoteProducts(e.data.products)
        if (e.data?.type === 'orders') setOrders(e.data.orders)
        if (e.data?.type === 'users') setUsers(e.data.users)
      }
    }
    return () => channel.current?.close()
  }, [applyRemoteProducts])

  const setProducts = useCallback((updater) => {
    setProductsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      write(KEYS.products, next)
      channel.current?.postMessage({ type: 'products', products: next })
      return next
    })
  }, [])

  const saveUsers = useCallback((next) => {
    setUsers(next)
    write(KEYS.users, next)
    channel.current?.postMessage({ type: 'users', users: next })
  }, [])

  const saveOrders = useCallback((next) => {
    setOrders(next)
    write(KEYS.orders, next)
    channel.current?.postMessage({ type: 'orders', orders: next })
  }, [])

  useEffect(() => write(KEYS.cart, cart), [cart])
  useEffect(() => write(KEYS.session, session), [session])

  const user = session ? users[session] || null : null

  // ---- carrito ----
  const addToCart = useCallback(
    (id, qty = 1) => {
      const p = productsRef.current.find((x) => x.id === id)
      if (!p || p.stock <= 0) return notify('Este producto está agotado')
      setCart((c) => {
        const line = c.find((l) => l.id === id)
        const current = line ? line.qty : 0
        const allowed = Math.min(current + qty, p.stock)
        if (allowed === current) {
          notify(`Solo hay ${p.stock} disponibles`)
          return c
        }
        notify(p.preorder ? 'Reserva añadida al carrito' : 'Añadido al carrito', 'ok')
        return line ? c.map((l) => (l.id === id ? { ...l, qty: allowed } : l)) : [...c, { id, qty: allowed }]
      })
    },
    [notify],
  )

  const setQty = useCallback((id, qty) => {
    const p = productsRef.current.find((x) => x.id === id)
    setCart((c) =>
      qty <= 0 ? c.filter((l) => l.id !== id) : c.map((l) => (l.id === id ? { ...l, qty: Math.min(qty, p?.stock ?? qty) } : l)),
    )
  }, [])

  const clearCart = useCallback(() => setCart([]), [])

  // Si el stock baja por debajo de lo que hay en el carrito, se ajusta solo.
  useEffect(() => {
    setCart((c) => {
      let changed = false
      const next = c
        .map((l) => {
          const p = products.find((x) => x.id === l.id)
          if (!p) { changed = true; return null }
          if (l.qty > p.stock) { changed = true; return p.stock > 0 ? { ...l, qty: p.stock } : null }
          return l
        })
        .filter(Boolean)
      return changed ? next : c
    })
  }, [products])

  const cartLines = useMemo(
    () =>
      cart
        .map((l) => {
          const p = products.find((x) => x.id === l.id)
          if (!p) return null
          const unit = unitPrice(p)
          const payNow = p.preorder ? p.preorder.deposit : unit
          return { ...l, product: p, unit, payNow, list: p.price * l.qty, lineNow: round2(payNow * l.qty), lineFull: round2(unit * l.qty) }
        })
        .filter(Boolean),
    [cart, products],
  )

  const cartCount = cartLines.reduce((s, l) => s + l.qty, 0)

  // ---- totales (con cupón opcional) ----
  const computeTotals = useCallback(
    (couponId) => {
      const buyLines = cartLines.filter((l) => !l.product.preorder)
      const reserveLines = cartLines.filter((l) => l.product.preorder)
      const listSubtotal = round2(buyLines.reduce((s, l) => s + l.list, 0))
      const merchandise = round2(buyLines.reduce((s, l) => s + l.lineFull, 0))
      const promoDiscount = round2(listSubtotal - merchandise)
      const deposits = round2(reserveLines.reduce((s, l) => s + l.lineNow, 0))
      const coupon = couponId && user ? user.coupons.find((c) => c.id === couponId && !c.used) : null
      let couponDiscount = 0
      let freeShipByCoupon = false
      if (coupon?.type === 'amount') couponDiscount = Math.min(coupon.value, merchandise)
      if (coupon?.type === 'shipping') freeShipByCoupon = true
      const needsShipping = buyLines.length > 0
      const qualifiesFree = merchandise >= SHIPPING.freeFrom
      const shipping = !needsShipping || qualifiesFree || freeShipByCoupon ? 0 : SHIPPING.flatRate
      const total = round2(merchandise - couponDiscount + deposits + shipping)
      const pointsBase = round2(merchandise - couponDiscount + deposits)
      const missingForFree = needsShipping && !qualifiesFree ? round2(SHIPPING.freeFrom - merchandise) : 0
      return { listSubtotal, merchandise, promoDiscount, deposits, couponDiscount, coupon, shipping, total, pointsBase, missingForFree, needsShipping }
    },
    [cartLines, user],
  )

  // ---- cuentas ----
  const register = useCallback(
    async ({ name, email, phone, city, password, claimOrderId }) => {
      const key = email.trim().toLowerCase()
      if (users[key]) throw new Error('Ya existe una cuenta con este correo. Inicia sesión.')
      const now = new Date().toISOString()
      const history = [{ id: uid('MV'), date: now, label: 'Bono de bienvenida al Club', points: LOYALTY.welcomeBonus }]
      let points = LOYALTY.welcomeBonus
      let lifetime = 0
      let orderIds = []
      // Reclamar los puntos de una compra hecha como invitado
      if (claimOrderId) {
        const order = orders.find((o) => o.id === claimOrderId && !o.customerEmail)
        if (order) {
          const earned = pointsFor(order.pointsBase, 0)
          points += earned
          lifetime += earned
          orderIds = [order.id]
          history.unshift({ id: uid('MV'), date: now, label: `Compra ${order.id} reclamada`, points: earned })
          saveOrders(orders.map((o) => (o.id === order.id ? { ...o, customerEmail: key, pointsEarned: earned } : o)))
        }
      }
      const newUser = {
        name: name.trim(), email: key, phone: phone.trim(), city: city.trim(),
        passHash: await hash(password), createdAt: now, points, lifetime,
        coupons: [], history, orderIds,
      }
      saveUsers({ ...users, [key]: newUser })
      setSession(key)
      return newUser
    },
    [users, orders, saveUsers, saveOrders],
  )

  const login = useCallback(
    async (email, password) => {
      const key = email.trim().toLowerCase()
      const u = users[key]
      if (!u || u.passHash !== (await hash(password))) throw new Error('Correo o contraseña incorrectos')
      setSession(key)
      return u
    },
    [users],
  )

  const logout = useCallback(() => {
    setSession(null)
    notify('Sesión cerrada')
  }, [notify])

  const redeem = useCallback(
    (rewardId) => {
      const r = LOYALTY.rewards.find((x) => x.id === rewardId)
      if (!user || !r || user.points < r.cost) return
      const coupon = { id: uid('CM'), label: r.label, type: r.type, value: r.value, used: false, createdAt: new Date().toISOString() }
      const updated = {
        ...user,
        points: user.points - r.cost,
        coupons: [coupon, ...user.coupons],
        history: [{ id: uid('MV'), date: coupon.createdAt, label: `Canje: ${r.label}`, points: -r.cost }, ...user.history],
      }
      saveUsers({ ...users, [user.email]: updated })
      notify(`Canjeaste: ${r.label}. Ya está disponible en tu carrito.`, 'ok')
    },
    [user, users, saveUsers, notify],
  )

  // ---- compra ----
  const placeOrder = useCallback(
    ({ customer, delivery, payment, couponId }) => {
      const t = computeTotals(couponId)
      // Verificación final de stock
      for (const l of cartLines) {
        const p = productsRef.current.find((x) => x.id === l.id)
        if (!p || p.stock < l.qty) throw new Error(`Ya no hay suficiente stock de ${l.product.title}`)
      }
      const now = new Date().toISOString()
      const earned = user ? pointsFor(t.pointsBase, user.lifetime) : 0
      const order = {
        id: uid('CM'),
        date: now,
        items: cartLines.map((l) => ({ id: l.id, title: l.product.title, vol: l.product.vol, qty: l.qty, unit: l.unit, paid: l.lineNow, preorder: !!l.product.preorder, balance: l.product.preorder ? round2((l.unit - l.payNow) * l.qty) : 0 })),
        customer, delivery, payment,
        totals: t,
        pointsBase: t.pointsBase,
        potentialPoints: pointsFor(t.pointsBase, 0),
        customerEmail: user?.email || null,
        pointsEarned: earned,
        status: payment === 'card' ? 'Pagado' : 'Esperando comprobante',
      }
      setProducts((prev) => prev.map((p) => {
        const l = cartLines.find((x) => x.id === p.id)
        return l ? { ...p, stock: p.stock - l.qty } : p
      }))
      saveOrders([order, ...orders])
      if (user) {
        const coupons = user.coupons.map((c) => (c.id === couponId ? { ...c, used: true } : c))
        const updated = {
          ...user,
          points: user.points + earned,
          lifetime: user.lifetime + earned,
          coupons,
          orderIds: [order.id, ...(user.orderIds || [])],
          history: earned ? [{ id: uid('MV'), date: now, label: `Compra ${order.id}`, points: earned }, ...user.history] : user.history,
        }
        saveUsers({ ...users, [user.email]: updated })
      }
      setCart([])
      return order
    },
    [computeTotals, cartLines, user, users, orders, setProducts, saveOrders, saveUsers],
  )

  // ---- panel ----
  const updateProduct = useCallback((id, patch) => setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p))), [setProducts])
  const setOrderStatus = useCallback((id, status) => saveOrders(orders.map((o) => (o.id === id ? { ...o, status } : o))), [orders, saveOrders])
  const resetDemo = useCallback(() => {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k))
    setProducts(SEED_PRODUCTS)
    saveUsers({})
    saveOrders([])
    setCart([])
    setSession(null)
    notify('Demostración reiniciada')
  }, [setProducts, saveUsers, saveOrders, notify])

  const value = {
    products, pulse, cart, cartLines, cartCount, users, user, orders, toasts,
    notify, addToCart, setQty, clearCart, computeTotals,
    register, login, logout, redeem, placeOrder,
    updateProduct, setOrderStatus, resetDemo,
  }
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}
