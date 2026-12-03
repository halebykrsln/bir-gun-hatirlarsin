import test from 'node:test'
import assert from 'node:assert/strict'
import { getCapsuleDaysRemaining, getCapsuleStatus, toLocalDateString } from '../src/features/time-capsules/capsuleUtils.js'
import { getCapsules, markCapsuleOpened, saveCapsule } from '../src/storage/capsules.js'

function createMemoryStorage() {
  const values = new Map()
  return {
    getItem(key) { return values.get(key) ?? null },
    setItem(key, value) { values.set(key, String(value)) },
  }
}

function capsule(unlockAt) {
  return {
    id: 'capsule-test-1',
    title: 'Gelecekteki ben',
    message: 'Bugün kendinle gurur duy.',
    createdAt: '2026-12-03T12:00:00.000Z',
    unlockAt,
    category: 'Kendime',
    imageId: null,
    openedAt: null,
  }
}

test('kapsül oluşturulur ve tekrar yüklendiğinde LocalStorage kaydı korunur', () => {
  globalThis.window = { localStorage: createMemoryStorage() }
  const created = capsule('2027-01-03')
  saveCapsule(created)
  assert.deepEqual(getCapsules(), [created])
  assert.equal(getCapsules()[0].message, created.message)
})

test('açılma tarihi gelmeyen kapsül açılamaz', () => {
  globalThis.window = { localStorage: createMemoryStorage() }
  const waiting = capsule('2027-01-03')
  saveCapsule(waiting)
  assert.equal(getCapsuleStatus(waiting, new Date(2026, 11, 3, 12)), 'waiting')
  assert.throws(() => markCapsuleOpened(waiting.id, new Date(2027, 0, 2, 12)), /henüz açılma tarihine ulaşmadı/)
  assert.equal(getCapsules()[0].openedAt, null)
})

test('açılma tarihi gelen kapsül açılır ve durumu kalıcılaşır', () => {
  globalThis.window = { localStorage: createMemoryStorage() }
  const ready = capsule('2027-01-03')
  saveCapsule(ready)
  const openedAt = new Date(2027, 0, 3, 12)
  assert.equal(getCapsuleStatus(ready, openedAt), 'ready')
  const result = markCapsuleOpened(ready.id, openedAt)
  assert.equal(getCapsuleStatus(result.capsule, openedAt), 'opened')
  assert.equal(getCapsules()[0].openedAt, openedAt.toISOString())
})

test('açılma günü yerel takvim gününe göre değerlendirilir', () => {
  const localNoon = new Date(2027, 0, 3, 12)
  assert.equal(toLocalDateString(localNoon), '2027-01-03')
  assert.equal(getCapsuleStatus(capsule('2027-01-03'), localNoon), 'ready')
})

test('geri sayım bir gün kala 1 gösterir, aynı gün ve geçmiş tarihte negatif olmaz', () => {
  const dayBefore = new Date(2027, 0, 2, 23, 59)
  const unlockDay = new Date(2027, 0, 3, 0, 1)
  assert.equal(getCapsuleDaysRemaining('2027-01-03', dayBefore), 1)
  assert.equal(getCapsuleDaysRemaining('2027-01-03', unlockDay), 0)
  assert.equal(getCapsuleDaysRemaining('2027-01-02', unlockDay), 0)
})
