import test from 'node:test'
import assert from 'node:assert/strict'
import { clearCapsules, getCapsules, replaceCapsules } from '../src/storage/capsules.js'
import { clearSavedMemories, getSavedMemories, replaceSavedMemories } from '../src/storage/localStorage.js'
import { clearUserSettings, DEFAULT_PROFILE, getMemoryCategories, getProfile, getTheme, saveMemoryCategories, saveProfile, saveTheme, settingsStorageKeys } from '../src/storage/settings.js'
import { clearAllPhotos } from '../src/storage/indexedDB.js'
import { BACKUP_FORMAT, base64ToBlob, createBackupData, mergeUniqueById, validateBackup } from '../src/features/settings/backupUtils.js'

function memoryStorage() {
  const values = new Map()
  return {
    getItem(key) { return values.get(key) ?? null },
    setItem(key, value) { values.set(key, String(value)) },
    removeItem(key) { values.delete(key) },
    values,
  }
}

function setupLocalStorage() {
  const storage = memoryStorage()
  globalThis.window = { localStorage: storage }
  return storage
}

test('profil ve kullanıcı adı LocalStorage üzerinden yenileme sonrası okunur', () => {
  setupLocalStorage()
  saveProfile({ displayName: 'Deniz Arı', photoId: 'profile-photo' })
  assert.deepEqual(getProfile(), { displayName: 'Deniz Arı', photoId: 'profile-photo', onboardingComplete: true })
  assert.deepEqual(getProfile(), { displayName: 'Deniz Arı', photoId: 'profile-photo', onboardingComplete: true })
})

test('ilk ziyaret ad ister, kayıttan sonra yenileme ve aynı tarayıcı ziyareti istemez', () => {
  const firstBrowser = setupLocalStorage()
  assert.deepEqual(getProfile(), DEFAULT_PROFILE)
  saveProfile({ displayName: '  Deniz  ', photoId: null })
  assert.deepEqual(getProfile(), { displayName: 'Deniz', photoId: null, onboardingComplete: true })

  globalThis.window = { localStorage: memoryStorage() }
  assert.deepEqual(getProfile(), DEFAULT_PROFILE)
  assert.ok(firstBrowser.getItem(settingsStorageKeys.profile))
})

test('eski varsayılan Elif profili ad geçişini gösterirken fotoğraf kimliğini korur', () => {
  const storage = setupLocalStorage()
  storage.setItem(settingsStorageKeys.profile, JSON.stringify({ displayName: 'Elif Yılmaz', photoId: 'kept-photo' }))
  assert.deepEqual(getProfile(), { displayName: 'Elif Yılmaz', photoId: 'kept-photo', onboardingComplete: false })
  saveProfile({ displayName: 'Yeni ad', photoId: getProfile().photoId })
  assert.equal(getProfile().photoId, 'kept-photo')
  assert.equal(getProfile().onboardingComplete, true)
})

test('tema tercihi kalıcıdır ve kategori ekleme/silme listesi saklanır', () => {
  setupLocalStorage()
  saveTheme('dark')
  assert.equal(getTheme(), 'dark')
  saveMemoryCategories([...getMemoryCategories(), 'Mezuniyet'])
  assert.ok(getMemoryCategories().includes('Mezuniyet'))
})

test('JSON yedeği fotoğraf Blob verisini taşır ve geçerli biçimde doğrulanır', async () => {
  const image = new Blob(['photo bytes'], { type: 'image/jpeg' })
  const backup = await createBackupData({
    memories: [{ id: 'memory-1', title: 'Yaz günü', date: '2024-06-12' }],
    capsules: [{ id: 'capsule-1', title: 'Geleceğe not', message: 'Merhaba', unlockAt: '2027-01-01' }],
    profile: { displayName: 'Deniz', photoId: 'photo-1' }, theme: 'dark', categories: ['Aile'],
    photos: [{ id: 'photo-1', name: 'memory.jpg', type: 'image/jpeg', blob: image }],
  })
  assert.equal(backup.format, BACKUP_FORMAT)
  assert.equal(validateBackup(backup).valid, true)
  const decoded = base64ToBlob(backup.photos[0].dataBase64, backup.photos[0].type)
  assert.equal(await decoded.text(), 'photo bytes')
  assert.equal(decoded.type, 'image/jpeg')
})

test('JSON içe aktarma doğrulaması hatalı kayıtları reddeder, aynı kimlikleri ikinci kez eklemez', () => {
  const invalid = validateBackup({ format: BACKUP_FORMAT, version: 1, memories: [{ id: 'm', title: 'X', date: 'bozuk' }], capsules: [], photos: [] })
  assert.equal(invalid.valid, false)
  const merged = mergeUniqueById([{ id: 'existing', title: 'Önceden var' }], [
    { id: 'existing', title: 'Kopya' }, { id: 'new', title: 'Yeni' }, { id: 'new', title: 'Tekrar' },
  ])
  assert.deepEqual(merged.map((item) => item.id), ['existing', 'new'])
})

test('bütün verileri silme LocalStorage kayıtlarını temizler ve varsayılanları döndürür', () => {
  setupLocalStorage()
  saveProfile({ displayName: 'Ada' })
  saveTheme('dark')
  saveMemoryCategories(['Özel'])
  replaceSavedMemories([{ id: 'm-1', title: 'Anı', date: '2024-01-01' }])
  replaceCapsules([{ id: 'c-1', title: 'Kapsül', message: 'Not', unlockAt: '2027-01-01' }])
  clearSavedMemories()
  clearCapsules()
  clearUserSettings()
  assert.deepEqual(getSavedMemories(), [])
  assert.deepEqual(getCapsules(), [])
  assert.deepEqual(getProfile(), DEFAULT_PROFILE)
  assert.equal(getTheme(), 'light')
  assert.ok(!Object.values(settingsStorageKeys).some((key) => window.localStorage.getItem(key)))
})

test('IndexedDB fotoğraf temizleme bütün medya kayıtlarını boşaltır', async () => {
  const photos = new Map([['p-1', { id: 'p-1' }], ['p-2', { id: 'p-2' }]])
  const database = {
    objectStoreNames: { contains: () => true },
    close() {},
    transaction() {
      const transaction = {}
      transaction.objectStore = () => ({ clear: () => { photos.clear(); queueMicrotask(() => transaction.oncomplete?.()) } })
      return transaction
    },
  }
  globalThis.window.indexedDB = { open() {
    const request = {}
    queueMicrotask(() => { request.result = database; request.onsuccess?.() })
    return request
  } }
  await clearAllPhotos()
  assert.equal(photos.size, 0)
})
