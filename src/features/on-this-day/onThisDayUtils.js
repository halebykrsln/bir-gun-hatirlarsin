export function toLocalDateValue(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function isDateValue(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

export function getMemoriesForCalendarDay(memories, selectedDate) {
  if (!isDateValue(selectedDate)) return []
  const monthAndDay = selectedDate.slice(5)
  return memories
    .filter((memory) => isDateValue(memory.date) && memory.date.slice(5) === monthAndDay)
    .sort((a, b) => b.date.slice(0, 4).localeCompare(a.date.slice(0, 4))
      || (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))
}

export function groupMemoriesByYear(memories) {
  const groups = new Map()
  for (const memory of memories) {
    const year = memory.date.slice(0, 4)
    if (!groups.has(year)) groups.set(year, [])
    groups.get(year).push(memory)
  }
  return [...groups.entries()]
    .sort(([yearA], [yearB]) => yearB.localeCompare(yearA))
    .map(([year, groupedMemories]) => ({ year, memories: groupedMemories }))
}
