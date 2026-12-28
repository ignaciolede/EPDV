import { $, $$, compu, quieto } from './util.js'

/* ¿Adentro o afuera? Elegís lo que te pasa y el mapa te dice qué conviene */
const sec = $('[data-elegir]'), botones = $$('button', sec), placas = $$('.elegir-mapa .placa-mapa', sec)
botones.forEach((b, i) => b.addEventListener('click', () => {
  botones.forEach((o, j) => o.setAttribute('aria-pressed', i === j))
  placas.forEach((p, j) => p.classList.toggle('activo', i === j))
  if (!compu.matches) $('.elegir-mapa', sec).scrollIntoView({ block: 'nearest', behavior: quieto ? 'auto' : 'smooth' })
}))
