import { defineConfig } from 'astro/config'

// La versión de prueba vive en ignaciolede.github.io/EPDV/nueva/.
// En el dominio definitivo se compila con BASE=/
export default defineConfig({
  site: process.env.SITE ?? 'https://ignaciolede.github.io',
  base: process.env.BASE ?? '/EPDV/nueva/',
  build: { inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
})
