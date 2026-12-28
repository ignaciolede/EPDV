import { $, quieto, escena } from './util.js'

/* La tira corre de costado mientras se baja */
const sec = $('[data-tira]')
if (sec && !quieto) {
  sec.classList.add('viva')
  const pista = $('.tira-pista', sec)
  const pide = escena(sec, (p) => { pista.style.transform = `translateX(${-p * (pista.scrollWidth - pista.clientWidth)}px)` })
  new ResizeObserver(pide).observe(pista)
}
