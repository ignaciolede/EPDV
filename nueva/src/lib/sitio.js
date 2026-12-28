import fs from 'node:fs'
import path from 'node:path'

const base = import.meta.env.BASE_URL

// Páginas que ya existen. Las que faltan muestran un aviso en lugar de un enlace roto.
const PAGINAS = {
  'Inicio': '',
  'Disney': 'disney/',
  'Magic Kingdom': 'disney/magic-kingdom/',
  'Epcot': 'disney/epcot/',
  'Hollywood Studios': 'disney/hollywood-studios/',
  'Animal Kingdom': 'disney/animal-kingdom/',
  'Universal': 'universal-resorts/',
  'Epic Universe': 'universal-resorts/epic-universe/',
  'Islands of Adventure': 'universal-resorts/universals-islands-of-adventure/',
  'Universal Studios Florida': 'universal-resorts/universal-studios/',
  'Volcano Bay': 'universal-resorts/volcano-bay/',
  'Cruceros': 'cruceros/',
  'Alojamiento': 'alojamiento/',
  'Entradas': 'entradas/',
  'Otros destinos': 'otros-destinos/',
  'Paquetes': 'paquetes/',
  'Cómo trabajamos': 'como-trabajamos/',
  'Nosotros': 'nosotros/',
  'Preguntas frecuentes': 'preguntas-frecuentes/',
  'Novedades': 'novedades/',
}
export const enlace = (nombre) => nombre in PAGINAS ? { href: base + PAGINAS[nombre] } : { href: '#', 'data-pronto': '' }

export const OFRECEMOS = ['Disney', 'Universal', 'Cruceros', 'Alojamiento', 'Entradas', 'Otros destinos']

// "TEXTO CON [DESTACADO]" -> el destacado del manual (p. 25)
export const titulo = (t) => t.replaceAll('&', '&amp;').replace(/\[(.+?)\]/g, '<mark>$1</mark>')

/* Fotos: se buscan por nombre en public/fotos. Mientras falta una, el marco queda armado con los
   colores de la marca y dice qué foto va. Para completarlo alcanza con subir el archivo con ese nombre. */
const FONDOS = {
  frosted: ['#A1E2F0', '#006EFF'], blue: ['#006EFF', '#A1E2F0'], indigo: ['#1B2E4D', '#A1E2F0'],
  coral: ['#FF7345', '#F7F3EB'], parchment: ['#F7F3EB', '#006EFF'],
}
const vacia = (color) => {
  const [fondo, linea] = FONDOS[color] ?? FONDOS.frosted
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 666 748" width="666" height="748" preserveAspectRatio="xMidYMid slice"><path fill="${fondo}" d="M0 0h666v748H0z"/><g fill="none" stroke="${linea}" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 17"><path d="M-20 620C130 660 180 470 330 480S560 330 690 150"/><path d="M-20 250C90 130 210 190 290 240S520 270 690 520"/></g></svg>`)}`
}
export function foto(nombre, { va = '', color = 'frosted', foco = '50% 50%', alt = '' } = {}) {
  const ext = nombre && ['webp', 'jpg', 'jpeg', 'png'].find((e) => fs.existsSync(path.join(process.cwd(), 'public/fotos', `${nombre}.${e}`)))
  return ext ? { src: `${base}fotos/${nombre}.${ext}`, foco, alt, falta: '' } : { src: vacia(color), foco: '50% 50%', alt: '', falta: va || nombre }
}
