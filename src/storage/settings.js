const PROFILE_KEY = 'bir-gun-hatirlarsin:profile:v1'
const THEME_KEY = 'bir-gun-hatirlarsin:theme:v1'
const CATEGORIES_KEY = 'bir-gun-hatirlarsin:memory-categories:v1'
export const DEFAULT_PROFILE = { displayName: 'Elif Yılmaz', photoId: null }
export const DEFAULT_MEMORY_CATEGORIES = ['Günlük', 'Aile', 'Arkadaşlar', 'Seyahat', 'Kutlama', 'Diğer']

function readJson(key, fallback) {
  try {
    const value = window.localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch { return fallback }
}

export function getProfile() {
  const profile = readJson(PROFILE_KEY, DEFAULT_PROFILE)
  return { ...DEFAULT_PROFILE, ...(profile && typeof profile === 'object' ? profile : {}) }
}
export function saveProfile(profile) {
  const normalized = { displayName: profile.displayName.trim() || DEFAULT_PROFILE.displayName, photoId: profile.photoId || null }
  window.localStorage.setItem(PROFILE_KEY, JSON.stringify(normalized))
  return normalized
}
export function getTheme() {
  return readJson(THEME_KEY, 'light') === 'dark' ? 'dark' : 'light'
}
export function saveTheme(theme) {
  const normalized = theme === 'dark' ? 'dark' : 'light'
  window.localStorage.setItem(THEME_KEY, JSON.stringify(normalized))
  return normalized
}
export function getMemoryCategories() {
  const categories = readJson(CATEGORIES_KEY, DEFAULT_MEMORY_CATEGORIES)
  return Array.isArray(categories) ? [...new Set(categories.filter((item) => typeof item === 'string' && item.trim()))] : [...DEFAULT_MEMORY_CATEGORIES]
}
export function saveMemoryCategories(categories) {
  const normalized = [...new Set(categories.map((item) => item.trim()).filter(Boolean))]
  window.localStorage.setItem(CATEGORIES_KEY, JSON.stringify(normalized))
  return normalized
}
export function clearUserSettings() {
  window.localStorage.removeItem(PROFILE_KEY)
  window.localStorage.removeItem(THEME_KEY)
  window.localStorage.removeItem(CATEGORIES_KEY)
}

export const settingsStorageKeys = { profile: PROFILE_KEY, theme: THEME_KEY, categories: CATEGORIES_KEY }
