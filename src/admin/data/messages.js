// Customers → Messages: what shoppers sent from the Contact page, and who joined the site's lists.
import { supabase } from '../../shared/lib/supabase'
import { whenLabel } from '../session/ordersApi'

export const signupSources = { newsletter: 'Newsletter', welcome: 'Welcome offer', stock: 'Back in stock', 'coming-soon': 'Coming soon' }

export async function loadMessages(storeId) {
  const [messages, signups] = await Promise.all([
    supabase.from('contact_messages').select('*').eq('store_id', storeId).order('created_at', { ascending: false }).limit(200),
    supabase.from('subscribers').select('*').eq('store_id', storeId).order('created_at', { ascending: false }).limit(500),
  ])
  return {
    messages: (messages.data ?? []).map((row) => ({
      id: row.id,
      reference: row.reference,
      name: row.name,
      email: row.email,
      phone: row.phone ?? '',
      topic: row.topic,
      order: row.order_number ?? '',
      text: row.message,
      done: row.status === 'done',
      when: whenLabel(row.created_at),
    })),
    signups: (signups.data ?? []).map((row) => ({ id: row.id, contact: row.contact, source: row.source, list: signupSources[row.source] ?? row.source, detail: row.detail, when: whenLabel(row.created_at) })),
  }
}

// Marks a message as dealt with, or opens it again. False when it was not saved.
export async function setMessageDone(id, done) {
  const { data, error } = await supabase.from('contact_messages').update({ status: done ? 'done' : 'open' }).eq('id', id).select('id')
  return !error && data?.length === 1
}
