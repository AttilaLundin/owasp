// Sample the actual chapter mark, then give every point a place on two other surfaces.
const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
const stage = document.querySelector('.story')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const logo = new Image()
const points = []
const tau = Math.PI * 2
const clamp = x => Math.max(0, Math.min(1, x))
const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x))

function sample() {
  const size = 440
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
      angle, light: Math.random()
    })
  }
  resize()
}

function resize() {
  canvas.width = canvas.height = Math.min(1500, canvas.clientWidth * devicePixelRatio)
  schedule()
}

let pending = false
function schedule() {
  if (!pending) requestAnimationFrame(paint)
  pending = true
}

function paint() {
  pending = false
  const height = document.querySelector("#styrelse").offsetTop - document.querySelector(".intro").offsetTop
  const progress = reduced.matches ? 0 : clamp(-stage.getBoundingClientRect().top / Math.max(height,1))
  const beat = smooth((progress*2 % 1 - .06)/.88)
  const first = progress < .5
  const mix = progress === 1 ? 1 : beat
  const burst = Math.sin(mix*Math.PI)
  const spin = mix*tau
  const width = canvas.width
  const scale = width*.382
  ctx.clearRect(0,0,width,width)
  ctx.fillStyle = '#8bedff'
  for (const point of points) {
    const start = first ? point.mark : point.shield
    const end = first ? point.shield : point.globe
    const scatter = burst * point.light * .38
    const x = start[0]*(1-mix) + end[0]*mix + Math.cos(point.angle)*scatter
    const y = start[1]*(1-mix) + end[1]*mix + Math.sin(point.angle)*scatter
    const z = start[2]*(1-mix) + end[2]*mix
    const dx = x*Math.cos(spin) + z*Math.sin(spin)
    const dz = z*Math.cos(spin) - x*Math.sin(spin)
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
  if (points.length) canvas.classList.add('ready')
  canvas.style.transform = 'rotate('+burst*22+'deg)'
  document.querySelector('.orbit').style.strokeDashoffset = 1-progress
}

logo.onload = sample
logo.src = 'assets/owasp.svg'
addEventListener('scroll', schedule, {passive:true})
addEventListener('resize', resize)
reduced.addEventListener('change', schedule)
