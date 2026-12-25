import Matter from 'matter-js'
import { useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent, Ref } from 'react'
import './CompanionPile.css'
import { clamp, diameters, sizeFactors, spawnOrder } from './pileMath'

export type Companion = { id: string; src: string; name: string; alt?: string; href?: string }

export type CompanionPileHandle = {
  replay: () => void
  shake: (strength?: number) => void
  pop: (x: number, y: number, strength?: number) => void
}

export type CompanionPileProps = {
  items: Companion[]
  count?: number
  size?: number
  sizeVariance?: number
  fill?: number
  gravity?: number
  gravityX?: number
  bounce?: number
  friction?: number
  airFriction?: number
  spin?: number
  stagger?: number
  dragStiffness?: number
  throwStrength?: number
  popForce?: number
  hoverScale?: number
  shadow?: number
  showNames?: boolean
  draggable?: boolean
  paused?: boolean
  backgroundColor?: string
  onSelect?: (item: Companion, index: number) => void
  className?: string
  style?: CSSProperties
  ariaLabel?: string
  ref?: Ref<CompanionPileHandle>
}

const { Bodies, Body, Composite, Constraint, Engine, Sleeping } = Matter

const STEP = 1000 / 120
const MAX_SPEED = 45 // px per 16.67ms, the unit of Body.getVelocity
const MAX_SPIN = 0.35
const WALL = 400
const POP_RADIUS = 180

type Drag = {
  i: number // body index, or -1 for a press on empty space
  constraint: Matter.Constraint | null
  x0: number
  y0: number
  t0: number
  moved: boolean
  samples: [number, number, number][]
}

export default function CompanionPile(props: CompanionPileProps) {
  const {
    items, count: rawCount = 24, sizeVariance = 0.4, size = 116, fill = 0.4,
    gravity = 1, gravityX = 0, bounce = 0.32, friction = 0.3, airFriction = 0.012,
    hoverScale = 1.06, shadow = 0.5, draggable = true, paused = false,
    backgroundColor = 'transparent', className = '', style, ariaLabel = 'AI companions', ref,
  } = props
  const count = clamp(Math.round(rawCount), 1, 80)

  // Restart only when the contents change, never for a new array or callback.
  const key = items.map((c) => `${c.id}|${c.src}`).join() + `|${count}`
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const list = useMemo(() => (items.length ? spawnOrder(items.map((c) => c.id), count).map((k) => items[k]) : []), [key])

  const latest = useRef(props)
  latest.current = props
  const root = useRef<HTMLDivElement>(null)
  const nodes = useRef<(HTMLElement | null)[]>([])
  const pill = useRef<HTMLDivElement>(null)
  const api = useRef<CompanionPileHandle & { refresh: () => void; select: (i: number, e: MouseEvent) => void }>(null)
  const [failed, setFailed] = useState<Record<string, boolean>>({})

  useImperativeHandle(ref, () => ({
    replay: () => api.current?.replay(),
    shake: (s) => api.current?.shake(s),
    pop: (x, y, s) => api.current?.pop(x, y, s),
  }), [])

  useEffect(() => {
    const el = root.current
    if (!el || !list.length) return
    const n = list.length
    const p = () => latest.current
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const engine = Engine.create({ enableSleeping: true, gravity: { x: 0, y: 1, scale: 0.0015 }, positionIterations: 10, velocityIterations: 8, constraintIterations: 4 })
    const variance = p().sizeVariance ?? 0.4
    const factors = sizeFactors(n, variance)
    const bodies: (Matter.Body | null)[] = Array(n).fill(null)
    const prev = list.map(() => ({ x: 0, y: 0, a: 0 }))
    const drags = new Map<number, Drag>()
    let width = 0
    let height = 0
    let sizes: number[] = []
    let walls: Matter.Body[] = []
    let ceiling: Matter.Body | null = null
    let rect = el.getBoundingClientRect()
    let raf = 0
    let last = 0
    let acc = 0
    let calm = 0
    let visible = false
    let ready = false
    let started = false
    let dead = false
    let spawned = 0
    let nextSpawn = 0
    let columns: number[] = []
    let z = 1
    let dragged = false
    let hovered = -1
    let focused = -1
    let tapped = -1
    let tapTimer = 0
    let resizeRaf = 0
    let pillAt: { x: number; y: number; i: number } | null = null

    const material = () => ({
      restitution: p().bounce ?? 0.32,
      friction: p().friction ?? 0.3,
      frictionStatic: 0.5,
      frictionAir: p().airFriction ?? 0.012,
      density: 0.001,
      slop: 0.02,
    })

    const setSize = (i: number) => {
      const node = nodes.current[i]
      if (node) node.style.width = node.style.height = `${sizes[i]}px`
    }

    const paint = (i: number, alpha: number) => {
      const b = bodies[i]
      const node = nodes.current[i]
      if (!b || !node) return
      const q = prev[i]
      const r = sizes[i] / 2
      const x = q.x + (b.position.x - q.x) * alpha - r
      const y = q.y + (b.position.y - q.y) * alpha - r
      node.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`
      const img = node.firstElementChild as HTMLElement | null
      if (img) img.style.transform = `rotate(${(q.a + (b.angle - q.a) * alpha).toFixed(4)}rad)`
    }

    const remember = (i: number) => {
      const b = bodies[i]
      if (b) Object.assign(prev[i], { x: b.position.x, y: b.position.y, a: b.angle })
    }

    const add = (i: number, x: number, y: number) => {
      const b = Bodies.circle(x, y, sizes[i] / 2, material(), 40)
      bodies[i] = b
      Composite.add(engine.world, b)
      Body.setAngle(b, Math.random() * Math.PI * 2)
      remember(i)
      const node = nodes.current[i]
      if (node) node.style.visibility = 'visible'
      return b
    }

    const wakeAll = () => {
      calm = 0
      for (const b of bodies) if (b) Sleeping.set(b, false)
    }

    const buildWalls = () => {
      Composite.remove(engine.world, walls)
      const opts = { isStatic: true }
      const tall = height + 8000
      walls = [
        Bodies.rectangle(-WALL / 2, height - tall / 2 + WALL, WALL, tall, opts),
        Bodies.rectangle(width + WALL / 2, height - tall / 2 + WALL, WALL, tall, opts),
        Bodies.rectangle(width / 2, height + WALL / 2, width + WALL * 2, WALL, opts),
      ]
      Composite.add(engine.world, walls)
      if (ceiling) {
        Composite.remove(engine.world, ceiling)
        ceiling = null
      }
    }

    /** The top stays open until every photo is fully inside. */
    const closeTop = () => {
      if (ceiling || spawned < n) return
      if (bodies.some((b, i) => !b || b.position.y < sizes[i] / 2)) return
      ceiling = Bodies.rectangle(width / 2, -WALL / 2, width + WALL * 2, WALL, { isStatic: true })
      Composite.add(engine.world, ceiling)
    }

    const spawn = (i: number) => {
      const r = sizes[i] / 2
      if (!columns.length) {
        const cols = Math.max(1, Math.floor(width / Math.max(...sizes)))
        columns = Array.from({ length: cols }, (_, c) => ((c + 0.5) * width) / cols).sort(() => Math.random() - 0.5)
      }
      const x = clamp(columns.pop()! + (Math.random() - 0.5) * r, r, width - r)
      const b = add(i, x, -r - 2)
      const spin = p().spin ?? 0.5
      Body.setVelocity(b, { x: (Math.random() - 0.5) * 3 * spin, y: 6 })
      Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.2 * spin)
    }

    const step = () => {
      if (drags.size) wakeAll() // sleeping photos must fall when their support is dragged away
      bodies.forEach((_, i) => remember(i))
      Engine.update(engine, STEP)
      bodies.forEach((b, i) => {
        if (!b || b.isSleeping) return
        const { x, y } = b.position
        if (!Number.isFinite(x + y + b.angle) || x < -300 || x > width + 300 || y > height + 300 || y < -height - 600) {
          Composite.remove(engine.world, b)
          add(i, width / 2, -sizes[i])
          return
        }
        const v = Body.getVelocity(b)
        const speed = Math.hypot(v.x, v.y)
        if (speed > MAX_SPEED) Body.setVelocity(b, { x: (v.x * MAX_SPEED) / speed, y: (v.y * MAX_SPEED) / speed })
        const w = Body.getAngularVelocity(b)
        if (Math.abs(w) > MAX_SPIN) Body.setAngularVelocity(b, Math.sign(w) * MAX_SPIN)
      })
      closeTop()
    }

    const activeIndex = () => {
      for (const d of drags.values()) if (d.i >= 0) return d.i
      return tapped >= 0 ? tapped : hovered >= 0 ? hovered : focused
    }

    /** Returns true while the name pill is still catching up with its photo. */
    const movePill = () => {
      const tag = pill.current
      if (!tag) return false
      const i = activeIndex()
      const b = i >= 0 ? bodies[i] : null
      if (!b || p().showNames === false) {
        tag.style.opacity = '0'
        pillAt = null
        return false
      }
      const text = list[i].name
      if (tag.textContent !== text) tag.textContent = text
      const w = text.length * 7 + 20
      const tx = clamp(b.position.x - w / 2, 4, Math.max(4, width - w - 4))
      const ty = clamp(b.position.y - sizes[i] / 2 - 30, 4, height - 28)
      if (!pillAt || pillAt.i !== i) pillAt = { x: tx, y: ty, i }
      pillAt.x += (tx - pillAt.x) * 0.3
      pillAt.y += (ty - pillAt.y) * 0.3
      tag.style.transform = `translate3d(${pillAt.x.toFixed(1)}px, ${pillAt.y.toFixed(1)}px, 0)`
      tag.style.opacity = '1'
      return Math.abs(tx - pillAt.x) + Math.abs(ty - pillAt.y) > 0.5
    }

    const running = () => !dead && ready && started && visible && !document.hidden && !p().paused

    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }

    const start = () => {
      if (!raf && running()) {
        last = 0
        raf = requestAnimationFrame(frame)
      }
    }

    function frame(now: number) {
      raf = 0
      if (!running()) return
      const dt = last ? Math.min(50, now - last) : STEP
      last = now
      if (spawned < n && now >= nextSpawn) {
        spawn(spawned++)
        nextSpawn = now + (p().stagger ?? 55)
      }
      acc += dt
      for (let s = 0; acc >= STEP && s < 6; s++) {
        step()
        acc -= STEP
      }
      acc %= STEP
      bodies.forEach((_, i) => paint(i, acc / STEP))
      // A resting circle pile can creep for a long time: put it to sleep once it is visibly still.
      const still = bodies.every((b) => !b || b.isSleeping || (Body.getSpeed(b) < 0.12 && Math.abs(Body.getAngularVelocity(b)) < 0.006))
      calm = still && !drags.size && spawned === n ? calm + 1 : 0
      if (calm > 45) {
        bodies.forEach((b, i) => {
          if (!b) return
          Sleeping.set(b, true)
          remember(i)
          paint(i, 1)
        })
      }
      const pillMoving = movePill()
      const awake = spawned < n || drags.size > 0 || bodies.some((b) => b && !b.isSleeping)
      if (awake || pillMoving) raf = requestAnimationFrame(frame)
    }

    /** Reduced motion: build the settled pile before showing it. */
    const settleNow = () => {
      let x = 0
      let y = height
      let row = 0
      for (let i = 0; i < n; i++) {
        const d = sizes[i]
        if (x + d > width) {
          x = 0
          y -= row
          row = 0
        }
        add(i, x + d / 2, y - d / 2)
        x += d
        row = Math.max(row, d)
      }
      spawned = n
      for (let s = 0; s < 900; s++) step()
      bodies.forEach((b, i) => {
        if (!b) return
        Sleeping.set(b, true)
        remember(i)
        paint(i, 1)
      })
    }

    const begin = () => {
      if (started || !ready || !width) return
      started = true
      if (reduce) settleNow()
      else start()
    }

    const layout = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      if (!w || !h) return
      if (Math.abs(w - width) < 1 && Math.abs(h - height) < 2) return
      const oldW = width
      const oldH = height
      width = w
      height = h
      rect = el.getBoundingClientRect()
      const next = diameters(w, h, p().size ?? 116, p().fill ?? 0.4, factors)
      buildWalls()
      bodies.forEach((b, i) => {
        if (!b) return
        const f = next[i] / sizes[i]
        Body.scale(b, f, f)
        const r = next[i] / 2
        Body.setPosition(b, { x: clamp((b.position.x * w) / oldW, r, w - r), y: Math.min(h - (oldH - b.position.y), h - r) })
        Body.setVelocity(b, { x: 0, y: 0 })
      })
      sizes = next
      columns = []
      sizes.forEach((_, i) => setSize(i))
      wakeAll()
      bodies.forEach((_, i) => {
        remember(i)
        paint(i, 1)
      })
      begin()
      start()
    }

    const hop = (i: number) => {
      const b = bodies[i]
      if (!b || reduce) return
      wakeAll()
      Body.setVelocity(b, { x: (Math.random() - 0.5) * 3, y: -9 })
      Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.25)
    }

    const tap = (i: number, touch: boolean) => {
      hop(i)
      tapped = i
      window.clearTimeout(tapTimer)
      if (touch) hovered = -1
      tapTimer = window.setTimeout(() => {
        tapped = -1
        movePill()
      }, 1500)
      p().onSelect?.(list[i], i)
      movePill()
      start()
    }

    const pop = (x: number, y: number, strength = 1) => {
      if (reduce) return
      wakeAll()
      for (const b of bodies) {
        if (!b) continue
        const dx = b.position.x - x
        const dy = b.position.y - y
        const d = Math.hypot(dx, dy) || 1
        if (d >= POP_RADIUS) continue
        const k = (1 - d / POP_RADIUS) ** 2 * strength * (p().popForce ?? 1)
        const v = Body.getVelocity(b)
        Body.setVelocity(b, { x: v.x + (dx / d) * 14 * k, y: v.y + (dy / d) * 14 * k - 6 * k })
      }
      start()
    }

    const point = (e: PointerEvent) => ({ x: e.clientX - rect.left, y: e.clientY - rect.top })
    const indexOf = (target: EventTarget | null) => {
      const node = (target as Element | null)?.closest?.('.cp-body')
      return node ? nodes.current.indexOf(node as HTMLElement) : -1
    }

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || !started) return
      rect = el.getBoundingClientRect()
      dragged = false
      const { x, y } = point(e)
      let i = indexOf(e.target)
      const b = i >= 0 ? bodies[i] : null
      if (i >= 0 && (!b || Math.hypot(x - b.position.x, y - b.position.y) > sizes[i] / 2 + 2)) i = -1
      const d: Drag = { i, constraint: null, x0: e.clientX, y0: e.clientY, t0: e.timeStamp, moved: false, samples: [[e.timeStamp, x, y]] }
      if (b && i >= 0 && p().draggable !== false) {
        if ([...drags.values()].some((o) => o.i === i)) return
        const node = nodes.current[i]!
        e.preventDefault()
        node.setPointerCapture(e.pointerId)
        node.dataset.held = ''
        node.style.zIndex = String(++z)
        wakeAll()
        // pointB is the world-oriented offset at creation; Matter turns it with the body, so the grabbed spot stays grabbed.
        d.constraint = Constraint.create({
          pointA: { x, y },
          bodyB: b,
          pointB: { x: x - b.position.x, y: y - b.position.y },
          length: 0,
          stiffness: p().dragStiffness ?? 0.2,
          damping: 0.1,
        })
        Composite.add(engine.world, d.constraint)
      }
      drags.set(e.pointerId, d)
      start()
    }

    const onMove = (e: PointerEvent) => {
      const d = drags.get(e.pointerId)
      if (!d) return
      if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) >= (e.pointerType === 'touch' ? 10 : 6)) d.moved = dragged = true
      const { x, y } = point(e)
      d.samples.push([e.timeStamp, x, y])
      if (d.samples.length > 12) d.samples.shift()
      if (d.constraint) d.constraint.pointA = { x: clamp(x, 0, width), y: clamp(y, 0, height) }
      start()
    }

    const release = (id: number, e?: PointerEvent) => {
      const d = drags.get(id)
      if (!d) return
      drags.delete(id)
      const b = d.i >= 0 ? bodies[d.i] : null
      if (d.constraint) Composite.remove(engine.world, d.constraint)
      const node = d.i >= 0 ? nodes.current[d.i] : null
      if (node) delete node.dataset.held
      const isTap = e && !d.moved && e.timeStamp - d.t0 < 300
      if (isTap) {
        const at = point(e)
        if (d.i >= 0) tap(d.i, e.pointerType === 'touch')
        else pop(at.x, at.y)
      } else if (b && d.constraint) {
        // Throw from the last ~90ms; a pointer that was still before release just drops the photo.
        const recent = e ? d.samples.filter(([t]) => e.timeStamp - t <= 90) : []
        let vx = 0
        let vy = 0
        if (recent.length > 1) {
          const [t0, x0, y0] = recent[0]
          const [t1, x1, y1] = recent[recent.length - 1]
          const k = ((1000 / 60) * (p().throwStrength ?? 1)) / Math.max(8, t1 - t0)
          vx = (x1 - x0) * k
          vy = (y1 - y0) * k
        }
        const speed = Math.hypot(vx, vy)
        const cap = speed > MAX_SPEED ? MAX_SPEED / speed : 1
        Body.setVelocity(b, { x: vx * cap, y: vy * cap })
        wakeAll()
      }
      movePill()
      start()
    }

    const onUp = (e: PointerEvent) => release(e.pointerId, e)
    const onCancel = (e: PointerEvent) => release(e.pointerId)
    const onBlur = () => [...drags.keys()].forEach((id) => release(id))
    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      hovered = indexOf(e.target)
      movePill()
      start()
    }
    const onLeave = () => {
      hovered = -1
      movePill()
    }
    const onFocus = (e: FocusEvent) => {
      const node = e.target as HTMLElement
      focused = node.matches(':focus-visible') ? indexOf(node) : -1
      movePill()
      start()
    }
    const onBlurNode = () => {
      focused = -1
      movePill()
    }
    const onScroll = () => {
      rect = el.getBoundingClientRect()
    }
    const onVisibility = () => (document.hidden ? stop() : start())

    const events = [
      ['pointerdown', onDown], ['pointermove', onMove], ['pointerup', onUp], ['pointercancel', onCancel],
      ['lostpointercapture', onCancel], ['pointerover', onOver], ['pointerleave', onLeave],
      ['focusin', onFocus], ['focusout', onBlurNode],
    ] as [string, EventListener][]
    events.forEach(([type, fn]) => el.addEventListener(type, fn))
    window.addEventListener('blur', onBlur)
    window.addEventListener('scroll', onScroll, { passive: true, capture: true })
    window.addEventListener('resize', onScroll, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)

    const sizer = new ResizeObserver(() => {
      cancelAnimationFrame(resizeRaf)
      resizeRaf = requestAnimationFrame(layout)
    })
    sizer.observe(el)
    const seen = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (!visible) return stop()
        if (!started && entry.intersectionRatio >= 0.2) begin()
        else start()
      },
      { threshold: [0, 0.2] },
    )
    seen.observe(el)

    let waitTimer = 0
    const images = Promise.all(
      [...new Set(list.map((c) => c.src))].map((src) => {
        const img = new Image()
        img.src = src
        return img.decode().catch(() => {})
      }),
    )
    Promise.race([images, new Promise((done) => (waitTimer = window.setTimeout(done, 1500)))]).then(() => {
      if (dead) return
      ready = true
      layout()
      if (visible) begin()
    })

    api.current = {
      replay: () => {
        if (!ready) return
        onBlur()
        bodies.forEach((b, i) => {
          if (b) Composite.remove(engine.world, b)
          bodies[i] = null
          const node = nodes.current[i]
          if (node) node.style.visibility = 'hidden'
        })
        if (ceiling) Composite.remove(engine.world, ceiling)
        ceiling = null
        columns = []
        spawned = 0
        nextSpawn = 0
        started = false
        begin()
      },
      shake: (strength = 1) => {
        if (reduce) return
        wakeAll()
        for (const b of bodies) if (b) Body.setVelocity(b, { x: (Math.random() - 0.5) * 16 * strength, y: -Math.random() * 14 * strength })
        start()
      },
      pop,
      /** Physics or appearance props changed: update the running engine. */
      refresh: () => {
        engine.gravity.x = p().gravityX ?? 0
        engine.gravity.y = p().gravity ?? 1
        const m = material()
        for (const b of bodies) if (b) Object.assign(b, { restitution: m.restitution, friction: m.friction, frictionAir: m.frictionAir })
        if (width) {
          const next = diameters(width, height, p().size ?? 116, p().fill ?? 0.4, factors)
          if (next.some((d, i) => Math.abs(d - sizes[i]) > 0.5)) {
            const w = width
            width = w - 2 // force layout() to rescale
            layout()
          }
        }
        if (p().paused) stop()
        else if (started) {
          wakeAll()
          start()
        }
      },
      // Keyboard activation (and link clicks); pointer taps are handled on pointerup.
      select: (i, e) => {
        if (e.detail === 0) tap(i, false)
        else if (dragged) e.preventDefault()
      },
    }

    return () => {
      dead = true
      stop()
      cancelAnimationFrame(resizeRaf)
      window.clearTimeout(tapTimer)
      window.clearTimeout(waitTimer)
      sizer.disconnect()
      seen.disconnect()
      events.forEach(([type, fn]) => el.removeEventListener(type, fn))
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('scroll', onScroll, { capture: true })
      window.removeEventListener('resize', onScroll)
      document.removeEventListener('visibilitychange', onVisibility)
      Composite.clear(engine.world, false)
      Engine.clear(engine)
      api.current = null
    }
  }, [list, sizeVariance])

  useEffect(() => {
    api.current?.refresh()
  }, [gravity, gravityX, bounce, friction, airFriction, size, fill, paused])

  const seenIds = new Set<string>()
  return (
    <div
      ref={root}
      role="group"
      aria-label={ariaLabel}
      data-fixed={draggable ? undefined : ''}
      className={`cp ${className}`}
      style={{ backgroundColor, '--cp-shadow': 0.7 * shadow, '--cp-hover': hoverScale, ...style } as CSSProperties}
    >
      <div className="cp-stage">
        {list.map((c, i) => {
          const repeat = seenIds.has(c.id)
          seenIds.add(c.id)
          const Tag = c.href ? 'a' : 'button'
          return (
            <Tag
              key={`${i}-${c.src}`}
              ref={(node: HTMLElement | null) => {
                nodes.current[i] = node
              }}
              {...(c.href ? { href: c.href, draggable: false } : { type: 'button' as const })}
              className="cp-body"
              aria-label={c.alt ?? c.name}
              aria-hidden={repeat || undefined}
              tabIndex={repeat ? -1 : undefined}
              onClick={(e: MouseEvent) => api.current?.select(i, e)}
            >
              {failed[c.src] ? (
                <span className="cp-initial">{c.name.charAt(0)}</span>
              ) : (
                <img src={c.src} alt="" width={320} height={320} draggable={false} onError={() => setFailed((f) => ({ ...f, [c.src]: true }))} />
              )}
            </Tag>
          )
        })}
      </div>
      <div ref={pill} aria-hidden className="cp-pill" />
    </div>
  )
}
