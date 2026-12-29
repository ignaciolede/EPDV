import { $, $$, quieto, compu, mapa } from './util.js'

/* Destacados, stickers y placas: se pegan una vez, al entrar en pantalla */
const vista = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visto'); vista.unobserve(e.target) } }), { threshold: .35 })
$$('mark, [data-sticker], [data-poster]').forEach((el) => vista.observe(el))

/* Stickers que se despegan y se vuelven a pegar donde quieras */
$$('[data-mueve]').forEach((s) => {
  let x = 0, y = 0, ini
  s.addEventListener('pointerdown', (e) => { s.setPointerCapture(e.pointerId); ini = [e.clientX - x, e.clientY - y]; s.classList.add('agarrado') })
  s.addEventListener('pointermove', (e) => { if (!ini) return; x = e.clientX - ini[0]; y = e.clientY - ini[1]; s.style.setProperty('--x', x + 'px'); s.style.setProperty('--y', y + 'px') })
  const suelta = () => { ini = null; s.classList.remove('agarrado') }
  s.addEventListener('pointerup', suelta)
  s.addEventListener('pointercancel', suelta)
})

/* Mapa principal: cambia de foto solo, y al tocarlo. Cada foto trae su sticker */
$$('[data-rota]').forEach((caja) => {
  const el = $('.mapa', caja), m = mapa(el), st = $$('.portada-stickers img', caja)
  let visible = true, reloj
  const pasa = () => { const i = (m.actual + 1) % m.total; m.ir(i); st.forEach((s, j) => s.classList.toggle('puesto', j === i)); m.precarga((i + 1) % m.total) }
  const anda = () => { clearInterval(reloj); if (!quieto) reloj = setInterval(() => visible && !document.hidden && pasa(), 4200) }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting }).observe(el)
  el.addEventListener('click', () => { pasa(); anda() })
  const empieza = () => { m.precarga(1); anda() }
  document.readyState === 'complete' ? empieza() : addEventListener('load', empieza)
})

/* Paquetes: en compu, el que tocás se abre */
$$('[data-poster]').forEach((p, _, todos) => {
  const abre = () => todos.forEach((o) => o.classList.toggle('activo', o === p))
  p.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') abre() })
  p.addEventListener('click', abre)
  p.addEventListener('focusin', abre)
  const h = $('h3', p); h.tabIndex = compu.matches ? 0 : -1
  compu.addEventListener('change', () => { h.tabIndex = compu.matches ? 0 : -1 })
})

/* Consulta */
{
  const f = $('#consulta'), globo = $('.globo'), ad = $('#adultos'), error = $('.error', f)
  const dato = (n) => (new FormData(f).get(n) || '').trim()
  const PEDIDOS = { 'Cruceros': ['Quiero viajar', 'en crucero'], 'Alojamiento': ['Quiero ayuda con', 'el alojamiento'], 'Entradas': ['Quiero comprar', 'entradas'], 'Otros destinos': ['Quiero viajar a', 'otro destino'] }
  const partes = () => {
    const n = +ad.value, chicos = dato('chicos'), d = dato('destino'), especial = PEDIDOS[d]
    return ['¡Hola, Vero y Diego! Soy ', [dato('nombre'), 'tu nombre'], ', de ', [dato('pais'), 'tu país'], `. ${especial ? especial[0] : 'Quiero viajar a'} `, [especial ? especial[1] : d, 'destino'], especial ? ' para ' : ' en ', [dato('cuando'), 'fecha'], n === 1 ? '. Viaja 1 adulto' : `. Somos ${n} adultos`, ...(chicos ? [' y chicos: ', [chicos, '']] : []), '.']
  }
  const pinta = () => globo.replaceChildren(...partes().map((p) => { if (typeof p === 'string') return p; const b = document.createElement('b'); b.textContent = p[0] || p[1]; b.classList.toggle('listo', !!p[0]); return b }))
  f.addEventListener('input', (e) => { e.target.removeAttribute('aria-invalid'); pinta() })
  $$('[data-suma]', f).forEach((b) => b.addEventListener('click', () => { ad.value = Math.max(1, Math.min(20, +ad.value + +b.dataset.suma)); pinta() }))
  $$('[data-destino]').forEach((a) => a.addEventListener('click', () => { const r = $(`[name=destino][value="${a.dataset.destino}"]`, f); if (r) { r.checked = true; pinta() } }))

  // En el celu se contesta de a poco: destino, viaje y datos
  let paso = 1
  const muestra = (n) => { paso = n; f.dataset.va = n; $('.paso-guia b', f).textContent = n; $$('[data-paso]', f).forEach((c) => c.classList.toggle('ahora', +c.dataset.paso === n)); error.hidden = true }
  const cambia = (n) => { muestra(n); f.scrollIntoView({ block: 'start' }) }
  const sigue = () => {
    const falta = $$(`[data-paso="${paso}"] input`, f).find((i) => !i.checkValidity())
    if (!falta) return cambia(paso + 1)
    falta.setAttribute('aria-invalid', 'true'); error.hidden = false
    error.textContent = paso === 1 ? 'Elegí un destino para seguir.' : 'Contanos una fecha aproximada para seguir.'
    if (paso > 1) falta.focus()
  }
  muestra(1)
  $('.paso-sigue', f).addEventListener('click', sigue)
  $('.paso-vuelve', f).addEventListener('click', () => cambia(paso - 1))
  $$('[data-destino]').forEach((a) => a.addEventListener('click', () => muestra(2)))

  f.addEventListener('submit', (e) => {
    e.preventDefault()
    if (!compu.matches && paso < 3) return sigue()
    const falta = $$('input', f).filter((i) => !i.checkValidity())
    if (falta.length && !compu.matches) muestra(+falta[0].closest('[data-paso]').dataset.paso)
    falta.forEach((i) => i.setAttribute('aria-invalid', 'true'))
    error.hidden = !falta.length
    if (falta.length) { error.textContent = falta[0].validity.typeMismatch ? 'Revisá el mail: parece incompleto.' : 'Nos falta algún dato para poder responderte.'; falta[0].focus(); return }
    const texto = partes().map((p) => typeof p === 'string' ? p : p[0]).join('') + `\nMail: ${dato('mail')}\nWhatsApp: ${dato('tel')}`
    open(`${f.dataset.wa}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener')
    error.hidden = false; error.textContent = '¡Listo! Seguimos por WhatsApp.'
  })
  pinta()
}

/* En el celu, el botón de la barra aparece recién cuando el de la portada ya no se ve */
{
  const b = $('main > section .boton[href="#cotizar"]'), primera = $('main > section')
  if (b && primera.contains(b)) new IntersectionObserver(([e]) => $('.barra').classList.toggle('sin-boton', e.isIntersecting || e.boundingClientRect.top > 0)).observe(b)
}

/* Menú de compu: "Qué ofrecemos" se despliega */
{
  const caja = $('.desplega'), b = $('button', caja)
  const abre = (si) => { caja.classList.toggle('abre', si); b.setAttribute('aria-expanded', si) }
  let mouse = false
  b.addEventListener('click', () => abre(mouse || !caja.classList.contains('abre')))
  caja.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') abre(mouse = true) })
  caja.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') abre(mouse = false) })
  caja.addEventListener('focusout', (e) => { if (!caja.contains(e.relatedTarget)) abre(false) })
  caja.addEventListener('keydown', (e) => { if (e.key === 'Escape') { abre(false); b.focus() } })
}

/* Menú del celu */
{
  const b = $('.hambur'), menu = $('.menu'), raiz = document.documentElement
  const abre = (si) => { raiz.classList.toggle('abierto', si); b.setAttribute('aria-expanded', si); b.setAttribute('aria-label', si ? 'Cerrar el menú' : 'Abrir el menú'); menu.inert = !si }
  b.addEventListener('click', () => abre(!raiz.classList.contains('abierto')))
  $$('a', menu).forEach((a) => a.addEventListener('click', () => abre(false)))
  $('.barra .boton').addEventListener('click', () => abre(false))
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && raiz.classList.contains('abierto')) { abre(false); b.focus() } })
  compu.addEventListener('change', () => abre(false))
}

/* Enlaces a páginas que todavía no existen */
{
  const aviso = $('.aviso'); let t
  $$('[data-pronto]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); aviso.hidden = false; clearTimeout(t); t = setTimeout(() => { aviso.hidden = true }, 2600) }))
}

/* Textos que se encienden palabra por palabra a medida que se leen */
if (!quieto) $$('[data-lee]').forEach((p) => {
  const palabras = p.textContent.trim().split(/\s+/).map((t) => { const s = document.createElement('span'); s.textContent = t; return s })
  p.replaceChildren(...palabras.flatMap((s) => [s, ' ']))
  let pedido = false
  const mira = () => {
    pedido = false
    const r = p.getBoundingClientRect(), n = (innerHeight * .86 - r.top) / (r.height + innerHeight * .28) * palabras.length
    palabras.forEach((s, i) => s.classList.toggle('leida', i < n))
  }
  addEventListener('scroll', () => { if (!pedido) { pedido = true; requestAnimationFrame(mira) } }, { passive: true })
  mira()
})

/* Un mapa, dos mundos: se da vuelta un pliegue por vez */
$$('[data-mezcla]').forEach((m) => {
  const pl = $$('.pliegue', m), giros = [0, 1, 0]
  let i = 0, visible = false
  new IntersectionObserver(([e]) => { visible = e.isIntersecting }).observe(m)
  if (!quieto) setInterval(() => { if (!visible || document.hidden) return; pl[i].style.setProperty('--giros', ++giros[i]); i = (i + 1) % 3 }, 1500)
})

/* Una novedad vencida no se muestra aunque la página no se haya vuelto a publicar */
{
  const d = new Date(), hoy = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  $$('[data-vence]').forEach((n) => { if (n.dataset.vence < hoy) n.remove() })
  const s = $('.novedades'), vacio = $('.sin-novedades')
  if (s && !$('[data-vence]', s)) {
    if (vacio) vacio.hidden = false
    else { s.remove(); $('.preguntas .borde').style.color = 'var(--frosted)' }
  }
}
