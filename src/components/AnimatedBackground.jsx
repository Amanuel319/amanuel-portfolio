import { useEffect, useRef } from 'react'

const particles = [
  { x: 8, y: 17, size: 2, duration: 23, delay: -8, depth: 0.3 },
  { x: 19, y: 68, size: 3, duration: 28, delay: -19, depth: 0.7 },
  { x: 28, y: 34, size: 2, duration: 25, delay: -4, depth: 0.45 },
  { x: 37, y: 83, size: 2, duration: 31, delay: -23, depth: 0.25 },
  { x: 45, y: 13, size: 3, duration: 27, delay: -12, depth: 0.8 },
  { x: 53, y: 55, size: 2, duration: 24, delay: -17, depth: 0.4 },
  { x: 62, y: 26, size: 2, duration: 32, delay: -7, depth: 0.6 },
  { x: 70, y: 76, size: 3, duration: 29, delay: -21, depth: 0.35 },
  { x: 78, y: 41, size: 2, duration: 26, delay: -11, depth: 0.75 },
  { x: 87, y: 19, size: 2, duration: 30, delay: -2, depth: 0.3 },
  { x: 94, y: 62, size: 3, duration: 24, delay: -15, depth: 0.55 },
  { x: 14, y: 91, size: 2, duration: 33, delay: -25, depth: 0.4 },
  { x: 57, y: 91, size: 2, duration: 28, delay: -6, depth: 0.65 },
  { x: 91, y: 88, size: 2, duration: 31, delay: -18, depth: 0.25 },
]

function AnimatedBackground() {
  const backgroundRef = useRef(null)

  useEffect(() => {
    const background = backgroundRef.current
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const finePointer = window.matchMedia('(pointer: fine)')

    if (!background || reducedMotion.matches || !finePointer.matches) return undefined

    const particleElements = [...background.querySelectorAll('.animated-particle')]
    let frame = 0
    let pointerX = 0
    let pointerY = 0

    function updatePointer(event) {
      if (event.pointerType === 'touch') return
      pointerX = event.clientX
      pointerY = event.clientY

      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        const width = document.documentElement.clientWidth || 1
        const height = window.innerHeight || 1
        const x = pointerX / width - 0.5
        const y = pointerY / height - 0.5

        background.style.setProperty('--spotlight-x', `${pointerX}px`)
        background.style.setProperty('--spotlight-y', `${pointerY}px`)
        background.style.setProperty('--spotlight-opacity', '1')

        particleElements.forEach((particle) => {
          const depth = Number(particle.dataset.depth)
          particle.style.setProperty('--particle-dx', `${x * 22 * depth}px`)
          particle.style.setProperty('--particle-dy', `${y * 16 * depth}px`)
        })
      })
    }

    function hidePointer() {
      background.style.setProperty('--spotlight-opacity', '0')
      particleElements.forEach((particle) => {
        particle.style.setProperty('--particle-dx', '0px')
        particle.style.setProperty('--particle-dy', '0px')
      })
    }

    function handlePointerOut(event) {
      if (!event.relatedTarget) hidePointer()
    }

    window.addEventListener('pointermove', updatePointer, { passive: true })
    window.addEventListener('blur', hidePointer)
    window.addEventListener('pointerout', handlePointerOut)

    return () => {
      window.removeEventListener('pointermove', updatePointer)
      window.removeEventListener('blur', hidePointer)
      window.removeEventListener('pointerout', handlePointerOut)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className="animated-background" ref={backgroundRef} aria-hidden="true">
      <div className="animated-background__wash" />
      <div className="animated-orb animated-orb-one" />
      <div className="animated-orb animated-orb-two" />
      <div className="animated-orb animated-orb-three" />
      <div className="animated-particles">
        {particles.map((particle, index) => (
          <i
            className="animated-particle"
            data-depth={particle.depth}
            key={index}
            style={{
              '--particle-x': `${particle.x}%`,
              '--particle-y': `${particle.y}%`,
              '--particle-size': `${particle.size}px`,
              '--particle-duration': `${particle.duration}s`,
              '--particle-delay': `${particle.delay}s`,
            }}
          />
        ))}
      </div>
      <div className="animated-spotlight" />
    </div>
  )
}

export default AnimatedBackground
