/**
 * @local/particle-background — blank-home background layer.
 *
 * Adapts the "points and lines" canvas particle animation as a
 * `conversation.hero.frame` layer: the canvas paints at negative z-index,
 * above the Conversation background and below all Conversation content.
 * Ink adapts to the host theme, and the system reduced-motion preference
 * renders one static frame instead of the animation loop.
 */
window.__ModuleLoader__.load({
  id: '@local/particle-background',
  factory(require) {
    const React = require('react')
    const { useCallback, useRef } = React
    const h = React.createElement

    const TAU = Math.PI * 2

    const lerp = (start, end, amt) => (1 - amt) * start + amt * end
    const dist = (x1, y1, x2, y2) => Math.hypot(x1 - x2, y1 - y2)
    const rand = (n = 1) => Math.random() * n

    /** Bright inherited label ink means the surface behind the canvas is dark. */
    function readThemeMode(canvas) {
      try {
        const m = /rgba?\(([^)]+)\)/.exec(getComputedStyle(canvas).color)
        if (m) {
          const [r, g, b] = m[1].split(',').map((n) => parseFloat(n))
          const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 2.55
          return luminance >= 50 ? 'dark' : 'light'
        }
      } catch { /* fall through to the dark default */ }
      return 'dark'
    }

    function attachParticles(canvas) {
      const ctx = canvas.getContext('2d')
      if (ctx === null) return { dispose() {} }

      const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
      const mode = readThemeMode(canvas)
      const strokeScale = mode === 'dark' ? 1 : 0.9
      canvas.style.opacity = mode === 'dark' ? '1' : '0.9'

      let width = 0
      let height = 0
      let dpr = Math.min(window.devicePixelRatio || 1, 2)
      let particles = []
      let connectDistance = 80
      let forceDistance = 160
      let raf = null
      let running = false
      const mouse = { x: -1e9, y: -1e9 }

      const makeParticle = () => ({
        x: rand(width),
        y: rand(height),
        angle: rand(TAU),
        speed: rand(0.15),
        normalSpeed: rand(0.15),
        oscAmplitudeX: rand(2),
        oscSpeedX: 0.001 + rand(0.008),
        oscAmplitudeY: rand(2),
        oscSpeedY: 0.001 + rand(0.008),
        connectDistance: rand(connectDistance),
        // The source material's palette: bright pink/magenta on dark surfaces,
        // the same family darkened ~50% on light ones.
        color: mode === 'dark'
          ? { r: 200 + rand(55), g: 150 + rand(105), b: 200 + rand(55) }
          : { r: (200 + rand(55)) * 0.5, g: (150 + rand(105)) * 0.5, b: (200 + rand(55)) * 0.5 },
      })

      const resize = () => {
        const rect = canvas.getBoundingClientRect()
        if (rect.width < 2 || rect.height < 2) return
        dpr = Math.min(window.devicePixelRatio || 1, 2)
        width = Math.round(rect.width)
        height = Math.round(rect.height)
        canvas.width = Math.round(width * dpr)
        canvas.height = Math.round(height * dpr)
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        forceDistance = Math.max(120, width * 0.1)
        const grew = particles.length === 0
          || rect.width > (resize.lastWidth || 0) * 1.25
          || rect.height > (resize.lastHeight || 0) * 1.25
        if (grew) {
          connectDistance = Math.max(50, width * 0.05)
          const count = Math.max(180, Math.min(600, Math.round((width * height) / 4500)))
          particles = Array.from({ length: count }, makeParticle)
        }
        resize.lastWidth = rect.width
        resize.lastHeight = rect.height
      }

      const update = (time) => {
        for (const p of particles) {
          p.x += (Math.cos(p.angle) + Math.cos(time * p.oscSpeedX) * p.oscAmplitudeX) * p.speed
          p.y += (Math.sin(p.angle) + Math.cos(time * p.oscSpeedY) * p.oscAmplitudeY) * p.speed
          p.speed = lerp(p.speed, p.normalSpeed, 0.1)
          if (p.x > width || p.x < 0) p.angle = Math.PI - p.angle
          if (p.y > height || p.y < 0) p.angle = -p.angle
          if (rand() < 0.005) p.oscAmplitudeX = rand(2)
          if (rand() < 0.005) p.oscSpeedX = 0.001 + rand(0.008)
          if (rand() < 0.005) p.oscAmplitudeY = rand(2)
          if (rand() < 0.005) p.oscSpeedY = 0.001 + rand(0.008)
          p.x = Math.max(-0.01, Math.min(p.x, width + 0.01))
          p.y = Math.max(-0.01, Math.min(p.y, height + 0.01))
        }
      }

      const render = (time) => {
        ctx.clearRect(0, 0, width, height)
        for (const p1 of particles) {
          for (const p2 of particles) {
            if (p1 === p2) continue
            const d = dist(p1.x, p1.y, p2.x, p2.y)
            if (d > p1.connectDistance) continue
            p1.speed = lerp(p1.speed, p1.speed + 0.05 / p1.connectDistance * d, 0.2)
            const opacity = (p1.connectDistance - d) / p1.connectDistance
            const swing = Math.sin(time * p1.oscSpeedX)
            const c = p1.color
            ctx.globalAlpha = opacity * strokeScale
            ctx.beginPath()
            ctx.moveTo(p1.x, p1.y)
            ctx.lineTo(p2.x, p2.y)
            ctx.strokeStyle = `rgb(${Math.floor(c.r * swing)}, ${Math.floor(c.g * 0.5 + c.g * 0.5 * swing)}, ${Math.floor(c.b)})`
            ctx.lineWidth = opacity * 4
            ctx.stroke()
          }
        }
        ctx.globalAlpha = 1
      }

      const frame = () => {
        raf = null
        const time = Date.now()
        update(time)
        render(time)
        if (running) raf = requestAnimationFrame(frame)
      }

      const start = () => {
        if (running) return
        running = true
        if (raf === null) raf = requestAnimationFrame(frame)
      }

      const stop = () => {
        running = false
        if (raf !== null) { cancelAnimationFrame(raf); raf = null }
      }

      const onMouseMove = (e) => {
        if (particles.length === 0) return
        const rect = canvas.getBoundingClientRect()
        const mx = e.clientX - rect.left
        const my = e.clientY - rect.top
        for (const p of particles) {
          const d = dist(mx, my, p.x, p.y)
          if (d < forceDistance && d > 0) {
            p.angle = Math.atan2(p.y - my, p.x - mx)
            p.speed = lerp(p.speed, (forceDistance - d) * 0.1, 0.2)
          }
        }
      }

      const observer = new ResizeObserver(() => {
        resize()
        if (!running && particles.length > 0) render(Date.now())
      })

      const onReducedChange = () => {
        if (reducedQuery.matches) {
          stop()
          render(Date.now())
        } else {
          start()
        }
      }

      resize()
      observer.observe(canvas)
      window.addEventListener('mousemove', onMouseMove, { passive: true })
      reducedQuery.addEventListener?.('change', onReducedChange)
      if (reducedQuery.matches) {
        render(Date.now())
      } else {
        start()
      }

      return {
        dispose() {
          stop()
          observer.disconnect()
          window.removeEventListener('mousemove', onMouseMove)
          reducedQuery.removeEventListener?.('change', onReducedChange)
        },
      }
    }

    const canvasStyle = {
      position: 'absolute',
      inset: 0,
      zIndex: -1,
      width: '100%',
      height: '100%',
      display: 'block',
      pointerEvents: 'none',
      color: 'var(--dsw-alias-label-secondary, #9aa3b2)',
    }

    function ParticleLayer(props) {
      const engineRef = useRef(undefined)
      const canvasRef = useCallback((canvas) => {
        engineRef.current?.dispose()
        engineRef.current = canvas === null ? undefined : attachParticles(canvas)
      }, [])
      return h(
        'div',
        { style: { display: 'contents' } },
        props.hero
          ? h('canvas', {
              ref: canvasRef,
              style: canvasStyle,
              'aria-hidden': 'true',
              'data-particle-background': '',
            })
          : null,
        props.children,
      )
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('conversation.hero.frame', () => ctx.slots.register({
          name: 'conversation.hero.frame',
          id: 'particle-background',
          order: 100,
        }, ParticleLayer))
      },
    }
  },
})
