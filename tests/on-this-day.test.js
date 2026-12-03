import test from 'node:test'
import assert from 'node:assert/strict'
import { getMemoriesForCalendarDay, groupMemoriesByYear, toLocalDateValue } from '../src/features/on-this-day/onThisDayUtils.js'

const sampleMemories = [
  { id: 'older', title: 'Eski yıl anısı', date: '2022-12-03', description: 'Kış yürüyüşü', category: 'Aile' },
  { id: 'other-day', title: 'Başka gün', date: '2024-12-04', description: '', category: 'Günlük' },
  { id: 'newer', title: 'Yakın yıl anısı', date: '2025-12-03', description: 'Bir kutlama', category: 'Arkadaşlar' },
  { id: 'same-year', title: 'Aynı yıl ikinci anı', date: '2025-12-03', description: 'Akşam yemeği', category: 'Aile' },
]

test('aynı ay ve gündeki anıları yıllara göre yeni tarihten eskiye bulur', () => {
  const found = getMemoriesForCalendarDay(sampleMemories, '2026-12-03')
  assert.deepEqual(found.map((memory) => memory.id), ['newer', 'same-year', 'older'])
  assert.deepEqual(groupMemoriesByYear(found).map((group) => [group.year, group.memories.length]), [['2025', 2], ['2022', 1]])
})

test('seçilen tarih değişince karşılaştırma ay ve güne göre güncellenir', () => {
  const found = getMemoriesForCalendarDay(sampleMemories, '2024-12-04')
  assert.deepEqual(found.map((memory) => memory.id), ['other-day'])
})

test('eşleşme yoksa boş liste verir, geçersiz tarihleri yok sayar', () => {
  assert.deepEqual(getMemoriesForCalendarDay(sampleMemories, '2026-12-05'), [])
  assert.deepEqual(getMemoriesForCalendarDay([{ id: 'invalid', date: '2023-02-29' }], '2026-03-01'), [])
})

test('varsayılan tarih yerel JavaScript takvim gününü kullanır', () => {
  assert.equal(toLocalDateValue(new Date(2026, 11, 3, 23, 45)), '2026-12-03')
})
