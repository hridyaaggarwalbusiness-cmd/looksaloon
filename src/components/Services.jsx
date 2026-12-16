import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Arrow, Book, Heart, Dots, ServicePhoto, useSwipe } from './SalonUI'
export default function Services({ services, saved, toggle }) {
  const onlySaved = useLocation().hash === '#saved'
  const list = onlySaved ? services.filter((s) => saved.includes(s.id)) : services
  const n = list.length
  const [selected, setSelected] = useState(1)
  const current = n ? selected % n : 0
  const move = (d) => setSelected((current + d + n) % n)
  const swipe = useSwipe(move)
  return (
    <section id="services" className="paper services">
      <div id="saved" />

      <p>
        {onlySaved ? (
          <Link to="/#services">View all services →</Link>
        ) : (
          'From a fresh cut to a bridal look, find your next appointment.'
        )}
      </p>
      {!n ? (
        <p>Tap the heart on a service to save it here.</p>
      ) : (
        <>
          <div className="rail" {...swipe}>
            {list.map((s, i) => {
              let position = (i - current + n) % n
              if (position > n / 2) position -= n
              if (Math.abs(position) > 1) return null
              return (
                <article
                  className={'card ' + (position === 0 ? 'front' : position < 0 ? 'left' : 'right')}
                  key={s.id}
                >
                  <Link to={'/services/' + s.id}>
                    <ServicePhoto service={s} />
                  </Link>
                  <div className="summary">
                    <h3>
                      <Link to={'/services/' + s.id}>{s.name}</Link>
                    </h3>
                    <p>{s.description}</p>
                    <div className="row">
                      <Link className="price" to={'/services/' + s.id}>
                        {s.price} · Details →
                      </Link>
                    </div>
                    <div className="row">
                      <Book service={s} />
                      <button
                        aria-label={'Save ' + s.name}
                        aria-pressed={saved.includes(s.id)}
                        onClick={() => toggle(s.id)}
                      >
                        <Heart active={saved.includes(s.id)} />
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
            {n > 1 && [-1, 1].map((dir) => <Arrow key={dir} dir={dir} label="service" action={move} />)}
          </div>
          {n > 1 && <Dots label="Show service" items={list} index={current} choose={setSelected} />}
        </>
      )}
    </section>
  )
}
