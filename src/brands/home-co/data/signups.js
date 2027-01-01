// What the site's forms save: sign-ups (newsletter, welcome offer, back-in-stock, coming-soon) and contact
// messages. Both go through database functions, so a visitor does not need an account. Staff read them in the
// admin under Customers → Messages.
import { supabase } from '../../../shared/lib/supabase'

const store = 'home-co'
const failed = 'That didn’t go through. Check your connection and try again.'

// Adds an email address or phone number to a list. Returns '' when saved, or what to tell the shopper.
export async function subscribe(contact, source, detail = '') {
  const { error } = await supabase.rpc('subscribe', { p_store: store, p_contact: contact.trim(), p_source: source, p_detail: detail })
  return error ? failed : ''
}

// Saves a Contact page message. Returns { reference } or { error }.
export async function sendContactMessage(values) {
  const { data, error } = await supabase.rpc('send_contact_message', {
    p_store: store,
    p_name: values.name,
    p_email: values.email,
    p_phone: values.phone,
    p_topic: values.topic,
    p_order: values.order,
    p_message: values.message,
  })
  return error || !data ? { error: failed } : { reference: data }
}
