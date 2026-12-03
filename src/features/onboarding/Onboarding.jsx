import { useState } from 'react'
import { ArrowRight, BookHeart, Sparkles } from 'lucide-react'
import './Onboarding.css'

function Onboarding({ onComplete }) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  function submit(event) {
    event.preventDefault()
    const displayName = name.trim()
    if (!displayName) {
      setError('Devam etmek için adını yazmalısın.')
      return
    }
    onComplete(displayName)
  }

  return <main className="onboarding-screen">
    <div className="onboarding-decoration onboarding-decoration-one" aria-hidden="true"/>
    <div className="onboarding-decoration onboarding-decoration-two" aria-hidden="true"/>
    <section className="onboarding-card" aria-labelledby="onboarding-title">
      <div className="onboarding-brand"><span><BookHeart size={22}/></span><strong>Bir Gün Hatırlarsın</strong></div>
      <div className="onboarding-art" aria-hidden="true"><div className="onboarding-sun"/><div className="onboarding-photo"><HeartMark/><i/><i/><i/></div><Sparkles className="onboarding-sparkle sparkle-one" size={20}/><Sparkles className="onboarding-sparkle sparkle-two" size={14}/></div>
      <div className="onboarding-copy"><span className="onboarding-kicker">KÜÇÜK BİR BAŞLANGIÇ</span><h1 id="onboarding-title">Hoş geldin!</h1><p>Sana nasıl hitap edelim?</p><small>Güzel anlarını saklayacağın günlüğü senin için hazırlayalım.</small></div>
      <form className="onboarding-form" onSubmit={submit} noValidate>
        <label htmlFor="onboarding-name">Adın</label>
        <input id="onboarding-name" name="name" type="text" autoComplete="given-name" autoFocus value={name} onChange={(event) => { setName(event.target.value); if (error) setError('') }} placeholder="Örn. Deniz" maxLength={50} aria-invalid={Boolean(error)} aria-describedby={error ? 'onboarding-error' : undefined}/>
        {error && <span id="onboarding-error" className="onboarding-error" role="alert">{error}</span>}
        <button type="submit">Anı defterimi oluştur <ArrowRight size={17}/></button>
      </form>
      <p className="onboarding-privacy">Adın yalnızca bu tarayıcıda saklanır.</p>
    </section>
  </main>
}

function HeartMark() {
  return <span className="onboarding-heart" aria-hidden="true">♡</span>
}

export default Onboarding
