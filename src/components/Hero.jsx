import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Book } from './SalonUI'

const still = '/aurelle/first.webp'
const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
const smoothTurn = '/aurelle/turn.mp4'
const nativeTurn = '/aurelle/turn24.mp4'

// Pick one file before loading, keeping both at the original crop size.
// Browsers without a decoding estimate get the source frame rate.
async function selectFilm() {
  if (!navigator.mediaCapabilities?.decodingInfo) return nativeTurn
  let timeout
  try {
    const info = await Promise.race([
      navigator.mediaCapabilities.decodingInfo({
        type: 'file',
        video: {
          contentType: 'video/mp4; codecs="avc1.64001F"',
          width: 604,
          height: 900,
          bitrate: 3500000,
          framerate: 48,
        },
      }),
      new Promise((resolve) => {
        timeout = setTimeout(() => resolve(null), 160)
      }),
    ])
    return info?.supported && info.smooth ? smoothTurn : nativeTurn
  } catch {
    return nativeTurn
  } finally {
    clearTimeout(timeout)
  }
}

function Film() {
  const player = useRef(null)
  const [reduce, setReduce] = useState(preference.matches)
  useEffect(() => {
    const change = () => setReduce(preference.matches)
    preference.addEventListener('change', change)
    return () => preference.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    const video = player.current
    if (!video) return
    // Allow the browser's media clock to run independently of scrolling and React.
    video.muted = true
    const resume = () => {
      if (video.hasAttribute('src') && !document.hidden && video.paused) video.play().catch(() => {})
    }
    let disposed = false
    selectFilm().then((src) => {
      if (disposed) return
      video.src = src
      resume()
    })
    document.addEventListener('visibilitychange', resume)
    window.addEventListener('pageshow', resume)
    window.addEventListener('pointerup', resume, { passive: true })
    window.addEventListener('keydown', resume)
    return () => {
      disposed = true
      document.removeEventListener('visibilitychange', resume)
      window.removeEventListener('pageshow', resume)
      window.removeEventListener('pointerup', resume)
      window.removeEventListener('keydown', resume)
    }
  }, [reduce])
  return (
    <div className="portrait">
      {reduce ? (
        <img src={still} alt="Chestnut waves with caramel highlights" />
      ) : (
        <video
          ref={player}
          onError={(e) => {
            const video = e.currentTarget
            if (video.getAttribute('src') === smoothTurn) video.src = nativeTurn
          }}
          autoPlay
          muted
          playsInline
          loop
          disablePictureInPicture
          disableRemotePlayback
          preload="auto"
          poster={still}
          width="604"
          height="900"
          aria-label="Loose chestnut waves swept up into a bridal knot in one full turn"
        />
      )}
    </div>
  )
}
export default function Hero() {
  return (
    <section id="home" className="hero">
      <div className="stage">
        <div className="orbit" aria-hidden="true">
          <i>✦</i>
          <i>✦</i>
        </div>
        <Film />
        <div className="dust" aria-hidden="true">
          {Array.from({ length: 50 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 73.7) % 100) + '%',
                top: ((i * i * 13.3) % 94) + '%',
              }}
            />
          ))}
        </div>
        {['dryer', 'shears', 'perfume', 'brush'].map((name) => (
          <img key={name} className={'prop ' + name} src={'/aurelle/' + name + '.webp'} alt="" />
        ))}
      </div>
      <div className="intro">
        <div className="kicker">Hair &amp; Beauty Studio</div>
        <h1>
          <span>Your Beauty.</span>
          <em>Your Moment.</em>
        </h1>
        <Book>Book a visit</Book>
      </div>
      <Link to="/#services" className="discover">
        Explore services <span>↓</span>
      </Link>
      <svg className="silk" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
        <path fill="#c29667" d="M0 0Q630 180 1440 15V120H0Z" />
        <path fill="#e1c5a0" d="M0 32Q810 151 1440 3V120H0Z" />
        <path fill="#faf3e6" d="M0 12C390 145 920 112 1440 40V120H0Z" />
      </svg>
    </section>
  )
}
