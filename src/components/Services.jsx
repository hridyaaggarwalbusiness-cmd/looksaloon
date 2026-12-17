import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Arrow, Book, Heart, Dots, ServicePhoto, useSwipe } from './SalonUI'
const category = {
  scissors: 'Cut & style',
  color: 'Colour',
  sparkle: 'Facials',
  hand: 'Nail care',
  crown: 'Bridal',
  leaf: 'Spa',
}
export default function Services({ services, saved, toggle }) {
  const onlySaved = useLocation().hash === '#saved'
  const list = onlySaved ? services.filter((s) => saved.includes(s.id)) : services
  const [selected, choose] = useState(1)
  const n = list.length,
    index = n ? selected % n : 0
  const move = (d) => {
    if (n) choose((index + d + n) % n)
  }
  const swipe = useSwipe(move)
  return (
    <section id="services" className="services paper">
      <div id="saved" />
      <div className="kicker">The service menu</div>
      <h2>
        {onlySaved ? 'Your saved' : 'Our signature'} <em>services</em>
      </h2>
      {onlySaved && (
        <Link to="/#services" className="under">
          All services →
        </Link>
      )}
      {!n ? (
        <p>Tap the heart on a service to save it here.</p>
      ) : (
        <>
          <div className="rail" {...swipe}>
            {list.map((s, i) => {
              let pos = (i - index + n) % n
              if (pos > n / 2) pos -= n
              if (Math.abs(pos) > 1) return null
              const side = pos !== 0
              return (
                <article key={s.id} className={'card ' + (side ? (pos < 0 ? 'left' : 'right') : 'front')}>
                  <ServicePhoto service={s} />
                  {side ? (
                    <button className="cover" onClick={() => choose(i)} aria-label={'Show ' + s.name}>
                      {category[s.icon] || 'Explore'}
                    </button>
                  ) : (
                    <>
                      <button
                        className="save"
                        aria-label={'Save ' + s.name}
                        aria-pressed={saved.includes(s.id)}
                        onClick={() => toggle(s.id)}
                      >
                        <Heart active={saved.includes(s.id)} />
                      </button>
                      <div className="summary" aria-live="polite">
                        <h3>
                          <Link to={'/services/' + s.id}>{s.name}</Link>
                        </h3>
                        <div>{s.price}</div>
                        <div className="row">
                          <Book service={s} />
                          <Link className="under" to={'/services/' + s.id}>
                            Details →
                          </Link>
                        </div>
                      </div>
                    </>
                  )}
                </article>
              )
            })}
            {n > 1 && [-1, 1].map((dir) => <Arrow key={dir} dir={dir} label="service" action={move} />)}
          </div>
          {n > 1 && <Dots items={list} index={index} choose={choose} label="Show service" />}
        </>
      )}
    </section>
  )
}
