import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, CalendarDays, ImagePlus, Sparkles, X } from 'lucide-react'
import MemoryPhoto from '../memories/MemoryPhoto.jsx'
import { formatMemoryDate, getMemoryPhotoIds } from '../memories/memoryUtils.js'
import { getMemoriesForCalendarDay, groupMemoriesByYear, toLocalDateValue } from './onThisDayUtils.js'
import './OnThisDay.css'

function PhotoLightbox({ photoId, caption, onClose }) {
  return <div className="otd-lightbox" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <button className="otd-lightbox-close" onClick={onClose} aria-label="Fotoğrafı kapat"><X size={22}/></button>
    <div className="otd-lightbox-image"><MemoryPhoto imageId={photoId} alt={caption}/></div>
    <span>{caption}</span>
  </div>
}

function MemoryDetail({ memory, onClose, onZoom }) {
  const photos = getMemoryPhotoIds(memory)
  return <div className="otd-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="otd-detail" role="dialog" aria-modal="true" aria-labelledby="otd-detail-title">
      <header><div><span className="otd-kicker">GEÇMİŞTEN BİR GÜN</span><h2 id="otd-detail-title">{memory.title}</h2></div><button className="otd-close" onClick={onClose} aria-label="Detayları kapat"><X size={19}/></button></header>
      <div className="otd-detail-meta"><span><CalendarDays size={15}/>{formatMemoryDate(memory.date)}</span><span>{memory.category}</span></div>
      <p className="otd-detail-description">{memory.description || 'Bu güzel ana ait bir açıklama eklenmemiş.'}</p>
      {photos.length ? <div className="otd-detail-photos">{photos.map((photoId, index) => <button key={photoId} onClick={() => onZoom(photoId, `${memory.title} · ${index + 1} / ${photos.length}`)} aria-label={`Fotoğrafı büyüt ${index + 1}`}><MemoryPhoto imageId={photoId} alt={`${memory.title} fotoğrafı ${index + 1}`}/><span>Büyüt</span></button>)}</div> : <div className="otd-no-photo"><ImagePlus size={19}/> Bu anıda fotoğraf yok.</div>}
    </section>
  </div>
}

function MemoryCard({ memory, compact = false, onSelect }) {
  const photos = getMemoryPhotoIds(memory)
  return <button type="button" className={`otd-memory-card${compact ? ' is-compact' : ''}`} onClick={() => onSelect(memory)}>
    <span className="otd-card-art">{photos.length ? <MemoryPhoto imageId={photos[0]} alt=""/> : <span aria-hidden="true">✿</span>}</span>
    <span className="otd-card-copy"><span className="otd-card-category">{memory.category}</span><strong>{memory.title}</strong><span className="otd-card-description">{memory.description || 'Bu güzel ana ait bir açıklama eklenmemiş.'}</span><span className="otd-card-date"><CalendarDays size={13}/>{formatMemoryDate(memory.date)}<i/>{photos.length} fotoğraf</span></span>
  </button>
}

function useMemoryOverlays() {
  const [selectedMemory, setSelectedMemory] = useState(null)
  const [zoomedPhoto, setZoomedPhoto] = useState(null)
  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key !== 'Escape') return
      if (zoomedPhoto) setZoomedPhoto(null)
      else setSelectedMemory(null)
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [zoomedPhoto])
  return { selectedMemory, setSelectedMemory, zoomedPhoto, setZoomedPhoto }
}

function MemoryOverlays({ state }) {
  return <>
    {state.selectedMemory && <MemoryDetail memory={state.selectedMemory} onClose={() => state.setSelectedMemory(null)} onZoom={(photoId, caption) => state.setZoomedPhoto({ photoId, caption })}/>}
    {state.zoomedPhoto && <PhotoLightbox {...state.zoomedPhoto} onClose={() => state.setZoomedPhoto(null)}/>}
  </>
}

export function OnThisDayHighlights({ memories, onOpenPage }) {
  const today = toLocalDateValue()
  const todayMemories = useMemo(() => getMemoriesForCalendarDay(memories, today), [memories, today])
  const overlayState = useMemoryOverlays()
  return <section className="otd-home-card" aria-labelledby="otd-home-title">
    <div className="otd-home-heading"><span className="otd-home-icon"><CalendarDays size={18}/></span><div><span className="otd-kicker">GEÇMİŞTEN BUGÜN</span><h3 id="otd-home-title">Bugün geçmişte</h3></div><button className="otd-home-link" onClick={onOpenPage}>Tümünü gör <ArrowRight size={15}/></button></div>
    {todayMemories.length ? <div className="otd-home-list">{todayMemories.slice(0, 2).map((memory) => <MemoryCard key={memory.id} memory={memory} compact onSelect={overlayState.setSelectedMemory}/>)}</div> : <div className="otd-home-empty"><Sparkles size={17}/><p>Bugünün tarihinde geçmişten bir anı henüz yok. Belki bugün yeni bir anı biriktirirsin.</p><button onClick={onOpenPage}>Takvimde başka bir güne bak <ArrowRight size={14}/></button></div>}
    <MemoryOverlays state={overlayState}/>
  </section>
}

function OnThisDay({ memories }) {
  const [selectedDate, setSelectedDate] = useState(toLocalDateValue)
  const matching = useMemo(() => getMemoriesForCalendarDay(memories, selectedDate), [memories, selectedDate])
  const groups = useMemo(() => groupMemoriesByYear(matching), [matching])
  const overlayState = useMemoryOverlays()
  const dateLabel = new Date(`${selectedDate}T12:00:00`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })

  return <main className="page-content on-this-day-page">
    <section className="otd-welcome"><div><div className="eyebrow"><Sparkles size={15}/> TAKVİMİNDE KÜÇÜK BİR YOLCULUK</div><h1>Geçmişten Bugün <span>✦</span></h1><p className="page-subtitle">{dateLabel} tarihinde, yıllar önce yaşadığın güzel anılara dön.</p></div><label className="otd-date-picker"><span>Bir tarih seç</span><input aria-label="Geçmiş anıları için tarih seç" type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)}/></label></section>
    {groups.length ? <section className="otd-year-list" aria-label={`${dateLabel} tarihindeki anılar`}>{groups.map((group) => <div className="otd-year-group" key={group.year}><div className="otd-year-marker"><span>{group.year}</span><small>{group.memories.length} anı</small></div><div className="otd-year-memories">{group.memories.map((memory) => <MemoryCard key={memory.id} memory={memory} onSelect={overlayState.setSelectedMemory}/>)}</div></div>)}</section> : <section className="otd-empty"><div className="otd-empty-art"><CalendarDays size={30}/><span>✿</span></div><h2>{dateLabel} için anı bulunamadı</h2><p>Takvimden başka bir gün seçip geçmişte o tarihte neler yaşadığını keşfedebilirsin.</p><label>Başka bir tarih seç<input type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)}/></label></section>}
    <MemoryOverlays state={overlayState}/>
  </main>
}

export default OnThisDay
