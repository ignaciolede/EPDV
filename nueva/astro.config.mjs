import { defineConfig } from 'astro/config'

// La versión de prueba vive en ignaciolede.github.io/EPDV/nueva/.
// En el dominio definitivo se compila con BASE=/
const base = process.env.BASE ?? '/EPDV/nueva/'

// Direcciones viejas que tienen que seguir llevando a algún lado
const VIEJAS = {
  '/universal': 'universal-resorts/',
  '/universal/epic-universe': 'universal-resorts/epic-universe/',
  '/universal-home': 'universal-resorts/',
  '/universal-resorts/the-wizarding-world-of-harry-potter': 'universal-resorts/#harry-potter',
  '/disney-home': 'disney/',
  '/cruceros-disney': 'cruceros/',
  '/crucero-disney/crucero-disney': 'cruceros/',
  '/tickets-partuniversal': 'entradas/',
  '/nueva-york': 'otros-destinos/',
  '/consejos/donde-alojarse': 'alojamiento/',
  '/presupuestos-personalizados': '#cotizar',
}

export default defineConfig({
  site: process.env.SITE ?? 'https://ignaciolede.github.io',
  base,
  redirects: Object.fromEntries(Object.entries(VIEJAS).map(([de, a]) => [de, base + a])),
  build: { inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
})
