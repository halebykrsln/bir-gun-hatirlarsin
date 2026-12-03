import { BookHeart, ChevronLeft, CircleHelp, Heart, Home, Clock3, Archive, CalendarDays, Settings2 } from 'lucide-react'
import { navigation } from '../../app/navigation.js'
import MemoryPhoto from '../../features/memories/MemoryPhoto.jsx'

const icons = { Home, BookHeart, Clock3, Archive, CalendarDays, Settings2 }

function Sidebar({ activePage, onNavigate, profile }) {
  const initial = profile?.displayName?.charAt(0).toLocaleUpperCase('tr-TR') || 'E'
  return <aside className="sidebar">
    <div className="brand-row"><div className="brand-mark"><BookHeart size={21}/></div><div className="brand-name">bir gün <span>hatırlarsın</span></div><button className="collapse-button" aria-label="Menüyü daralt"><ChevronLeft size={16}/></button></div>
    <div className="sidebar-label">MENÜ</div>
    <nav className="side-navigation" aria-label="Ana navigasyon">{navigation.map((item) => {const Icon = icons[item.icon]; return <button key={item.label} className={`nav-item ${activePage === item.label ? 'active' : ''}`} onClick={() => onNavigate(item.label)}><Icon size={18}/><span>{item.label}</span>{item.icon === 'Archive' && <span className="nav-count">2</span>}</button>})}</nav>
    <div className="sidebar-bottom"><div className="sidebar-note"><div className="note-sparkle">✦</div><p>Her günün içinde saklanmaya değer bir şey var.</p><span>Güzel anlar biriktir <Heart size={12} fill="currentColor"/></span></div><button className="help-link"><CircleHelp size={17}/> Yardım ve destek</button><div className="sidebar-user"><span className="avatar">{profile?.photoId ? <MemoryPhoto imageId={profile.photoId} alt=""/> : initial}</span><span className="user-detail"><strong>{profile?.displayName || 'Elif Yılmaz'}</strong><small>Kişisel günlüğüm</small></span><span className="user-menu">···</span></div></div>
  </aside>
}

export default Sidebar
