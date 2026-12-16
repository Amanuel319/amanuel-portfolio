import { useEffect, useRef } from 'react'

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], .project-card, .skill-card, .service-card, .portrait-motion-shell'
const MAX_PARTICLES = 28
const PARTICLE_LIFETIME = 560

function NeonCursor() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d', { alpha: true })
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    if (!canvas || !context || !finePointer.matches || reducedMotion.matches) return undefined

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 }
    const particles = []
    let frame = 0
    let width = window.innerWidth
    let height = window.innerHeight
    let pixelRatio = 1
    let lastFrame = 0
    let lastParticle = 0
    let glowOpacity = 0
    let pointerInside = false
    let interactive = false

    function resizeCanvas() {
      width = window.innerWidth
      height = window.innerHeight
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(width * pixelRatio)
      canvas.height = Math.round(height * pixelRatio)
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
      requestFrame()
    }

    function requestFrame() {
      if (!frame && !document.hidden) {
        frame = window.requestAnimationFrame(render)
      }
    }

    function addTrailParticles(x, y, now) {
      if (now - lastParticle < 24) return
      lastParticle = now

      if (particles.length >= MAX_PARTICLES) particles.shift()
      particles.push({
        x,
        y,
        born: now,
        size: 1.2 + Math.random() * 1.4,
        hue: Math.random() > 0.5 ? 188 : 205,
      })
    }

    function handlePointerMove(event) {
      if (event.pointerType === 'touch') return

      const now = performance.now()
      const dx = event.clientX - pointer.targetX
      const dy = event.clientY - pointer.targetY
      const target = event.target instanceof Element ? event.target : null
      pointer.targetX = event.clientX
      pointer.targetY = event.clientY
      pointerInside = true
      interactive = Boolean(target?.closest(INTERACTIVE_SELECTOR))

      if (Math.hypot(dx, dy) > 5) addTrailParticles(event.clientX, event.clientY, now)
      requestFrame()
    }

    function handlePointerOver(event) {
      if (event.pointerType !== 'touch') {
        const target = event.target instanceof Element ? event.target : null
        interactive = Boolean(target?.closest(INTERACTIVE_SELECTOR))
        requestFrame()
      }
    }

    function handlePointerOut(event) {
      if (event.pointerType === 'touch') return

      if (!event.relatedTarget) {
        pointerInside = false
        interactive = false
      } else {
        interactive = Boolean(event.relatedTarget instanceof Element && event.relatedTarget.closest(INTERACTIVE_SELECTOR))
      }
      requestFrame()
    }

    function drawGlow(x, y, opacity, radius, alpha) {
      const gradient = context.createRadialGradient(x, y, 0, x, y, radius)
      gradient.addColorStop(0, `rgba(73, 235, 255, ${alpha * opacity})`)
      gradient.addColorStop(0.16, `rgba(27, 194, 255, ${alpha * opacity * 0.58})`)
      gradient.addColorStop(0.48, `rgba(25, 115, 255, ${alpha * opacity * 0.18})`)
      gradient.addColorStop(1, 'rgba(25, 115, 255, 0)')
      context.fillStyle = gradient
      context.fillRect(x - radius, y - radius, radius * 2, radius * 2)
    }

    function render(timestamp) {
      frame = 0
      const elapsed = Math.min(timestamp - (lastFrame || timestamp), 48)
      lastFrame = timestamp
      const smoothing = 1 - Math.exp(-elapsed / 46)
      pointer.x += (pointer.targetX - pointer.x) * smoothing
      pointer.y += (pointer.targetY - pointer.y) * smoothing
      glowOpacity += ((pointerInside ? 1 : 0) - glowOpacity) * (pointerInside ? 0.16 : 0.12)

      context.clearRect(0, 0, width, height)

      if (glowOpacity > 0.01) {
        const intensity = interactive ? 1.24 : 1
        drawGlow(pointer.x, pointer.y, glowOpacity, 190 * intensity, 0.32 * intensity)
        drawGlow(pointer.x, pointer.y, glowOpacity, 36 * intensity, 0.7 * intensity)
        context.beginPath()
        context.arc(pointer.x, pointer.y, interactive ? 3.2 : 2.4, 0, Math.PI * 2)
        context.fillStyle = `rgba(157, 250, 255, ${glowOpacity * (interactive ? 0.96 : 0.8)})`
        context.shadowBlur = interactive ? 20 : 14
        context.shadowColor = 'rgba(52, 222, 255, .9)'
        context.fill()
        context.shadowBlur = 0
      }

      let activeParticles = false
      for (let index = particles.length - 1; index >= 0; index -= 1) {
        const particle = particles[index]
        const progress = (timestamp - particle.born) / PARTICLE_LIFETIME

        if (progress >= 1) {
          particles.splice(index, 1)
          continue
        }

        activeParticles = true
        const opacity = (1 - progress) * 0.58
        const size = particle.size * (1 - progress * 0.72)
        context.beginPath()
        context.arc(particle.x, particle.y, size, 0, Math.PI * 2)
        context.fillStyle = `hsla(${particle.hue}, 100%, 74%, ${opacity})`
        context.shadowBlur = size * 5
        context.shadowColor = `hsla(${particle.hue}, 100%, 65%, ${opacity})`
        context.fill()
      }
      context.shadowBlur = 0

      const pointerMoving = Math.abs(pointer.targetX - pointer.x) > 0.15 || Math.abs(pointer.targetY - pointer.y) > 0.15
      if (pointerMoving || activeParticles || (!pointerInside && glowOpacity > 0.01)) requestFrame()
      else lastFrame = 0
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        if (frame) window.cancelAnimationFrame(frame)
        frame = 0
        lastFrame = 0
        return
      }
      requestFrame()
    }

    resizeCanvas()
    document.addEventListener('pointermove', handlePointerMove, { passive: true })
    document.addEventListener('pointerover', handlePointerOver, { passive: true })
    document.addEventListener('pointerout', handlePointerOut, { passive: true })
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('resize', resizeCanvas, { passive: true })

    return () => {
      document.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('pointerover', handlePointerOver)
      document.removeEventListener('pointerout', handlePointerOut)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('resize', resizeCanvas)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return <canvas className="neon-cursor" ref={canvasRef} aria-hidden="true" />
}

export default NeonCursor
