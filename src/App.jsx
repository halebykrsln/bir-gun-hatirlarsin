import { useEffect, useState } from 'react'
import {
  Archive, ArrowRight, Bell, BookHeart, CalendarDays,
  Camera, ChevronDown, Clock3, Compass, Heart, Home, Menu,
  Mail, MoreHorizontal, Plus, Search, Settings2, Sparkles, X,
} from 'lucide-react'
import { navigation } from './app/navigation.js'
import Sidebar from './components/layout/Sidebar.jsx'
import MemoryFormModal from './features/memories/MemoryFormModal.jsx'
import MemoryDetailModal from './features/memories/MemoryDetailModal.jsx'
import MemoryPhoto from './features/memories/MemoryPhoto.jsx'
import MemoryBook from './features/memories/MemoryBook.jsx'
import Timeline from './features/timeline/Timeline.jsx'
import TimeCapsules from './features/time-capsules/TimeCapsules.jsx'
import OnThisDay, { OnThisDayHighlights } from './features/on-this-day/OnThisDay.jsx'
import Settings from './features/settings/Settings.jsx'
import Onboarding from './features/onboarding/Onboarding.jsx'
import { base64ToBlob, createBackupData, mergeUniqueById, validateBackup } from './features/settings/backupUtils.js'
import { getCapsuleStatus } from './features/time-capsules/capsuleUtils.js'
import { formatMemoryDate, getMemoryPhotoIds } from './features/memories/memoryUtils.js'
import { memories as sampleMemories } from './features/home/sampleMemories.js'
import { clearAllPhotos, deletePhotos, getAllPhotoRecords, putPhotoRecord, savePhoto } from './storage/indexedDB.js'
import { clearSavedMemories, deleteMemory, getSavedMemories, replaceSavedMemories, saveMemory } from './storage/localStorage.js'
import { clearCapsules, getCapsules, markCapsuleOpened, replaceCapsules, saveCapsule } from './storage/capsules.js'
import { clearUserSettings, DEFAULT_MEMORY_CATEGORIES, DEFAULT_PROFILE, getMemoryCategories, getProfile, getTheme, saveMemoryCategories, saveProfile as persistProfile, saveTheme } from './storage/settings.js'
import './App.css'

const iconMap = { Home, BookHeart, Clock3, Archive, CalendarDays, Settings2 }
const sampleMonths = { Oca: '01', Şub: '02', Mar: '03', Nis: '04', May: '05', Haz: '06', Tem: '07', Ağu: '08', Eyl: '09', Eki: '10', Kas: '11', Ara: '12' }

function toSampleMemoryDate(value) {
  const [day, month, year] = value.split(' ')
  return `${year}-${sampleMonths[month] ?? '01'}-${day.padStart(2, '0')}`
}

function App() {
  const [activePage, setActivePage] = useState('Ana Sayfa')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [memoryModalOpen, setMemoryModalOpen] = useState(false)
  const [editingMemory, setEditingMemory] = useState(null)
  const [selectedMemory, setSelectedMemory] = useState(null)
  const [savedMemories, setSavedMemories] = useState(getSavedMemories)
  const [capsules, setCapsules] = useState(getCapsules)
  const [profile, setProfile] = useState(getProfile)
  const [theme, setTheme] = useState(getTheme)
  const [categories, setCategories] = useState(getMemoryCategories)
  const activeNav = navigation.find((item) => item.label === activePage) ?? navigation[0]
  const PageIcon = iconMap[activeNav.icon]
  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  const allMemories = [
    ...savedMemories.map((memory) => ({
      ...memory,
      sourceMemory: memory,
      date: formatMemoryDate(memory.date),
      place: memory.category,
      photoIds: getMemoryPhotoIds(memory),
      photos: getMemoryPhotoIds(memory).length ? `${getMemoryPhotoIds(memory).length} fotoğraf` : 'Fotoğraf yok',
      emoji: ({ Aile: '🏡', Arkadaşlar: '💛', Seyahat: '🌿', Kutlama: '🎂', Günlük: '🌷', Diğer: '✨' })[memory.category] || '✨',
      theme: getMemoryPhotoIds(memory).length ? 'visual-photo' : 'visual-pink',
    })),
    ...sampleMemories.map((memory) => ({
      ...memory,
      sourceMemory: { id: `sample-${memory.id}`, title: memory.title, description: memory.description, date: toSampleMemoryDate(memory.date), category: 'Günlük', photoIds: [] },
      photos: 'Fotoğraf yok',
    })),
  ]
  const upcomingCapsules = capsules
    .filter((capsule) => getCapsuleStatus(capsule) === 'waiting')
    .sort((a, b) => a.unlockAt.localeCompare(b.unlockAt))
    .slice(0, 3)

  async function handleSaveMemory(values) {
    const previousPhotoIds = editingMemory ? getMemoryPhotoIds(editingMemory) : []
    const retainedPhotoIds = values.retainedPhotoIds ?? previousPhotoIds
    const newPhotoIds = await Promise.all((values.photoFiles ?? []).map((file) => savePhoto(file)))
    const photoIds = [...retainedPhotoIds, ...newPhotoIds]
    const nextMemory = {
      id: editingMemory?.id ?? crypto.randomUUID(),
      title: values.title,
      description: values.description,
      date: values.date,
      category: values.category,
      photoIds,
      createdAt: editingMemory?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setSavedMemories(saveMemory(nextMemory))
    const removedPhotoIds = previousPhotoIds.filter((id) => !retainedPhotoIds.includes(id))
    if (removedPhotoIds.length) deletePhotos(removedPhotoIds).catch(() => {})
  }

  function handleDeleteMemory(id) {
    const result = deleteMemory(id)
    setSavedMemories(result.memories)
    if (result.removed) deletePhotos(getMemoryPhotoIds(result.removed)).catch(() => {})
  }

  async function handleCreateCapsule(values) {
    const imageId = values.photo ? await savePhoto(values.photo) : null
    const nextCapsule = {
      id: crypto.randomUUID(),
      title: values.title,
      message: values.message,
      createdAt: new Date().toISOString(),
      unlockAt: values.unlockAt,
      category: values.category,
      imageId,
      openedAt: null,
    }
    setCapsules(saveCapsule(nextCapsule))
  }

  function handleMarkCapsuleOpened(id) {
    const result = markCapsuleOpened(id)
    setCapsules(result.capsules)
  }

  async function handleSaveProfile(values) {
    const photoId = values.photoFile ? await savePhoto(values.photoFile) : profile.photoId
    const nextProfile = persistProfile({ displayName: values.displayName, photoId })
    setProfile(nextProfile)
  }

  function handleThemeChange(nextTheme) {
    setTheme(saveTheme(nextTheme))
  }

  function handleAddCategory(value) {
    const category = value.trim()
    if (!category) return { added: false, message: 'Kategori adı boş bırakılamaz.' }
    if (categories.some((item) => item.toLocaleLowerCase('tr-TR') === category.toLocaleLowerCase('tr-TR'))) return { added: false, message: 'Bu kategori zaten listede.' }
    const next = saveMemoryCategories([...categories, category])
    setCategories(next)
    return { added: true, message: `${category} kategorisi eklendi.` }
  }

  function handleDeleteCategory(category) {
    const usage = savedMemories.filter((memory) => memory.category === category).length
    if (usage) return { deleted: false, message: `Bu kategori ${usage} anıda kullanılıyor. Anıların verisi korunması için önce bu anıları başka kategoriye taşı.` }
    if (categories.length <= 1) return { deleted: false, message: 'En az bir kategori kalmalı.' }
    const next = saveMemoryCategories(categories.filter((item) => item !== category))
    setCategories(next)
    return { deleted: true, message: `${category} kategorisi silindi.` }
  }

  async function handleExportBackup() {
    const photos = await getAllPhotoRecords()
    const backup = await createBackupData({ memories: savedMemories, capsules, profile, theme, categories, photos })
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `bir-gun-hatirlarsin-yedek-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  async function handleImportBackup(file) {
    let backup
    try { backup = JSON.parse(await file.text()) } catch { throw new Error('Dosya geçerli bir JSON değil.') }
    const validation = validateBackup(backup)
    if (!validation.valid) throw new Error(validation.error)
    const currentPhotos = await getAllPhotoRecords()
    const photoIds = new Set(currentPhotos.map((photo) => photo.id))
    let photosAdded = 0
    for (const photo of backup.photos) {
      if (photoIds.has(photo.id)) continue
      await putPhotoRecord({ id: photo.id, blob: base64ToBlob(photo.dataBase64, photo.type), name: photo.name, type: photo.type })
      photoIds.add(photo.id)
      photosAdded += 1
    }
    const mergedMemories = mergeUniqueById(savedMemories, backup.memories)
    const mergedCapsules = mergeUniqueById(capsules, backup.capsules)
    const memoriesAdded = mergedMemories.length - savedMemories.length
    const capsulesAdded = mergedCapsules.length - capsules.length
    replaceSavedMemories(mergedMemories)
    replaceCapsules(mergedCapsules)
    setSavedMemories(mergedMemories)
    setCapsules(mergedCapsules)
    if (backup.profile) setProfile(persistProfile(backup.profile))
    if (backup.theme) setTheme(saveTheme(backup.theme))
    if (backup.categories) setCategories(saveMemoryCategories(backup.categories))
    return { message: `Yedek yüklendi: ${memoriesAdded} anı, ${capsulesAdded} kapsül ve ${photosAdded} fotoğraf eklendi. Var olan kayıtlar korundu.` }
  }

  async function handleDeleteAllData() {
    await clearAllPhotos()
    clearSavedMemories()
    clearCapsules()
    clearUserSettings()
    setSavedMemories([])
    setCapsules([])
    setProfile(DEFAULT_PROFILE)
    setCategories([...DEFAULT_MEMORY_CATEGORIES])
    setTheme('light')
  }

  function handleOnboardingComplete(displayName) {
    const nextProfile = persistProfile({ displayName, photoId: profile.photoId })
    setProfile(nextProfile)
    setActivePage('Ana Sayfa')
  }

  if (!profile.onboardingComplete) {
    return <Onboarding onComplete={handleOnboardingComplete} />
  }

  return (
    <div className="app-shell">
      <Sidebar activePage={activePage} onNavigate={setActivePage} profile={profile} />
      {mobileMenuOpen && <button className="mobile-scrim" aria-label="Menüyü kapat" onClick={() => setMobileMenuOpen(false)} />}
      <div className="app-main">
        <header className="topbar">
          <button className="icon-button mobile-menu-button" aria-label="Menüyü aç" onClick={() => setMobileMenuOpen(true)}><Menu size={21} /></button>
          <div className="breadcrumbs"><span>Günlüğüm</span><span className="crumb-divider">/</span><strong>{activePage}</strong></div>
          <div className="topbar-actions">
            <button className={`icon-button search-trigger ${searchOpen ? 'is-active' : ''}`} aria-label="Arama" onClick={() => setSearchOpen(!searchOpen)}><Search size={19} /></button>
            <button className="icon-button notification-button" aria-label="Bildirimler"><Bell size={19} /><i /></button>
            <button className="profile-chip" onClick={() => setActivePage(navigation[5].label)}><span className="avatar avatar-small">{profile.photoId ? <MemoryPhoto imageId={profile.photoId} alt=""/> : profile.displayName.charAt(0).toLocaleUpperCase('tr-TR')}</span><span className="profile-name">{profile.displayName}</span><ChevronDown size={15} /></button>
          </div>
          {searchOpen && <div className="search-popover"><Search size={17} /><input autoFocus placeholder="Anılarında ara..." /><button aria-label="Aramayı kapat" onClick={() => setSearchOpen(false)}><X size={17} /></button></div>}
        </header>

        {activePage === 'Ana Sayfa' ? <main className="page-content">
          <section className="welcome-row">
            <div><div className="eyebrow"><Sparkles size={15} /> {new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' })}</div><h1>Merhaba {profile.displayName.split(' ')[0]} <span className="wave">☀️</span></h1><p className="page-subtitle">Bugün de hatırlamaya değer bir gün olsun.</p></div>
            <button className="primary-button" onClick={() => setMemoryModalOpen(true)}><Plus size={18} /> Yeni anı ekle</button>
          </section>

          <section className="hero-card">
            <div className="hero-copy"><span className="hero-kicker"><Heart size={14} fill="currentColor" /> KÜÇÜK BİR HATIRLATMA</span><h2>Her güzel an,<br />bir gün hatırlanmak için yaşanır.</h2><p>Bugün kendine, saklamaya değer bir an armağan et.</p><button className="hero-link" onClick={() => setActivePage('Anı Defterim')}>Anı defterine göz at <ArrowRight size={16} /></button></div>
            <div className="hero-art" aria-hidden="true"><div className="sun-orb"/><div className="art-cloud cloud-one"/><div className="art-cloud cloud-two"/><div className="hill hill-back"/><div className="hill hill-front"/><div className="flower flower-one">✿</div><div className="flower flower-two">✿</div><div className="polaroid"><span>iyi ki bugün</span><Heart size={18} fill="currentColor" /></div></div>
            <span className="hero-sparkle sparkle-a">✦</span><span className="hero-sparkle sparkle-b">✧</span>
          </section>

          <section className="stats-grid" aria-label="Günlük özeti">
            <div className="stat-card stat-lilac"><div className="stat-icon"><BookHeart size={19}/></div><div><span className="stat-label">Toplam anı</span><strong>24</strong><span className="stat-note">Güzel bir koleksiyon!</span></div><span className="stat-decoration">✳</span></div>
            <div className="stat-card stat-peach"><div className="stat-icon"><CalendarDays size={19}/></div><div><span className="stat-label">Bu ay</span><strong>6</strong><span className="stat-note">Yeni anı biriktirdin</span></div><span className="stat-decoration">✿</span></div>
            <div className="stat-card stat-mint"><div className="stat-icon"><Archive size={19}/></div><div><span className="stat-label">Zaman kapsülü</span><strong>{capsules.length}</strong><span className="stat-note">Kayıtlı kapsül sayısı</span></div><span className="stat-decoration">✧</span></div>
          </section>

          <section className="upcoming-capsules-home"><div className="upcoming-home-heading"><div><Mail size={16}/><h2>Gelecekteki mektupların</h2></div><button onClick={() => setActivePage('Zaman Kapsülleri')}>Tüm kapsüller <ArrowRight size={13}/></button></div>{upcomingCapsules.length ? <div className="upcoming-home-list">{upcomingCapsules.map((capsule) => <div className="upcoming-home-item" key={capsule.id}><span className="upcoming-home-envelope"><Mail size={15}/></span><span><strong>{capsule.title}</strong><small>{formatMemoryDate(capsule.unlockAt)} · {capsule.category}</small></span></div>)}</div> : <p className="upcoming-home-empty">Seni bekleyen bir mektup henüz yok. Gelecekteki kendine bir kapsül bırakabilirsin.</p>}</section>

          <section className="memories-section"><div className="section-heading"><div><div className="eyebrow section-eyebrow"><Compass size={15}/> ZAMANIN İÇİNDEN</div><h2>Son anıların</h2></div><button className="text-link" onClick={() => setActivePage('Anı Defterim')}>Tümünü gör <ArrowRight size={16}/></button></div>
            <div className="memory-grid">{allMemories.map((memory) => <article className="memory-card" key={memory.id} role="button" tabIndex={0} onClick={() => setSelectedMemory(memory.sourceMemory)} onKeyDown={(event) => { if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); setSelectedMemory(memory.sourceMemory) } }}><div className={`memory-visual ${memory.theme}`}>{getMemoryPhotoIds(memory).length ? <MemoryPhoto imageId={getMemoryPhotoIds(memory)[0]} alt={memory.title}/> : <span className="memory-emoji">{memory.emoji}</span>}<button className="more-button" aria-label="Anı seçenekleri" onClick={(event) => event.stopPropagation()}><MoreHorizontal size={19}/></button><span className="memory-date"><CalendarDays size={13}/>{memory.date}</span></div><div className="memory-info"><div className="memory-title-row"><h3>{memory.title}</h3><button className="heart-button" aria-label="Favori" onClick={(event) => event.stopPropagation()}><Heart size={17}/></button></div><p>{memory.description || 'Bu güzel anı günlüğüne eklendi.'}</p><div className="memory-meta"><span><span className="meta-dot"/> {memory.place}</span><span>{memory.photos} <Camera size={14}/></span></div></div></article>)}</div>
          </section>
          <section className="bottom-row"><OnThisDayHighlights memories={savedMemories} onOpenPage={() => setActivePage(navigation[4].label)} /><div className="quote-card"><span>“</span><p>Mutluluk, biriktirdiğimiz güzel anların toplamıdır.</p><small>— Günün notu</small><Sparkles className="quote-sparkle" size={18}/></div></section>
          <footer className="page-footer">Güzel anların hep seninle <Heart size={13} fill="currentColor"/> kalsın.</footer>
        </main> : activePage === 'Anı Defterim' ? <MemoryBook memories={savedMemories} onCreate={() => { setEditingMemory(null); setMemoryModalOpen(true) }} onEdit={(memory) => { setEditingMemory(memory); setMemoryModalOpen(true) }} onDelete={handleDeleteMemory} /> : activePage === 'Zaman Çizelgesi' ? <Timeline memories={savedMemories} /> : activePage === 'Zaman Kapsülleri' ? <TimeCapsules capsules={capsules} onCreate={handleCreateCapsule} onMarkOpened={handleMarkCapsuleOpened} /> : activePage === navigation[4].label ? <OnThisDay memories={savedMemories} /> : activePage === navigation[5].label ? <Settings profile={profile} theme={theme} categories={categories} memories={savedMemories} onSaveProfile={handleSaveProfile} onThemeChange={handleThemeChange} onAddCategory={handleAddCategory} onDeleteCategory={handleDeleteCategory} onExport={handleExportBackup} onImport={handleImportBackup} onDeleteAll={handleDeleteAllData} /> : <main className="page-content placeholder-page"><div className="placeholder-icon"><PageIcon size={28}/></div><div className="eyebrow"><Sparkles size={15}/> GÜNLÜĞÜNDE YENİ BİR KÖŞE</div><h1>{activePage}</h1><p className="page-subtitle">Bu bölümün görünümü hazırlanıyor. Çok yakında burada güzel şeyler biriktireceğiz.</p><button className="secondary-button" onClick={() => setActivePage('Ana Sayfa')}>Ana sayfaya dön <ArrowRight size={16}/></button></main>}
      </div>
      <nav className="mobile-nav" aria-label="Mobil navigasyon">{navigation.slice(0, 5).map((item) => {const Icon = iconMap[item.icon]; return <button key={item.label} className={activePage === item.label ? 'active' : ''} onClick={() => setActivePage(item.label)}><Icon size={19}/><span>{item.shortLabel}</span></button>})}</nav>
      {memoryModalOpen && <MemoryFormModal key={editingMemory?.id ?? 'new-memory'} initialMemory={editingMemory} categories={categories} onClose={() => { setMemoryModalOpen(false); setEditingMemory(null) }} onSave={handleSaveMemory} />}
      {selectedMemory && <MemoryDetailModal memory={selectedMemory} onClose={() => setSelectedMemory(null)} />}
    </div>
  )
}

export default App
