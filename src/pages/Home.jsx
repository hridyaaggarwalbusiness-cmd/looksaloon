import { useEffect, useRef, useState } from 'react'
import Hero, { Portrait } from '../components/Hero'
import Services from '../components/Services'
import Contact from '../components/Contact'
import ReviewForm from '../components/ReviewForm'
import { Arrow, Book, Dots, treatment, useSwipe } from '../components/SalonUI'
import { usePhotos } from '../hooks/usePhotos'
import { useTestimonials } from '../hooks/useTestimonials'
import { DEFAULT_PHOTOS } from '../photos'
import { DEFAULT_CONTENT } from '../content'

const looks = [
  ['Silk blowout', 'Soft layers with a polished finish.', 0, 'scissors'],
  ['Caramel waves', 'Hand-painted highlights with a warm glow.', 2, 'color'],
  ['Sculpted bun', 'A low, softly pinned knot for your occasion.', 4, 'crown'],
]
function Looks({ services }) {
  const [index, choose] = useState(1)
  const move = (d) => choose((index + d + looks.length) % looks.length)
  const swipe = useSwipe(move)
  const [title, description, angle, icon] = looks[index]
  const service = services.find((s) => s.icon === icon)
  return (
    <section id="looks" {...swipe}>
      <div className="wrap">
        <div className="kicker">The lookbook</div>
        <h2>Signature styles</h2>
        <div className="mirror">
          <Portrait index={angle} />
          {[-1, 1].map((d) => {
            const next = looks[(index + d + looks.length) % looks.length]
            return (
              <button className={'glass ' + (d < 0 ? 'before' : 'after')} key={d} onClick={() => move(d)}>
                <img loading="lazy" src={'/look/portrait' + next[2] + '.webp'} alt="" />
                {next[0]}
                <small>{d < 0 ? '← Previous' : 'Next →'}</small>
              </button>
            )
          })}
        </div>
        <div className="choice" aria-live="polite">
          <h3>{title}</h3>
          <p>{description}</p>
          <Book service={service}>{service?.price ? 'Book · ' + service.price : 'Book Now'}</Book>
        </div>
      </div>
    </section>
  )
}

function Gallery({ content }) {
  const photos = usePhotos()
  const [index, select] = useState(0)
  const dialog = useRef()
  const images = Object.entries(photos).map(([key, p], i) => ({
    ...p,
    url: p.url && p.url !== DEFAULT_PHOTOS[key].url ? p.url : '/look/studio' + i + '.webp',
  }))
  const move = (d) => select((i) => (i + d + images.length) % images.length)
  const swipe = useSwipe(move)
  const about = content.about
  return (
    <section className="paper">
      <div className="wrap">
        <div id="about" className="pair">
          <img src={images[1].url} loading="lazy" alt={images[1].title} />
          <div>
            <div className="kicker">{about.eyebrow}</div>
            <h2>{about.title}</h2>
            <p>{about.lead}</p>
            <p>{about.body}</p>
            <Book />
          </div>
        </div>
        <div id="gallery">
          <h2>Inside the salon</h2>
          <div className="photos">
            {images.map((p, i) => (
              <button
                key={i}
                onClick={() => {
                  select(i)
                  dialog.current.showModal()
                }}
              >
                <img src={p.url} alt={p.title} loading="lazy" />
                <span>{p.tag}</span>
              </button>
            ))}
          </div>
          <dialog
            ref={dialog}
            aria-label="Studio photographs"
            {...swipe}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') move(1)
              if (e.key === 'ArrowLeft') move(-1)
            }}
          >
            <button className="close" aria-label="Close photo" onClick={() => dialog.current.close()}>
              ×
            </button>
            <img src={images[index].url} alt={images[index].title} />
            {images[index].title}
            {[-1, 1].map((d) => (
              <Arrow key={d} dir={d} label="photo" action={move} />
            ))}
          </dialog>
        </div>
      </div>
    </section>
  )
}

function Reviews() {
  const reviews = useTestimonials()
  const [index, select] = useState(0)
  const [pause, setPause] = useState(false)
  useEffect(() => {
    if (pause || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(() => select((i) => (i + 1) % reviews.length), 7500)
    return () => clearInterval(timer)
  }, [pause, reviews.length])
  const current = reviews[index] || reviews[0]
  return (
    <section id="testimonials" onMouseEnter={() => setPause(true)} onMouseLeave={() => setPause(false)}>
      <div className="kicker">Client reviews</div>
      <blockquote key={current.id}>“{current.quote}”</blockquote>
      <div>
        {current.name} · {current.role}
      </div>
      <Dots items={reviews} label="Review" index={index} choose={select} />
      <ReviewForm />
    </section>
  )
}

function Menu({ content }) {
  const [category, setCategory] = useState(0)
  const groups = [...content.showcase, ...content.spaceShowcase].filter((g) => g.items?.length)
  const items = groups[category]?.items || groups[0]?.items
  const [active, setActive] = useState(0)
  if (!items) return null
  const item = items[active] || items[0]
  const studio = category - content.showcase.length
  const fallback =
    studio >= 0
      ? '/look/studio' + ([1, 2, 5, 0][studio] ?? 1) + '.webp'
      : treatment([0, 2, 3, 4][category] ?? 1)
  const defaultUrl = DEFAULT_CONTENT.spaceShowcase[studio]?.items[0]?.imageUrl
  return (
    <div className="wrap menu">
      <h2>Explore the studio</h2>
      <div className="categories">
        {groups.map((g, i) => (
          <button
            key={i}
            aria-pressed={category === i}
            onClick={() => {
              setCategory(i)
              setActive(0)
            }}
          >
            {g.items[0].title}
          </button>
        ))}
      </div>
      <div className="pair">
        <img
          loading="lazy"
          src={item.imageUrl && item.imageUrl !== defaultUrl ? item.imageUrl : fallback}
          alt={item.title}
        />
        <div>
          {items.map((it, i) => (
            <div className="entry" key={i}>
              <button aria-expanded={i === active} onClick={() => setActive(i)}>
                {it.title}
                <span>{i === active ? '−' : '+'}</span>
              </button>
              {i === active && <p>{it.description}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
export default function Home(props) {
  const { content } = props
  return (
    <>
      <Hero hero={content.hero} />
      <Services {...props} />
      <Looks services={props.services} />
      <div className="paper">
        <Menu content={content} />
      </div>
      <Gallery content={content} />
      <Reviews />
      <section className="paper" id="faq">
        <div className="wrap">
          <h2>Before your visit</h2>
          {content.faq.map((item, i) => (
            <details className="entry" key={i}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>
      <Contact />
    </>
  )
}
