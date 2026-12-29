import PaymentCardVerification from './PaymentCardVerification'
import PaymentMomoApproval from './PaymentMomoApproval'

// The payment step that opens over the review page: a mobile-money approval prompt or a card
// verification code. Everything is a local mock; nothing is sent anywhere.
// `onFailure` gets 'timeout' or 'declined'. For reviewing, `?pay=fail` in the page URL makes the
// payment fail instead of succeed.
function PaymentDialog({ open, method, amount, onClose, onSuccess, onFailure }) {
  if (!open) return null
  const Step = method === 'card' ? PaymentCardVerification : PaymentMomoApproval
  return <Step amount={amount} onClose={onClose} onSuccess={onSuccess} onFailure={onFailure} />
}

export default PaymentDialog
