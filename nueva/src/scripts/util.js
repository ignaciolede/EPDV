export const $ = (s, r = document) => r.querySelector(s)
export const $$ = (s, r = document) => [...r.querySelectorAll(s)]
export const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches
export const compu = matchMedia('(min-width: 900px)')


/* Mapa: cambia de foto dando vuelta sus tres pliegues */
export function mapa(el) {
  const fotos = JSON.parse(el.dataset.mapa)
  const falta = $('.falta', el)
  let giros = 0, actual = 0
  const precarga = (i) => { const im = new Image(); im.src = fotos[i].src; return im }
  return {
    total: fotos.length,
    get actual() { return actual },
    precarga,
    async ir(i) {
      if (i === actual) return
      actual = i
      await precarga(i).decode().catch(() => {})
      if (actual !== i) return
      giros++
      $$(giros % 2 ? '.dorso img' : '.frente img', el).forEach((im) => { im.src = fotos[i].src; im.style.objectPosition = fotos[i].foco })
      el.style.setProperty('--giros', giros)
      if (falta) falta.textContent = fotos[i].falta || ''
      if (fotos[i].alt) el.setAttribute('aria-label', fotos[i].alt)
    },
  }
}

/* Escena fija: mientras la sección pasa, avisa el avance (0 a 1) */
export function escena(sec, alAvanzar, margen = () => 0) {
  let pedido = false
  const mira = () => {
    pedido = false
    const y = -sec.getBoundingClientRect().top - margen(), t = sec.offsetHeight - innerHeight - margen()
    if (y > -innerHeight && y < t + innerHeight) alAvanzar(Math.max(0, Math.min(1, y / t)))
  }
  const pide = () => { if (!pedido) { pedido = true; requestAnimationFrame(mira) } }
  addEventListener('scroll', pide, { passive: true })
  addEventListener('resize', pide)
  mira()
  return pide
}
