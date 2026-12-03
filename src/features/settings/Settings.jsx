import { useRef, useState } from 'react'
import { Archive, Check, Download, ImagePlus, Moon, Plus, Sun, Trash2, Upload, UserRound, X } from 'lucide-react'
import MemoryPhoto from '../memories/MemoryPhoto.jsx'
import './Settings.css'

function ConfirmDialog({ onCancel, onConfirm }) {
  return <div className="settings-dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel() }}><section className="settings-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="delete-all-title"><button className="settings-dialog-close" onClick={onCancel} aria-label="Pencereyi kapat"><X size={18}/></button><span className="settings-danger-icon"><Trash2 size={22}/></span><h2 id="delete-all-title">Bütün veriler silinsin mi?</h2><p>Anıların, zaman kapsüllerin, profilin, ayarların ve IndexedDB’deki fotoğrafların kalıcı olarak silinecek.</p><div><button className="settings-secondary-button" onClick={onCancel}>Vazgeç</button><button className="settings-delete-button" onClick={onConfirm}>Evet, hepsini sil</button></div></section></div>
}

function Settings({ profile, theme, categories, memories, onSaveProfile, onThemeChange, onAddCategory, onDeleteCategory, onExport, onImport, onDeleteAll }) {
  const [name, setName] = useState(profile.displayName)
  const [photoFile, setPhotoFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [newCategory, setNewCategory] = useState('')
  const [categoryMessage, setCategoryMessage] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const photoInput = useRef(null)
  const backupInput = useRef(null)

  function choosePhoto(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) {
      setStatus('Profil fotoğrafı görsel olmalı ve 10 MB sınırını aşmamalı.')
      return
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPhotoFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  async function saveProfile(event) {
    event.preventDefault()
    if (!name.trim()) { setStatus('Kullanıcı adı boş bırakılamaz.'); return }
    setBusy(true)
    try {
      await onSaveProfile({ displayName: name.trim(), photoFile })
      if (previewUrl) URL.revokeObjectURL(previewUrl)
      setPreviewUrl('')
      setPhotoFile(null)
      setStatus('Profil bilgilerin kaydedildi.')
    } catch (error) { setStatus(error.message || 'Profil kaydedilemedi.') }
    finally { setBusy(false) }
  }

  function addCategory(event) {
    event.preventDefault()
    const result = onAddCategory(newCategory)
    setCategoryMessage(result.message)
    if (result.added) setNewCategory('')
  }

  async function exportBackup() {
    setBusy(true)
    setStatus('Yedeğin hazırlanıyor…')
    try { await onExport(); setStatus('JSON yedeği indirildi.') }
    catch (error) { setStatus(error.message || 'Yedek oluşturulamadı.') }
    finally { setBusy(false) }
  }

  async function importBackup(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setBusy(true)
    try { const result = await onImport(file); setStatus(result.message) }
    catch (error) { setStatus(error.message || 'Yedek içe aktarılamadı.') }
    finally { setBusy(false) }
  }

  return <main className="page-content settings-page">
    <section className="settings-welcome"><div><div className="eyebrow"><UserRound size={15}/> KİŞİSEL ALANIN</div><h1>Profil ve Ayarlar <span>✦</span></h1><p className="page-subtitle">Günlüğünü ve tercihlerini kendine göre düzenle.</p></div></section>
    <div className="settings-grid">
      <section className="settings-card profile-settings-card"><div className="settings-section-heading"><span className="settings-section-icon settings-lilac"><UserRound size={19}/></span><div><h2>Profilin</h2><p>Günlüğünde sana nasıl seslenelim?</p></div></div>
        <form onSubmit={saveProfile}><div className="settings-profile-editor"><button type="button" className="settings-avatar" onClick={() => photoInput.current?.click()} aria-label="Profil fotoğrafı seç">{previewUrl ? <img src={previewUrl} alt="Profil fotoğrafı önizlemesi"/> : profile.photoId ? <MemoryPhoto imageId={profile.photoId} alt="Profil fotoğrafı"/> : <span>{name.trim().charAt(0).toLocaleUpperCase('tr-TR') || 'E'}</span>}<i><ImagePlus size={14}/></i></button><div><strong>Profil fotoğrafı</strong><small>JPG, PNG veya WEBP · En fazla 10 MB</small><button type="button" className="settings-text-button" onClick={() => photoInput.current?.click()}>{profile.photoId || photoFile ? 'Fotoğrafı değiştir' : 'Fotoğraf ekle'}</button><input ref={photoInput} type="file" accept="image/*" onChange={choosePhoto} hidden/></div></div>
          <label className="settings-field">Kullanıcı adı<input value={name} maxLength={50} onChange={(event) => setName(event.target.value)} placeholder="Adın"/></label><button className="settings-primary-button" type="submit" disabled={busy}><Check size={16}/> Değişiklikleri kaydet</button></form>
      </section>
      <section className="settings-card"><div className="settings-section-heading"><span className="settings-section-icon settings-peach"><Sun size={19}/></span><div><h2>Görünüm</h2><p>Günlüğün için bir tema seç.</p></div></div><div className="settings-theme-options"><button className={theme === 'light' ? 'selected' : ''} onClick={() => onThemeChange('light')}><span className="theme-swatch light-swatch"><Sun size={18}/></span><span><strong>Açık tema</strong><small>Aydınlık ve ferah</small></span>{theme === 'light' && <Check size={17}/>}</button><button className={theme === 'dark' ? 'selected' : ''} onClick={() => onThemeChange('dark')}><span className="theme-swatch dark-swatch"><Moon size={17}/></span><span><strong>Koyu tema</strong><small>Yumuşak ve göz dostu</small></span>{theme === 'dark' && <Check size={17}/>}</button></div></section>
      <section className="settings-card categories-settings-card"><div className="settings-section-heading"><span className="settings-section-icon settings-mint"><Archive size={19}/></span><div><h2>Anı kategorileri</h2><p>{memories.length} anının kategorilerini buradan yönet.</p></div></div><form className="settings-add-category" onSubmit={addCategory}><input value={newCategory} maxLength={32} onChange={(event) => setNewCategory(event.target.value)} placeholder="Yeni kategori adı" aria-label="Yeni kategori adı"/><button type="submit" aria-label="Kategori ekle"><Plus size={17}/></button></form>{categoryMessage && <p className="settings-inline-message" role="status">{categoryMessage}</p>}<div className="settings-category-list">{categories.map((category) => {const usage = memories.filter((memory) => memory.category === category).length; return <div className="settings-category-row" key={category}><span><i/>{category}</span><small>{usage ? `${usage} anı` : 'Henüz kullanılmıyor'}</small><button type="button" onClick={() => { const result = onDeleteCategory(category); setCategoryMessage(result.message) }} aria-label={`${category} kategorisini sil`} title={usage ? 'Önce bu kategorideki anıları düzenle' : 'Kategoriyi sil'} disabled={usage > 0}><Trash2 size={15}/></button></div>})}</div><p className="settings-hint">Anılarda kullanılan kategoriler, kayıtların bütünlüğünü korumak için silinemez.</p></section>
      <section className="settings-card backup-settings-card"><div className="settings-section-heading"><span className="settings-section-icon settings-pink"><Archive size={19}/></span><div><h2>Verilerini yedekle</h2><p>Anılarını, kapsüllerini, profilini ve fotoğraflarını taşı.</p></div></div><div className="settings-backup-actions"><button className="settings-backup-button" onClick={exportBackup} disabled={busy}><Download size={17}/> JSON yedeği indir</button><button className="settings-backup-button secondary" onClick={() => backupInput.current?.click()} disabled={busy}><Upload size={17}/> JSON yedeği yükle</button><input ref={backupInput} type="file" accept="application/json,.json" onChange={importBackup} hidden/></div><p className="settings-hint">İçe aktarmada mevcut kayıtlar korunur; aynı kimliğe sahip kayıtlar ikinci kez eklenmez.</p></section>
      <section className="settings-card settings-danger-card"><div className="settings-section-heading"><span className="settings-section-icon settings-danger"><Trash2 size={19}/></span><div><h2>Tüm verileri sil</h2><p>Bu tarayıcıda saklanan günlüğünü ve fotoğraflarını temizle.</p></div></div><button className="settings-danger-button" onClick={() => setConfirmOpen(true)}><Trash2 size={16}/> Tüm verilerimi sil</button></section>
    </div>
    {status && <p className="settings-status" role="status">{status}</p>}
    {confirmOpen && <ConfirmDialog onCancel={() => setConfirmOpen(false)} onConfirm={async () => { setConfirmOpen(false); setBusy(true); try { await onDeleteAll(); setStatus('Tüm kişisel veriler bu tarayıcıdan silindi.') } catch (error) { setStatus(error.message || 'Veriler silinemedi.') } finally { setBusy(false) } }} />}
  </main>
}

export default Settings
