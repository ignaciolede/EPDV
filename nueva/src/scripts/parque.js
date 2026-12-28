import { $, $$, quieto, escena } from './util.js'

/* Portales: el mundo siguiente asoma dentro del mapa, que crece hasta ocupar toda la pantalla */
const sec = $('[data-portales]')
if (sec && !quieto) {
  sec.classList.add('viva')
  const mundos = $$('.mundo', sec), capas = $$('.mundo-foto', sec), textos = $$('.mundo-zocalo', sec), fijo = $('.portales-fijo', sec)
  const trazo = $('#mapa path'), largo = trazo.getTotalLength(), N = 150
  const puntos = Array.from({ length: N }, (_, i) => { const p = trazo.getPointAtLength(largo * i / N); return [p.x / 666.3 - .5, p.y / 748 - .5] })
  const suave = (t) => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t)
  let W, H
  const mide = () => { W = fijo.clientWidth; H = fijo.clientHeight; fijo.style.setProperty('--zocalo', '0px'); fijo.style.setProperty('--zocalo', Math.max(...textos.map((z) => z.offsetHeight)) + 'px') }
  mide()
  const pinta = (p) => {
    // El último mundo queda un momento en pantalla
    const x = Math.min(1, p * 1.1) * (mundos.length - 1), k = Math.min(mundos.length - 2, Math.floor(x)), t = x - k
    const chico = Math.min(W * .46, H * .36), lleno = Math.max(W * 1.18, H * 1.55 * .891)
    const asoma = suave(t / .2), cruza = Math.max(0, (t - .38) / .62) ** 2.2
    textos.forEach((z, i) => z.classList.toggle('activo', i === (t > .8 ? k + 1 : k)))
    capas.forEach((m, i) => {
      m.style.visibility = i === k || i === k + 1 ? 'visible' : 'hidden'
      if (i !== k + 1 || t > .99) { m.style.clipPath = 'none'; return }
      const w = chico * asoma + (lleno - chico) * cruza, h = w / .8908
      const cx = W / 2, cy = H * (.37 + .13 * Math.min(1, cruza * 2))
      m.style.clipPath = `polygon(${puntos.map(([a, b]) => `${(cx + a * w).toFixed(1)}px ${(cy + b * h).toFixed(1)}px`).join(',')})`
    })
  }
  const pide = escena(sec, pinta)
  new ResizeObserver(() => { mide(); pide() }).observe(fijo)
}
