import { useEffect, useState } from 'react'
import { useAccount } from '../account/account'
import AccountShell from '../components/AccountShell'
import SavedPaymentAddDialog from '../components/SavedPaymentAddDialog'
import SavedPaymentEditDialog from '../components/SavedPaymentEditDialog'
import SavedPaymentCard from '../components/SavedPaymentCard'
import { SettingsToast } from '../components/SettingsField'
import { paymentCopy } from '../data/settings'

// A dashed tile on desktop, a full-width secondary button on mobile.
function AddButton({ copy, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full flex-col items-center justify-center rounded-[10px] border border-line bg-white px-5 py-4 leading-[normal] transition-colors hover:border-[#111] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:h-[150px] lg:items-start lg:gap-1.5 lg:rounded-[14px] lg:border-[1.5px] lg:border-dashed lg:border-[#ccc] lg:p-6 lg:text-left lg:leading-[1.5]"
    >
      <span className="text-[15px] font-semibold text-[#111] lg:text-[16px]">
        + <span className="lg:hidden">{copy.mobileTitle}</span>
        <span className="hidden lg:inline">{copy.title}</span>
      </span>
      <span className="hidden text-[13px] text-[#6b6b6b] lg:block">{copy.note}</span>
    </button>
  )
}

function SavedPayments() {
  const { user, payments, removePayment, setDefaultPayment } = useAccount()
  const [adding, setAdding] = useState(null) // 'momo' | 'card'
  const [editing, setEditing] = useState(null) // id of the method being edited
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    if (!notice) return undefined
    const timer = window.setTimeout(() => setNotice(null), 2500)
    return () => window.clearTimeout(timer)
  }, [notice])

  if (!user) return null

  const say = (message) => setNotice({ message })

  return (
    <AccountShell active="payments" title="Payment methods">
      <div className="flex flex-col gap-[18px] lg:gap-7">
        <p className="text-[14px] leading-[1.5] text-[#4a4a4a] lg:hidden">{paymentCopy.intro}</p>

        {payments.length === 0 && (
          <div className="rounded-[14px] border border-line bg-white p-4 leading-[1.5] lg:p-6">
            <p className="text-[15px] font-semibold text-[#111] lg:text-[18px]">{paymentCopy.empty.title}</p>
            <p className="mt-0.5 text-[12px] text-[#6b6b6b] lg:mt-1.5 lg:text-[14px]">{paymentCopy.empty.body}</p>
          </div>
        )}

        <div className="flex flex-col gap-[18px] lg:gap-6">
          {payments.length > 0 && (
            <ul aria-label="Saved payment methods" className="grid gap-[18px] lg:grid-cols-[repeat(auto-fill,424px)] lg:items-start lg:gap-6">
              {payments.map((payment) => (
                <SavedPaymentCard
                  key={payment.id}
                  payment={payment}
                  holder={user.name}
                  onEdit={(item) => setEditing(item.id)}
                  onSetDefault={(id) => {
                    setDefaultPayment(id)
                    say('Default payment method updated')
                  }}
                  onRemove={(id) => {
                    removePayment(id)
                    say('Payment method removed')
                  }}
                />
              ))}
            </ul>
          )}
          <div className="grid gap-[18px] lg:grid-cols-[repeat(auto-fill,424px)] lg:gap-6">
            <AddButton copy={paymentCopy.addMomo} onClick={() => setAdding('momo')} />
            <AddButton copy={paymentCopy.addCard} onClick={() => setAdding('card')} />
          </div>
        </div>

        <p className="rounded-[12px] border border-line bg-white p-[14px] text-[13px] leading-[1.5] font-medium text-[#4a4a4a] lg:rounded-[10px] lg:p-[18px] lg:text-[14px]">
          {paymentCopy.secure}
          <span className="hidden lg:inline"> {paymentCopy.secureMore}</span>
        </p>
      </div>

      {adding && (
        <SavedPaymentAddDialog
          kind={adding}
          onClose={() => setAdding(null)}
          onAdded={() => {
            setAdding(null)
            say('Payment method saved')
          }}
        />
      )}
      {editing && payments.some((payment) => payment.id === editing) && (
        <SavedPaymentEditDialog
          payment={payments.find((payment) => payment.id === editing)}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            say('Payment method updated')
          }}
        />
      )}
      <SettingsToast message={notice?.message} />
    </AccountShell>
  )
}

export default SavedPayments
