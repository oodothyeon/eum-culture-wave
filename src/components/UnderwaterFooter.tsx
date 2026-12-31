import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { siteContent } from '../data/siteContent'

import foodShrimp from '../assets/images/food-shrimp.svg'
import foodBag from '../assets/images/food-bag.svg'
import foodCan from '../assets/images/food-can.svg'
import whaleSmile from '../assets/images/whale-smile.svg'
import whaleFrown from '../assets/images/whale-frown.svg'
import whaleTear from '../assets/images/whale-tear.svg'

// Cross-section height: viewport-ratio driven — mobile 1/2, desktop 2/3 of the screen
// (set via Tailwind classes on the water div; the JS side reads the real pixel height)

/** Custom whale image if provided, otherwise the white line-art whale (SVG). */
function WhaleArt() {
  const [failed, setFailed] = useState(false)
  const faces = [
    { key: 'base', src: siteContent.footer.whaleImage },
    { key: 'smile', src: whaleSmile },
    { key: 'frown', src: whaleFrown },
    { key: 'tear', src: whaleTear },
  ]
  if (!failed) {
    return (
      <div className="relative h-[76px] w-[152px] lg:h-[95px] lg:w-[190px]" data-whale-pop>
        {faces.map((f, i) => (
          <img
            key={f.key}
            src={f.src}
            alt="whale"
            data-face={f.key}
            onError={i === 0 ? () => setFailed(true) : undefined}
            draggable={false}
            className={`absolute inset-0 h-full w-full -scale-x-100 object-contain transition-opacity duration-500 ${
              i === 0 ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
      </div>
    )
  }
  return <WhaleSvg />
}

/** White line-art whale (SVG), facing right. */
function WhaleSvg() {
  return (
    <svg viewBox="0 0 200 100" fill="none" aria-hidden="true" className="h-[76px] w-[152px] lg:h-[95px] lg:w-[190px]">
      {/* body */}
      <path
        d="M14 58 C 22 36, 52 22, 88 22 C 128 22, 162 38, 178 54 C 164 70, 128 80, 88 80 C 54 80, 26 72, 14 58 Z"
        stroke="white"
        strokeWidth="3.5"
        strokeLinejoin="round"
        fill="rgba(255,255,255,0.08)"
      />
      {/* tail flukes */}
      <path d="M15 57 C 7 50, 4 42, 6 33 C 12 40, 17 47, 20 53" stroke="white" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M15 60 C 8 66, 6 74, 8 82 C 13 75, 18 68, 21 62" stroke="white" strokeWidth="3.5" strokeLinecap="round" />
      {/* pectoral fin */}
      <path d="M96 79 C 100 89, 110 95, 119 92 C 112 86, 105 82, 99 79" stroke="white" strokeWidth="3" strokeLinecap="round" />
      {/* eye + smile */}
      <circle cx="159" cy="46" r="3.4" fill="white" />
      <path d="M148 62 C 155 66, 164 66, 171 61" stroke="white" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  )
}

/** One seamless, tileable sine-wave tile (repeated twice inside a 200%-wide track). */
function WaveTile({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M0 32 C 100 12, 200 12, 300 32 C 400 52, 500 52, 600 32 C 700 12, 800 12, 900 32 C 1000 52, 1100 52, 1200 32 L1200 60 L0 60 Z"
        fill="currentColor"
      />
    </svg>
  )
}

// Gesture-based swirl detection: accumulate the turning of the cursor's
// velocity vector. A circular motion turns the velocity vector by a full
// 2*pi regardless of circle size; straight sweeps barely turn it at all.
const TURN_WINDOW_MS = 1750
const MIN_CURSOR_SPEED = 0.225 // px per ms; below this, ignore as jitter
// touch screens get a more generous (smaller) turn threshold: taps/swipes are
// choppier than a mouse circle, so a full 315deg is hard to accumulate there
const turnRequired = () =>
  Math.PI * (window.matchMedia('(pointer: coarse)').matches ? 215 / 180 : 1.75)
// whale + bubble effect scale on touch screens
const effectScale = () => (window.matchMedia('(pointer: coarse)').matches ? 0.8 : 1)

export default function UnderwaterFooter() {
  const { footer } = siteContent

  const footerRef = useRef<HTMLElement>(null)
  const waterRef = useRef<HTMLDivElement>(null)
  const whaleRef = useRef<HTMLDivElement>(null)
  const bubblesRef = useRef<HTMLDivElement>(null)
  const foodsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const footer = footerRef.current
    const water = waterRef.current
    const whale = whaleRef.current
    const bubbles = bubblesRef.current
    if (!footer || !water || !whale || !bubbles) return

    // ---- whale state: damped spring toward cursor (fluid inertia) ----
    const S = {
      x: 0,
      y: 0,
      tx: 0,
      ty: 0,
      vx: 0,
      vy: 0,
      rot: 0,
      leap: 0, // brief breach above the waterline when flipping near the surface
      dir: 1, // facing; held constant during a flip so the head never swings left-right
      flipping: false,
    }
    let lastEat = -Infinity

    const initPos = () => {
      const r = footer.getBoundingClientRect()
      const wh = water.getBoundingClientRect().height
      S.x = S.tx = r.width * 0.5
      S.y = S.ty = wh * 0.55
      S.vx = S.vy = 0
    }
    initPos()
    window.addEventListener('resize', initPos)

    // ---- food objects (shrimp / bag / can) scattered in the sea ----
    const FOOD_SRC = [foodShrimp, foodBag, foodCan]
    // half the food count on touch screens (smaller sea area)
    const isTouch = window.matchMedia('(pointer: coarse)').matches
    const FOOD_TARGET = isTouch ? 5 : 10
    const FOOD_MIN = isTouch ? 3 : 6
    const FOOD_MARGIN = 56 // keep away from edges so nothing parks in a corner
    const MIN_GAP = 110 // minimum spawn distance between food objects
    const MIN_GAP_SQ = MIN_GAP * MIN_GAP
    type Food = {
      el: HTMLImageElement
      x: number
      y: number
      vx: number
      vy: number // sink(+) / float(-)
      rot: number
      vr: number
      phase: number
      opacity: number
      face: 'smile' | 'frown' | 'tear'
      eaten: boolean
    }
    // food index -> whale face: shrimp=smile, bag=tear, can=frown
    const FOOD_FACE: Array<'smile' | 'frown' | 'tear'> = ['smile', 'tear', 'frown']
    const foods: Food[] = []

    const spawnFood = () => {
      const layer = foodsRef.current
      if (!layer || foods.length >= FOOD_TARGET) return
      const fr = footer.getBoundingClientRect()
      const wh = water.getBoundingClientRect().height
      const k = effectScale() * 0.95 // 95% of the previous size
      const el = document.createElement('img')
      const srcIdx = Math.floor(Math.random() * FOOD_SRC.length)
      el.src = FOOD_SRC[srcIdx]
      el.draggable = false
      el.style.cssText = `position:absolute;left:0;top:0;width:${Math.round(46 * k)}px;opacity:0;pointer-events:none;`
      layer.appendChild(el)
      const sink = Math.random() < 0.6 // most sink, some float
      // pick a spot that doesn't overlap existing food (min distance), retry a few times
      let fx = 0
      let fy = 0
      for (let attempt = 0; attempt < 12; attempt++) {
        fx = FOOD_MARGIN + Math.random() * Math.max(1, fr.width - FOOD_MARGIN * 2)
        fy = 30 + Math.random() * Math.max(1, wh - 90)
        const clear = foods.every((o) => Math.hypot(o.x - fx, o.y - fy) >= MIN_GAP)
        if (clear || attempt === 11) break
      }
      const f: Food = {
        el,
        x: fx,
        // spawn slightly above the target depth, then drop/settle into place
        y: fy,
        vx: (Math.random() - 0.5) * 0.26,
        vy: sink ? 0.18 + Math.random() * 0.15 : -(0.09 + Math.random() * 0.09),
        rot: Math.random() * 360,
        vr: (Math.random() - 0.5) * 0.9,
        phase: Math.random() * Math.PI * 2,
        opacity: 0,
        face: FOOD_FACE[srcIdx],
        eaten: false,
      }
      foods.push(f)
      const dropY = f.y
      f.y = dropY - 70 - Math.random() * 50 // start above, fall in
      gsap.fromTo(
        f,
        { y: f.y, opacity: 0 },
        { y: dropY, opacity: 0.92, duration: 2.8 + Math.random() * 2, ease: 'power1.out' },
      )
    }

    // initial scatter: 7-10 on desktop, half that (4-5) on touch screens
    const initialCount = isTouch ? 4 + Math.floor(Math.random() * 2) : 7 + Math.floor(Math.random() * 4)
    for (let i = 0; i < initialCount; i++) spawnFood()
    // periodic respawn: when below FOOD_MIN, trickle back up to FOOD_TARGET
    const respawnTimer = window.setInterval(() => {
      if (foods.filter((f) => !f.eaten).length < FOOD_MIN) spawnFood()
    }, 3000)

    // ---- gesture-based swirl detection (velocity-vector turning) ----
    let lastVAng: number | null = null
    let lastX = 0
    let lastY = 0
    let lastT = 0
    let turnAcc = 0
    let turnT = 0


    const spawnBubbles = () => {
      const k = effectScale() // smaller whale + bubbles on touch screens
      for (let i = 0; i < 14; i++) {
        const b = document.createElement('span')
        const size = (4 + Math.random() * 9) * k
        b.style.cssText = `position:absolute;left:0;top:0;width:${size}px;height:${size}px;border-radius:9999px;background:rgba(255,255,255,0.85);pointer-events:none;`
        bubbles.appendChild(b)
        const bx = S.x + (Math.random() - 0.5) * 70 * k
        const by = 16 // spawn at the waterline, not at the whale's depth
        gsap.fromTo(
          b,
          { x: bx, y: by, scale: 0.4, opacity: 0.95 },
          {
            x: bx + (Math.random() - 0.5) * 60 * k,
            y: by - (120 + Math.random() * 130) * k,
            scale: 1 + Math.random() * 0.8,
            opacity: 0,
            duration: 0.9 + Math.random() * 0.9,
            ease: 'power1.out',
            onComplete: () => b.remove(),
          },
        )
      }
    }

    // Rotation is a separate action: it fires once, after a fast circular
    // mouse gesture (velocity vector turns a full 2*pi). Implemented slow and
    // graceful; the breach falls back smoothly (time-based tween, no judder).
    let lastFlipEnd = -Infinity
    // In-place 360 spin only — no breach, the whale just keeps following the cursor.
    // The whale faces the direction of the swirl gesture (sign of accumulated turn).
    // Spin direction matches the swirl gesture (sign of accumulated turning):
    // counterclockwise gesture -> counterclockwise barrel roll
    const triggerFlip = (turnSign: number) => {
      if (S.flipping) return
      S.flipping = true
      spawnBubbles()
      // grin while airborne
      const faceEls = whale.querySelectorAll<HTMLElement>('[data-face]')
      faceEls.forEach((el) => {
        el.style.opacity = el.dataset.face === 'smile' ? '1' : '0'
      })
      // near the surface the spin breaches clearly above the waterline;
      // deep down it stays submerged
      const peak = S.y < 160 ? 1 : 0
      gsap
        .timeline({
          onComplete: () => {
            S.flipping = false
            lastFlipEnd = performance.now()
          },
        })
        .to(S, { leap: peak, duration: 0.7, ease: 'power1.out' }, 0)
        .to(S, { rot: S.rot + 360 * (turnSign >= 0 ? 1 : -1), duration: 2.2, ease: 'power1.inOut' }, 0.2)
        .to(S, { leap: 0, duration: 1.0, ease: 'power1.inOut' }, 1.6) // gentle drop back into the water
        .call(() => {
          // back to the neutral face once the flip is done
          const els = whale.querySelectorAll<HTMLElement>('[data-face]')
          els.forEach((el) => {
            el.style.opacity = el.dataset.face === 'base' ? '1' : '0'
          })
        })
    }

    const onMove = (clientX: number, clientY: number) => {
      const r = footer.getBoundingClientRect()
      const x = clientX - r.left
      const y = clientY - r.top
      // cursor may roam freely in and out of the water (well above the waterline)
      if (x < -80 || x > r.width + 80 || y < -400 || y > r.height + 80) return

      // follow target always tracks the cursor (also during a flip), so after a
      // rotation there is no accumulated error and the whale glides back at the
      // same speed/sensitivity as normal movement — no sudden catch-up
      S.tx = Math.min(Math.max(x, 80), r.width - 80)
      // clamp so the whale's lower half never crosses the page's bottom edge
      // (footer is the last element — overflow there grows the scrollbar)
      S.ty = Math.min(Math.max(y, -20), r.height - 68)

      const now = performance.now()
      const dt = now - lastT

      // swirl gesture: the cursor's velocity vector keeps turning (circular
      // motion, any depth, any radius); straight fast moves barely turn it
      if (dt > 0) {
        const vx = x - lastX
        const vy = y - lastY
        const speed = Math.hypot(vx, vy) / dt // px per ms
        if (speed > MIN_CURSOR_SPEED) {
          const vAng = Math.atan2(vy, vx)
          if (lastVAng !== null) {
            let d = vAng - lastVAng
            while (d > Math.PI) d -= 2 * Math.PI
            while (d < -Math.PI) d += 2 * Math.PI
            if (now - turnT > TURN_WINDOW_MS) {
              turnAcc = 0
              turnT = now
            }
            turnAcc += d
            // fire once per gesture; cooldown prevents an immediate second flip
            if (Math.abs(turnAcc) >= turnRequired() && now - lastFlipEnd > 1000) {
              triggerFlip(Math.sign(turnAcc))
              turnAcc = 0
            }
          }
          lastVAng = vAng
        }
      }
      lastX = x
      lastY = y
      lastT = now
    }

    // touch: feed the same tracker with the first touch point so swirl
    // gestures work on mobile too (choppy taps count thanks to the
    // more generous turn threshold on coarse pointers)
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0]
      if (t) onMove(t.clientX, t.clientY)
    }
    const onMouse = (e: MouseEvent) => onMove(e.clientX, e.clientY)
    window.addEventListener('mousemove', onMouse, { passive: true })
    window.addEventListener('touchmove', onTouch, { passive: true })

    // ---- render loop: damped spring (stiffness + damping) for fluid glide ----
    // high stiffness + damping: tracks the cursor tip closely with little phase lag,
    // while staying smooth
    const DAMPING = 0.92
    // horizontal follow is the reference; vertical is tuned down to match its feel
    // (vertical also gets tilt rotation, which otherwise makes it feel faster)
    const STIFFNESS_X = 0.04
    const STIFFNESS_Y = 0.022
    const tick = () => {
      S.vx += (S.tx - S.x) * STIFFNESS_X
      S.vy += (S.ty - S.y) * STIFFNESS_Y
      S.vx *= DAMPING
      S.vy *= DAMPING
      // clamp peak velocity so the whale never snaps toward the cursor
      const MAX_V = 8
      const vMag = Math.hypot(S.vx, S.vy)
      if (vMag > MAX_V) {
        S.vx = (S.vx / vMag) * MAX_V
        S.vy = (S.vy / vMag) * MAX_V
      }
      // settle deadzone: when nearly at the target with almost no velocity,
      // snap exactly onto it so the whale never jitters left-right while idle
      if (Math.abs(S.tx - S.x) < 0.6 && Math.abs(S.vx) < 0.15) {
        S.x = S.tx
        S.vx = 0
      }
      if (Math.abs(S.ty - S.y) < 0.6 && Math.abs(S.vy) < 0.15) {
        S.y = S.ty
        S.vy = 0
      }
      S.x += S.vx
      S.y += S.vy
      // hard clamp the rendered position: a transformed absolutely-positioned
      // element past the footer's edge grows the document -> scrollbar flicker.
      // clamp by the whale's real half-size (desktop 190x95, mobile 152x76)
      const fr = footer.getBoundingClientRect()
      const halfW = whale.offsetWidth / 2 + 8
      const halfH = whale.offsetHeight / 2 + 8
      S.x = Math.min(Math.max(S.x, halfW), fr.width - halfW)
      S.y = Math.min(Math.max(S.y, -160), fr.height - halfH)
      // facing follows the cursor's horizontal direction with a wide deadband
      // (40px), frozen while a flip is running, and frozen entirely while the
      // whale is above the waterline — no left-right flipping or swimming tilt
      // in the air, so surface movement stays natural
      const renderY = S.y - S.leap * 140
      const aboveWater = renderY < 0
      // tilt weight fades smoothly with depth (0 above water, full 40px below) —
      // no hard on/off at the waterline, so no stutter while rotating at the surface
      const depthFactor = Math.max(0, Math.min(1, renderY / 40))
      if (!S.flipping && !aboveWater) {
        const dxTarget = S.tx - S.x
        if (Math.abs(dxTarget) > 40) S.dir = dxTarget > 0 ? 1 : -1
      }
      const tilt = depthFactor * Math.max(-12, Math.min(12, S.vy * 1.2))
      // fixed breach lift — independent of depth, so no position kink at the surface
      const lift = S.leap * 140
      whale.style.transform = `translate(${S.x}px, ${S.y - lift}px) translate(-50%, -50%) rotate(${S.rot + tilt}deg) scaleX(${S.dir})`

      // ---- food drift (current-like) + whale eating ----
      const wh = water.getBoundingClientRect().height
      const now2 = performance.now()
      const t = now2 / 1000
      const mouthX = S.x + S.dir * 70
      const mouthY = S.y - lift
      // gentle separation so drifting food never piles up on each other
      for (let i = 0; i < foods.length; i++) {
        const a = foods[i]
        if (a.eaten) continue
        for (let j = i + 1; j < foods.length; j++) {
          const b = foods[j]
          if (b.eaten) continue
          const dx = b.x - a.x
          const dy = b.y - a.y
          const d2 = dx * dx + dy * dy
          if (d2 < MIN_GAP_SQ && d2 > 0.01) {
            const d = Math.sqrt(d2)
            const push = ((MIN_GAP - d) / MIN_GAP) * 0.3
            const nx = dx / d
            const ny = dy / d
            a.x -= nx * push
            a.y -= ny * push
            b.x += nx * push
            b.y += ny * push
          }
        }
      }
      for (const f of foods) {
        if (f.eaten) continue
        // current: slow horizontal drift + gentle bobbing; bounce off margins
        f.x += f.vx + Math.sin(t * 0.375 + f.phase) * 0.09
        f.y += f.vy * 0.3 + Math.cos(t * 0.525 + f.phase) * 0.075
        f.rot += f.vr
        const minX = FOOD_MARGIN
        const maxX = fr.width - FOOD_MARGIN
        const minY = 30
        const maxY = wh - 24 // stay inside the water, above the info bar
        if (f.x < minX) { f.x = minX; f.vx = Math.abs(f.vx) }
        if (f.x > maxX) { f.x = maxX; f.vx = -Math.abs(f.vx) }
        if (f.y < minY) { f.y = minY; f.vy = Math.abs(f.vy) }
        if (f.y > maxY) { f.y = maxY; f.vy = -Math.abs(f.vy) }
        f.el.style.opacity = String(f.opacity)
        f.el.style.transform = `translate(${f.x}px, ${f.y}px) translate(-50%, -50%) rotate(${f.rot}deg)`
        // eat only when the whale's head / cursor actually reaches the food
        const d = Math.hypot(f.x - mouthX, f.y - mouthY)
        if (d < 70 && now2 - lastEat > 1800) {
          lastEat = now2
          f.eaten = true
          // kill any in-flight spawn-drop tween so it doesn't fight the eat tween on f.y
          gsap.killTweensOf(f)
          f.opacity = 0.92
          // food gets sucked into the mouth and shrinks away; progress-based so the
          // full animation always plays even if the food was already very close
          gsap.to(f, {
            x: mouthX,
            y: mouthY,
            rot: f.rot + 360,
            duration: 0.9,
            ease: 'power2.in',
            onUpdate: function () {
              const sc = 1 - this.progress()
              // 0.8 -> 0.7 구간에서 0까지 빠르게 페이드아웃
              if (sc < 0.8) {
                f.el.style.opacity = String(Math.max(0, (sc - 0.7) / 0.1))
              }
              f.el.style.transform = `translate(${f.x}px, ${f.y}px) translate(-50%, -50%) rotate(${f.rot}deg) scale(${Math.max(0.05, sc)})`
            },
            onComplete: () => {
              f.el.remove()
              const idx = foods.indexOf(f)
              if (idx >= 0) foods.splice(idx, 1)
            },
          })
          spawnBubbles()
          // face swap: crossfade to the food's expression, pop scale, revert after a beat
          // hide base, crossfade to the food's expression
          const faceEls = whale.querySelectorAll<HTMLElement>('[data-face]')
          faceEls.forEach((el) => {
            el.style.opacity = el.dataset.face === f.face ? '1' : '0'
          })
          const pop = whale.querySelector<HTMLElement>('[data-whale-pop]')
          if (pop) {
            gsap.fromTo(pop, { scale: 1 }, { scale: 1.08, duration: 0.18, ease: 'power2.out', yoyo: true, repeat: 1 })
          }
          window.setTimeout(() => {
            faceEls.forEach((el) => {
              el.style.opacity = el.dataset.face === 'base' ? '1' : '0'
            })
          }, 3500)
        }
      }
    }
    gsap.ticker.add(tick)

    return () => {
      window.removeEventListener('resize', initPos)
      window.removeEventListener('mousemove', onMouse)
      window.removeEventListener('touchmove', onTouch)
      window.clearInterval(respawnTimer)
      for (const f of foods) f.el.remove()
      gsap.ticker.remove(tick)
    }
  }, [])

  return (
    <footer id={footer.id} ref={footerRef} className="relative scroll-mt-24 overflow-x-clip">
      {/* ===== Shallow sea cross-section: pale sky blends seamlessly into water ===== */}
      <div
        ref={waterRef}
        className="relative h-[40vh] bg-gradient-to-b from-water-300 via-water-400 to-water-600 lg:h-[60vh]"
      >
        {/* delicate double sine-wave waterline */}
        <div className="wave-track-slow absolute -top-8 left-0 flex w-[200%] opacity-70 lg:-top-11">
          <WaveTile className="h-8 w-1/2 text-water-foam lg:h-12" />
          <WaveTile className="h-8 w-1/2 text-water-foam lg:h-12" />
        </div>
        <div className="wave-track absolute -top-6 left-0 flex w-[200%] lg:-top-9">
          <WaveTile className="h-[26px] w-1/2 text-white lg:h-10" />
          <WaveTile className="h-[26px] w-1/2 text-white lg:h-10" />
        </div>
      </div>

      {/* ===== Bottom info bar ??deep-water continuation ===== */}
      <div className="relative bg-gradient-to-b from-water-600 to-water-800 px-5 py-8 text-center">
        <p className="text-xs font-medium tracking-wide text-white sm:text-base">
          {/* mobile: two fixed lines, small enough that line 1 never wraps */}
          <span className="sm:hidden">
            {footer.bottomBar.split('\n')[0]}
            <br />
            {footer.bottomBar.split('\n')[1]}
          </span>
          {/* desktop: single line with pipe separators */}
          <span className="hidden sm:inline">{footer.bottomBar.replace('\n', ' | ')}</span>
        </p>
        <p className="mt-3 font-display text-[10px] tracking-wide text-water-300 sm:text-xs">{footer.copyright}</p>
      </div>

      {/* food + bubbles roam the entire footer (under the whale) */}
      <div ref={foodsRef} className="pointer-events-none absolute inset-0 z-10" />
      <div ref={bubblesRef} className="pointer-events-none absolute inset-0 z-10" />
      <div
        ref={whaleRef}
        className="absolute left-0 top-0 z-20 will-change-transform"
        style={{ animation: 'whale-idle 3.2s ease-in-out infinite' }}
      >
        <WhaleArt />
      </div>
    </footer>
  )
}
