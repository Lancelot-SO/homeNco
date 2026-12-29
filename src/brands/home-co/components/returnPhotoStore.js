// Photos chosen on the return form stay in this tab's memory only: they are never uploaded or stored.
// Keyed by return id so the status page can show them until the page is reloaded.
const photos = new Map()

export const keepReturnPhotos = (returnId, list) => photos.set(returnId, list)
export const getReturnPhotos = (returnId) => photos.get(returnId)
