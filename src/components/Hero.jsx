import { useState, useRef, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { DEFAULT_CONTENT } from '../content'
import { Book, Arrow, useSwipe } from './SalonUI'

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

const clamp = (n) => Math.max(0, Math.min(1, n))
const tools = [
  // angle, offset along the arc, tilt
  [-44, 21, 12],
  [11, 27, -10],
  [58, 18, 6],
  [225, 13, -31],
]

function Playback({ playing, ended, toggle, position, change }) {
  const action = playing ? 'Pause' : ended ? 'Replay' : 'Play'
  return (
    <div
      className="playback"
      onTouchStart={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
    >
      <button type="button" onClick={toggle} aria-label={action + ' hair transformation'}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          {playing ? (
            <path d="M6 4h4v16H6zm8 0h4v16h-4z" />
          ) : ended ? (
            <path
              d="M4 10a8 8 0 1 1 1 7M4 4v6h6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          ) : (
            <path d="m6 3 15 9-15 9z" />
          )}
        </svg>
      </button>
      <input
        type="range"
        min="0"
        max="1000"
        defaultValue="0"
        ref={position}
        aria-label="Hair transformation"
        onChange={(e) => change(Number(e.target.value) / 1000)}
      />
      <span aria-hidden="true">360°</span>
    </div>
  )
}

export default function Hero({ hero }) {
  const root = useRef(null),
    player = useRef(null),
    range = useRef(null)
  const manual = useRef(false)
  const target = useRef(0),
    tween = useRef(null),
    moving = useRef(false)
  const { hash } = useLocation()
  const [playing, setPlaying] = useState(false)
  const [ended, setEnded] = useState(false)
  const [index, setIndex] = useState(0)
  const [failed, setFailed] = useState(false)
  const [reduced, setReduced] = useState(() => matchMedia(motionQuery).matches)
  const still = reduced || failed
  const standard = ['headline1', 'headline2', 'headline3'].every((k) => hero[k] === DEFAULT_CONTENT.hero[k])
  const lines = standard
    ? ['Your', 'Beauty.', 'Your', 'Moment.']
    : [hero.headline1, hero.headline2, hero.headline3]
  const caption =
    hero.subtext === DEFAULT_CONTENT.hero.subtext
      ? 'Hair, skin and bridal artistry in the heart of Hanumangarh.'
      : hero.subtext

  // Every prop follows the actual turn, including when the visitor moves backwards.
  function paint(p) {
    if (!root.current) return
    target.current = p
    setIndex(Math.round(p * 4))
    setEnded(p >= 0.999)
    if (range.current) {
      range.current.value = String(Math.round(p * 1000))
      range.current.style.setProperty('--fill', p * 100 + '%')
    }
    const arc = Math.sin(p * Math.PI)
    const items = root.current.querySelectorAll('.tool')
    items.forEach((el, i) => {
      const [start, travel, tilt] = tools[i]
      const a = ((start + travel * arc) * Math.PI) / 180
      el.style.setProperty('--tx', Math.cos(a) * 48 + '%')
      el.style.setProperty('--ty', Math.sin(a) * 45 + '%')
      el.style.setProperty('--tilt', tilt + travel * arc + 'deg')
      el.style.setProperty('--depth', 1 - arc * (i === 3 ? 0.35 : 0.14))
      el.style.opacity = 1 - arc ** 6 * 0.52
    })
  }
  // While the browser decodes one frame keep only the latest seek request.
  function sync() {
    const v = player.current
    if (!v || moving.current || v.seeking || !v.seekable.length || !Number.isFinite(v.duration)) return
    const t = Math.min(v.duration - 1 / 60, target.current * v.duration)
    if (Math.abs(v.currentTime - t) > 0.008) v.currentTime = t
  }
  function stop() {
    cancelAnimationFrame(tween.current)
    moving.current = false
    player.current?.pause()
    setPlaying(false)
  }
  function scrub(value) {
    manual.current = true
    stop()
    paint(clamp(value))
    sync()
  }
  function play() {
    const v = player.current
    if (!v) return
    stop()
    if (target.current >= 0.999) {
      root.current.classList.remove('viewed')
      v.currentTime = 0
      paint(0)
    }
    moving.current = true
    v.play().catch(() => {
      if (v.paused) {
        moving.current = false
        setPlaying(false)
      }
    })
  }
  function move(dir) {
    stop()
    const from = target.current
    const to = ((Math.round(from * 4) + dir + 5) % 5) / 4
    if (still) {
      paint(to)
      return
    }
    const start = performance.now()
    function frame(now) {
      const t = clamp((now - start) / (500 + 650 * Math.abs(to - from)))
      paint(from + (to - from) * t * t * (3 - 2 * t))
      sync()
      if (t < 1) tween.current = requestAnimationFrame(frame)
    }
    tween.current = requestAnimationFrame(frame)
  }
  const swipe = useSwipe(move)
  useEffect(() => {
    const mq = matchMedia(motionQuery)
    const change = () => {
      stop()
      setReduced(mq.matches)
    }
    mq.addEventListener('change', change)
    return () => mq.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    const el = root.current,
      v = player.current
    let raf,
      lastY = 0
    let origin = 0,
      at = 0,
      direction = 0
    const distance = () => Math.max(innerHeight * 0.48, el.offsetHeight - el.firstElementChild.offsetHeight)
    function follow() {
      if (!moving.current || !v) return
      if (v.duration) paint(clamp(v.currentTime / v.duration))
      raf = requestAnimationFrame(follow)
    }
    function start() {
      if (v.paused) return
      moving.current = true
      setPlaying(true)
      cancelAnimationFrame(raf)
      follow()
    }
    function end() {
      moving.current = false
      setPlaying(false)
      paint(1)
      if (window.scrollY <= 1) el.classList.add('viewed')
    }
    function scroll() {
      const y = window.scrollY <= 1 ? 0 : window.scrollY
      const limit = distance()
      if (y === lastY) return
      if (y < 0 || (lastY > limit && y > limit)) {
        lastY = y
        return
      }
      const sign = Math.sign(y - lastY)
      const d = clamp(y / limit)
      const before = clamp(lastY / limit)
      lastY = y
      if (still) return
      // Anchor to the frame currently on screen on each new scroll direction.
      if (direction !== sign || moving.current || manual.current || tween.current !== null) {
        manual.current = false
        direction = sign
        origin = before
        at = target.current
      }
      stop()
      tween.current = null
      const next =
        sign > 0
          ? at + ((1 - at) * (d - origin)) / Math.max(0.0001, 1 - origin)
          : (at * d) / Math.max(0.0001, origin)
      paint(d === 0 ? 0 : d === 1 ? 1 : clamp(next))
      sync()
    }
    paint(target.current)
    if (!v) return
    v.addEventListener('playing', start)
    v.addEventListener('ended', end)
    window.addEventListener('scroll', scroll, { passive: true })
    if (window.scrollY <= 1 && (!window.location.hash || window.location.hash === '#home')) play()
    else scroll()
    return () => {
      v.removeEventListener('playing', start)
      v.removeEventListener('ended', end)
      window.removeEventListener('scroll', scroll)
      cancelAnimationFrame(raf)
      cancelAnimationFrame(tween.current)
      moving.current = false
      v.pause()
    }
  }, [still])
  function track(e) {
    if (e.pointerType !== 'mouse') return
    root.current.style.setProperty('--x', (e.clientX / innerWidth - 0.5) * 32 + 'px')
    root.current.style.setProperty('--y', (e.clientY / innerHeight - 0.5) * 26 + 'px')
  }
  return (
    <section id="home" ref={root} className={still ? 'still' : undefined} aria-label="Hair and beauty studio">
      <div className="pin">
        <div className="stage" {...swipe} onPointerMove={track}>
          <div className="scene">
            <div className="halo" aria-hidden="true" />
            {still ? (
              <Portrait index={index} />
            ) : (
              <video
                className={customFilm ? 'portrait' : 'portrait film'}
                ref={player}
                poster={customFilm ? undefined : '/look/bridal-turn.webp'}
                muted
                playsInline
                preload="auto"
                aria-label="Chestnut waves styled into a low bridal bun in one full turn"
                onLoadedMetadata={sync}
                onCanPlay={sync}
                onSeeked={sync}
                onError={() => setFailed(true)}
                src={film}
              />
            )}
            <div aria-hidden="true" className="dust">
              {Array.from({ length: 66 }, (_, i) => (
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
            <div className="orbit" aria-hidden="true">
              {tools.map((_, i) => (
                <div key={i} className={'tool tool' + i}>
                  <img src={'/look/tool' + i + '.webp'} alt="" />
                </div>
              ))}
            </div>
            <div className="headline">
              <div className="kicker">
                {hero.eyebrow === DEFAULT_CONTENT.hero.eyebrow ? 'Hair & Beauty Studio' : hero.eyebrow}
              </div>
              <h1 className={standard ? undefined : 'custom'}>
                {lines.filter(Boolean).map((line, i) => (
                  <span key={i} style={{ animationDelay: i * 0.11 + 's' }}>
                    {line}{' '}
                  </span>
                ))}
              </h1>
              <p>{caption}</p>
              <Book>Book a visit</Book>
            </div>
            {!still && (
              <Playback
                playing={playing}
                ended={ended}
                toggle={playing ? stop : play}
                change={scrub}
                position={range}
              />
            )}
          </div>
          {[-1, 1].map((dir) => (
            <Arrow key={dir} dir={dir} action={move} label="hairstyle" />
          ))}
        </div>
        <h2 className="paper service-heading">{hash === '#saved' ? 'Saved services' : 'The Services'}</h2>
      </div>
    </section>
  )
}
