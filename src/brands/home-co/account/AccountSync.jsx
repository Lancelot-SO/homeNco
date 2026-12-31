import { useEffect, useRef, useState } from 'react'
import { useCart } from '../../../shared/context/cart'
import { useWishlist } from '../../../shared/context/wishlist'
import { supabase } from '../../../shared/lib/supabase'
import { catalogueProduct, catalogueProducts, variantFor as variantOf } from '../data/catalogue'
import { useAccount } from './account'

// Keeps a signed-in shopper's basket and wishlist in the database, so they follow the shopper between devices.
//   Signing in   what is already in this browser is merged with what the account holds.
//   Signed in    every change is saved.
//   Signing out  the basket and wishlist in this browser are emptied, so the next person does not see them.
// Visitors who are not signed in keep both in this browser only. Renders nothing.

const productById = (id) => catalogueProducts().find((product) => product.id === id)
const optionOf = (variant) => (variant.optionValues.length ? variant.optionValues.join(' · ') : undefined)

// { variantId: quantity } for the lines that can be saved.
const basketQuantities = (lines) => {
  const quantities = {}
  for (const line of lines) {
    const variant = variantOf(line)
    if (variant) quantities[variant.id] = (quantities[variant.id] ?? 0) + line.quantity
  }
  return quantities
}

const wishlistIds = (items) => items.map((item) => catalogueProduct(item.slug)?.id).filter(Boolean)

function AccountSync() {
  const { customerId } = useAccount()
  const cart = useCart()
  const wishlist = useWishlist()
  // The customer whose saved basket and wishlist have been merged in; saving starts after that.
  const [merged, setMerged] = useState(null)
  // What the database holds, as far as we know.
  const savedBasket = useRef({})
  const savedWishlist = useRef(new Set())
  const previousCustomer = useRef(null)
  const latest = useRef({ cart, wishlist })
  useEffect(() => {
    latest.current = { cart, wishlist }
  })

  // A basket kept in this browser can be days old: on arrival, give its lines today's prices.
  useEffect(() => {
    const { cart: currentCart } = latest.current
    const stale = currentCart.items.some((line) => {
      const variant = variantOf(line)
      return variant && variant.price !== line.price
    })
    if (!stale) return
    currentCart.replace(
      currentCart.items.map((line) => {
        const product = catalogueProduct(line.slug)
        const variant = variantOf(line)
        return { product: product && variant ? { ...product, price: variant.price } : { ...line, photo: { src: line.image } }, quantity: line.quantity, option: line.option }
      }),
    )
  }, [])

  // Sign-in: merge. Sign-out: empty this browser's copies.
  useEffect(() => {
    if (!customerId) {
      if (previousCustomer.current) {
        latest.current.cart.clear()
        latest.current.wishlist.clear()
      }
      previousCustomer.current = null
      return undefined
    }
    previousCustomer.current = customerId
    let active = true

    Promise.all([
      supabase.from('basket_items').select('variant_id, quantity, updated_at').eq('customer_id', customerId).order('updated_at'),
      supabase.from('wishlist_items').select('product_id, created_at').eq('customer_id', customerId).order('created_at', { ascending: false }),
    ]).then(([basket, wishes]) => {
      if (!active) return
      if (basket.error || wishes.error) {
        console.error('Could not load the saved basket and wishlist', basket.error ?? wishes.error)
        return
      }
      const { cart: currentCart, wishlist: currentWishlist } = latest.current

      // Basket: this browser's lines win where both have the same item; the account's other lines are added.
      // Lines are rebuilt from the catalogue, so prices are today's.
      const local = currentCart.items
      const localQuantities = basketQuantities(local)
      const entries = local.map((line) => ({ product: catalogueProduct(line.slug) ?? { ...line, photo: { src: line.image } }, quantity: line.quantity, option: line.option }))
      for (const row of basket.data) {
        if (localQuantities[row.variant_id]) continue
        const product = catalogueProducts().find((candidate) => candidate.variants.some((variant) => variant.id === row.variant_id))
        const variant = product?.variants.find((candidate) => candidate.id === row.variant_id)
        if (product) entries.push({ product: { ...product, price: variant.price }, quantity: row.quantity, option: optionOf(variant) })
      }
      savedBasket.current = Object.fromEntries(basket.data.map((row) => [row.variant_id, row.quantity]))
      currentCart.replace(entries)

      // Wishlist: everything from both, this browser's newest first.
      const localItems = currentWishlist.items
      const have = new Set(localItems.map((item) => item.slug))
      const fromAccount = wishes.data
        .map((row) => ({ product: productById(row.product_id), addedAt: row.created_at }))
        .filter(({ product }) => product && !have.has(product.slug))
        .map(({ product, addedAt }) => ({ ...product, addedAt }))
      savedWishlist.current = new Set(wishes.data.map((row) => row.product_id))
      currentWishlist.replace([...localItems, ...fromAccount])

      setMerged(customerId)
    })

    return () => {
      active = false
    }
  }, [customerId])

  const ready = Boolean(customerId) && merged === customerId

  // Save basket changes.
  useEffect(() => {
    if (!ready) return
    const wanted = basketQuantities(cart.items)
    const before = savedBasket.current
    const changed = Object.entries(wanted).filter(([variantId, quantity]) => before[variantId] !== quantity)
    const removed = Object.keys(before).filter((variantId) => !(variantId in wanted))
    if (!changed.length && !removed.length) return
    savedBasket.current = wanted
    const requests = []
    if (changed.length) {
      requests.push(
        supabase.from('basket_items').upsert(
          changed.map(([variantId, quantity]) => ({ customer_id: customerId, variant_id: variantId, quantity, updated_at: new Date().toISOString() })),
        ),
      )
    }
    if (removed.length) requests.push(supabase.from('basket_items').delete().eq('customer_id', customerId).in('variant_id', removed))
    Promise.all(requests).then((results) => {
      const failed = results.find((result) => result.error)
      if (failed) {
        console.error('Could not save the basket', failed.error)
        // Forget what we thought was saved, so the next change sends everything again.
        savedBasket.current = {}
      }
    })
  }, [ready, customerId, cart.items])

  // Save wishlist changes.
  useEffect(() => {
    if (!ready) return
    const wanted = new Set(wishlistIds(wishlist.items))
    const before = savedWishlist.current
    const added = [...wanted].filter((id) => !before.has(id))
    const removed = [...before].filter((id) => !wanted.has(id))
    if (!added.length && !removed.length) return
    savedWishlist.current = wanted
    const requests = []
    if (added.length) requests.push(supabase.from('wishlist_items').upsert(added.map((id) => ({ customer_id: customerId, product_id: id })), { ignoreDuplicates: true }))
    if (removed.length) requests.push(supabase.from('wishlist_items').delete().eq('customer_id', customerId).in('product_id', removed))
    Promise.all(requests).then((results) => {
      const failed = results.find((result) => result.error)
      if (failed) {
        console.error('Could not save the wishlist', failed.error)
        savedWishlist.current = new Set()
      }
    })
  }, [ready, customerId, wishlist.items])

  return null
}

export default AccountSync
