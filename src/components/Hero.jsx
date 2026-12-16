import { useState, useRef, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { DEFAULT_CONTENT } from '../content'
import { Book, Arrow, Dots, useSwipe } from './SalonUI'

// Optional square, tightly keyframed MP4. Keep stills available while seeking or offline.
const film = import.meta.env.VITE_HERO_VIDEO_URL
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
  const player = useRef(null)
  const fraction = useRef(0)
  function seek(value) {
    fraction.current = value
    const video = player.current
    if (video && video.seekable.length && Number.isFinite(video.duration) && !video.seeking && !video.error) {
      const time = value * Math.max(0, video.duration - 0.04)
      if (Math.abs(video.currentTime - time) > 0.025) video.currentTime = time
    }
  }
  function choose(i) {
    setIndex(i)
    seek(i / (angles.length - 1))
  }
  const move = (d) => choose((index + d + angles.length) % angles.length)
  const swipe = useSwipe(move)
  useEffect(() => {
    const el = root.current,
      reduce = matchMedia('(prefers-reduced-motion: reduce)')
    let last = -1,
      previous = -1
    function scroll() {
      if (reduce.matches) return
      const distance = el.offsetHeight - el.firstElementChild.offsetHeight
      const y = window.scrollY - el.offsetTop + document.querySelector('header').offsetHeight
      const progress = Math.min(1, Math.max(0, y / Math.max(1, distance)))
      if (progress === previous) return
      previous = progress
      seek(progress)
      const step = Math.round(progress * (angles.length - 1))
      if (step !== last) {
        last = step
        setIndex(step)
      }
      el.style.setProperty('--drift', progress * 60 + 'px')
    }
    scroll()
    window.addEventListener('scroll', scroll, { passive: true })
    return () => window.removeEventListener('scroll', scroll)
  }, [])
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
            <Portrait index={index} />
            {film && (
              <video
                className="portrait film"
                ref={player}
                muted
                playsInline
                preload="auto"
                aria-hidden="true"
                onLoadedMetadata={() => seek(fraction.current)}
                onSeeked={() => seek(fraction.current)}
                onCanPlay={(e) => {
                  if (e.currentTarget.seekable.length) {
                    e.currentTarget.classList.add('ready')
                    seek(fraction.current)
                  }
                }}
                onError={(e) => e.currentTarget.classList.remove('ready')}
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
