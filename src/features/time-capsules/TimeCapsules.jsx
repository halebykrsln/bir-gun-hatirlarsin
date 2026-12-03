import { useEffect, useMemo, useState } from 'react'
import { Archive, Check, Clock3, Mail, Plus, Sparkles } from 'lucide-react'
import MemoryPhoto from '../memories/MemoryPhoto.jsx'
import { formatMemoryDate } from '../memories/memoryUtils.js'
import CapsuleFormModal from './CapsuleFormModal.jsx'
import { getCapsuleDaysRemaining, getCapsuleStatus } from './capsuleUtils.js'
import './TimeCapsules.css'
import './TimeCapsulesLayout.css'

function CapsuleCard({ capsule, status, now, onOpen }) {
  const days = getCapsuleDaysRemaining(capsule.unlockAt, now)
  const isWaiting = status === 'waiting'
  const isReady = status === 'ready'
  const isOpened = status === 'opened'
  return <article className={`capsule-card ${isWaiting ? 'capsule-card-locked' : ''} ${isReady ? 'capsule-card-ready' : ''} ${isOpened ? 'capsule-card-opened' : ''}`}><div className="capsule-envelope"><div className="capsule-stamp">{isOpened ? <Check size={16}/> : isWaiting ? <Clock3 size={16}/> : <Mail size={16}/>}</div><div className="capsule-card-head"><span className="capsule-category">{capsule.category}</span><h3>{capsule.title}</h3></div><div className="capsule-card-dates"><span><small>Oluşturuldu</small><strong>{formatMemoryDate(capsule.createdAt.slice(0, 10))}</strong></span><i/><span><small>{isOpened ? 'Açıldı' : 'Açılma tarihi'}</small><strong>{formatMemoryDate(isOpened ? capsule.openedAt.slice(0, 10) : capsule.unlockAt)}</strong></span></div><div className="envelope-flap"/><div className="envelope-fold"/></div><div className="capsule-card-footer"><span className={`capsule-status ${status}`}><i/>{isWaiting ? `Açılmasına ${days} gün` : isOpened ? 'Açılmış mektup' : 'Açılmaya hazır'}</span>{isWaiting ? <button className="capsule-open-button locked" disabled title="Açılma tarihi gelmedi">Kilitli</button> : <button className="capsule-open-button" onClick={() => onOpen(capsule)}>{isOpened ? 'Tekrar oku' : 'Kapsülü aç'} <span>→</span></button>}</div></article>
}

function CapsuleReveal({ capsule, alreadyOpened, onClose, onMarkOpened }) {
  const [stage, setStage] = useState(alreadyOpened ? 'revealed' : 'opening')
  const [error, setError] = useState('')
  useEffect(() => {
    if (stage !== 'opening') return undefined
    const timer = window.setTimeout(() => {
      try {
        onMarkOpened(capsule.id)
        setStage('revealed')
      } catch (reason) {
        setError(reason.message || 'Bu kapsül henüz açılamıyor.')
        setStage('blocked')
      }
    }, 1900)
    return () => window.clearTimeout(timer)
  }, [stage, capsule.id, onMarkOpened])

  return <div className="capsule-reveal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && stage !== 'opening') onClose() }}><section className={`capsule-reveal-dialog ${stage}`} role="dialog" aria-modal="true" aria-labelledby="capsule-reveal-title"><button className="capsule-reveal-close" onClick={onClose} aria-label="Pencereyi kapat">×</button>{stage === 'opening' ? <div className="opening-scene"><div className="big-envelope"><div className="big-envelope-back"/><div className="big-letter"><span>Sevgili gelecekteki ben...</span><i/></div><div className="big-envelope-flap"/><div className="big-envelope-front"/><div className="envelope-heart">♡</div></div><p>Mektubun usulca açılıyor...</p></div> : stage === 'blocked' ? <div className="capsule-blocked"><Clock3 size={30}/><h2>Biraz daha sabret</h2><p>{error}</p><button className="capsule-open-button" onClick={onClose}>Tamam</button></div> : <div className="revealed-letter"><div className="letter-top-icon"><Mail size={17}/><span>GELECEKTEN BİR MEKTUP</span></div><div className="letter-date">Sana {formatMemoryDate(capsule.createdAt.slice(0, 10))} tarihinde bırakıldı</div><h2 id="capsule-reveal-title">{capsule.title}</h2><div className="letter-message">{capsule.message}</div>{capsule.imageId && <div className="letter-photo"><MemoryPhoto imageId={capsule.imageId} alt={`${capsule.title} kapsül fotoğrafı`}/></div>}<div className="letter-signoff">Sevgiyle, geçmişteki sen <span>♡</span></div><button className="letter-done-button" onClick={onClose}>Mektubu kapat</button></div>}</section></div>
}

function TimeCapsules({ capsules, onCreate, onMarkOpened }) {
  const [createOpen, setCreateOpen] = useState(false)
  const [selectedCapsule, setSelectedCapsule] = useState(null)
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 60000)
    return () => window.clearInterval(interval)
  }, [])
  const sections = useMemo(() => {
    const sectionMap = { waiting: [], ready: [], opened: [] }
    capsules.forEach((capsule) => sectionMap[getCapsuleStatus(capsule, now)].push(capsule))
    Object.values(sectionMap).forEach((items) => items.sort((a, b) => a.unlockAt.localeCompare(b.unlockAt)))
    return sectionMap
  }, [capsules, now])

  return <main className="page-content capsules-page"><section className="capsules-welcome"><div><div className="eyebrow"><Sparkles size={15}/> GELECEKTEKİ KENDİNE</div><h1>Zaman Kapsülleri <span>✉</span></h1><p className="page-subtitle">Bugünden geleceğe sakladığın mektuplar.</p></div><button className="primary-button" onClick={() => setCreateOpen(true)}><Plus size={17}/> Yeni kapsül</button></section>
    <section className="capsule-intro"><div className="intro-envelope"><Mail size={23}/><span>♡</span></div><div><strong>Bugün kendine bir not bırak.</strong><p>Doğru zaman geldiğinde bu sözler yeniden sana ulaşacak.</p></div><span className="intro-sparkle">✦</span></section>
    <CapsuleSection title="Açılmayı bekleyenler" description="Zamanı gelene kadar mektupların güvenle saklanıyor." items={sections.waiting} status="waiting" now={now} onOpen={setSelectedCapsule} icon={<Clock3 size={17}/>}/>
    <CapsuleSection title="Açılmaya hazır olanlar" description="Beklediğin gün geldi. Bu mektuplar artık seni bekliyor." items={sections.ready} status="ready" now={now} onOpen={setSelectedCapsule} icon={<Mail size={17}/>}/>
    <CapsuleSection title="Açılmış kapsüller" description="Gelecekte kendine yazdığın mektuplar." items={sections.opened} status="opened" now={now} onOpen={setSelectedCapsule} icon={<Archive size={17}/>}/>
    {createOpen && <CapsuleFormModal onClose={() => setCreateOpen(false)} onSave={async (values) => { await onCreate(values); setCreateOpen(false) }}/>}
    {selectedCapsule && <CapsuleReveal key={selectedCapsule.id} capsule={selectedCapsule} alreadyOpened={getCapsuleStatus(selectedCapsule, now) === 'opened'} onClose={() => setSelectedCapsule(null)} onMarkOpened={onMarkOpened}/>}
  </main>
}

function CapsuleSection({ title, description, items, status, now, onOpen, icon }) {
  return <section className={`capsule-section capsule-section-${status}`}><header className="capsule-section-heading"><div className="capsule-section-icon">{icon}</div><div><h2>{title}<span>{items.length}</span></h2><p>{description}</p></div></header>{items.length ? <div className="capsule-card-grid">{items.map((capsule) => <CapsuleCard key={capsule.id} capsule={capsule} status={status} now={now} onOpen={onOpen}/>)}</div> : <div className="capsule-section-empty">{status === 'waiting' ? <><div className="empty-envelope">✉</div><div><strong>Henüz bekleyen mektup yok</strong><span>Gelecekteki kendine bir kapsül hazırlayabilirsin.</span></div></> : <><div className="empty-envelope">{status === 'ready' ? '✧' : '♡'}</div><div><strong>{status === 'ready' ? 'Açılmaya hazır kapsül yok' : 'Henüz açılmış kapsül yok'}</strong><span>{status === 'ready' ? 'Açılma tarihi geldiğinde kapsüllerin burada belirecek.' : 'Mektuplarını açtığında burada yeniden okuyabilirsin.'}</span></div></>}</div>}</section>
}

export default TimeCapsules
