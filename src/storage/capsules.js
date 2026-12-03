import { getCapsuleStatus } from '../features/time-capsules/capsuleUtils.js'

const CAPSULES_KEY = 'bir-gun-hatirlarsin:capsules:v1'
export const capsulesStorageKey = CAPSULES_KEY

export function getCapsules() {
  try {
    const stored = window.localStorage.getItem(CAPSULES_KEY)
    const capsules = stored ? JSON.parse(stored) : []
    return Array.isArray(capsules) ? capsules : []
  } catch {
    return []
  }
}

export function saveCapsule(capsule) {
  const capsules = getCapsules()
  const nextCapsules = [capsule, ...capsules.filter((item) => item.id !== capsule.id)]
  window.localStorage.setItem(CAPSULES_KEY, JSON.stringify(nextCapsules))
  return nextCapsules
}

export function markCapsuleOpened(id, now = new Date()) {
  const capsules = getCapsules()
  const target = capsules.find((capsule) => capsule.id === id)
  if (!target) throw new Error('Zaman kapsülü bulunamadı.')
  if (getCapsuleStatus(target, now) === 'waiting') throw new Error('Bu kapsül henüz açılma tarihine ulaşmadı.')
  if (!target.openedAt) target.openedAt = now.toISOString()
  window.localStorage.setItem(CAPSULES_KEY, JSON.stringify(capsules))
  return { capsule: target, capsules }
}

export function replaceCapsules(capsules) {
  window.localStorage.setItem(CAPSULES_KEY, JSON.stringify(capsules))
  return capsules
}

export function clearCapsules() {
  window.localStorage.removeItem(CAPSULES_KEY)
}
