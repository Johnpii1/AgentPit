
import { useEffect, useRef } from 'react'
import type { MutableRefObject, PointerEvent } from 'react'
import { motion } from 'motion/react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import stellarLogo from '../../assets/images/stellar1.png'

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  originX: number
  originY: number
  speed: number
  size: number
  alpha: number
  phase: number
  color: string
  stream: number
  drift: number
  spread: number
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

    const getStreamY = (x: number, stream: number) => {
      const normalizedX = x / Math.max(width, 1)

      const mainWave =
        Math.sin(normalizedX * Math.PI * 2.2 + stream * 0.8) *
        height * 0.105

      const secondaryWave =
        Math.sin(normalizedX * Math.PI * 4.4 + stream * 1.7) *
        height * 0.045

      const gentleWave =
        Math.cos(normalizedX * Math.PI * 1.3 + stream) *
        height * 0.035

      const streamOffset = [-0.07, 0.08, 0.23][stream] * height

      return (
        height * 0.12 +
        streamOffset +
        mainWave +
        secondaryWave +
        gentleWave
      )
    }

    const getFormationPoint = () => {
      const x = random(-30, width + 30)
      const stream = Math.floor(random(0, 3))

      const spread =
        Math.random() < 0.78
          ? gaussian() * height * 0.075
          : gaussian() * height * 0.22

      return {
        x,
        y: getStreamY(x, stream) + spread,
        stream,
        spread: Math.abs(spread),
      }
    }

    const createParticles = () => {
      const count = window.innerWidth < 640 ? 1500 : 4800

      particles = Array.from({ length: count }, () => {
        const origin = getFormationPoint()
        const isPurple = Math.random() < 0.8

        const color = isPurple
          ? colors[Math.floor(random(0, 4))]
          : colors[Math.floor(random(4, colors.length))]

        const size =
          Math.random() < 0.94
            ? random(0.5, 1.35)
            : random(1.4, 2.2)

        return {
          x: origin.x + random(-8, 8),
          y: origin.y + random(-8, 8),
          vx: random(-0.2, 0.2),
          vy: random(-0.2, 0.2),
          originX: origin.x,
          originY: origin.y,
          speed: random(0.7, 1.6),
          size,
          alpha: random(0.48, 0.95),
          phase: random(0, Math.PI * 2),
          color,
          stream: origin.stream,
          drift: random(0.45, 1.25),
          spread: origin.spread,
        }
      })
    }

    const drawParticle = (p: Particle) => {
      const pulse =
        0.82 + Math.sin(time * p.speed + p.phase) * 0.18

      const alpha = Math.min(1, p.alpha * pulse)

      ctx.globalAlpha = alpha
      ctx.fillStyle = p.color

      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      ctx.fill()

      if (p.size > 1.5) {
        ctx.globalAlpha = alpha * 0.16

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * 4.5, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const draw = () => {
      time += 0.006

      ctx.clearRect(0, 0, width, height)

      // Detect the currently selected application theme.
      const isDark = document.documentElement.classList.contains('dark')

      const atmosphere = ctx.createRadialGradient(
        width * 0.65,
        height * 0.2,
        0,
        width * 0.65,
        height * 0.2,
        Math.max(width, height) * 0.75,
      )

      if (isDark) {
        atmosphere.addColorStop(0, 'rgba(109, 86, 210, 0.19)')
        atmosphere.addColorStop(0.4, 'rgba(228, 119, 69, 0.075)')
        atmosphere.addColorStop(1, 'rgba(17, 19, 26, 0)')
      } else {
        atmosphere.addColorStop(0, 'rgba(109, 86, 210, 0.09)')
        atmosphere.addColorStop(0.4, 'rgba(228, 119, 69, 0.045)')
        atmosphere.addColorStop(1, 'rgba(245, 243, 237, 0)')
      }

      ctx.fillStyle = atmosphere
      ctx.fillRect(0, 0, width, height)

      const pointer = pointerRef.current
      const interactionRadius = 270

      for (const p of particles) {
        const wave = time * p.speed + p.phase

        const streamFlow =
          Math.sin(p.x * 0.003 + wave + p.stream) * 0.7

        const flowX =
          p.drift * 0.32 +
          Math.sin(p.y * 0.006 + wave) * 0.5 +
          streamFlow * 0.3

        const flowY =
          Math.cos(p.x * 0.004 + wave + p.stream) * 0.8 +
          Math.sin(p.y * 0.003 - wave) * 0.35

        p.vx += flowX * 0.018
        p.vy += flowY * 0.018

        if (pointer.active) {
          const dx = p.x - pointer.x
          const dy = p.y - pointer.y
          const distance = Math.sqrt(dx * dx + dy * dy)

          if (distance < interactionRadius && distance > 0.01) {
            const influence = 1 - distance / interactionRadius
            const force = influence * influence

            const normalX = dx / distance
            const normalY = dy / distance

            p.vx += normalX * force * 1.25
            p.vy += normalY * force * 1.25

            p.vx += -normalY * force * 0.8
            p.vy += normalX * force * 0.8

            const pointerVelocityX =
              pointer.x - pointer.previousX

            const pointerVelocityY =
              pointer.y - pointer.previousY

            p.vx -= pointerVelocityX * force * 0.022
            p.vy -= pointerVelocityY * force * 0.022
          }
        }

        p.vx += (p.originX - p.x) * 0.00065
        p.vy += (p.originY - p.y) * 0.00065

        p.vx *= 0.972
        p.vy *= 0.972

        p.x += p.vx
        p.y += p.vy

        if (p.x < -60) {
          p.x = width + 40
          p.originX = width + 30
          p.originY =
            getStreamY(p.originX, p.stream) +
            gaussian() * height * 0.08
        }

        if (p.x > width + 60) {
          p.x = -40
          p.originX = -30
          p.originY =
            getStreamY(p.originX, p.stream) +
            gaussian() * height * 0.08
        }

        if (p.y < -120) p.y = height + 100
        if (p.y > height + 120) p.y = -100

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
      className="relative isolate flex min-h-screen flex-col justify-center overflow-hidden bg-[#F5F3ED] px-6 pb-24 pt-32 text-[#20232B] transition-colors duration-300 dark:bg-[#11131A] dark:text-white sm:px-10 lg:px-16"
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
        <div className="max-w-[820px]">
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
            className="max-w-[820px] text-[clamp(3.5rem,7.6vw,7rem)] font-semibold leading-[0.97] tracking-[-0.075em] text-[#20232B] dark:text-white"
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
            Put autonomous payment decisions through their toughest tests.
            Validate agent behaviour, enforce policies and simulate
            transactions before real money moves.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.32 }}
            className="mt-11 flex flex-wrap items-center gap-x-8 gap-y-5"
          >
            <motion.a
              href="#challenges"
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.97 }}
              className="group inline-flex cursor-pointer items-center gap-3 rounded-full bg-[#6D56D2] px-7 py-4 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(109,86,210,0.16)] transition-colors duration-300 hover:bg-[#5B45BD]"
            >
              Enter the Arena
              <ArrowUpRight
                size={17}
                className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </motion.a>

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
        className="absolute bottom-9 left-6 right-6 z-10 mx-auto flex max-w-[1440px] items-center justify-between sm:left-10 sm:right-10 lg:left-16 lg:right-16"
      >
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#89908B] dark:text-[#858B9B]">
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
