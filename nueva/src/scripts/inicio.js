import { $, $$, quieto, compu, mapa } from './util.js'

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

/* 5. Cómo trabajamos: el avión recorre la ruta */
const ruta = $('.ruta'), base = $('.ruta-base'), hecha = $('.ruta-hecha'), avion = $('.avion'), pasos = $$('.ruta li')
let largo = 0, paradas = []
function trazaRuta() {
  const r = ruta.getBoundingClientRect()
  const pts = $$('.numero', ruta).map((n) => { const b = n.getBoundingClientRect(); return [b.left - r.left + b.width / 2, b.top - r.top + b.height / 2] })
  const v = !compu.matches
  const ini = v ? [pts[0][0] + 60, pts[0][1] - 66] : [-60, pts[0][1] + 60]
  const fin = v ? [pts[4][0] + 4, pts[4][1] + 108] : [r.width - 14, pts[4][1] - 84]
  const todos = [ini, ...pts, fin]
  const tramoCurvo = (a, b) => v ? `C${a[0] - 26} ${a[1] + (b[1] - a[1]) * .5} ${b[0] + 26} ${a[1] + (b[1] - a[1]) * .5} ${b[0]} ${b[1]}` : `C${(a[0] + b[0]) / 2} ${a[1]} ${(a[0] + b[0]) / 2} ${b[1]} ${b[0]} ${b[1]}`
  let d = `M${ini[0]} ${ini[1]}`; paradas = []
  for (let i = 1; i < todos.length; i++) { d += tramoCurvo(todos[i - 1], todos[i]); base.setAttribute('d', d); if (i < 6) paradas.push(base.getTotalLength()) }
  hecha.setAttribute('d', d); largo = base.getTotalLength(); hecha.style.strokeDasharray = `${largo} ${largo}`
}

let pedido = false
function alScroll() {
  pedido = false
  const y = scrollY - sec.offsetTop - alto, t = tramo()
  if (y > -innerHeight && y < t + innerHeight) eligeOferta(Math.max(0, Math.min(filas.length - 1, Math.floor(y / t * filas.length))))
  const r = ruta.getBoundingClientRect()
  if (largo && r.top < innerHeight * 1.2 && r.bottom > -200) {
    const p = quieto ? 1 : compu.matches ? (innerHeight * .82 - r.top) / (innerHeight * .55) : (innerHeight * .62 - r.top) / r.height
    const l = Math.max(0, Math.min(1, p)) * largo, a = base.getPointAtLength(Math.max(0, l - 2)), b = base.getPointAtLength(Math.min(largo, l + 2))
    hecha.style.strokeDashoffset = largo - l
    avion.setAttribute('transform', `translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2}) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI}) scale(1.25)`)
    pasos.forEach((li, i) => li.classList.toggle('pasado', l >= paradas[i] - 20))
  }
}
const pide = () => { if (!pedido) { pedido = true; requestAnimationFrame(alScroll) } }
addEventListener('scroll', pide, { passive: true })
const mide = new ResizeObserver(() => { trazaRuta(); pide() })
mide.observe(ruta)
document.fonts.ready.then(() => { trazaRuta(); pide() })

/* 8. Una novedad vencida no se muestra aunque la página no se haya vuelto a publicar */
{
  const d = new Date(), hoy = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  $$('[data-vence]').forEach((n) => { if (n.dataset.vence < hoy) n.remove() })
  const s = $('.novedades')
  if (s && !$('[data-vence]', s)) { s.remove(); $('.preguntas .borde').style.color = 'var(--frosted)' }
}
