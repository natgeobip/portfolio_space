import { useEffect, useRef, useState } from 'react'
import { asset } from '../utils.js'

// Diagramma "BIP Space: our role": ingranaggi animati che mostrano il flusso
// Space domain → competenze BIP Space → Downstream market (e ritorno).

// Profilo di un ingranaggio centrato in 0,0 (denti trapezoidali).
function gearPath(teeth, rOuter, rRoot) {
  const step = (Math.PI * 2) / teeth
  const pts = []
  for (let i = 0; i < teeth; i++) {
    const a = i * step
    ;[[0, rRoot], [0.2, rRoot], [0.32, rOuter], [0.68, rOuter], [0.8, rRoot]].forEach(([f, r]) => {
      const t = a + f * step
      pts.push(`${(r * Math.cos(t)).toFixed(2)} ${(r * Math.sin(t)).toFixed(2)}`)
    })
  }
  return `M${pts.join('L')}Z`
}

const C = { x: 495, y: 415 } // centro dell'ingranaggio principale

// Competenze dentro l'ingranaggio principale (x, y, raggio, colore, righe di testo)
const CAPS = [
  [392, 262, 40, 'navy', ['Building', 'Information', 'Modeling']],
  [484, 270, 56, 'red', ['Process mining', 'automation', 'fundamentals']],
  [566, 266, 26, 'red', ['Industry', '4.0']],
  [626, 300, 38, 'navy', ['Smart', 'Sensor for', 'IoT']],
  [566, 328, 30, 'navy', ['Digital', 'Twin']],
  [664, 350, 30, 'navy', ['Advanced', 'Analytics']],
  [358, 338, 42, 'navy', ['Awake data', 'driven', 'culture']],
  [362, 404, 30, 'red', ['Data', 'driven', 'RPA']],
  [624, 412, 46, 'grey', ['Define Data', 'Strategy']],
  [372, 474, 46, 'red', ['New Data', 'Architecture', 'Design']],
  [628, 494, 50, 'navy', ['Augmented', 'Intelligence', 'through Machine', 'Learning']],
  [420, 552, 48, 'navy', ['Data', 'centric cloud', 'transformation']],
  [488, 514, 25, 'red', ['Data', 'Gover-', 'nance']],
  [492, 580, 31, 'red', ['Cyber', 'security']],
  [556, 548, 42, 'navy', ['Data', 'engineering', 'optimization']],
]

// Ingranaggi decorativi senza testo
const DECOR = [
  [430, 322, 14, 'red'], [302, 392, 16, 'red'], [326, 372, 9, 'grey'], [306, 436, 20, 'grey'],
  [604, 356, 12, 'red'], [586, 374, 10, 'grey'], [682, 438, 16, 'red'], [528, 494, 11, 'grey'],
  [456, 548, 9, 'grey'],
]

// Mercati downstream attorno all'ingranaggio rosso
const MARKETS = [
  [895, 272, 52, ['New', 'Mobility']],
  [990, 366, 28, ['…']],
  [988, 482, 54, ['Government']],
  [884, 580, 56, ['Smart', 'cities']],
]

const STROKE = { navy: '#2f3e55', red: '#e5322d', grey: '#9aa3b0' }

// "**parola**" → grassetto
function RichLine({ text, ...props }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/).filter(Boolean)
  return (
    <tspan {...props}>
      {parts.map((p, i) =>
        p.startsWith('**') ? <tspan key={i} fontWeight="700" fill="#1c2430">{p.slice(2, -2)}</tspan> : <tspan key={i}>{p}</tspan>
      )}
    </tspan>
  )
}

function Lines({ lines, size, lh = 1.15, y = 0, ...props }) {
  const start = y - ((lines.length - 1) * size * lh) / 2
  return (
    <text textAnchor="middle" fontSize={size} {...props}>
      {lines.map((l, i) => (
        <tspan key={i} x="0" y={start + i * size * lh} dominantBaseline="central">{l}</tspan>
      ))}
    </text>
  )
}

// Ingranaggio in posizione (x,y): il guscio esterno gestisce l'ingresso, quello interno la rotazione.
function Gear({ x, y, delay = 0, spin, children, className = '', shape }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={`role__pop ${className}`} style={{ '--d': `${delay}s` }}>
        <g className="role__spin" style={spin}>{shape}</g>
        {children}
      </g>
    </g>
  )
}

const spinStyle = (seconds, reverse) => ({ '--t': `${seconds}s`, animationDirection: reverse ? 'reverse' : 'normal' })

function SatelliteIcon() {
  return (
    <g fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" transform="translate(0 -22) rotate(-35)">
      <rect x="-9" y="-13" width="18" height="26" rx="2" />
      {[-1, 1].map((s) => (
        <g key={s}>
          <line x1={s * 9} y1="0" x2={s * 15} y2="0" />
          <rect x={s > 0 ? 15 : -45} y="-11" width="30" height="22" />
          <line x1={s > 0 ? 25 : -35} y1="-11" x2={s > 0 ? 25 : -35} y2="11" />
          <line x1={s > 0 ? 35 : -25} y1="-11" x2={s > 0 ? 35 : -25} y2="11" />
          <line x1={s > 0 ? 15 : -45} y1="0" x2={s > 0 ? 45 : -15} y2="0" />
        </g>
      ))}
      <line x1="0" y1="13" x2="0" y2="21" />
      <path d="M-11 21 A 11 11 0 0 0 11 21 Z" />
    </g>
  )
}

function MarketIcon() {
  const people = [[24, -40], [34, -18], [24, 4]]
  return (
    <g fill="none" stroke="#fff" strokeWidth="2.2" transform="translate(-6 0)">
      <rect x="-30" y="-46" width="26" height="52" />
      {[0, 1, 2, 3].map((r) => [0, 1].map((c) => (
        <rect key={`${r}${c}`} x={-25 + c * 10} y={-40 + r * 11} width="6" height="6" fill="#fff" stroke="none" />
      )))}
      {people.map(([px, py], i) => (
        <g key={i}>
          <line x1="-4" y1={-20} x2={px - 9} y2={py} strokeDasharray="2 3" />
          <circle cx={px} cy={py} r="9" />
          <circle cx={px} cy={py - 3} r="2.6" />
          <path d={`M${px - 5} ${py + 6} a5 4 0 0 1 10 0`} />
        </g>
      ))}
    </g>
  )
}

// Archi di flusso (ellisse attorno all'ingranaggio principale)
const RX = 322, RY = 312
const pt = (deg) => [C.x + RX * Math.cos((deg * Math.PI) / 180), C.y - RY * Math.sin((deg * Math.PI) / 180)]
const arc = (from, to) => {
  const [x1, y1] = pt(from), [x2, y2] = pt(to)
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${RX} ${RY} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`
}
const TOP_ARC = arc(158, 28)
const BOTTOM_ARC = arc(-22, -154)

export default function RoleGears({ role }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  const [motion, setMotion] = useState(true)

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (mq?.matches) setMotion(false)
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) { setVisible(true); return }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setVisible(true); io.disconnect() }
    }, { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const capDelay = (i) => 1.2 + i * 0.09

  return (
    <div ref={ref} className={`role ${visible ? 'is-in' : ''}`}>
      <svg className="role__svg" viewBox="0 90 1050 625" role="img"
        aria-label="BIP Space connects the space domain with the downstream market through data and digital capabilities">
        <defs>
          <marker id="role-arrow-dark" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0 L10 5 L0 10 Z" fill="#1c2430" />
          </marker>
          <marker id="role-arrow-red" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="8" markerHeight="8" orient="auto">
            <path d="M0 0 L10 5 L0 10 Z" fill="#c8102e" />
          </marker>
          <radialGradient id="role-glow">
            <stop offset="0" stopColor="#e5322d" stopOpacity=".35" />
            <stop offset="1" stopColor="#e5322d" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* flussi */}
        <g className="role__flow role__fade" style={{ '--d': '.5s' }}>
          <path id="role-top" d={TOP_ARC} className="role__arc" stroke="#1c2430" markerEnd="url(#role-arrow-dark)" />
        </g>
        <g className="role__flow role__fade" style={{ '--d': '3.4s' }}>
          <path id="role-bottom" d={BOTTOM_ARC} className="role__arc role__arc--red" stroke="#c8102e" markerEnd="url(#role-arrow-red)" />
        </g>
        {motion && visible && (
          <g>
            {[0, 1, 2].map((i) => (
              <circle key={`t${i}`} r="5" fill="#1c2430" className="role__dot">
                <animateMotion dur="6s" begin={`${1 + i * 2}s`} repeatCount="indefinite"><mpath href="#role-top" /></animateMotion>
              </circle>
            ))}
            {[0, 1, 2].map((i) => (
              <circle key={`b${i}`} r="5" fill="#e5322d" className="role__dot">
                <animateMotion dur="6s" begin={`${4 + i * 2}s`} repeatCount="indefinite"><mpath href="#role-bottom" /></animateMotion>
              </circle>
            ))}
          </g>
        )}

        {/* testi laterali */}
        <text className="role__label role__fade" style={{ '--d': '.3s' }} textAnchor="end" fontSize="17">
          {role.top.map((l, i) => <RichLine key={i} text={l} x="208" y={208 + i * 22} />)}
        </text>
        <text className="role__label role__fade" style={{ '--d': '3.6s' }} textAnchor="end" fontSize="17">
          {role.bottom.map((l, i) => <RichLine key={i} text={l} x="232" y={622 + i * 22} />)}
        </text>

        {/* mercati downstream (dietro l'ingranaggio rosso) */}
        {MARKETS.map(([x, y, r, lines], i) => (
          <Gear key={lines[0]} x={x} y={y} delay={2.9 + i * 0.15} spin={spinStyle(30 * (r / 50), false)}
            shape={<path d={gearPath(Math.max(7, Math.round(r / 6.5)), r, r * 0.8)} fill="#2f3e55" />}>
            <Lines lines={lines} size={r < 40 ? 18 : 13} className="role__market" />
          </Gear>
        ))}

        {/* ingranaggio principale */}
        <Gear x={C.x} y={C.y} delay={0.7} className="role__main" spin={spinStyle(120, false)}
          shape={<path d={gearPath(40, 278, 250)} fill="#2f3e55" />}>
          <circle r="236" fill="#fff" />
          <circle r="229" fill="#2f3e55" />
          <circle r="220" fill="#fff" />
        </Gear>

        {/* ingranaggi laterali */}
        <Gear x={C.x - 354} y={C.y} delay={0} spin={spinStyle(42, true)}
          shape={<path d={gearPath(14, 102, 82)} fill="#2f3e55" />}>
          <SatelliteIcon />
          <text y="44" textAnchor="middle" className="role__big">Space domain</text>
        </Gear>
        <Gear x={C.x + 354} y={C.y} delay={2.6} className="role__market-hub" spin={spinStyle(42, true)}
          shape={<><circle r="120" fill="url(#role-glow)" className="role__glow" /><path d={gearPath(14, 102, 82)} fill="#c8102e" /></>}>
          <MarketIcon />
          <text textAnchor="middle" className="role__big">
            <tspan x="0" y="32">Downstream</tspan>
            <tspan x="0" y="54">market</tspan>
          </text>
        </Gear>

        {/* ingranaggi decorativi */}
        {DECOR.map(([x, y, r, c], i) => (
          <Gear key={i} x={x} y={y} delay={1.1 + i * 0.07} spin={spinStyle(6 + r / 3, i % 2 === 0)}
            shape={<path d={gearPath(8, r, r * 0.72)} fill="#fff" stroke={STROKE[c]} strokeWidth="2" />} />
        ))}

        {/* competenze */}
        {CAPS.map(([x, y, r, c, lines], i) => (
          <Gear key={lines.join(' ')} x={x} y={y} delay={capDelay(i)} className="role__cap"
            spin={spinStyle(14 + r / 2, i % 2 === 1)}
            shape={<>
              <path d={gearPath(Math.max(8, Math.round(r / 4.2)), r, r - Math.max(4, r * 0.14))} fill="#fff" stroke={STROKE[c]} strokeWidth="2.4" />
              <circle r={r - Math.max(4, r * 0.14) - 4} fill="none" stroke={STROKE[c]} strokeWidth="1" strokeDasharray="3 3" opacity=".6" />
            </>}>
            <Lines lines={lines} size={r < 32 ? 8.5 : 10} className="role__cap-text" />
          </Gear>
        ))}

        {/* BIP Space al centro */}
        <Gear x={C.x - 2} y={C.y} delay={0.95} className="role__core" spin={spinStyle(36, true)}
          shape={<path d={gearPath(11, 80, 64)} fill="#2f3e55" />}>
          <image href={asset('images/bip_logo.png')} x="-34" y="-38" width="68" height="47" preserveAspectRatio="xMidYMid meet" />
          <text y="30" textAnchor="middle" className="role__core-text">Space</text>
        </Gear>
      </svg>

      {/* su mobile i testi del diagramma sono troppo piccoli: elenco leggibile */}
      <ul className="role__caps">
        {CAPS.map(([, , , c, lines]) => (
          <li key={lines.join(' ')} className={c === 'red' ? 'is-red' : ''}>{lines.join(' ').replace('- ', '')}</li>
        ))}
      </ul>
    </div>
  )
}
