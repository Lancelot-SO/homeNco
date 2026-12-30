import { useEffect, useRef } from 'react'

// For menus, drawers and panels: closes on Escape, keeps the page behind from scrolling when `lockScroll`,
// and hands the focus back to whatever opened it.
export function useDismiss(onClose, { lockScroll = false } = {}) {
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  })

  useEffect(() => {
    const opener = document.activeElement
    const keyDown = (event) => {
      if (event.key === 'Escape') close.current()
    }
    document.addEventListener('keydown', keyDown)
    const { overflow, paddingRight } = document.body.style
    if (lockScroll) {
      // Padding stands in for the scrollbar so the page does not shift sideways while locked.
      const scrollbar = window.innerWidth - document.documentElement.clientWidth
      document.body.style.overflow = 'hidden'
      if (scrollbar > 0) document.body.style.paddingRight = scrollbar + 'px'
    }
    return () => {
      document.removeEventListener('keydown', keyDown)
      if (lockScroll) {
        document.body.style.overflow = overflow
        document.body.style.paddingRight = paddingRight
      }
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [lockScroll])
}
