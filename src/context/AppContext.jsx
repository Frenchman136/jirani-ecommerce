import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import * as api from '../api'
import { LOCATIONS, PLACES } from '../config'
import { currentPlace } from '../geo'

const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)

export function AppProvider({ children }) {
  const [user, setUser] = useState(undefined)
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('jirani-cart-v6')) || [] } catch { return [] }
  })
  useEffect(() => {
    try { localStorage.setItem('jirani-cart-v6', JSON.stringify(cart)) } catch { /* storage blocked */ }
  }, [cart])
  // Saved items stay on this device until the backend stores them per account.
  const [saved, setSaved] = useState(() => {
    try { return JSON.parse(localStorage.getItem('jirani-saved')) || [] } catch { return [] }
  })
  useEffect(() => {
    try { localStorage.setItem('jirani-saved', JSON.stringify(saved)) } catch { /* storage blocked */ }
  }, [saved])
  const [recent, setRecent] = useState(() => {
    try { return JSON.parse(localStorage.getItem('jirani-recent')) || [] } catch { return [] }
  })
  useEffect(() => {
    try { localStorage.setItem('jirani-recent', JSON.stringify(recent)) } catch { /* storage blocked */ }
  }, [recent])
  const viewed = useCallback((id) => setRecent((list) => (list[0] === id ? list : [id, ...list.filter((x) => x !== id)].slice(0, 12))), [])
  const toggleSaved = (id) => setSaved((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]))
  const [location, setPlace] = useState(() => {
    try { const saved = localStorage.getItem('jirani-location'); return saved in PLACES ? saved : LOCATIONS[0] } catch { return LOCATIONS[0] }
  })
  const setLocation = useCallback((place) => {
    setPlace(place)
    try { localStorage.setItem('jirani-location', place) } catch { /* storage blocked */ }
  }, [])
  // Asks the browser where the person is, then picks the closest estate. Throws a message to show.
  const locate = useCallback(async () => {
    const place = await currentPlace()
    setLocation(place)
    return place
  }, [setLocation])
  const [toast, setToast] = useState('')
  // One account, several hats. The mode only decides which tools are shown; it never changes what the person is allowed to do.
  const [mode, setModeState] = useState(() => { try { return localStorage.getItem('jirani-mode') || 'customer' } catch { return 'customer' } })
  const setMode = useCallback((m) => { setModeState(m); try { localStorage.setItem('jirani-mode', m) } catch { /* storage blocked */ } }, [])

  const refreshUser = useCallback(() => api.getMe().then(setUser), [])
  useEffect(() => { refreshUser() }, [refreshUser])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 3000)
    return () => clearTimeout(t)
  }, [toast])

  // A cart line is one product plus one choice. Stock is shared by all choices of a product.
  const addToCart = (item, option = null, qty = 1) => {
    if (cart.length && cart[0].sellerId !== item.sellerId) {
      setToast('One seller per order. Check out or empty your cart first.')
      return
    }
    const key = `${item.id}|${option ?? ''}`
    const inCart = cart.filter((x) => x.id === item.id).reduce((s, x) => s + x.qty, 0)
    if (item.stock != null && inCart + qty > item.stock) {
      setToast(`Only ${item.stock} in stock${inCart ? `, and ${inCart} already in your cart` : ''}`)
      return
    }
    setCart((c) => c.some((x) => x.key === key)
      ? c.map((x) => (x.key === key ? { ...x, qty: x.qty + qty } : x))
      : [...c, { key, id: item.id, option, optionLabel: item.options?.label, name: item.name, price: item.price, stock: item.stock, sellerId: item.sellerId, art: item.art, qty }])
    setToast('Added to cart')
  }
  const changeQty = (key, step) => setCart((c) => {
    const line = c.find((x) => x.key === key)
    const total = c.filter((x) => x.id === line.id).reduce((s, x) => s + x.qty, 0)
    if (line.qty + step < 1 || (step > 0 && line.stock != null && total + step > line.stock)) return c
    return c.map((x) => (x.key === key ? { ...x, qty: x.qty + step } : x))
  })
  const removeFromCart = (key) => setCart((c) => c.filter((x) => x.key !== key))

  // Runs an API action and shows any error to the user.
  const run = async (promise, success) => {
    try { await promise; if (success) setToast(success); return true } catch (e) { setToast(e.message); return false }
  }

  return (
    <Ctx.Provider value={{ mode: user?.roles?.includes(mode) ? mode : 'customer', setMode, user, refreshUser, cart, setCart, addToCart, changeQty, removeFromCart, saved, setSaved, toggleSaved, recent, setRecent, viewed, location, setLocation, locate, toast, setToast, run }}>
      {children}
    </Ctx.Provider>
  )
}
