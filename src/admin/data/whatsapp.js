// WhatsApp without a business account: "click to chat". Staff press a button, WhatsApp opens on their own
// device with the customer's number and the message filled in, and they press send there. Nothing is sent
// by the admin itself, so the screens say "opened", never "sent".

// "024 412 7781", "+233 24 412 7781" → "233244127781"; '' when there is no usable number.
export const whatsAppNumber = (phone) => {
  const digits = String(phone ?? '').replace(/\D/g, '')
  if (digits.length < 9) return ''
  return digits.startsWith('0') ? `233${digits.slice(1)}` : digits.length === 9 ? `233${digits}` : digits
}

export const whatsAppLink = (phone, text = '') => {
  const number = whatsAppNumber(phone)
  return number ? `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ''}` : ''
}

// Opens the chat in a new tab. False when the customer has no phone number to message.
export const openWhatsApp = (phone, text) => {
  const link = whatsAppLink(phone, text)
  if (!link) return false
  window.open(link, '_blank', 'noopener,noreferrer')
  return true
}

// Puts a message on the clipboard, for sending to several people by hand. False when the browser refuses.
export const copyMessage = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
