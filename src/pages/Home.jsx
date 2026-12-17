import { useEffect, useRef, useState } from 'react'
import Hero from '../components/Hero'
import Services from '../components/Services'
import Contact from '../components/Contact'
import ReviewForm from '../components/ReviewForm'
import { Arrow, Book, Dots, useSwipe } from '../components/SalonUI'
import { useTestimonials } from '../hooks/useTestimonials'

const looks = [
  ['The silk blowout', 'layers', 'Soft layers, brushed out for a full, glossy finish.', 'scissors'],
  ['Honey ribbons', 'honey', 'Warm, hand-painted colour through loose waves.', 'color'],
  ['The French bob', 'bob', 'A soft fringe with a clean line at the jaw.', 'scissors'],
  ['Jasmine knot', 'bride', 'A low bridal knot with a scattering of flowers.', 'crown'],
]
function Looks({ services }) {
  const [index, choose] = useState(2)
  const move = (d) => choose((index + d + looks.length) % looks.length)
  const swipe = useSwipe(move)
  const [title, image, description, icon] = looks[index]
  return (
    <section id="looks" className="lookbook" {...swipe}>
      <div className="wrap">
        <div className="styles">
          <div className="kicker">The Aurélle lookbook</div>
          <h2>
            Find your <em>look</em>
          </h2>
          {looks.map(([name, photo], i) => (
            <button key={name} aria-label={name} aria-pressed={i === index} onClick={() => choose(i)}>
              <img src={'/aurelle/' + photo + '.webp'} alt="" loading="lazy" />
              <span>{name}</span>
              <small>0{i + 1}</small>
            </button>
          ))}
        </div>
        <div className="mirror" aria-live="polite">
          <div key={image} className="gilded">
            <img src={'/aurelle/' + image + '.webp'} alt={title} loading="lazy" />
          </div>
          {[-1, 1].map((d) => (
            <Arrow key={d} dir={d} action={move} label="look" />
          ))}
          <h3>{title}</h3>
          <p>{description}</p>
          <Book service={services.find((s) => s.icon === icon)}>Book this look</Book>
        </div>
      </div>
    </section>
  )
}

const rooms = ['mirror', 'reception', 'wash', 'lounge']
const captions = ['The styling chair', 'A warm welcome', 'The wash ritual', 'The lounge']
function Gallery({ content }) {
  const [index, select] = useState(0)
  const dialog = useRef()
  const move = (d) => select((i) => (i + d + rooms.length) % rooms.length)
  const swipe = useSwipe(move)
  const text = content.spaceShowcase.flatMap((group) => group.items)
  return (
    <section id="gallery" className="paper">
      <div className="kicker">Studio inspiration</div>
      <h2>
        The Aurélle <em>moodboard</em>
      </h2>
      <div className="photos">
        {rooms.map((photo, i) => (
          <button
            key={photo}
            onClick={() => {
              select(i)
              dialog.current.showModal()
            }}
          >
            <img src={'/aurelle/' + photo + '.webp'} alt={captions[i]} loading="lazy" />
            <span>
              {captions[i]} <b>↗</b>
            </span>
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-label="Studio inspiration"
        {...swipe}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') move(1)
          if (e.key === 'ArrowLeft') move(-1)
        }}
      >
        <button className="close" aria-label="Close photo" onClick={() => dialog.current.close()}>
          ×
        </button>
        <img src={'/aurelle/' + rooms[index] + '.webp'} alt={captions[index]} />
        <h3>{captions[index]}</h3>
        <p>{text[[0, 2, 1, 3][index]]?.description}</p>
        {[-1, 1].map((d) => (
          <Arrow key={d} dir={d} label="photo" action={move} />
        ))}
      </dialog>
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
  const swipe = useSwipe((d) => select((index + d + reviews.length) % reviews.length))
  return (
    <section id="testimonials" onMouseEnter={() => setPause(true)} onMouseLeave={() => setPause(false)}>
      <div className="wrap">
        <div>
          <div className="kicker">Client reviews</div>
          <h2>
            From the <em>chair</em>
          </h2>
          <ReviewForm />
        </div>
        <div className="quote" {...swipe}>
          <blockquote key={current.id}>“{current.quote}”</blockquote>
          <strong>{current.name}</strong>
          <span>{current.role}</span>
          <Dots items={reviews} label="Review" index={index} choose={select} />
        </div>
      </div>
    </section>
  )
}

function Guide({ content, services }) {
  const [index, select] = useState(0)
  const groups = content.showcase.filter((g) => g.items?.length)
  const items = groups[index]?.items || groups[0]?.items
  if (!items) return null
  const image = ['blowout', 'facial', 'nails', 'bride'][index] || 'spa'
  const icon = ['scissors', 'sparkle', 'hand', 'crown'][index]
  return (
    <section className="guide paper" id="guide">
      <div className="wrap">
        <div className="guidePhoto">
          <img key={image} loading="lazy" src={'/aurelle/' + image + '.webp'} alt={items[0].title} />
        </div>
        <div>
          <div className="kicker">Treatment guide</div>
          <h2>
            In the <em>details</em>
          </h2>
          <div className="categories">
            {groups.map((g, i) => (
              <button key={i} aria-pressed={index === i} onClick={() => select(i)}>
                {['Hair', 'Skin', 'Nails', 'Bridal'][i] || g.items[0].title}
              </button>
            ))}
          </div>
          <div key={index}>
            <p>{items[0].description}</p>
            {items.slice(1).map((item, i) => (
              <details name="guide" key={i}>
                <summary>{item.title}</summary>
                <p>{item.description}</p>
              </details>
            ))}
          </div>
          <Book service={services.find((s) => s.icon === icon)}>Plan a visit</Book>
        </div>
      </div>
    </section>
  )
}
export default function Home(props) {
  const { content, services } = props
  return (
    <>
      <Hero />
      <Services {...props} />
      <Looks services={services} />
      <Guide {...props} />
      <section className="bridal">
        <img
          src="/aurelle/atelier.webp"
          loading="lazy"
          alt="Stylist pinning gold flowers into a bride’s hair"
        />
        <div className="wrap">
          <div className="kicker">Aurélle Bridal</div>
          <h2>
            From the trial
            <br />
            to the <em>final pin.</em>
          </h2>
          <p>
            Bring your jewellery, your outfit and a few ideas. We’ll find a look that feels like you, from the
            first photograph to the last dance.
          </p>
          <Book service={services.find((s) => s.icon === 'crown')}>Plan my bridal look</Book>
        </div>
      </section>
      <section id="about" className="paper">
        <div className="wrap">
          <div>
            <div className="kicker">{content.about.eyebrow}</div>
            <h2>{content.about.title}</h2>
          </div>
          <div>
            <p>{content.about.lead}</p>
            <p>{content.about.body}</p>
          </div>
        </div>
      </section>
      <Gallery content={content} />
      <Reviews />
      <section className="paper" id="faq">
        <div className="wrap">
          <div>
            <div className="kicker">Questions &amp; answers</div>
            <h2>
              Before <em>your visit</em>
            </h2>
            <img src="/aurelle/brush.webp" alt="" loading="lazy" />
          </div>
          <div>
            {content.faq.map((item, i) => (
              <details name="faq" key={i}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <Contact />
    </>
  )
}
