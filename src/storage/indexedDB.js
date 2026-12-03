const DB_NAME = 'bir-gun-hatirlarsin-media'
const DB_VERSION = 1
const STORE_NAME = 'photos'

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('Tarayıcınız fotoğraf saklamayı desteklemiyor.'))
      return
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Fotoğraf deposu açılamadı.'))
  })
}

export async function savePhoto(file) {
  const database = await openDatabase()
  const id = crypto.randomUUID()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).put({ id, blob: file, name: file.name, type: file.type })
    transaction.oncomplete = () => { database.close(); resolve(id) }
    transaction.onerror = () => { database.close(); reject(transaction.error ?? new Error('Fotoğraf kaydedilemedi.')) }
    transaction.onabort = () => { database.close(); reject(transaction.error ?? new Error('Fotoğraf kaydedilemedi.')) }
  })
}

export async function getPhoto(id) {
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    const request = database.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(id)
    request.onsuccess = () => { database.close(); resolve(request.result?.blob ?? null) }
    request.onerror = () => { database.close(); reject(request.error ?? new Error('Fotoğraf okunamadı.')) }
  })
}

export async function getAllPhotoRecords() {
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    const request = database.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).getAll()
    request.onsuccess = () => { database.close(); resolve(request.result ?? []) }
    request.onerror = () => { database.close(); reject(request.error ?? new Error('Fotoğraflar okunamadı.')) }
  })
}

export async function putPhotoRecord(record) {
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).put(record)
    transaction.oncomplete = () => { database.close(); resolve(record.id) }
    transaction.onerror = () => { database.close(); reject(transaction.error ?? new Error('Fotoğraf içe aktarılamadı.')) }
    transaction.onabort = () => { database.close(); reject(transaction.error ?? new Error('Fotoğraf içe aktarılamadı.')) }
  })
}

export async function clearAllPhotos() {
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).clear()
    transaction.oncomplete = () => { database.close(); resolve() }
    transaction.onerror = () => { database.close(); reject(transaction.error ?? new Error('Fotoğraflar silinemedi.')) }
    transaction.onabort = () => { database.close(); reject(transaction.error ?? new Error('Fotoğraflar silinemedi.')) }
  })
}

export async function deletePhotos(ids = []) {
  const photoIds = [...new Set(ids.filter(Boolean))]
  if (!photoIds.length) return
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    photoIds.forEach((id) => store.delete(id))
    transaction.oncomplete = () => { database.close(); resolve() }
    transaction.onerror = () => { database.close(); reject(transaction.error ?? new Error('Fotoğraflar silinemedi.')) }
    transaction.onabort = () => { database.close(); reject(transaction.error ?? new Error('Fotoğraflar silinemedi.')) }
  })
}
