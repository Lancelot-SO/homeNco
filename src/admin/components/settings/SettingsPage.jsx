import { useId } from 'react'
import { createPortal } from 'react-dom'
import { useOutletContext } from 'react-router'
import Button from '../Button'

// One settings area: its heading, then its cards. Give it `onSave` and the cards become a form whose Save button
// sits in the page header (drawn by SettingsLayout); `actions` replaces that button. `saved` is the confirmation
// line and `error` the reason a save was refused. Keep dialogs outside it so their forms do not nest in this one.
function SettingsPage({ title, description, onSave, saved, error, actions, children }) {
  const { actionSlot } = useOutletContext()
  const formId = useId()
  return (
    <>
      {actionSlot && createPortal(actions ?? <Button type="submit" form={formId}>Save</Button>, actionSlot)}
      <div className="flex flex-col gap-1">
        <h2 className="text-[20px] font-semibold text-[#111]">{title}</h2>
        <p className="text-[13px] text-[#4a4a4a]">{description}</p>
        {saved && (
          <p role="status" className="mt-1 text-[13px] font-medium text-[#027a48]">
            {saved}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-1 text-[13px] font-medium text-[#b42318]">
            {error}
          </p>
        )}
      </div>
      {onSave ? (
        <form
          id={formId}
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            onSave()
          }}
          className="flex flex-col gap-5"
        >
          {children}
        </form>
      ) : (
        children
      )}
    </>
  )
}

export default SettingsPage
