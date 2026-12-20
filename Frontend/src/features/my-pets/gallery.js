export function addPhotos(photos, current, urls, replace) {
  if (!urls.length) return { photos, current }
  if (replace && photos.length) return { photos: photos.map((url, i) => (i === current ? urls[0] : url)), current }
  return { photos: [...photos, ...urls], current: photos.length }
}

export function removePhoto(photos, current) {
  return { photos: photos.filter((_, i) => i !== current), current: Math.max(0, current - 1) }
}
