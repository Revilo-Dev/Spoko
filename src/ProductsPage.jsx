import React, { useEffect, useState } from 'react'
import site from './content/site.json'
import home from './content/home.json'
import products from './content/products.json'
import './products.css'

const pad = (value) => String(value).padStart(2, '0')

function Arrow({ diagonal = false }) {
  return <span className="arrow" aria-hidden="true">{diagonal ? '↗' : '→'}</span>
}

function ProductCard({ item, images, index, tag }) {
  const [active, setActive] = useState(0)
  const [measured, setMeasured] = useState(null)
  const current = images.length ? images[Math.min(active, images.length - 1)] : null
  const alt = current ? item.title + ' concept' + (current.label ? ' - ' + current.label : '') : ''

  // The picture frame takes the shape of the main (first) image, so nothing is cropped or stretched.
  // Very tall or very wide images are kept within a sensible range. Other angles fit inside the same frame.
  const first = images[0]
  const known = first && first.width && first.height ? first.width / first.height : null
  const ratio = measured || known
  const frameStyle = ratio ? { aspectRatio: String(Math.min(Math.max(ratio, 0.6), 1.8)) } : undefined

  const onLoad = (event) => {
    const { naturalWidth, naturalHeight } = event.currentTarget
    if (active === 0 && naturalWidth && naturalHeight) setMeasured(naturalWidth / naturalHeight)
  }

  return (
    <article className="service-card product-card reveal">
      {current ? (
        <div className="service-image" style={frameStyle}>
          <img src={current.image} alt={alt} loading="lazy" onLoad={onLoad} />
        </div>
      ) : (
        <div className="service-image product-placeholder"><span>Image coming soon</span></div>
      )}
      {images.length > 1 && (
        <div className="product-thumbs" role="group" aria-label={item.title + ' views'}>
          {images.map((image, position) => (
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
      )}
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

  return (
    <main>
      <section className="intro section-pad" id="products">
        <div className="intro-main reveal">
          <p className="section-kicker"><span>01</span> {products.kicker}</p>
          <h2>{products.heading}<br /><em>{products.heading_emphasis}</em></h2>
          <p className="intro-description">{products.text}</p>
        </div>
        <div className="service-grid">
          {products.items.map((item, index) => {
            const images = item.images && item.images.length ? item.images : (discovered[item.slug] ?? [])
            return <ProductCard key={index} item={item} images={images} index={index} tag={products.tag} />
          })}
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
