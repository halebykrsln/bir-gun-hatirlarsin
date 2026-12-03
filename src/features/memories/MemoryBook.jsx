import { useMemo, useState } from 'react'
import { BookHeart, CalendarDays, ChevronLeft, ChevronRight, ImagePlus, Pencil, Plus, Search, SlidersHorizontal, Trash2, X } from 'lucide-react'
import MemoryPhoto from './MemoryPhoto.jsx'
import MemoryDetailModal from './MemoryDetailModal.jsx'
import { formatMemoryDate, getMemoryPhotoIds } from './memoryUtils.js'
import './MemoryBook.css'
import './MemoryBookExtras.css'

function MemoryCard({ memory, onEdit, onDelete, onOpen }) {
  const [photoIndex, setPhotoIndex] = useState(0)
  const photoIds = getMemoryPhotoIds(memory)
  const date = formatMemoryDate(memory.date)

  return <article className="book-memory-card" role="button" tabIndex={0} onClick={() => onOpen(memory)} onKeyDown={(event) => { if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); onOpen(memory) } }}>
    <div className="book-card-photo">
      {photoIds.length ? <MemoryPhoto imageId={photoIds[photoIndex]} alt={`${memory.title} fotoğrafı ${photoIndex + 1}`} /> : <div className="book-photo-empty"><ImagePlus size={28}/><span>Fotoğraf eklenmemiş</span></div>}
      {photoIds.length > 1 && <><button className="gallery-arrow gallery-prev" aria-label="Önceki fotoğraf" onClick={(event) => { event.stopPropagation(); setPhotoIndex((photoIndex - 1 + photoIds.length) % photoIds.length) }}><ChevronLeft size={18}/></button><button className="gallery-arrow gallery-next" aria-label="Sonraki fotoğraf" onClick={(event) => { event.stopPropagation(); setPhotoIndex((photoIndex + 1) % photoIds.length) }}><ChevronRight size={18}/></button><span className="gallery-count">{photoIndex + 1} / {photoIds.length}</span></>}
      <span className="book-category">{memory.category}</span>
    </div>
    <div className="book-card-content">
      <div className="book-card-date"><CalendarDays size={14}/>{date}</div>
      <h2>{memory.title}</h2>
      <p>{memory.description || 'Bu anı için henüz bir açıklama eklenmemiş.'}</p>
      <div className="book-card-actions"><span className="book-photo-count">{photoIds.length} fotoğraf</span><div><button className="book-action edit-action" onClick={(event) => { event.stopPropagation(); onEdit(memory) }}><Pencil size={14}/> Düzenle</button><button className="book-action delete-action" onClick={(event) => { event.stopPropagation(); onDelete(memory) }}><Trash2 size={14}/> Sil</button></div></div>
    </div>
  </article>
}

function MemoryBook({ memories, onCreate, onEdit, onDelete }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [selectedMemory, setSelectedMemory] = useState(null)
  const filteredMemories = useMemo(() => memories.filter((memory) => {
    const text = `${memory.title} ${memory.description ?? ''}`.toLocaleLowerCase('tr-TR')
    return text.includes(query.trim().toLocaleLowerCase('tr-TR'))
      && (!category || memory.category === category)
      && (!fromDate || memory.date >= fromDate)
      && (!toDate || memory.date <= toDate)
  }).sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt ?? '').localeCompare(a.createdAt ?? '')),
  [memories, query, category, fromDate, toDate])
  const hasFilters = Boolean(query || category || fromDate || toDate)

  function resetFilters() {
    setQuery('')
    setCategory('')
    setFromDate('')
    setToDate('')
  }

  function confirmDelete() {
    if (!deleteTarget) return
    onDelete(deleteTarget.id)
    setDeleteTarget(null)
  }

  return <main className="page-content memory-book-page">
    <section className="book-welcome"><div><div className="eyebrow"><BookHeart size={15}/> BİRİKTİRDİĞİN GÜZEL ANLAR</div><h1>Anı Defterim <span>♡</span></h1><p className="page-subtitle">Her kart, yeniden gülümseten küçük bir zaman yolculuğu.</p></div><div className="book-welcome-actions"><div className="book-count"><strong>{memories.length}</strong><span>anı biriktirdin</span></div><button className="primary-button" onClick={onCreate}><Plus size={17}/> Yeni anı</button></div></section>
    <section className="book-toolbar" aria-label="Anı filtreleri">
      <label className="book-search"><Search size={17}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Başlık veya açıklamada ara..."/><span className="sr-only">Anılarda ara</span></label>
      <div className="book-filters"><label className="book-category-filter"><SlidersHorizontal size={15}/><select aria-label="Kategoriye göre filtrele" value={category} onChange={(event) => setCategory(event.target.value)}><option value="">Tüm kategoriler</option>{['Günlük', 'Aile', 'Arkadaşlar', 'Seyahat', 'Kutlama', 'Diğer'].map((item) => <option key={item}>{item}</option>)}</select></label><label className="date-filter"><span>Başlangıç</span><input aria-label="Başlangıç tarihi" type="date" value={fromDate} max={toDate || undefined} onChange={(event) => setFromDate(event.target.value)}/></label><label className="date-filter"><span>Bitiş</span><input aria-label="Bitiş tarihi" type="date" value={toDate} min={fromDate || undefined} onChange={(event) => setToDate(event.target.value)}/></label></div>
    </section>
    {filteredMemories.length ? <><div className="book-results-line">{hasFilters ? `${filteredMemories.length} anı bulundu` : 'En yeni anıların en üstte'}</div><section className="book-memory-grid" aria-label="Anı kartları">{filteredMemories.map((memory) => <MemoryCard key={memory.id} memory={memory} onEdit={onEdit} onDelete={setDeleteTarget} onOpen={setSelectedMemory}/>)}</section></> : <section className="book-empty-state"><div className="empty-book-art"><span>✿</span><BookHeart size={34}/><i>✦</i></div><h2>{hasFilters ? 'Bu aramayla eşleşen anı yok' : 'Defterin ilk anını bekliyor'}</h2><p>{hasFilters ? 'Arama veya filtreleri değiştirip yeniden deneyebilirsin.' : 'Ana sayfadaki “Yeni anı ekle” düğmesiyle güzel bir günü saklamaya başlayabilirsin.'}</p>{hasFilters && <button className="secondary-button" onClick={resetFilters}>Filtreleri temizle <X size={15}/></button>}</section>}
    {selectedMemory && <MemoryDetailModal memory={selectedMemory} onClose={() => setSelectedMemory(null)}/>}
    {deleteTarget && <div className="confirm-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDeleteTarget(null) }}><section className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-memory-title"><div className="confirm-icon"><Trash2 size={20}/></div><h2 id="delete-memory-title">Bu anıyı silmek istiyor musun?</h2><p><strong>{deleteTarget.title}</strong> ve bu anıya eklenen fotoğraflar bu cihazdan silinecek.</p><div className="confirm-actions"><button className="cancel-button" onClick={() => setDeleteTarget(null)}>Vazgeç</button><button className="confirm-delete-button" onClick={confirmDelete}>Anıyı sil</button></div></section></div>}
  </main>
}

export default MemoryBook
