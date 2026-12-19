import React, { useEffect, useState } from 'react'
import galleries from './content/galleries.json'
import './gallery.css'

const pad = (value) => String(value).padStart(2, '0')

function slugify(text) {
  const slug = String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  return slug || 'gallery'
}

export function Gallery({ layout = 'carousel', images = [], label = 'Gallery' }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const count = images.length

  useEffect(() => {
    if (layout === 'grid' || paused || count < 2) return undefined
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % count), 5000)
    return () => window.clearInterval(timer)
  }, [layout, paused, count])

  if (count === 0) return null

  if (layout === 'grid') {
    return (
      <div className="gallery-grid" role="list" aria-label={label}>
        {images.map((item, position) => (
          <figure className="gallery-grid-item" role="listitem" key={position}>
            <img src={item.image} alt={item.alt || ''} loading="lazy" />
            {item.caption && <figcaption>{item.caption}</figcaption>}
          </figure>
        ))}
      </div>
    )
  }

  const current = Math.min(index, count - 1)
  const previous = () => setIndex((value) => (value - 1 + count) % count)
  const next = () => setIndex((value) => (value + 1) % count)

  return (
    <div
      className="portfolio-gallery"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false) }}
    >
      <div className="portfolio-frame">
        {images.map((item, position) => (
          <img key={position} className={position === current ? 'portfolio-image is-active' : 'portfolio-image'} src={item.image} alt={item.alt || ''} aria-hidden={position !== current} />
        ))}
      </div>
      <div className="portfolio-controls">
        <span className="portfolio-count">{pad(current + 1)} <span>/</span> {pad(count)}</span>
        <div className="portfolio-dots" aria-label="Choose image">
          {images.map((item, position) => (
            <button key={position} type="button" className={position === current ? 'portfolio-dot is-active' : 'portfolio-dot'} aria-label={'Show image ' + (position + 1)} aria-current={position === current ? 'true' : undefined} onClick={() => setIndex(position)} />
          ))}
        </div>
        <div className="portfolio-arrows">
          <button type="button" aria-label="Previous image" onClick={previous}>←</button>
          <button type="button" aria-label="Next image" onClick={next}>→</button>
        </div>
      </div>
    </div>
  )
}

export function PortfolioGallery() {
  const gallery = galleries.portfolio ?? {}
  return <Gallery layout={gallery.layout} images={gallery.images ?? []} label="Portfolio" />
}

export function ExtraGalleries({ after }) {
  return (galleries.extra ?? []).map((gallery, position) => {
    if (gallery.placement !== after) return null
    const id = 'gallery-' + slugify(gallery.title)
    return (
      <section className="portfolio section-pad" id={id} key={id + '-' + position} aria-labelledby={id + '-title'}>
        <div className="portfolio-heading">
          <h2 id={id + '-title'}>{gallery.heading || gallery.title}{gallery.heading_emphasis ? ' ' : null}{gallery.heading_emphasis ? <em>{gallery.heading_emphasis}</em> : null}</h2>
        </div>
        <Gallery layout={gallery.layout} images={gallery.images ?? []} label={gallery.title} />
      </section>
    )
  })
}
