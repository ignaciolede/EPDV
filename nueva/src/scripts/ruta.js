import { $, $$, quieto, compu } from './util.js'

/* El avión recorre la línea de vuelo y va prendiendo las paradas.
   data-ruta="pasos": en compu va de costado. data-ruta="zonas": siempre baja, en zigzag. */
$$('[data-ruta]').forEach((ruta) => {
  const base = $('.ruta-base', ruta), hecha = $('.ruta-hecha', ruta), avion = $('.avion', ruta), items = $$('li', ruta)
  const puntos = $$('.numero, .parada', ruta), zonas = ruta.dataset.ruta === 'zonas'
  let largo = 0, paradas = []
  const baja = () => zonas || !compu.matches

  function traza() {
    const r = ruta.getBoundingClientRect()
    const pts = puntos.map((n) => { const b = n.getBoundingClientRect(); return [b.left - r.left + b.width / 2, b.top - r.top + b.height / 2] })
    const v = baja(), p0 = pts[0], pn = pts[pts.length - 1]
    const ini = zonas ? [r.width / 2, -40] : v ? [p0[0] + 60, p0[1] - 66] : [-60, p0[1] + 60]
    const fin = zonas ? [r.width / 2, r.height + 20] : v ? [pn[0] + 4, pn[1] + 108] : [r.width - 14, pn[1] - 84]
    const todos = [ini, ...pts, fin], k = zonas ? 0 : 26
    const curva = (a, b) => v ? `C${a[0] - k} ${a[1] + (b[1] - a[1]) * .5} ${b[0] + k} ${a[1] + (b[1] - a[1]) * .5} ${b[0]} ${b[1]}` : `C${(a[0] + b[0]) / 2} ${a[1]} ${(a[0] + b[0]) / 2} ${b[1]} ${b[0]} ${b[1]}`
    let d = `M${ini[0]} ${ini[1]}`; paradas = []
    for (let i = 1; i < todos.length; i++) { d += curva(todos[i - 1], todos[i]); base.setAttribute('d', d); if (i <= pts.length) paradas.push(base.getTotalLength()) }
    hecha.setAttribute('d', d); largo = base.getTotalLength(); hecha.style.strokeDasharray = `${largo} ${largo}`
  }

  let pedido = false
  function mueve() {
    pedido = false
    const r = ruta.getBoundingClientRect()
    if (!largo || r.top > innerHeight * 1.2 || r.bottom < -200) return
    const p = quieto ? 1 : baja() ? (innerHeight * .62 - r.top) / r.height : (innerHeight * .82 - r.top) / (innerHeight * .55)
    const l = Math.max(0, Math.min(1, p)) * largo, a = base.getPointAtLength(Math.max(0, l - 2)), b = base.getPointAtLength(Math.min(largo, l + 2))
    hecha.style.strokeDashoffset = largo - l
    avion.setAttribute('transform', `translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2}) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI}) scale(1.25)`)
    items.forEach((li, i) => li.classList.toggle('pasado', l >= paradas[i] - (zonas ? 160 : 20)))
  }
  const pide = () => { if (!pedido) { pedido = true; requestAnimationFrame(mueve) } }
  addEventListener('scroll', pide, { passive: true })
  new ResizeObserver(() => { traza(); pide() }).observe(ruta)
  document.fonts.ready.then(() => { traza(); pide() })
})
