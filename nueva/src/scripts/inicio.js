import './ruta.js'
import { $, $$, compu, mapa } from './util.js'

/* 3. Qué ofrecemos: en compu el scroll recorre la lista. En el celu es un índice y se marca el nombre que pasa por el medio */
const sec = $('.oferta'), filas = $$('[data-oferta]'), placas = $$('[data-placas]'), mOferta = mapa($('.oferta .mapa'))
const tramo = () => sec.offsetHeight - innerHeight
function eligeOferta(i) {
  if (filas[i].classList.contains('activo')) return
  filas.forEach((f, j) => { f.classList.toggle('activo', i === j); $('button', f).setAttribute('aria-expanded', i === j) })
  if (!compu.matches) return
  placas.forEach((p, j) => p.classList.toggle('activo', i === j))
  mOferta.ir(i)
}
filas.forEach((f, i) => $('button', f).addEventListener('click', () => scrollTo({ top: sec.offsetTop + tramo() * (i + .5) / filas.length })))

let pedido = false
function alScroll() {
  pedido = false
  let i
  if (compu.matches) {
    const y = scrollY - sec.offsetTop, t = tramo()
    if (y <= -innerHeight || y >= t + innerHeight) return
    i = Math.floor(y / t * filas.length)
  } else {
    const r = filas[0].parentElement.getBoundingClientRect()
    if (r.top > innerHeight || r.bottom < 0) return
    i = Math.floor((innerHeight * .55 - r.top) / r.height * filas.length)
  }
  eligeOferta(Math.max(0, Math.min(filas.length - 1, i)))
}
const pide = () => { if (!pedido) { pedido = true; requestAnimationFrame(alScroll) } }
addEventListener('scroll', pide, { passive: true })
pide()

/* En el celu las preguntas arrancan cerradas */
if (!compu.matches) $$('.preguntas details[open]').forEach((d) => { d.open = false })
