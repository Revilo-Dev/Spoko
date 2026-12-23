import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

const imageExtension = /\.(png|jpe?g|webp|avif|gif)$/i

// width/height read straight from the file (PNG, JPEG, WebP) so the page can reserve the right space
function imageSize(file) {
  try {
    const buf = readFileSync(file)
    if (buf.length > 24 && buf.toString('ascii', 1, 4) === 'PNG') {
      return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
    }
    if (buf[0] === 0xff && buf[1] === 0xd8) {
      let i = 2
      while (i + 9 < buf.length) {
        if (buf[i] !== 0xff) { i += 1; continue }
        const marker = buf[i + 1]
        if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) { i += 2; continue }
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
          return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) }
        }
        i += 2 + buf.readUInt16BE(i + 2)
      }
    }
    if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
      const chunk = buf.toString('ascii', 12, 16)
      if (chunk === 'VP8X') return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) }
      if (chunk === 'VP8 ') return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff }
      if (chunk === 'VP8L') {
        const bits = buf.readUInt32LE(21)
        return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 }
      }
    }
  } catch {
    // unreadable: the page measures it in the browser instead
  }
  return {}
}

function labelFromFile(file) {
  const base = file.replace(/\.[^.]+$/, '').replace(/^\d+[-_. ]*/, '').replace(/[-_]+/g, ' ').trim()
  return base ? base.charAt(0).toUpperCase() + base.slice(1) : ''
}

const byName = (a, b) => a.localeCompare(b, undefined, { numeric: true })

// { 'club-hoodie': [{ image, label, width, height }, ...], ... }
// Each product is a folder inside public/assets/products. Images are ordered by file name (1-, 2-, 3-...).
export function discoverProductImages(directory, base = '/') {
  const result = {}
  if (!existsSync(directory)) return result
  const entries = readdirSync(directory, { withFileTypes: true })

  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    const folder = path.join(directory, entry.name)
    const files = readdirSync(folder).filter((file) => imageExtension.test(file)).sort(byName)
    if (!files.length) continue
    result[entry.name] = files.map((file) => ({
      image: base + 'assets/products/' + encodeURIComponent(entry.name) + '/' + encodeURIComponent(file),
      label: labelFromFile(file),
      ...imageSize(path.join(folder, file)),
    }))
  }

  // a single loose file such as club-hoodie.png also works
  for (const entry of entries) {
    if (!entry.isFile() || !imageExtension.test(entry.name)) continue
    const slug = entry.name.replace(/\.[^.]+$/, '')
    if (result[slug]) continue
    result[slug] = [{
      image: base + 'assets/products/' + encodeURIComponent(entry.name),
      label: '',
      ...imageSize(path.join(directory, entry.name)),
    }]
  }
  return result
}

export function productImagesPlugin() {
  let config

  const directory = () => path.resolve(config.publicDir, 'assets/products')
  const indexUrl = () => config.base + 'assets/products/index.json'

  function serve(server) {
    server.middlewares.use((req, res, next) => {
      const pathname = new URL(req.url || '/', 'http://vite.local').pathname
      if (pathname !== indexUrl()) return next()
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.setHeader('Cache-Control', 'no-store')
      return res.end(JSON.stringify(discoverProductImages(directory(), config.base)))
    })
  }

  return {
    name: 'spoko-product-images',
    configResolved(resolvedConfig) {
      config = resolvedConfig
    },
    buildStart() {
      if (config.command !== 'build') return
      const images = discoverProductImages(directory(), config.base)
      this.emitFile({ type: 'asset', fileName: 'assets/products/index.json', source: JSON.stringify(images) })
      const total = Object.values(images).reduce((sum, list) => sum + list.length, 0)
      config.logger.info('Product images: found ' + total + ' image(s) in ' + Object.keys(images).length + ' folder(s).')
    },
    configureServer: serve,
    configurePreviewServer: serve,
  }
}
