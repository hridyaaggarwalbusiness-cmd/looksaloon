import { Link } from 'react-router-dom'
import { useRef } from 'react'
import { BOOKING_SERVICE_EVENT, BOOKING_SERVICE_STORAGE_KEY } from '../bookingService'
export function Brand() {
  return (
    <Link to="/#home" className="brand">
      AURÉLLE<span>Hair &amp; Beauty</span>
    </Link>
  )
}
export function Book({ service, children }) {
  function choose() {
    if (!service) return
    if (document.querySelector('#contact'))
      window.dispatchEvent(new CustomEvent(BOOKING_SERVICE_EVENT, { detail: service.name }))
    else
      try {
        sessionStorage.setItem(BOOKING_SERVICE_STORAGE_KEY, service.name)
      } catch {
        /* Storage disabled */
      }
  }
  return (
    <Link className="btn btn-primary" to="/#contact" onClick={choose}>
      {children || 'Book Now'}
      <svg
        aria-hidden="true"
        width="14"
        height="14"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      >
        <path d="M2 14 14 2M3 2h11v11" />
      </svg>
    </Link>
  )
}
export function Heart({ active }) {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.45"
      fill={active ? 'currentColor' : 'none'}
    >
      <path d="M12 21 3.4 12C-2 5 7 0 12 6 17 0 26 5 20.6 12Z" />
    </svg>
  )
}
export function Arrow({ dir, action, label }) {
  return (
    <button
      className={'arrow ' + (dir < 0 ? 'prev' : 'next')}
      aria-label={(dir < 0 ? 'Previous ' : 'Next ') + label}
      onClick={() => action(dir)}
    >
      <svg width="18" height="28" viewBox="0 0 18 28" fill="none" stroke="currentColor" strokeWidth="1.25">
        <path d="m3 2 12 12L3 26" />
      </svg>
    </button>
  )
}
export function Dots({ items, index, choose, label }) {
  return (
    <div className="dots">
      {items.map((_, i) => (
        <button
          key={i}
          aria-label={label + ' ' + (i + 1)}
          aria-pressed={index === i}
          onClick={() => choose(i)}
        />
      ))}
    </div>
  )
}
export function useSwipe(move) {
  const start = useRef()
  return {
    onTouchStart: (e) => {
      start.current = e.touches[0]
    },
    onTouchEnd: (e) => {
      if (!start.current) return
      const dx = start.current.clientX - e.changedTouches[0].clientX
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(start.current.clientY - e.changedTouches[0].clientY))
        move(Math.sign(dx))
    },
  }
}
export const treatment = (i) => '/look/treatment' + i + '.webp'
export function ServicePhoto({ service }) {
  const fallback = treatment(
    Math.max(0, ['scissors', 'color', 'sparkle', 'hand', 'crown', 'leaf'].indexOf(service.icon)),
  )
  return (
    <img
      src={service.imageUrl || fallback}
      onError={(e) => {
        if (!e.target.src.endsWith(fallback)) e.target.src = fallback
      }}
      alt={service.name}
      loading="lazy"
    />
  )
}
