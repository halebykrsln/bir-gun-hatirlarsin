export function getMemoryPhotoIds(memory) {
  if (Array.isArray(memory.photoIds)) return memory.photoIds
  return memory.imageId ? [memory.imageId] : []
}

export function formatMemoryDate(date) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}
