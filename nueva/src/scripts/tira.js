import { $, quieto, compu, escena } from './util.js'

/* En compu la tira corre de costado mientras se baja; en el celu se pasa con el dedo */
const sec = $('[data-tira]')
if (sec && !quieto && compu.matches) {
  sec.classList.add('viva')
  const pista = $('.tira-pista', sec)
  const pide = escena(sec, (p) => { pista.style.transform = `translateX(${-p * (pista.scrollWidth - pista.clientWidth)}px)` })
  new ResizeObserver(pide).observe(pista)
}
