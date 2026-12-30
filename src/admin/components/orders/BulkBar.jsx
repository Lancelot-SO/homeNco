import chatIcon from '../../assets/orders/chat-white-14.svg'
import checkIcon from '../../assets/icons/check-white-14.svg'
import closeIcon from '../../assets/orders/close-white-16.svg'
import downloadIcon from '../../assets/orders/download-white-14.svg'
import truckIcon from '../../assets/orders/truck-white-14.svg'

const action = 'flex shrink-0 items-center gap-1.5 rounded-[10px] px-2.5 py-1.5 text-[13px] font-medium whitespace-nowrap text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

// Floats over the bottom of the Orders list while rows are selected, centred on the page beside the 256px sidebar.
function BulkBar({ count, onMarkPacked, onAssignRider, onPrintSlips, onWhatsApp, onClear }) {
  return (
    <div role="toolbar" aria-label="Actions for the selected orders" className="fixed bottom-6 left-1/2 z-30 flex max-w-[calc(100vw-2rem)] lg:left-[calc(50%+128px)] lg:max-w-[calc(100vw-256px-2rem)] -translate-x-1/2 items-center gap-3 overflow-x-auto rounded-full bg-brand px-4 py-3 shadow-[0_8px_24px_0_#00000033] [scrollbar-width:none]">
      <p className="shrink-0 text-[13px] font-semibold whitespace-nowrap text-white">{count} selected</p>
      <span aria-hidden="true" className="h-5 w-px shrink-0 bg-[#595959]" />
      <button type="button" onClick={onMarkPacked} className={action}>
        <img src={checkIcon} alt="" />
        Mark packed
      </button>
      <button type="button" onClick={onAssignRider} className={action}>
        <img src={truckIcon} alt="" />
        Assign rider
      </button>
      <button type="button" onClick={onPrintSlips} className={action}>
        <img src={downloadIcon} alt="" />
        Print slips
      </button>
      <button type="button" onClick={onWhatsApp} className={action}>
        <img src={chatIcon} alt="" />
        WhatsApp update
      </button>
      <button type="button" onClick={onClear} aria-label="Clear selection" className="shrink-0 rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
        <img src={closeIcon} alt="" />
      </button>
    </div>
  )
}

export default BulkBar
