import { Link, useParams } from 'react-router-dom'
import { Book, Heart, ServicePhoto } from '../components/SalonUI'
export default function ServiceDetail({ services, toggle, saved }) {
  const { id } = useParams(),
    service = services.find((s) => s.id === id)
  return (
    <section className="detail paper">
      <div className="wrap">
        <Link to="/#services">← All services</Link>
        {service ? (
          <div className="pair">
            <ServicePhoto service={service} />
            <div>
              <div className="kicker">Aurélle Hair &amp; Beauty</div>
              <h1>{service.name}</h1>
              <p>{service.description}</p>
              <h3>{service.price}</h3>
              <div className="row">
                <Book service={service}>Book this service</Book>
                <button
                  aria-label="Save service"
                  aria-pressed={saved.includes(service.id)}
                  onClick={() => toggle(id)}
                >
                  <Heart active={saved.includes(id)} />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <h1>Service unavailable</h1>
        )}
      </div>
    </section>
  )
}
