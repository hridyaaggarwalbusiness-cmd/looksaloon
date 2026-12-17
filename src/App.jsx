import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation, Link } from 'react-router-dom'
import Home from './pages/Home'
import ServiceDetail from './pages/ServiceDetail'
import { useSettings } from './hooks/useSettings'
import { useServices } from './hooks/useServices'
import { useContent } from './hooks/useContent'
import { Heart, Book, Brand } from './components/SalonUI'
import QuickActions from './components/QuickActions'

const links = {
  home: 'Home',
  services: 'Services',
  looks: 'Lookbook',
  gallery: 'Gallery',
  about: 'About',
  testimonials: 'Reviews',
  faq: 'FAQ',
  contact: 'Contact',
}
function Studio() {
  const settings = useSettings(),
    { services } = useServices(),
    content = useContent()
  const [menu, setMenu] = useState(false)
  const [saved, setSaved] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('looks.saved')) || []
    } catch {
      return []
    }
  })
  function toggle(id) {
    const next = saved.includes(id) ? saved.filter((v) => v !== id) : [...saved, id]
    setSaved(next)
    try {
      localStorage.setItem('looks.saved', JSON.stringify(next))
    } catch {
      /* Private browsing */
    }
  }
  const location = useLocation()
  useEffect(() => {
    setMenu(false)
    const id = location.hash.slice(1)
    if (!id || id === 'home') window.scrollTo({ top: 0, behavior: 'instant' })
    else document.getElementById(id)?.scrollIntoView()
  }, [location])
  useEffect(() => {
    const close = (e) => {
      if (e.key === 'Escape') setMenu(false)
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [])
  const data = { settings, services, content, saved, toggle }
  return (
    <>
      <header>
        <div className="bar">
          <Brand />
          <nav aria-label="Main" id="navigation" className={menu ? 'open' : ''}>
            {Object.entries(links).map(([id, title]) => (
              <Link key={id} onClick={() => setMenu(false)} to={'/#' + id}>
                {title}
              </Link>
            ))}
          </nav>
          <Book />
          <Link className="favorites" aria-label={'Saved services, ' + saved.length} to="/#saved">
            <Heart active={!!saved.length} />
            {saved.length > 0 && <sup>{saved.length}</sup>}
          </Link>
          <button
            className="burger"
            aria-label="Toggle navigation"
            aria-controls="navigation"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? '×' : '☰'}
          </button>
        </div>
      </header>
      <main id="main" onClick={() => setMenu(false)}>
        <Routes>
          <Route path="/" element={<Home {...data} />} />
          <Route path="/services/:id" element={<ServiceDetail {...data} />} />
          <Route path="*" element={<ServiceDetail {...data} />} />
        </Routes>
      </main>
      <footer>
        <div className="footer-row">
          <Brand />
          <div>
            {settings.address}
            <br />
            {settings.hours}
            <br />
            <a href={'tel:' + settings.phone}>{settings.phone}</a>
          </div>
          <div className="footer-links">
            {Object.entries(links)
              .slice(1)
              .map(([id, title]) => (
                <Link key={id} to={'/#' + id}>
                  {title}
                </Link>
              ))}
            <Link to="/#home">Back to top ↑</Link>
          </div>
        </div>
        <div className="signature" aria-hidden="true">
          Aurélle
        </div>
      </footer>
      <QuickActions />
    </>
  )
}
export default function App() {
  return (
    <BrowserRouter>
      <Studio />
    </BrowserRouter>
  )
}
