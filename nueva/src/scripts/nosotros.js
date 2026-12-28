import { $, $$, quieto, mapa, escena } from './util.js'

/* Historia: el año gira como un contador mientras el mapa cambia de foto */
const sec = $('[data-historia]'), pasos = $$('li', sec), ruedas = $$('[data-rueda] i', sec), m = mapa($('.mapa', sec))
let actual = -1
function va(i) {
  if (i === actual) return
  actual = i
  const anio = pasos[i].dataset.anio
  ruedas.forEach((r, k) => r.style.setProperty('--d', anio === 'Hoy' ? 10 : anio[k]))
  $('.anio', sec).classList.toggle('es-hoy', anio === 'Hoy')
  pasos.forEach((p, j) => p.classList.toggle('activo', i === j))
  m.ir(i)
}
if (!quieto) {
  sec.classList.add('viva')
  escena(sec, (p) => va(Math.min(pasos.length - 1, Math.floor(p * pasos.length))))
}
