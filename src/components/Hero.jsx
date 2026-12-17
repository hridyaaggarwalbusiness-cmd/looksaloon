import { useState, useRef, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { DEFAULT_CONTENT } from '../content'
import { Book, Arrow, Dots, useSwipe } from './SalonUI'

const customFilm = import.meta.env.VITE_HERO_VIDEO_URL
const film = customFilm || '/look/bridal-turn.mp4'
const motionQuery = '(prefers-reduced-motion: reduce)'
const angles = ['Glossy chestnut waves', 'Caramel balayage', 'Side profile', 'Low bridal bun', 'Bridal updo']
export function Portrait({ index }) {
  return (
    <div className="portrait">
      {angles.map((alt, i) => (
        <img
          key={alt}
          className={index === i ? 'current' : ''}
          src={'/look/portrait' + i + '.webp'}
          alt={alt}
          aria-hidden={index !== i}
          fetchPriority={i ? 'low' : 'high'}
        />
      ))}
    </div>
  )
}
export default function Hero({ hero }) {
  const root = useRef(null)
  const onlySaved = useLocation().hash === '#saved'
  const standard = ['headline1', 'headline2', 'headline3'].every((k) => hero[k] === DEFAULT_CONTENT.hero[k])
  const lines = standard
    ? ['Your', 'Beauty.', 'Your', 'Moment.']
    : [hero.headline1, hero.headline2, hero.headline3]
  const caption =
    hero.subtext === DEFAULT_CONTENT.hero.subtext
      ? 'Hair, skin and bridal artistry in the heart of Hanumangarh.'
      : hero.subtext
  const [index, setIndex] = useState(0)
  const [reduced, setReduced] = useState(() => matchMedia(motionQuery).matches)
  const [failed, setFailed] = useState(false)
  const player = useRef(null)
  const fraction = useRef(0)
  function seek(value) {
    fraction.current = value
    const video = player.current
    if (video && video.seekable.length && Number.isFinite(video.duration) && !video.seeking && !video.error) {
      // Target the middle of the last frame at full scroll, never the end-of-stream marker.
      const time = Math.min(value * video.duration, Math.max(0, video.duration - 1 / 60))
      if (Math.abs(video.currentTime - time) > 0.005) video.currentTime = time
    }
  }
  function choose(i) {
    if (player.current) {
      const el = root.current
      const distance = el.offsetHeight - el.firstElementChild.offsetHeight
      const start = el.offsetTop - document.querySelector('header').offsetHeight
      window.scrollTo({ top: start + (distance * i) / (angles.length - 1), behavior: 'smooth' })
      return
    }
    setIndex(i)
  }
  const move = (d) => choose((index + d + angles.length) % angles.length)
  const swipe = useSwipe(move)
  useEffect(() => {
    const reduce = matchMedia(motionQuery)
    const change = () => setReduced(reduce.matches)
    reduce.addEventListener('change', change)
    return () => reduce.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    if (reduced) return
    const el = root.current
    let previous = -1
    function scroll() {
      const distance = el.offsetHeight - el.firstElementChild.offsetHeight
      const y = window.scrollY - el.offsetTop + document.querySelector('header').offsetHeight
      const progress = Math.min(1, Math.max(0, y / Math.max(1, distance)))
      if (progress === previous) return
      previous = progress
      seek(progress)
      setIndex(Math.round(progress * (angles.length - 1)))
      el.style.setProperty('--drift', progress * 60 + 'px')
    }
    scroll()
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', scroll)
    return () => {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', scroll)
    }
  }, [reduced])
  function track(e) {
    if (e.pointerType !== 'mouse') return
    const style = root.current.style
    style.setProperty('--x', (e.clientX / innerWidth - 0.5) * 34 + 'px')
    style.setProperty('--y', (e.clientY / innerHeight - 0.5) * 25 + 'px')
  }
  return (
    <section id="home" ref={root}>
      <div className="pin">
        <div className="stage" {...swipe} onPointerMove={track}>
          <div className="scene">
            {reduced || failed ? (
              <Portrait index={index} />
            ) : (
              <video
                className={customFilm ? 'portrait' : 'portrait film'}
                ref={player}
                poster={customFilm ? undefined : '/look/bridal-turn.webp'}
                muted
                playsInline
                preload="auto"
                aria-hidden="true"
                onLoadedMetadata={() => seek(fraction.current)}
                onSeeked={() => seek(fraction.current)}
                onCanPlay={() => seek(fraction.current)}
                onError={() => setFailed(true)}
                src={film}
              />
            )}
            <div aria-hidden="true" className="dust">
              {Array.from({ length: 50 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    left: ((i * 71) % 101) + '%',
                    top: ((i * i * 13) % 97) + '%',
                    animationDelay: -i * 0.41 + 's',
                  }}
                />
              ))}
            </div>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className={'tool tool' + i}>
                <img src={'/look/tool' + i + '.webp'} alt="" />
              </div>
            ))}
            <div className="headline">
              <div className="kicker">{hero.eyebrow}</div>
              <h1 className={standard ? undefined : 'custom'}>
                {lines.filter(Boolean).map((line, i) => (
                  <span key={i} style={{ animationDelay: 0.13 * i + 0.15 + 's' }}>
                    {line}
                  </span>
                ))}
              </h1>
              <p>{caption}</p>
              <Book />
            </div>
            <Dots items={angles} index={index} label="Show angle" choose={choose} />
          </div>
          {[-1, 1].map((d) => (
            <Arrow key={d} dir={d} action={move} label="hairstyle" />
          ))}
        </div>
        <h2 className="paper service-heading">{onlySaved ? 'Saved services' : 'The Services'}</h2>
      </div>
    </section>
  )
}
