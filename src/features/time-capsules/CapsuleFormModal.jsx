import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, ImagePlus, Mail, Upload, X } from 'lucide-react'
import { addMonthsToDate, toLocalDateString } from './capsuleUtils.js'
import '../memories/MemoryFormModal.css'

const durations = [
  { label: '1 ay sonra', months: 1 },
  { label: '3 ay sonra', months: 3 },
  { label: '6 ay sonra', months: 6 },
  { label: '1 yıl sonra', months: 12 },
]
const categories = ['Kendime', 'Hayallerim', 'Hedeflerim', 'Geleceğe not', 'Diğer']

function CapsuleFormModal({ onClose, onSave }) {
  const today = useMemo(() => new Date(), [])
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [category, setCategory] = useState('')
  const [duration, setDuration] = useState('1')
  const [unlockAt, setUnlockAt] = useState(() => toLocalDateString(addMonthsToDate(today, 1)))
  const [photo, setPhoto] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl) }, [previewUrl])

  useEffect(() => {
    const onKeyDown = (event) => { if (event.key === 'Escape' && !saving) onClose() }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose, saving])

  function selectDuration(value) {
    setDuration(value)
    if (value !== 'custom') {
      setUnlockAt(toLocalDateString(addMonthsToDate(today, Number(value))))
    }
  }

  function submit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!title.trim()) nextErrors.title = 'Kapsülüne bir başlık yaz.'
    if (message.trim().length < 3) nextErrors.message = 'Gelecekteki kendine birkaç satır bırak.'
    if (!category) nextErrors.category = 'Bir kategori seç.'
    if (!unlockAt || unlockAt <= toLocalDateString()) nextErrors.unlockAt = 'Açılma tarihi bugünden sonra olmalı.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    setSaving(true)
    Promise.resolve(onSave({ title: title.trim(), message: message.trim(), category, unlockAt, photo }))
      .then(onClose)
      .catch((error) => setErrors((current) => ({ ...current, submit: error.message || 'Kapsül kaydedilemedi. Yeniden dene.' })))
      .finally(() => setSaving(false))
  }

  function selectPhoto(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) setErrors((current) => ({ ...current, photo: 'Lütfen bir fotoğraf dosyası seç.' }))
    else if (file.size > 10 * 1024 * 1024) setErrors((current) => ({ ...current, photo: 'Fotoğraf en fazla 10 MB olabilir.' }))
    else { setPreviewUrl(URL.createObjectURL(file)); setPhoto(file); setErrors((current) => ({ ...current, photo: '' })) }
    event.target.value = ''
  }

  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) onClose() }}><section className="memory-modal capsule-form-modal" role="dialog" aria-modal="true" aria-labelledby="capsule-form-title"><div className="modal-heading"><div><span className="modal-kicker">GELECEĞE KÜÇÜK BİR HEDİYE</span><h2 id="capsule-form-title">Zaman kapsülü oluştur <span>✉</span></h2><p>Bugünkü düşüncelerini gelecekteki kendine bırak.</p></div><button className="modal-close" type="button" onClick={onClose} disabled={saving} aria-label="Pencereyi kapat"><X size={20}/></button></div>
    <form onSubmit={submit} noValidate>
      <label className="form-field">Kapsül başlığı <span className="required-mark">*</span><input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={80} placeholder="Örn. Bir yıl sonraki kendime" aria-invalid={Boolean(errors.title)}/>{errors.title && <small className="field-error">{errors.title}</small>}</label>
      <label className="form-field">Gelecekteki kendime mesaj <span className="required-mark">*</span><textarea value={message} onChange={(event) => setMessage(event.target.value)} rows={5} maxLength={2000} placeholder="Bugün neler hissediyorsun? Gelecekte kendine ne hatırlatmak istersin?" aria-invalid={Boolean(errors.message)}/><span className="capsule-character-count">{message.length}/2000</span>{errors.message && <small className="field-error">{errors.message}</small>}</label>
      <div className="capsule-form-row"><div className="form-field"><span>Oluşturulma tarihi</span><span className="capsule-created-date"><CalendarDays size={15}/>{new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}</span></div><label className="form-field">Kategori <span className="required-mark">*</span><select value={category} onChange={(event) => setCategory(event.target.value)} aria-invalid={Boolean(errors.category)}><option value="">Kategori seç</option>{categories.map((item) => <option key={item}>{item}</option>)}</select>{errors.category && <small className="field-error">{errors.category}</small>}</label></div>
      <div className="form-field"><span>Açılma zamanı <span className="required-mark">*</span></span><div className="capsule-duration-grid">{durations.map((item) => <button type="button" key={item.months} className={`duration-choice ${duration === String(item.months) ? 'selected' : ''}`} onClick={() => selectDuration(String(item.months))}>{item.label}</button>)}<button type="button" className={`duration-choice ${duration === 'custom' ? 'selected' : ''}`} onClick={() => selectDuration('custom')}>Özel tarih</button></div><label className="capsule-date-input"><CalendarDays size={15}/><input type="date" value={unlockAt} min={toLocalDateString(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1))} onChange={(event) => { setUnlockAt(event.target.value); setDuration('custom'); setErrors((current) => ({ ...current, unlockAt: '' })) }}/></label>{errors.unlockAt && <small className="field-error">{errors.unlockAt}</small>}</div>
      <div className="form-field capsule-photo-field"><span>Fotoğraf <span className="optional-label">İsteğe bağlı</span></span><label className={`photo-dropzone capsule-photo-dropzone ${previewUrl ? 'has-preview' : ''}`}>{previewUrl ? <><img src={previewUrl} alt="Kapsül fotoğrafı önizlemesi"/><span className="photo-overlay"><ImagePlus size={16}/> Fotoğrafı değiştir</span></> : <><span className="upload-icon"><Upload size={17}/></span><strong>Bir fotoğraf ekle</strong><small>JPG, PNG veya WEBP · En fazla 10 MB</small></>}<input type="file" accept="image/*" onChange={selectPhoto} aria-label="Kapsül fotoğrafı seç"/></label>{errors.photo && <small className="field-error">{errors.photo}</small>}</div>
      {errors.submit && <p className="form-save-error" role="alert">{errors.submit}</p>}
      <div className="modal-actions"><button type="button" className="cancel-button" onClick={onClose} disabled={saving}>Vazgeç</button><button className="primary-button" type="submit" disabled={saving}><Mail size={16}/>{saving ? 'Saklanıyor…' : 'Kapsülü sakla'}</button></div>
    </form>
  </section></div>
}

export default CapsuleFormModal
