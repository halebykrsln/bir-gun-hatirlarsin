import { useEffect, useRef, useState } from 'react'
import { CalendarDays, ImagePlus, Upload, X } from 'lucide-react'
import MemoryPhoto from './MemoryPhoto.jsx'
import { getMemoryPhotoIds } from './memoryUtils.js'
import './MemoryFormModal.css'
import './MemoryPhotos.css'

function MemoryFormModal({ initialMemory, onClose, onSave, categories }) {
  const [form, setForm] = useState(() => initialMemory
    ? { title: initialMemory.title, description: initialMemory.description ?? '', date: initialMemory.date, category: initialMemory.category }
    : { title: '', description: '', date: new Date().toISOString().slice(0, 10), category: '' })
  const [retainedPhotoIds, setRetainedPhotoIds] = useState(() => getMemoryPhotoIds(initialMemory ?? {}))
  const [photoFiles, setPhotoFiles] = useState([])
  const [previewUrls, setPreviewUrls] = useState([])
  const previewUrlSet = useRef(new Set())
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  useEffect(() => () => previewUrlSet.current.forEach((url) => URL.revokeObjectURL(url)), [])

  useEffect(() => {
    const onKeyDown = (event) => { if (event.key === 'Escape' && !saving) onClose() }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose, saving])

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  function selectPhotos(event) {
    const files = [...(event.target.files ?? [])]
    const validFiles = files.filter((file) => file.type.startsWith('image/') && file.size <= 10 * 1024 * 1024)
    if (validFiles.length !== files.length) {
      setErrors((current) => ({ ...current, photo: 'Yalnızca görsel dosyaları seç; her fotoğraf en fazla 10 MB olabilir.' }))
    } else {
      setErrors((current) => ({ ...current, photo: '' }))
    }
    setPhotoFiles((current) => [...current, ...validFiles])
    const urls = validFiles.map((file) => URL.createObjectURL(file))
    urls.forEach((url) => previewUrlSet.current.add(url))
    setPreviewUrls((current) => [...current, ...urls])
    event.target.value = ''
  }

  async function submit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!form.title.trim()) nextErrors.title = 'Anına bir başlık yaz.'
    if (!form.date) nextErrors.date = 'Anının tarihini seç.'
    if (!form.category) nextErrors.category = 'Bir kategori seç.'
    setErrors((current) => ({ ...current, ...nextErrors }))
    setSaveError('')
    if (Object.keys(nextErrors).length) return

    setSaving(true)
    try {
      await onSave({ ...form, title: form.title.trim(), description: form.description.trim(), photoFiles, retainedPhotoIds })
      onClose()
    } catch (error) {
      setSaveError(error.message || 'Anı kaydedilemedi. Yeniden deneyebilirsin.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) onClose() }}>
      <section className="memory-modal" role="dialog" aria-modal="true" aria-labelledby="memory-modal-title">
        <div className="modal-heading"><div><span className="modal-kicker">GÜZEL BİR ANI BİRİKTİR</span><h2 id="memory-modal-title">{initialMemory ? 'Anını düzenle' : 'Yeni anı ekle'} <span>✦</span></h2><p>Bu günü gelecekte yeniden hatırlamak için sakla.</p></div><button className="modal-close" type="button" onClick={onClose} disabled={saving} aria-label="Pencereyi kapat"><X size={20}/></button></div>
        <form onSubmit={submit} noValidate>
          <label className="form-field">Anının başlığı <span className="required-mark">*</span><input name="title" value={form.title} onChange={updateField} placeholder="Örn. Sahilde güzel bir gün" maxLength={80} aria-invalid={Boolean(errors.title)} />{errors.title && <small className="field-error">{errors.title}</small>}</label>
          <label className="form-field">Açıklama <span className="optional-label">İsteğe bağlı</span><textarea name="description" value={form.description} onChange={updateField} placeholder="Bu anı özel yapan neydi?" rows={3} maxLength={600}/><span className="character-count">{form.description.length}/600</span></label>
          <div className="form-two-columns">
            <label className="form-field">Tarih <span className="required-mark">*</span><span className="input-with-icon"><CalendarDays size={16}/><input name="date" type="date" value={form.date} onChange={updateField} aria-invalid={Boolean(errors.date)} /></span>{errors.date && <small className="field-error">{errors.date}</small>}</label>
            <label className="form-field">Kategori <span className="required-mark">*</span><select name="category" value={form.category} onChange={updateField} aria-invalid={Boolean(errors.category)}><option value="">Kategori seç</option>{categories.map((category) => <option key={category} value={category}>{category}</option>)}</select>{errors.category && <small className="field-error">{errors.category}</small>}</label>
          </div>
          <div className="form-field photo-field"><span>Fotoğraflar <span className="optional-label">İsteğe bağlı · Her biri en fazla 10 MB</span></span>
            {(retainedPhotoIds.length > 0 || photoFiles.length > 0) && <div className="photo-preview-grid">
              {retainedPhotoIds.map((id) => <div className="photo-preview-item" key={id}><MemoryPhoto imageId={id} alt="Anı fotoğrafı"/><button type="button" aria-label="Fotoğrafı kaldır" onClick={() => setRetainedPhotoIds((current) => current.filter((photoId) => photoId !== id))}><X size={14}/></button></div>)}
              {photoFiles.map((file, index) => <div className="photo-preview-item" key={`${file.name}-${index}`}><img src={previewUrls[index]} alt={`Yeni fotoğraf ${index + 1}`}/><button type="button" aria-label="Yeni fotoğrafı kaldır" onClick={() => { const url = previewUrls[index]; if (url) { URL.revokeObjectURL(url); previewUrlSet.current.delete(url) } setPhotoFiles((current) => current.filter((_, fileIndex) => fileIndex !== index)); setPreviewUrls((current) => current.filter((_, urlIndex) => urlIndex !== index)) }}><X size={14}/></button></div>)}
            </div>}
            <label className="photo-dropzone photo-add-zone"><span className="upload-icon"><Upload size={18}/></span><strong><ImagePlus size={15}/> Fotoğraf ekle</strong><small>Birden fazla fotoğraf seçebilirsin · JPG, PNG veya WEBP</small><input type="file" accept="image/*" multiple onChange={selectPhotos} aria-label="Bir veya daha fazla fotoğraf seç" /></label>
            {errors.photo && <small className="field-error">{errors.photo}</small>}
          </div>
          {saveError && <p className="form-save-error" role="alert">{saveError}</p>}
          <div className="modal-actions"><button type="button" className="cancel-button" onClick={onClose} disabled={saving}>Vazgeç</button><button type="submit" className="primary-button" disabled={saving}>{saving ? 'Kaydediliyor…' : initialMemory ? 'Değişiklikleri kaydet' : 'Anıyı kaydet'}</button></div>
        </form>
      </section>
    </div>
  )
}

export default MemoryFormModal
