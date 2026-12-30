// Sample the actual chapter mark, then give every point a place on two other surfaces.
const canvas = document.querySelector('canvas')
const mobile = matchMedia('(max-width: 850px)')
const layers = [canvas]
let cachedWidth = 0
const stage = document.querySelector('.story')
const resources = document.querySelector('#resurser')
const leads = document.querySelector('#styrelse')
const orbit = document.querySelector('.orbit')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const logo = new Image()
const points = []
const tau = Math.PI * 2
const clamp = x => Math.max(0, Math.min(1, x))
const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x))

function sample() {
  const size = 440
  const ctx = canvas.getContext('2d')
  canvas.width = canvas.height = size
  ctx.drawImage(logo, 0, 0, size * 133 / 40, size)
  const pixels = ctx.getImageData(0, 0, size, size).data
  for (let i = 0; i < 14500; i++) {
    const x = Math.random() * size
    const y = Math.random() * size
    if (!pixels[(Math.floor(y) * size + Math.floor(x)) * 4 + 3]) continue
    const angle = Math.random() * tau
    const z = Math.random() * 2 - 1
    const radius = Math.sqrt(1 - z*z)
    const edge = Math.random()
    const side = i % 2 ? 1 : -1
    const depth = Math.random() ** 0.35
    // Trace the crest, straight sides and tapered base of the shield.
    const sx = edge < .3 ? edge / .3 : edge < .6 ? 1 : Math.cos((edge-.6)*3.93)
    const sy = edge < .3 ? -.95 + edge : edge < .6 ? (edge-.3)*2.5-.65 : .1 + (edge-.6)*2.1
    points.push({
      mark: [x/220-1, y/220-1, z*.09],
      shield: [side*sx*.78*depth, sy*depth, .45*(1-depth)],
      globe: [radius*Math.cos(angle), z, radius*Math.sin(angle)],
      cos: Math.cos(angle), sin: Math.sin(angle), light: Math.random()
    })
  }
  cachedWidth = 0
  resize()
}

function prepareLayers(width) {
  // Mobile scroll only changes compositor properties. Rasterize each pose once.
  const count = mobile.matches && !reduced.matches ? 3 : 1
  if (cachedWidth === width && layers.length === count) return
  cachedWidth = width
  lastProgress = -1
  while (layers.length > count) layers.pop().remove()
  while (layers.length < count) {
    const layer = document.createElement('canvas')
    canvas.before(layer)
    layers.push(layer)
  }
  for (const [index, layer] of layers.entries()) {
    layer.width = layer.height = width
    layer.style.opacity = index === 0 ? 1 : 0
    layer.style.transform = 'none'
    if (count === 3) draw(layer, index < 2, index === 0 ? 0 : 1)
    layer.classList.add('ready')
  }
}

function resize() {
  if (!points.length) return
  const density = mobile.matches ? Math.min(devicePixelRatio, 2) : devicePixelRatio
  const width = Math.min(1500, Math.floor(canvas.clientWidth * density))
  prepareLayers(width)
  // Match each change of shape to the corresponding navigation destination.
  const inset = parseFloat(getComputedStyle(resources).scrollMarginTop)
  shieldStart = resources.offsetTop - inset
  globeStart = leads.offsetTop - inset
  schedule()
}

let lastProgress = -1
let shieldStart = 0
let globeStart = 0
let pending = false
function schedule() {
  if (!pending) requestAnimationFrame(paint)
  pending = true
}

function paint() {
  pending = false
  if (!points.length) return
  const scroll = reduced.matches ? 0 : -stage.getBoundingClientRect().top
  if (!mobile.matches) {
    const height = leads.offsetTop - document.querySelector('.intro').offsetTop
    const progress = clamp(scroll / Math.max(height, 1))
    const beat = smooth((progress * 2 % 1 - .06) / .88)
    const mix = progress === 1 ? 1 : beat
    draw(canvas, progress < .5, mix)
    canvas.style.transform = 'rotate(' + Math.sin(mix * Math.PI) * 22 + 'deg)'
    orbit.style.strokeDashoffset = 1 - progress
    return
  }

  const first = scroll < shieldStart
  const segment = first ? scroll / shieldStart : (scroll - shieldStart) / (globeStart - shieldStart)
  const progress = (first ? 0 : .5) + clamp(segment) / 2
  if (progress === lastProgress) return
  lastProgress = progress
  const mix = smooth((segment - .08) / .84)
  if (layers.length === 3) {
    const position = first ? mix : 1 + mix
    layers.forEach((layer, index) => {
      const distance = clamp(Math.abs(position - index))
      layer.style.opacity = 1 - distance * distance
      layer.style.transform = 'rotate(' + ((position-index)*18) + 'deg) scale(' + (1-distance*.25) + ')'
    })
  } else {
    draw(canvas, true, 0)
  }
  orbit.style.strokeDashoffset = 1-progress
}

function draw(layer, first, mix) {
  const ctx = layer.getContext('2d')
  const burst = Math.sin(mix*Math.PI)
  const spin = mix*tau
  const cos = Math.cos(spin)
  const sin = Math.sin(spin)
  const width = layer.width
  const scale = width*.382
  ctx.clearRect(0,0,width,width)
  ctx.fillStyle = '#8bedff'
  for (const point of points) {
    const start = first ? point.mark : point.shield
    const end = first ? point.shield : point.globe
    const scatter = burst * point.light * .38
    const x = start[0]*(1-mix) + end[0]*mix + point.cos*scatter
    const y = start[1]*(1-mix) + end[1]*mix + point.sin*scatter
    const z = start[2]*(1-mix) + end[2]*mix
    const dx = x*cos + z*sin
    const dz = z*cos - x*sin
    const dot = width*(.0014 + point.light*.0034)
    ctx.globalAlpha = clamp(.24 + point.light*.7 + dz*.42)
    ctx.fillRect(width/2+dx*scale,width/2+y*scale,dot,dot)
  }
  ctx.globalAlpha = 1
  const crest = first ? mix : 1-mix
  ctx.lineWidth = width*.009
  ctx.strokeStyle = '#d6faff'
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.globalAlpha = crest**4
  ctx.fillStyle = '#d6faff'
  ctx.font = 'bold '+width*.11+'px monospace'
  ctx.textAlign = 'center'
  ctx.fillText('</>',width/2,width*.53)
  if (!first) {
    ctx.globalAlpha = mix**4 * .54
    ctx.lineWidth = width*.002
    for (const ratio of [.34,.7,1]) {
      ctx.beginPath()
      ctx.ellipse(width/2,width/2,scale*ratio,scale,-.3,0,tau)
      ctx.stroke()
      ctx.beginPath()
      ctx.ellipse(width/2,width/2,scale,scale*ratio,-.3,0,tau)
      ctx.stroke()
    }
  }
  ctx.globalAlpha = 1
}

logo.onload = sample
logo.src = 'assets/owasp.svg'
addEventListener('scroll', schedule, {passive:true})
const observer = new ResizeObserver(resize)
observer.observe(canvas)
observer.observe(stage)
observer.observe(resources)
addEventListener('resize', resize)
reduced.addEventListener('change', resize)
mobile.addEventListener('change', resize)
