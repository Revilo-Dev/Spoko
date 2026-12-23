import { defineConfig } from 'vite'
import { promoImagesPlugin } from './scripts/promo-images.mjs'
import { productImagesPlugin } from './scripts/product-images.mjs'

export default defineConfig({
  plugins: [promoImagesPlugin(), productImagesPlugin()],
})
