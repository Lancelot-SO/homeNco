import { useEffect, useSyncExternalStore } from 'react'
import { Outlet } from 'react-router'
import { deliverySettingsVersion, refreshDeliverySettings, subscribeDeliverySettings } from '../data/deliverySettings'
import { pageTextVersion, refreshPageText, subscribePageText } from '../data/pageText'

// Reads the shop's delivery fees and the wording of its written pages when the shop opens. If they differ from
// what is already on screen, the pages are drawn again with the new ones (the `key`), which happens at most
// once each, right after loading.
function DeliverySettingsSync() {
  const fees = useSyncExternalStore(subscribeDeliverySettings, deliverySettingsVersion)
  const wording = useSyncExternalStore(subscribePageText, pageTextVersion)
  useEffect(() => {
    refreshDeliverySettings()
    refreshPageText()
  }, [])
  return <Outlet key={`${fees}-${wording}`} />
}

export default DeliverySettingsSync
