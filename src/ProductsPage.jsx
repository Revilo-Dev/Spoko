import React, { useEffect, useState } from 'react'
import site from './content/site.json'
import home from './content/home.json'
import products from './content/products.json'
import './products.css'

const pad = (value) => String(value).padStart(2, '0')

function Arrow({ diagonal = false }) {
  return <span className="arrow" aria-hidden="true">{diagonal ? '↗' : '→'}</span>
}

// One shared picture shape for the whole page: the middle (median) shape of all the main images,
// so every card lines up. Images are shown whole (never cropped) inside the frame.
function frameRatio(imageLists) {
  const ratios = imageLists
    .map((list) => list[0])
    .filter((first) => first && first.width && first.height)
    .map((first) => first.width / first.height)
    .sort((a, b) => a - b)
  if (!ratios.length) return 0.8
  const middle = Math.floor(ratios.length / 2)
  const median = ratios.length % 2 ? ratios[middle] : (ratios[middle - 1] + ratios[middle]) / 2
  return Math.min(Math.max(median, 0.6), 1.4)
}

function ProductCard({ item, images, index, tag }) {
  const [active, setActive] = useState(0)
  const current = images.length ? images[Math.min(active, images.length - 1)] : null
  const alt = current ? item.title + ' concept' + (current.label ? ' - ' + current.label : '') : ''
  const hasViews = images.length > 1

  return (
    <article className="service-card product-card reveal">
      {current ? (
        <div className="service-image">
          <img src={current.image} alt={alt} loading="lazy" />
        </div>
      ) : (
        <div className="service-image product-placeholder"><span>Image coming soon</span></div>
      )}
      <div
        className={hasViews ? 'product-thumbs' : 'product-thumbs product-thumbs-empty'}
        role={hasViews ? 'group' : undefined}
        aria-label={hasViews ? item.title + ' views' : undefined}
        aria-hidden={hasViews ? undefined : 'true'}
      >
        {hasViews && images.map((image, position) => (
          <button
            key={position}
            type="button"
            className={position === active ? 'product-thumb is-active' : 'product-thumb'}
            aria-label={'Show ' + (image.label || 'view ' + (position + 1))}
            aria-pressed={position === active}
            onClick={() => setActive(position)}
          >
            <img src={image.image} alt="" loading="lazy" />
          </button>
        ))}
      </div>
      <div className="service-meta"><span>{pad(index + 1)}</span><span>{tag}</span></div>
      <h3>{item.title}</h3><p>{item.text}</p>
    </article>
  )
}

export default function ProductsPage() {
  // Images are found automatically from public/assets/products/<product>/ (see scripts/product-images.mjs).
  // If a product has its own image list in the dashboard, that list is used instead.
  const [discovered, setDiscovered] = useState({})

  useEffect(() => {
    document.title = 'Products & Portfolio | Spoko'
    const controller = new AbortController()
    fetch(import.meta.env.BASE_URL + 'assets/products/index.json', { cache: 'no-store', signal: controller.signal })
      .then((response) => (response.ok ? response.json() : {}))
      .then((data) => { if (data && typeof data === 'object') setDiscovered(data) })
      .catch((error) => { if (error.name !== 'AbortError') console.error(error) })
    return () => controller.abort()
  }, [])

  const mailto = 'mailto:' + site.email + "?subject=Let's%20work%20together"
  const resolved = products.items.map((item) => (item.images && item.images.length ? item.images : (discovered[item.slug] ?? [])))
  const ratio = frameRatio(resolved)

  return (
    <main>
      <section className="intro section-pad" id="products">
        <div className="intro-main reveal">
          <p className="section-kicker"><span>01</span> {products.kicker}</p>
          <h2>{products.heading}<br /><em>{products.heading_emphasis}</em></h2>
          <p className="intro-description">{products.text}</p>
        </div>
        <div className="service-grid" style={{ '--product-frame-ratio': String(ratio) }}>
          {products.items.map((item, index) => (
            <ProductCard key={index} item={item} images={resolved[index]} index={index} tag={products.tag} />
          ))}
        </div>
      </section>

      <section className="products-disclaimer section-pad" aria-label="Concept disclaimer">
        <div className="products-disclaimer-box">
          <p className="products-disclaimer-title">{products.disclaimer_title}</p>
          <p className="products-disclaimer-text">{products.disclaimer}</p>
        </div>
      </section>

      <section className="contact section-pad" id="contact">
        <div className="contact-card reveal">
          <div className="contact-content">
            <p className="contact-kicker"><span className="orange-line"></span> {products.contact_kicker || home.contact.kicker}</p>
            <h2>{home.contact.heading} <em>{home.contact.heading_emphasis}</em></h2>
            <p className="contact-note">{products.contact_text || home.contact.text}</p>
          </div>
          <a className="contact-button" href={mailto}>{home.contact.button} <Arrow diagonal /></a>
        </div>
      </section>
    </main>
  )
}
