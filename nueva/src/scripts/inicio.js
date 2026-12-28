const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches
const compu = matchMedia('(min-width: 900px)')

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

/* Mapa: cambia de foto dando vuelta sus tres pliegues */
function mapa(el) {
  const fotos = JSON.parse(el.dataset.mapa)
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
      if (fotos[i].alt) el.setAttribute('aria-label', fotos[i].alt)
    },
  }
}

/* 1. Portada */
{
  const el = $('.portada .mapa'), m = mapa(el), st = $$('.portada-stickers img')
  let visible = true, reloj
  const pasa = () => { const i = (m.actual + 1) % m.total; m.ir(i); st.forEach((s, j) => s.classList.toggle('puesto', j === i)); m.precarga((i + 1) % m.total) }
  const anda = () => { clearInterval(reloj); if (!quieto) reloj = setInterval(() => visible && !document.hidden && pasa(), 4200) }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting }).observe(el)
  el.addEventListener('click', () => { pasa(); anda() })
  addEventListener('load', () => { m.precarga(1); anda() })
}

/* 2. Paquetes: en compu, el que tocás se abre */
$$('[data-poster]').forEach((p, _, todos) => {
  const abre = () => todos.forEach((o) => o.classList.toggle('activo', o === p))
  p.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') abre() })
  p.addEventListener('click', abre)
  p.addEventListener('focusin', abre)
  const h = $('h3', p); h.tabIndex = compu.matches ? 0 : -1
  compu.addEventListener('change', () => { h.tabIndex = compu.matches ? 0 : -1 })
})

/* 3. Qué ofrecemos: el scroll recorre la lista */
const sec = $('.oferta'), filas = $$('[data-oferta]'), placas = $$('[data-placas]'), mOferta = mapa($('.oferta .mapa'))
const enc = $('.oferta-encabezado')
let alto = 0
// En el celu el encabezado se va con el scroll y quedan fijos la lista y el mapa
const mideEnc = () => { alto = compu.matches ? 0 : enc.offsetHeight + 24; sec.style.setProperty('--enc', alto + 'px') }
mideEnc()
new ResizeObserver(mideEnc).observe(enc)
const tramo = () => sec.offsetHeight - innerHeight - alto
function eligeOferta(i) {
  if (filas[i].classList.contains('activo')) return
  filas.forEach((f, j) => { f.classList.toggle('activo', i === j); $('button', f).setAttribute('aria-expanded', i === j) })
  placas.forEach((p, j) => p.classList.toggle('activo', i === j))
  mOferta.ir(i)
}
filas.forEach((f, i) => $('button', f).addEventListener('click', () => scrollTo({ top: sec.offsetTop + alto + tramo() * (i + .5) / filas.length })))

/* 5. Cómo trabajamos: el avión recorre la ruta */
const ruta = $('.ruta'), base = $('.ruta-base'), hecha = $('.ruta-hecha'), avion = $('.avion'), pasos = $$('.ruta li')
let largo = 0, paradas = []
function trazaRuta() {
  const r = ruta.getBoundingClientRect()
  const pts = $$('.numero', ruta).map((n) => { const b = n.getBoundingClientRect(); return [b.left - r.left + b.width / 2, b.top - r.top + b.height / 2] })
  const v = !compu.matches
  const ini = v ? [pts[0][0] + 60, pts[0][1] - 66] : [-60, pts[0][1] + 60]
  const fin = v ? [pts[4][0] + 4, pts[4][1] + 108] : [r.width - 14, pts[4][1] - 84]
  const todos = [ini, ...pts, fin]
  const tramoCurvo = (a, b) => v ? `C${a[0] - 26} ${a[1] + (b[1] - a[1]) * .5} ${b[0] + 26} ${a[1] + (b[1] - a[1]) * .5} ${b[0]} ${b[1]}` : `C${(a[0] + b[0]) / 2} ${a[1]} ${(a[0] + b[0]) / 2} ${b[1]} ${b[0]} ${b[1]}`
  let d = `M${ini[0]} ${ini[1]}`; paradas = []
  for (let i = 1; i < todos.length; i++) { d += tramoCurvo(todos[i - 1], todos[i]); base.setAttribute('d', d); if (i < 6) paradas.push(base.getTotalLength()) }
  hecha.setAttribute('d', d); largo = base.getTotalLength(); hecha.style.strokeDasharray = `${largo} ${largo}`
}

let pedido = false
function alScroll() {
  pedido = false
  const y = scrollY - sec.offsetTop - alto, t = tramo()
  if (y > -innerHeight && y < t + innerHeight) eligeOferta(Math.max(0, Math.min(filas.length - 1, Math.floor(y / t * filas.length))))
  const r = ruta.getBoundingClientRect()
  if (largo && r.top < innerHeight * 1.2 && r.bottom > -200) {
    const p = quieto ? 1 : compu.matches ? (innerHeight * .82 - r.top) / (innerHeight * .55) : (innerHeight * .62 - r.top) / r.height
    const l = Math.max(0, Math.min(1, p)) * largo, a = base.getPointAtLength(Math.max(0, l - 2)), b = base.getPointAtLength(Math.min(largo, l + 2))
    hecha.style.strokeDashoffset = largo - l
    avion.setAttribute('transform', `translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2}) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI}) scale(1.25)`)
    pasos.forEach((li, i) => li.classList.toggle('pasado', l >= paradas[i] - 20))
  }
}
const pide = () => { if (!pedido) { pedido = true; requestAnimationFrame(alScroll) } }
addEventListener('scroll', pide, { passive: true })
const mide = new ResizeObserver(() => { trazaRuta(); pide() })
mide.observe(ruta)
document.fonts.ready.then(() => { trazaRuta(); pide() })

/* 8. Una novedad vencida no se muestra aunque la página no se haya vuelto a publicar */
{
  const d = new Date(), hoy = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  $$('[data-vence]').forEach((n) => { if (n.dataset.vence < hoy) n.remove() })
  const s = $('.novedades')
  if (s && !$('[data-vence]', s)) { s.remove(); $('.preguntas .borde').style.color = 'var(--frosted)' }
}

/* 9. Consulta */
{
  const f = $('#consulta'), globo = $('.globo'), ad = $('#adultos'), error = $('.error', f)
  const dato = (n) => (new FormData(f).get(n) || '').trim()
  const partes = () => {
    const n = +ad.value, chicos = dato('chicos')
    return ['¡Hola, Vero y Diego! Soy ', [dato('nombre'), 'tu nombre'], ', de ', [dato('pais'), 'tu país'], '. Quiero viajar a ', [dato('destino'), 'destino'], ' en ', [dato('cuando'), 'fecha'], n === 1 ? '. Viaja 1 adulto' : `. Somos ${n} adultos`, ...(chicos ? [' y chicos: ', [chicos, '']] : []), '.']
  }
  const pinta = () => globo.replaceChildren(...partes().map((p) => { if (typeof p === 'string') return p; const b = document.createElement('b'); b.textContent = p[0] || p[1]; b.classList.toggle('listo', !!p[0]); return b }))
  f.addEventListener('input', (e) => { e.target.removeAttribute('aria-invalid'); pinta() })
  $$('[data-suma]', f).forEach((b) => b.addEventListener('click', () => { ad.value = Math.max(1, Math.min(20, +ad.value + +b.dataset.suma)); pinta() }))
  $$('[data-destino]').forEach((a) => a.addEventListener('click', () => { const r = $(`[name=destino][value="${a.dataset.destino}"]`, f); if (r) { r.checked = true; pinta() } }))
  f.addEventListener('submit', (e) => {
    e.preventDefault()
    const falta = $$('input', f).filter((i) => !i.checkValidity())
    falta.forEach((i) => i.setAttribute('aria-invalid', 'true'))
    error.hidden = !falta.length
    if (falta.length) { error.textContent = falta[0].validity.typeMismatch ? 'Revisá el mail: parece incompleto.' : 'Nos falta algún dato para poder responderte.'; falta[0].focus(); return }
    const texto = partes().map((p) => typeof p === 'string' ? p : p[0]).join('') + `\nMail: ${dato('mail')}\nWhatsApp: ${dato('tel')}`
    open(`${f.dataset.wa}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener')
    error.hidden = false; error.textContent = '¡Listo! Seguimos por WhatsApp.'
  })
  pinta()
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
