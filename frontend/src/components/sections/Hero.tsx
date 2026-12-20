import { useEffect, useRef } from 'react'
import type { MutableRefObject, PointerEvent } from 'react'
import { motion } from 'motion/react'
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
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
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

    // Horizontal S-shaped wave.
    // Particles travel smoothly from left to right.
    const getWaveY = (progress: number) => {
      const primaryWave =
        Math.sin(progress * Math.PI * 2.2 + time * 0.55) *
        height * 0.24

      const secondaryWave =
        Math.sin(progress * Math.PI * 4.4 + time * 0.3) *
        height * 0.045

      const gentleMovement =
        Math.cos(progress * Math.PI * 1.1 + time * 0.35) *
        height * 0.025

      return (
        height * 0.48 +
        primaryWave +
        secondaryWave +
        gentleMovement
      )
    }

    const createParticles = () => {
      const count = window.innerWidth < 640 ? 450 : 1100

      particles = Array.from({ length: count }, () => {
        const progress = Math.random()
        const isPurple = Math.random() < 0.8

        const color = isPurple
          ? colors[Math.floor(random(0, 4))]
          : colors[Math.floor(random(4, colors.length))]

        const size =
          Math.random() < 0.75
            ? random(1, 1.8)
            : Math.random() < 0.9
              ? random(1.8, 2.6)
              : random(2.6, 3.4)

        // Wider distribution around the wave.
        const offset = gaussian() * height * 0.12

        return {
          x: progress * width,
          y: getWaveY(progress) + offset,
          vx: 0,
          vy: 0,
          progress,
          offset,
          speed: random(0.7, 1.5),
          size,
          alpha: random(0.25, 0.55),
          phase: random(0, Math.PI * 2),
          color,
        }
      })
    }

    const drawParticle = (p: Particle) => {
      const pulse =
        0.85 + Math.sin(time * p.speed + p.phase) * 0.15

      const alpha = Math.min(1, p.alpha * pulse)

      // Soft outer glow.
      ctx.globalAlpha = alpha * 0.08
      ctx.fillStyle = p.color

      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2)
      ctx.fill()

      // Main particle.
      ctx.globalAlpha = alpha
      ctx.fillStyle = p.color

      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      ctx.fill()

      // Subtle highlight.
      if (p.size > 2.6) {
        ctx.globalAlpha = alpha * 0.2
        ctx.fillStyle = '#FFFFFF'

        ctx.beginPath()
        ctx.arc(
          p.x - p.size * 0.25,
          p.y - p.size * 0.25,
          p.size * 0.25,
          0,
          Math.PI * 2,
        )
        ctx.fill()
      }
    }

    const draw = () => {
      time += 0.006

      ctx.clearRect(0, 0, width, height)

      const isDark = document.documentElement.classList.contains('dark')

      const atmosphere = ctx.createRadialGradient(
        width * 0.72,
        height * 0.48,
        0,
        width * 0.72,
        height * 0.48,
        Math.max(width, height) * 0.65,
      )

      if (isDark) {
        atmosphere.addColorStop(0, 'rgba(109, 86, 210, 0.12)')
        atmosphere.addColorStop(0.4, 'rgba(228, 119, 69, 0.045)')
        atmosphere.addColorStop(1, 'rgba(17, 19, 26, 0)')
      } else {
        atmosphere.addColorStop(0, 'rgba(109, 86, 210, 0.055)')
        atmosphere.addColorStop(0.4, 'rgba(228, 119, 69, 0.025)')
        atmosphere.addColorStop(1, 'rgba(245, 243, 237, 0)')
      }

      ctx.fillStyle = atmosphere
      ctx.fillRect(0, 0, width, height)

      const pointer = pointerRef.current
      const interactionRadius = 230

      for (const p of particles) {
        // Horizontal left-to-right movement.
        p.progress += 0.00042 * p.speed

        if (p.progress > 1.04) {
          p.progress = -0.04
          p.offset = gaussian() * height * 0.12
          p.vx = 0
          p.vy = 0
        }

        const targetX = p.progress * width
        const targetY = getWaveY(p.progress) + p.offset

        // Smoothly follow the same wave flow.
        p.vx += (targetX - p.x) * 0.018
        p.vy += (targetY - p.y) * 0.018

        // Mouse interaction.
        if (pointer.active) {
          const dx = p.x - pointer.x
          const dy = p.y - pointer.y
          const distance = Math.sqrt(dx * dx + dy * dy)

          if (distance < interactionRadius && distance > 0.01) {
            const influence = 1 - distance / interactionRadius
            const force = influence * influence

            const normalX = dx / distance
            const normalY = dy / distance

            p.vx += normalX * force * 1.5
            p.vy += normalY * force * 1.5

            p.vx += -normalY * force * 0.7
            p.vy += normalX * force * 0.7

            const pointerVelocityX =
              pointer.x - pointer.previousX

            const pointerVelocityY =
              pointer.y - pointer.previousY

            p.vx -= pointerVelocityX * force * 0.018
            p.vy -= pointerVelocityY * force * 0.018
          }
        }

        p.vx *= 0.91
        p.vy *= 0.91

        p.x += p.vx
        p.y += p.vy

        drawParticle(p)
      }

      ctx.globalAlpha = 1

      pointer.previousX = pointer.x
      pointer.previousY = pointer.y

      frame = requestAnimationFrame(draw)
    }

    resize()
    createParticles()
    draw()

    const handleResize = () => {
      resize()
      createParticles()
    }

    window.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', handleResize)
    }
  }, [pointerRef])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    />
  )
}

function Hero() {
  const pointerRef = useRef<PointerData>({
    x: -1000,
    y: -1000,
    previousX: -1000,
    previousY: -1000,
    active: false,
  })

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'touch') return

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
      {/* Stellar identity in the background */}
      <motion.div
        initial={{ opacity: 0, scale: 0.88, rotate: -12 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{
          duration: 1.6,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="pointer-events-none absolute -right-[12%] top-[2%] z-0 flex h-[min(90vw,900px)] w-[min(90vw,900px)] items-center justify-center sm:-right-[8%] sm:top-[-8%]"
      >
        <motion.img
          src={stellarLogo}
          alt=""
          aria-hidden="true"
          animate={{
            y: [0, -14, 0],
            rotate: [0, 2, 0],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="h-full w-full object-contain opacity-[0.10] mix-blend-multiply dark:opacity-[0.16] dark:mix-blend-screen"
        />
      </motion.div>

      {/* Particle environment */}
      <div className="pointer-events-none absolute inset-0 z-[1]">
        <ParticleField pointerRef={pointerRef} />

        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(245,243,237,0.58)_0%,rgba(245,243,237,0.34)_24%,rgba(245,243,237,0.10)_55%,transparent_85%)] dark:bg-[linear-gradient(90deg,rgba(17,19,26,0.78)_0%,rgba(17,19,26,0.52)_24%,rgba(17,19,26,0.18)_55%,transparent_85%)]" />

        <div className="absolute inset-0 bg-[linear-gradient(0deg,#F5F3ED_0%,transparent_18%,transparent_88%,rgba(245,243,237,0.08)_100%)] dark:bg-[linear-gradient(0deg,#11131A_0%,transparent_18%,transparent_88%,rgba(17,19,26,0.12)_100%)]" />
      </div>

      {/* Main hero content */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px]">
        <div className="max-w-[1000px]">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="mb-9 flex items-center gap-3"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-[#6D56D2] opacity-35" />
              <span className="relative h-2 w-2 rounded-full bg-[#6D56D2]" />
            </span>

            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#686D78] dark:text-[#C0C4D0] sm:text-xs">
              The AI Payment Testing Arena
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.9,
              delay: 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="max-w-[1000px] text-[clamp(2.75rem,6.2vw,5.75rem)] font-semibold leading-[1.0] tracking-[-0.075em] text-[#20232B] dark:text-white"
          >
            Before AI moves money,
            <span className="block text-[#6D56D2] dark:text-[#9A83FF]">
              test it<span className="text-[#E47745]">.</span>
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mt-8 max-w-[535px] text-[15px] leading-[1.9] text-[#686D78] dark:text-[#C0C4D0] sm:text-[17px]"
          >
            Run your payment agent through six scenarios on Stellar testnet.
            A deterministic policy engine enforces the rules, and every run
            ends in a scored report anchored on-chain.
          </motion.p>

          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#686D78] dark:text-[#C0C4D0]"
          >
            {['Live on Stellar testnet', '6 scenarios', 'SHA-256 anchored evidence'].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E47745]" />
                {item}
              </li>
            ))}
          </motion.ul>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.32 }}
            className="mt-11 flex flex-wrap items-center gap-x-8 gap-y-5"
          >
            <motion.div whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}>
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
            </motion.div>

            <motion.a
              href="#how-it-works"
              whileHover={{ x: 4 }}
              className="group inline-flex cursor-pointer items-center gap-3 py-3 text-sm font-semibold text-[#686D78] transition-colors duration-300 hover:text-[#6D56D2] dark:text-[#C0C4D0] dark:hover:text-[#9A83FF]"
            >
              Explore the process
              <ArrowDown
                size={15}
                className="transition-transform duration-300 group-hover:translate-y-1"
              />
            </motion.a>
          </motion.div>
        </div>
      </div>

      {/* Bottom detail */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9, duration: 0.8 }}
        className="absolute bottom-7 left-6 right-6 z-10 mx-auto flex max-w-[1440px] items-center justify-between max-sm:justify-center sm:left-10 sm:right-10 lg:left-16 lg:right-16"
      >
        <span className="hidden text-[10px] font-semibold uppercase tracking-[0.2em] text-[#89908B] dark:text-[#858B9B] sm:inline">
          Autonomous payments. Tested.
        </span>

        <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#89908B] dark:text-[#858B9B]">
          Scroll to explore
          <ArrowDown size={13} />
        </span>
      </motion.div>
    </section>
  )
}

export default Hero