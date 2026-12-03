import { useEffect, useMemo, useState } from 'react'
import { ArrowDownWideNarrow, ArrowUpWideNarrow, CalendarDays, Clock3, ImagePlus, Search, X } from 'lucide-react'
import MemoryPhoto from '../memories/MemoryPhoto.jsx'
import { formatMemoryDate, getMemoryPhotoIds } from '../memories/memoryUtils.js'
import './Timeline.css'

const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık']

function getDayLabel(date) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

function MemoryDetails({ memory, onClose, onZoom }) {
  const photoIds = getMemoryPhotoIds(memory)
  return <div className="timeline-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="timeline-details" role="dialog" aria-modal="true" aria-labelledby="timeline-detail-title"><header className="timeline-detail-header"><div><span className="timeline-detail-kicker">ANI DEFTERİNDEN</span><h2 id="timeline-detail-title">{memory.title}</h2></div><button className="timeline-close" aria-label="Detayları kapat" onClick={onClose}><X size={19}/></button></header><div className="timeline-detail-meta"><span><CalendarDays size={15}/>{formatMemoryDate(memory.date)}</span><span className="timeline-detail-category">{memory.category}</span></div>{memory.description && <p className="timeline-detail-description">{memory.description}</p>}{photoIds.length ? <div className="timeline-detail-photos">{photoIds.map((id, index) => <button key={id} className="timeline-detail-photo" onClick={() => onZoom(id, `${memory.title} · ${index + 1} / ${photoIds.length}`)} aria-label={`Fotoğrafı büyüt ${index + 1}`}><MemoryPhoto imageId={id} alt={`${memory.title} fotoğrafı ${index + 1}`}/><span>Büyüt</span></button>)}</div> : <div className="timeline-no-photo"><ImagePlus size={20}/> Bu anıya fotoğraf eklenmemiş.</div>}<div className="timeline-detail-footer">Bu anı günlüğüne {new Date(`${memory.date}T12:00:00`).toLocaleDateString('tr-TR')} tarihinde eklenmiş.</div></section></div>
}

function PhotoLightbox({ photoId, caption, onClose }) {
  return <div className="timeline-lightbox" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }} role="presentation"><button className="lightbox-close" onClick={onClose} aria-label="Fotoğrafı kapat"><X size={22}/></button><div className="lightbox-image-wrap"><MemoryPhoto imageId={photoId} alt={caption}/></div><span className="lightbox-caption">{caption}</span></div>
}

function Timeline({ memories }) {
  const [sortOrder, setSortOrder] = useState('newest')
  const [year, setYear] = useState('')
  const [month, setMonth] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [query, setQuery] = useState('')
  const [selectedMemory, setSelectedMemory] = useState(null)
  const [zoomedPhoto, setZoomedPhoto] = useState(null)
  useEffect(() => {
    function onKeyDown(event) {
      if (event.key !== 'Escape') return
      if (zoomedPhoto) setZoomedPhoto(null)
      else if (selectedMemory) setSelectedMemory(null)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [selectedMemory, zoomedPhoto])
  const years = useMemo(() => [...new Set(memories.map((memory) => memory.date.slice(0, 4)))].sort((a, b) => b.localeCompare(a)), [memories])
  const filtered = useMemo(() => memories.filter((memory) => {
    const text = `${memory.title} ${memory.description ?? ''}`.toLocaleLowerCase('tr-TR')
    return (!year || memory.date.startsWith(year))
      && (!month || memory.date.slice(5, 7) === month)
      && (!fromDate || memory.date >= fromDate)
      && (!toDate || memory.date <= toDate)
      && text.includes(query.trim().toLocaleLowerCase('tr-TR'))
  }).sort((a, b) => sortOrder === 'newest' ? b.date.localeCompare(a.date) || (b.createdAt ?? '').localeCompare(a.createdAt ?? '') : a.date.localeCompare(b.date) || (a.createdAt ?? '').localeCompare(b.createdAt ?? '')),
  [memories, year, month, fromDate, toDate, query, sortOrder])
  const groups = useMemo(() => filtered.reduce((result, memory) => {
    const last = result[result.length - 1]
    if (last?.date === memory.date) last.memories.push(memory)
    else result.push({ date: memory.date, memories: [memory] })
    return result
  }, []), [filtered])
  const hasFilters = Boolean(year || month || fromDate || toDate || query)

  function clearFilters() { setYear(''); setMonth(''); setFromDate(''); setToDate(''); setQuery('') }

  return <main className="page-content timeline-page">
    <section className="timeline-welcome"><div><div className="eyebrow"><Clock3 size={15}/> ANILARININ İZİNDE</div><h1>Zaman Çizelgesi <span>✧</span></h1><p className="page-subtitle">Güzel günlerin arasında yeniden dolaş.</p></div><div className="timeline-total"><strong>{memories.length}</strong><span>anı yolculuğu</span></div></section>
    <section className="timeline-controls" aria-label="Zaman çizelgesi filtreleri"><label className="timeline-search"><Search size={17}/><input aria-label="Anılarda ara" placeholder="Anı başlığı veya açıklaması..." value={query} onChange={(event) => setQuery(event.target.value)}/></label><div className="timeline-selects"><label><span>Yıl</span><select aria-label="Yıla göre filtrele" value={year} onChange={(event) => setYear(event.target.value)}><option value="">Tüm yıllar</option>{years.map((item) => <option key={item} value={item}>{item}</option>)}</select></label><label><span>Ay</span><select aria-label="Aya göre filtrele" value={month} onChange={(event) => setMonth(event.target.value)}><option value="">Tüm aylar</option>{months.map((item, index) => <option key={item} value={String(index + 1).padStart(2, '0')}>{item}</option>)}</select></label><label className="timeline-date-control"><span>Başlangıç</span><input aria-label="Başlangıç tarihi" type="date" value={fromDate} max={toDate || undefined} onChange={(event) => setFromDate(event.target.value)}/></label><label className="timeline-date-control"><span>Bitiş</span><input aria-label="Bitiş tarihi" type="date" value={toDate} min={fromDate || undefined} onChange={(event) => setToDate(event.target.value)}/></label></div><div className="timeline-sort" aria-label="Sıralama"><button className={sortOrder === 'newest' ? 'selected' : ''} onClick={() => setSortOrder('newest')}><ArrowDownWideNarrow size={15}/> En yeni</button><button className={sortOrder === 'oldest' ? 'selected' : ''} onClick={() => setSortOrder('oldest')}><ArrowUpWideNarrow size={15}/> En eski</button></div>{hasFilters && <button className="timeline-clear" onClick={clearFilters}>Filtreleri temizle <X size={14}/></button>}</section>
    {groups.length ? <section className="timeline-list" aria-label="Anı zaman çizelgesi">{groups.map((group) => <div className="timeline-date-group" key={group.date}><div className="timeline-date-marker"><span className="timeline-marker-dot"/><span>{getDayLabel(group.date)}</span><small>{group.memories.length} {group.memories.length === 1 ? 'anı' : 'anı'}</small></div><div className="timeline-group-items">{group.memories.map((memory) => {const photoIds = getMemoryPhotoIds(memory); return <button type="button" className="timeline-memory" key={memory.id} onClick={() => setSelectedMemory(memory)}><span className="timeline-card-accent"/><span className="timeline-memory-copy"><span className="timeline-memory-category">{memory.category}</span><strong>{memory.title}</strong><span className="timeline-memory-description">{memory.description || 'Bu anıya henüz bir açıklama eklenmemiş.'}</span><span className="timeline-memory-meta"><CalendarDays size={13}/>{formatMemoryDate(memory.date)}<i/> {photoIds.length} fotoğraf</span></span>{photoIds.length ? <span className="timeline-thumbnails">{photoIds.slice(0, 3).map((id) => <span className="timeline-thumb" key={id}><MemoryPhoto imageId={id} alt=""/></span>)}{photoIds.length > 3 && <span className="timeline-more-photos">+{photoIds.length - 3}</span>}</span> : <span className="timeline-no-thumb"><ImagePlus size={20}/></span>}</button>})}</div></div>)}</section> : <section className="timeline-empty"><div className="timeline-empty-icon"><Clock3 size={28}/><span>✦</span></div><h2>{hasFilters ? 'Bu tarihlerde anı bulunamadı' : 'Zaman çizelgen henüz boş'}</h2><p>{hasFilters ? 'Filtreleri değiştirip başka güzel günlere göz atabilirsin.' : 'Anı Defterim’e eklediğin anılar burada tarih sırasıyla görünecek.'}</p>{hasFilters && <button className="secondary-button" onClick={clearFilters}>Filtreleri temizle</button>}</section>}
    {selectedMemory && <MemoryDetails memory={selectedMemory} onClose={() => setSelectedMemory(null)} onZoom={(photoId, caption) => setZoomedPhoto({ photoId, caption })}/>}
    {zoomedPhoto && <PhotoLightbox photoId={zoomedPhoto.photoId} caption={zoomedPhoto.caption} onClose={() => setZoomedPhoto(null)}/>}
  </main>
}

export default Timeline
