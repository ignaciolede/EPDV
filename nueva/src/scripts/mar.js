import { $, quieto } from './util.js'

/* El barco avanza a medida que se baja */
const mar = $('[data-mar]'), barco = $('.mar-barco', mar)
if (!quieto) {
  let pedido = false
  addEventListener('scroll', () => {
    if (pedido || scrollY > innerHeight * 1.3) return
    pedido = true
    requestAnimationFrame(() => { pedido = false; barco.style.setProperty('--x', scrollY / innerHeight * 55 + 'vw') })
  }, { passive: true })
}
