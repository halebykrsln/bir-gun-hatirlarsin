export function toLocalDateString(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getCapsuleStatus(capsule, now = new Date()) {
  if (capsule.openedAt) return 'opened'
  return capsule.unlockAt <= toLocalDateString(now) ? 'ready' : 'waiting'
}

export function getCapsuleDaysRemaining(unlockAt, now = new Date()) {
  const [targetYear, targetMonth, targetDay] = unlockAt.split('-').map(Number)
  const targetDayNumber = Date.UTC(targetYear, targetMonth - 1, targetDay)
  const todayDayNumber = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.max(0, Math.round((targetDayNumber - todayDayNumber) / 86400000))
}

export function addMonthsToDate(date, months) {
  const year = date.getFullYear()
  const month = date.getMonth() + months
  const day = date.getDate()
  const firstOfTargetMonth = new Date(year, month, 1)
  const finalDay = new Date(firstOfTargetMonth.getFullYear(), firstOfTargetMonth.getMonth() + 1, 0).getDate()
  firstOfTargetMonth.setDate(Math.min(day, finalDay))
  return firstOfTargetMonth
}
