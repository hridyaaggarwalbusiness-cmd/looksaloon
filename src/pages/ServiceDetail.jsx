import { Link, useParams } from 'react-router-dom'
import { Book, Heart, ServicePhoto } from '../components/SalonUI'
const prep = {
  scissors:
    'Tell us how your hair dries naturally and how much time you like to spend styling it. A photo of a favourite cut helps, too.',
  color:
    'Bring a few shade references and let us know when you last coloured your hair. We’ll talk through placement and upkeep together.',
  crown:
    'Bring photos of your outfit and jewellery. We’ll plan where your dupatta sits and how you want the style to frame your face.',
  hand: 'Save a photo of your favourite nail shape or design and mention any existing gel when you request a slot.',
  sparkle:
    'Let us know about your current skincare routine and any sensitivities before we choose your facial.',
  leaf: 'Tell us which areas need the most attention and what level of pressure feels comfortable.',
}
export default function ServiceDetail({ services, toggle, saved }) {
  const { id } = useParams(),
    index = services.findIndex((s) => s.id === id),
    service = services[index],
    next = services[(index + 1) % services.length]
  if (!service)
    return (
      <section className="wrap detail">
        <h1>Service unavailable</h1>
        <Link to="/#services">← All services</Link>
      </section>
    )
  return (
    <section className="detail paper">
      <div className="spread">
        <div className="folio">
          <ServicePhoto service={service} />
          <span>№ {String(index + 1).padStart(2, '0')}</span>
        </div>
        <div className="notes">
          <Link to="/#services" className="under">
            ← All services
          </Link>
          <h1>{service.name}</h1>
          <h3>{service.price}</h3>
          <p>{service.description}</p>
          <div className="row">
            <Book service={service}>Book this service</Book>
            <button
              className="save"
              aria-label="Save service"
              aria-pressed={saved.includes(id)}
              onClick={() => toggle(id)}
            >
              <Heart active={saved.includes(id)} />
            </button>
          </div>
          {prep[service.icon] && (
            <aside>
              <div className="kicker">Before your visit</div>
              <p>{prep[service.icon]}</p>
            </aside>
          )}
        </div>
      </div>
      {services.length > 1 && (
        <Link to={'/services/' + next.id} className="nextService">
          <ServicePhoto service={next} />
          <div>
            <small>Next service</small>
            <h3>{next.name}</h3>
          </div>
          →
        </Link>
      )}
    </section>
  )
}
