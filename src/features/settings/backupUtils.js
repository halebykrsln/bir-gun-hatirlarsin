export const BACKUP_FORMAT = 'bir-gun-hatirlarsin-backup'
export const BACKUP_VERSION = 1

function isCalendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

export function validateBackup(data) {
  if (!data || typeof data !== 'object' || data.format !== BACKUP_FORMAT || data.version !== BACKUP_VERSION) {
    return { valid: false, error: 'Bu dosya desteklenen Bir Gün Hatırlarsın yedeği değil.' }
  }
  if (!Array.isArray(data.memories) || !Array.isArray(data.capsules) || !Array.isArray(data.photos)) {
    return { valid: false, error: 'Yedek dosyasındaki anı, kapsül veya fotoğraf listesi geçersiz.' }
  }
  const memoriesValid = data.memories.every((item) => item && typeof item.id === 'string' && typeof item.title === 'string' && isCalendarDate(item.date)
    && (item.description === undefined || typeof item.description === 'string')
    && (item.category === undefined || typeof item.category === 'string')
    && (item.photoIds === undefined || (Array.isArray(item.photoIds) && item.photoIds.every((id) => typeof id === 'string')))
    && (item.imageId === undefined || item.imageId === null || typeof item.imageId === 'string'))
  const capsulesValid = data.capsules.every((item) => item && typeof item.id === 'string' && typeof item.title === 'string'
    && typeof item.message === 'string' && isCalendarDate(item.unlockAt)
    && (item.createdAt === undefined || !Number.isNaN(Date.parse(item.createdAt)))
    && (item.imageId === undefined || item.imageId === null || typeof item.imageId === 'string'))
  const photosValid = data.photos.every((item) => item && typeof item.id === 'string' && typeof item.dataBase64 === 'string'
    && /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(item.dataBase64)
    && typeof item.type === 'string')
  const profileValid = data.profile === undefined || (data.profile && typeof data.profile.displayName === 'string' && (data.profile.photoId == null || typeof data.profile.photoId === 'string'))
  const preferencesValid = (data.theme === undefined || ['light', 'dark'].includes(data.theme))
    && (data.categories === undefined || (Array.isArray(data.categories) && data.categories.every((item) => typeof item === 'string')))
  if (!memoriesValid || !capsulesValid || !photosValid || !profileValid || !preferencesValid) {
    return { valid: false, error: 'Yedek dosyasında doğrulamadan geçmeyen kayıtlar var.' }
  }
  return { valid: true, data }
}

export function mergeUniqueById(current, incoming) {
  const ids = new Set(current.map((item) => item.id))
  const seenIncoming = new Set()
  const additions = incoming.filter((item) => {
    if (ids.has(item.id) || seenIncoming.has(item.id)) return false
    seenIncoming.add(item.id)
    return true
  })
  return [...current, ...additions]
}

export function blobToBase64(blob) {
  return blob.arrayBuffer().then((buffer) => {
    const bytes = new Uint8Array(buffer)
    let binary = ''
    const chunkSize = 0x8000
    for (let index = 0; index < bytes.length; index += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize))
    }
    return btoa(binary)
  })
}

export function base64ToBlob(value, type) {
  const binary = atob(value)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index)
  return new Blob([bytes], { type })
}

export async function createBackupData({ memories, capsules, profile, theme, categories, photos }) {
  const serializedPhotos = await Promise.all(photos.map(async (photo) => ({
    id: photo.id,
    name: photo.name ?? 'photo',
    type: photo.type || photo.blob.type || 'application/octet-stream',
    dataBase64: await blobToBase64(photo.blob),
  })))
  return { format: BACKUP_FORMAT, version: BACKUP_VERSION, exportedAt: new Date().toISOString(), profile, theme, categories, memories, capsules, photos: serializedPhotos }
}
