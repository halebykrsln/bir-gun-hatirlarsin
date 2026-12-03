const MEMORIES_KEY = 'bir-gun-hatirlarsin:memories:v1'
export const memoriesStorageKey = MEMORIES_KEY

export function getSavedMemories() {
  try {
    const stored = window.localStorage.getItem(MEMORIES_KEY)
    const memories = stored ? JSON.parse(stored) : []
    return Array.isArray(memories) ? memories : []
  } catch {
    return []
  }
}

export function saveMemory(memory) {
  const memories = getSavedMemories()
  const nextMemories = [memory, ...memories.filter((item) => item.id !== memory.id)]
  window.localStorage.setItem(MEMORIES_KEY, JSON.stringify(nextMemories))
  return nextMemories
}

export function deleteMemory(id) {
  const memories = getSavedMemories()
  const removed = memories.find((memory) => memory.id === id)
  const nextMemories = memories.filter((memory) => memory.id !== id)
  window.localStorage.setItem(MEMORIES_KEY, JSON.stringify(nextMemories))
  return { memories: nextMemories, removed }
}

export function replaceSavedMemories(memories) {
  window.localStorage.setItem(MEMORIES_KEY, JSON.stringify(memories))
  return memories
}

export function clearSavedMemories() {
  window.localStorage.removeItem(MEMORIES_KEY)
}
