import './ruta.js'
import { $, $$, compu, mapa } from './util.js'

/* 3. Qué ofrecemos: el scroll recorre la lista */
const sec = $('.oferta'), filas = $$('[data-oferta]'), placas = $$('[data-placas]'), mOferta = mapa($('.oferta .mapa'))
const enc = $('.oferta-encabezado')
let alto = 0
// En el celu el encabezado se va con el scroll y quedan fijos la lista y el mapa
const mideEnc = () => { alto = compu.matches ? 0 : enc.offsetHeight + 24; sec.style.setProperty('--enc', alto + 'px') }
mideEnc()
new ResizeObserver(mideEnc).observe(enc)
const tramo = () => sec.offsetHeight - innerHeight - alto
function eligeOferta(i) {
  if (filas[i].classList.contains('activo')) return
  filas.forEach((f, j) => { f.classList.toggle('activo', i === j); $('button', f).setAttribute('aria-expanded', i === j) })
  placas.forEach((p, j) => p.classList.toggle('activo', i === j))
  mOferta.ir(i)
}
filas.forEach((f, i) => $('button', f).addEventListener('click', () => scrollTo({ top: sec.offsetTop + alto + tramo() * (i + .5) / filas.length })))

let pedido = false
function alScroll() {
  pedido = false
  const y = scrollY - sec.offsetTop - alto, t = tramo()
  if (y > -innerHeight && y < t + innerHeight) eligeOferta(Math.max(0, Math.min(filas.length - 1, Math.floor(y / t * filas.length))))
}
const pide = () => { if (!pedido) { pedido = true; requestAnimationFrame(alScroll) } }
addEventListener('scroll', pide, { passive: true })
pide()
