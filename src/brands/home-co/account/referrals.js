// Refer a friend and store credit: the signed-in shopper's referral code, the credit they can spend and the
// friends they have brought, read through the my_referrals() database function (migration 0026).
import { useEffect, useSyncExternalStore } from 'react'
import { supabase } from '../../../shared/lib/supabase'
import { useAccount } from './account'

// `ready` once the answer has arrived. Staff accounts have no shopper profile, so they get no code.
const empty = { userId: null, ready: false, code: null, credit: 0, friends: [] }
let state = empty
const listeners = new Set()
const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
const show = (next) => {
  state = next
  listeners.forEach((listener) => listener())
}

const load = async (userId) => {
  const { data, error } = await supabase.rpc('my_referrals')
  if (error) return console.error('Could not load referrals', error)
  return show({
    userId,
    ready: true,
    code: data?.code ?? null,
    credit: Number(data?.credit) || 0,
    // earned: the credit this friend's first order brought, or null while it is still awaited.
    friends: (data?.friends ?? []).map((friend) => ({ id: friend.id, name: friend.name || 'A friend', joinedAt: friend.joined_at, earned: friend.earned === null ? null : Number(friend.earned), earnedAt: friend.earned_at })),
  })
}

// Read again after something that changes credit, such as placing an order.
export const reloadReferrals = () => (state.userId ? load(state.userId) : undefined)

// The credit checkout takes off the total: only ever the signed-in shopper's.
export const creditBalance = () => state.credit

// { code, credit, friends } for the signed-in shopper; empty for a visitor.
export const useReferrals = () => {
  const { user } = useAccount()
  const userId = user?.id ?? null
  useEffect(() => {
    if (!userId) show(empty)
    else if (state.userId !== userId) load(userId)
  }, [userId])
  return useSyncExternalStore(subscribe, () => state)
}

// A friend's code from a link they opened (/?ref=AMA-7K2Q), kept until their first order so the basket can offer it.
const pendingKey = 'home-co:referral'
export const rememberReferral = (code) => {
  try {
    window.localStorage.setItem(pendingKey, String(code).trim().toUpperCase().slice(0, 24))
  } catch {
    // Private browsing: the friend can still type the code in the basket.
  }
}
export const pendingReferral = () => {
  try {
    return window.localStorage.getItem(pendingKey) ?? ''
  } catch {
    return ''
  }
}
export const forgetReferral = () => {
  try {
    window.localStorage.removeItem(pendingKey)
  } catch {
    // Nothing was kept.
  }
}
