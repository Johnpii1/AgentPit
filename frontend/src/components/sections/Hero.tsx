import { useEffect, useRef } from 'react'
import type { MutableRefObject, PointerEvent } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import stellarLogo from '../../assets/images/stellar1.png'

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  progress: number
  offset: number
  speed: number
  size: number
  alpha: number
  phase: number
  color: string
}

type PointerData = {
  x: number
  y: number
  previousX: number
  previousY: number
  active: boolean
}

function ParticleField({
  pointerRef,
}: {
  pointerRef: MutableRefObject<PointerData>
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 0
    let height = 0
    let frame = 0
    let time = 0
    let particles: Particle[] = []

    const colors = [
      '#6D56D2',
      '#8069E5',
      '#9A83FF',
      '#B8A9FF',
      '#E47745',
      '#ED9669',
      '#C5B9F5',
    ]

    const random = (min: number, max: number) =>
      Math.random() * (max - min) + min

    const gaussian = () => {
      const u = Math.max(Math.random(), 0.0001)
      const v = Math.random()

      return (
        Math.sqrt(-2 * Math.log(u)) *
        Math.cos(2 * Math.PI * v)
      )
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      width = rect.width
      height = rect.height

      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    // Gentle horizontal wave.
    const getWaveY = (progress: number) => {
      const primaryWave =
        Math.sin(progress * Math.PI * 2.2 + time * 0.2) *
        height * 0.24

      const secondaryWave =
        Math.sin(progress * Math.PI * 4.4 + time * 0.12) *
        height * 0.045

      const gentleMovement =
        Math.cos(progress * Math.PI * 1.1 + time * 0.1) *
        height * 0.025

      return (
        height * 0.48 +
        primaryWave +
        secondaryWave +
        gentleMovement
      )
    }

    const createParticles = () => {
      const count = width < 640 ? 300 : 750

      particles = Array.from({ length: count }, () => {
        const progress = Math.random()
        const isPurple = Math.random() < 0.85

        const color = isPurple
          ? colors[Math.floor(random(0, 4))]
          : colors[Math.floor(random(4, colors.length))]

        const size =
          Math.random() < 0.8
            ? random(0.8, 1.6)
            : random(1.6, 2.5)

        const offset = gaussian() * height * 0.12

        return {
          x: progress * width,
          y: getWaveY(progress) + offset,
          vx: 0,
          vy: 0,
          progress,
          offset,
          speed: random(0.6, 1.2),
          size,
          alpha: random(0.2, 0.48),
          phase: random(0, Math.PI * 2),
          color,
        }
      })
    }

    const drawParticle = (p: Particle) => {
      ctx.fillStyle = p.color

      // Soft particle glow.
      ctx.globalAlpha = p.alpha * 0.07

      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size * 2.5, 0, Math.PI * 2)
      ctx.fill()

      // Main particle.
      ctx.globalAlpha = p.alpha

      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      ctx.fill()
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)

      if (!reducedMotion) {
        time += 0.006
      }

      const isDark =
        document.documentElement.classList.contains('dark')

      const atmosphere = ctx.createRadialGradient(
        width * 0.72,
        height * 0.48,
        0,
        width * 0.72,
        height * 0.48,
        Math.max(width, height) * 0.65,
      )

      if (isDark) {
        atmosphere.addColorStop(0, 'rgba(109, 86, 210, 0.10)')
        atmosphere.addColorStop(0.4, 'rgba(228, 119, 69, 0.03)')
        atmosphere.addColorStop(1, 'rgba(17, 19, 26, 0)')
      } else {
        atmosphere.addColorStop(0, 'rgba(109, 86, 210, 0.05)')
        atmosphere.addColorStop(0.4, 'rgba(228, 119, 69, 0.02)')
        atmosphere.addColorStop(1, 'rgba(245, 243, 237, 0)')
      }

      ctx.fillStyle = atmosphere
      ctx.fillRect(0, 0, width, height)

      const pointer = pointerRef.current
      const interactionRadius = 180

      for (const p of particles) {
        if (!reducedMotion) {
          p.progress += 0.00018 * p.speed

          if (p.progress > 1.04) {
            p.progress = -0.04
            p.offset = gaussian() * height * 0.12
            p.vx = 0
            p.vy = 0
          }

          const targetX = p.progress * width
          const targetY = getWaveY(p.progress) + p.offset

          p.vx += (targetX - p.x) * 0.012
          p.vy += (targetY - p.y) * 0.012

          // Subtle mouse interaction.
          if (pointer.active) {
            const dx = p.x - pointer.x
            const dy = p.y - pointer.y
            const distance = Math.sqrt(dx * dx + dy * dy)

            if (distance < interactionRadius && distance > 0.01) {
              const influence = 1 - distance / interactionRadius
              const force = influence * influence

              p.vx += (dx / distance) * force * 0.45
              p.vy += (dy / distance) * force * 0.45
            }
          }

          p.vx *= 0.92
          p.vy *= 0.92

          p.x += p.vx
          p.y += p.vy
        }

        drawParticle(p)
      }

      ctx.globalAlpha = 1

      if (!reducedMotion) {
        frame = requestAnimationFrame(draw)
      }
    }

    const handleResize = () => {
      cancelAnimationFrame(frame)
      resize()
      createParticles()
      draw()
    }

    handleResize()

    window.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', handleResize)
    }
  }, [pointerRef, reducedMotion])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    />
  )
}

function Hero() {
  const reducedMotion = useReducedMotion()

  const pointerRef = useRef<PointerData>({
    x: -1000,
    y: -1000,
    previousX: -1000,
    previousY: -1000,
    active: false,
  })

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'touch' || reducedMotion) return

    const rect = event.currentTarget.getBoundingClientRect()
    const pointer = pointerRef.current

    pointer.previousX = pointer.x
    pointer.previousY = pointer.y

    pointer.x = event.clientX - rect.left
    pointer.y = event.clientY - rect.top
    pointer.active = true
  }

  const handlePointerLeave = () => {
    pointerRef.current.active = false
  }

  return (
    <section
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative isolate flex min-h-[88vh] flex-col justify-center overflow-hidden bg-[#F5F3ED] px-6 pb-28 pt-32 text-[#20232B] transition-colors duration-300 dark:bg-[#11131A] dark:text-white sm:px-10 lg:px-16"
    >
      {/* Static Stellar watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-[12%] top-[2%] z-0 flex h-[min(90vw,900px)] w-[min(90vw,900px)] items-center justify-center sm:-right-[8%] sm:top-[-8%]"
      >
        <img
          src={stellarLogo}
          alt=""
          draggable={false}
          className="h-full w-full object-contain opacity-[0.10] mix-blend-multiply dark:opacity-[0.16] dark:mix-blend-screen"
        />
      </div>

      {/* Particle environment */}
      <div className="pointer-events-none absolute inset-0 z-[1]">
        <ParticleField pointerRef={pointerRef} />

        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(245,243,237,0.58)_0%,rgba(245,243,237,0.34)_24%,rgba(245,243,237,0.10)_55%,transparent_85%)] dark:bg-[linear-gradient(90deg,rgba(17,19,26,0.78)_0%,rgba(17,19,26,0.52)_24%,rgba(17,19,26,0.18)_55%,transparent_85%)]" />

        <div className="absolute inset-0 bg-[linear-gradient(0deg,#F5F3ED_0%,transparent_18%,transparent_88%,rgba(245,243,237,0.08)_100%)] dark:bg-[linear-gradient(0deg,#11131A_0%,transparent_18%,transparent_88%,rgba(17,19,26,0.12)_100%)]" />
      </div>

      {/* Main hero content */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px]">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="max-w-[1000px]"
        >
          {/* Platform label */}
          <div className="mb-9 flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />

            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#686D78] dark:text-[#C0C4D0] sm:text-xs">
              The AI Payment Testing Arena
            </span>
          </div>

          {/* Headline */}
          <h1 className="max-w-[1000px] text-[clamp(2.75rem,6.2vw,5.75rem)] font-semibold leading-[1.0] tracking-[-0.075em] text-[#20232B] dark:text-white">
            Before AI moves money,

            <span className="block text-[#6D56D2] dark:text-[#9A83FF]">
              test it<span className="text-[#E47745]">.</span>
            </span>
          </h1>

          {/* Description */}
          <p className="mt-8 max-w-[535px] text-[15px] leading-[1.9] text-[#686D78] dark:text-[#C0C4D0] sm:text-[17px]">
            Run your payment agent through six scenarios on Stellar testnet.
            A deterministic policy engine enforces the rules, and every run
            ends in a scored report anchored on-chain.
          </p>

          {/* Platform highlights */}
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#686D78] dark:text-[#C0C4D0]">
            {[
              'Live on Stellar testnet',
              '6 scenarios',
              'SHA-256 anchored evidence',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E47745]" />
                {item}
              </li>
            ))}
          </ul>

          {/* Actions */}
          <div className="mt-11 flex flex-wrap items-center gap-x-8 gap-y-5">
            <Link
              to="/dashboard"
              className="group inline-flex cursor-pointer items-center gap-3 rounded-full bg-[#6D56D2] px-7 py-4 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(109,86,210,0.16)] transition-colors duration-300 hover:bg-[#5B45BD]"
            >
              Enter the Arena

              <ArrowUpRight
                size={17}
                className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>

            <a
              href="#how-it-works"
              className="group inline-flex cursor-pointer items-center gap-3 py-3 text-sm font-semibold text-[#686D78] transition-colors duration-300 hover:text-[#6D56D2] dark:text-[#C0C4D0] dark:hover:text-[#9A83FF]"
            >
              Explore the process

              <ArrowDown
                size={15}
                className="transition-transform duration-300 group-hover:translate-y-1"
              />
            </a>
          </div>
        </motion.div>
      </div>

      {/* Bottom detail */}
      <div className="absolute bottom-7 left-6 right-6 z-10 mx-auto flex max-w-[1440px] items-center justify-between max-sm:justify-center sm:left-10 sm:right-10 lg:left-16 lg:right-16">
        <span className="hidden text-[10px] font-semibold uppercase tracking-[0.2em] text-[#89908B] dark:text-[#858B9B] sm:inline">
          Autonomous payments. Tested.
        </span>

        <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#89908B] dark:text-[#858B9B]">
          Scroll to explore
          <ArrowDown size={13} />
        </span>
      </div>
    </section>
  )
}

export default Hero