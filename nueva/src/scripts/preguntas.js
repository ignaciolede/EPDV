import { $, $$ } from './util.js'

/* Cada respuesta tiene su enlace: al entrar con él se abre sola, y se puede copiar para mandarla */
const abre = () => {
  const d = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)))
  if (d?.tagName === 'DETAILS') { d.open = true; d.scrollIntoView({ block: 'center' }) }
}
addEventListener('hashchange', abre)
document.fonts.ready.then(abre)

$$('[data-copia]').forEach((b) => b.addEventListener('click', async () => {
  const url = new URL(`#${b.closest('details').id}`, location.href).href
  const listo = await navigator.clipboard.writeText(url).then(() => true, () => false)
  if (!listo) { location.hash = b.closest('details').id; return }
  b.textContent = 'Enlace copiado'
  setTimeout(() => { b.textContent = 'Copiar el enlace' }, 2000)
}))
