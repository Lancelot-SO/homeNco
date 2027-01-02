// The photos chosen on the return form, kept in this tab so the status page can show them straight away.
// They are also uploaded with the request (see orders/orderApi.js); after a reload the stored ones are shown.
const photos = new Map()

export const keepReturnPhotos = (returnId, list) => photos.set(returnId, list)
export const getReturnPhotos = (returnId) => photos.get(returnId)
