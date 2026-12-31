import { useEffect, useSyncExternalStore } from 'react'
import { Outlet } from 'react-router'
import { deliverySettingsVersion, refreshDeliverySettings, subscribeDeliverySettings } from '../data/deliverySettings'

// Reads the shop's delivery fees when the shop opens. If they differ from the ones already on screen, the
// pages are drawn again with the new fees (the `key`), which happens at most once, right after loading.
function DeliverySettingsSync() {
  const version = useSyncExternalStore(subscribeDeliverySettings, deliverySettingsVersion)
  useEffect(() => {
    refreshDeliverySettings()
  }, [])
  return <Outlet key={version} />
}

export default DeliverySettingsSync
