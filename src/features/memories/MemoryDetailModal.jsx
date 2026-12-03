import { useEffect, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight, ImagePlus, X } from 'lucide-react'
import MemoryPhoto from './MemoryPhoto.jsx'
import { formatMemoryDate, getMemoryPhotoIds } from './memoryUtils.js'
import './MemoryDetailModal.css'

function MemoryDetailModal({ memory, onClose }) {
  const photoIds = getMemoryPhotoIds(memory)
  const [photoIndex, setPhotoIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const activePhotoId = photoIds[photoIndex]

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        if (lightboxOpen) setLightboxOpen(false)
        else onClose()
      }
      if (event.key === 'ArrowRight' && photoIds.length > 1) setPhotoIndex((current) => (current + 1) % photoIds.length)
      if (event.key === 'ArrowLeft' && photoIds.length > 1) setPhotoIndex((current) => (current - 1 + photoIds.length) % photoIds.length)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [lightboxOpen, onClose, photoIds.length])

  function movePhoto(direction) {
    setPhotoIndex((current) => (current + direction + photoIds.length) % photoIds.length)
  }

  return <div className="memory-detail-backdrop" onMouseDown={(event) => { if (!lightboxOpen && event.target === event.currentTarget) onClose() }}>
    <section className="memory-detail-modal" role="dialog" aria-modal="true" aria-labelledby="memory-detail-title">
      <header className="memory-detail-header"><div><span className="memory-detail-kicker">ANI DEFTERİNDEN</span><h2 id="memory-detail-title">{memory.title}</h2></div><button className="memory-detail-close" onClick={onClose} aria-label="Anı detayını kapat"><X size={20}/></button></header>
      <div className="memory-detail-meta"><span><CalendarDays size={15}/>{formatMemoryDate(memory.date)}</span><span>{memory.category}</span></div>
      <p className="memory-detail-description">{memory.description || 'Bu güzel ana ait bir açıklama eklenmemiş.'}</p>
      {photoIds.length ? <div className="memory-gallery">
        <div className="memory-gallery-stage">
          <button className="memory-gallery-main-photo" onClick={() => setLightboxOpen(true)} aria-label="Fotoğrafı büyük görüntüle"><MemoryPhoto imageId={activePhotoId} alt={`${memory.title} fotoğrafı ${photoIndex + 1}`}/><span className="memory-gallery-zoom-hint">Büyütmek için dokun</span></button>
          {photoIds.length > 1 && <><button className="memory-gallery-arrow prev" onClick={() => movePhoto(-1)} aria-label="Önceki fotoğraf"><ChevronLeft size={20}/></button><button className="memory-gallery-arrow next" onClick={() => movePhoto(1)} aria-label="Sonraki fotoğraf"><ChevronRight size={20}/></button><span className="memory-gallery-count">{photoIndex + 1} / {photoIds.length}</span></>}
        </div>
        {photoIds.length > 1 && <div className="memory-gallery-thumbnails" aria-label="Fotoğraf önizlemeleri">{photoIds.map((photoId, index) => <button type="button" key={`${photoId}-${index}`} className={index === photoIndex ? 'active' : ''} onClick={() => setPhotoIndex(index)} aria-label={`${index + 1}. fotoğrafı göster`} aria-current={index === photoIndex}><MemoryPhoto imageId={photoId} alt=""/></button>)}</div>}
      </div> : <div className="memory-detail-no-photos"><ImagePlus size={24}/><span>Bu anıya henüz fotoğraf eklenmemiş.</span></div>}
    </section>
    {lightboxOpen && activePhotoId && <div className="memory-detail-lightbox" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setLightboxOpen(false) }}><button onClick={() => setLightboxOpen(false)} aria-label="Büyük fotoğrafı kapat"><X size={22}/></button>{photoIds.length > 1 && <button className="lightbox-prev" onClick={() => movePhoto(-1)} aria-label="Önceki fotoğraf"><ChevronLeft size={25}/></button>}<div className="memory-detail-lightbox-image"><MemoryPhoto imageId={activePhotoId} alt={`${memory.title} fotoğrafı ${photoIndex + 1}`}/></div>{photoIds.length > 1 && <button className="lightbox-next" onClick={() => movePhoto(1)} aria-label="Sonraki fotoğraf"><ChevronRight size={25}/></button>}<span>{memory.title} · {photoIndex + 1} / {photoIds.length}</span></div>}
  </div>
}

export default MemoryDetailModal
