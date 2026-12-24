import { useEffect, useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import stellarLogo from '../../assets/images/stellar1.png'
import agentPitDarkLogo from '../../assets/images/agentpit.light.png'
import agentPitLightLogo from '../../assets/images/agentpit.png'

const footerLinks = {
  Platform: [
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Challenges', href: '#challenges' },
    { label: 'On-chain Proof', href: '#proof' },
    { label: 'FAQ', href: '#faq' },
  ],
  Resources: [
    { label: 'Documentation', href: '/docs' },
    { label: 'Get Started', href: '/dashboard' },
  ],
}

type Particle = {
  x: number
  baseY: number
  speed: number
  size: number
  alpha: number
  phase: number
  amplitude: number
  color: string
}

function FooterParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')

    if (!canvas || !context) return

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    )

    let animationFrame = 0
    let width = 0
    let height = 0
    let time = 0
    let particles: Particle[] = []

    const colors = [
      '#6D56D2',
      '#9A83FF',
      '#B8A9FF',
      '#E47745',
      '#F09A68',
    ]

    const createParticles = () => {
      const count = width < 768 ? 65 : 150

      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        baseY: Math.random() * height,
        speed: 0.08 + Math.random() * 0.22,
        size: 0.5 + Math.random() * 1.1,
        alpha: 0.12 + Math.random() * 0.3,
        phase: Math.random() * Math.PI * 2,
        amplitude: 3 + Math.random() * 10,
        color: colors[Math.floor(Math.random() * colors.length)],
      }))
    }

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect()
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)

      width = rect.width
      height = rect.height

      canvas.width = width * pixelRatio
      canvas.height = height * pixelRatio

      context.setTransform(
        pixelRatio,
        0,
        0,
        pixelRatio,
        0,
        0,
      )

      createParticles()
    }

    const draw = () => {
      context.clearRect(0, 0, width, height)

      time += 0.006

      particles.forEach((particle) => {
        if (!reducedMotion.matches) {
          particle.x += particle.speed
        }

        const y =
          particle.baseY +
          Math.sin(
            time + particle.phase + particle.x * 0.002,
          ) *
            particle.amplitude

        if (particle.x > width + 5) {
          particle.x = -5
          particle.baseY = Math.random() * height
        }

        context.beginPath()
        context.arc(
          particle.x,
          y,
          particle.size,
          0,
          Math.PI * 2,
        )

        context.globalAlpha = particle.alpha
        context.fillStyle = particle.color
        context.fill()
      })

      context.globalAlpha = 1

      if (!reducedMotion.matches) {
        animationFrame = window.requestAnimationFrame(draw)
      }
    }

    const restart = () => {
      window.cancelAnimationFrame(animationFrame)
      resizeCanvas()
      draw()
    }

    restart()

    window.addEventListener('resize', restart)
    reducedMotion.addEventListener('change', restart)

    return () => {
      window.cancelAnimationFrame(animationFrame)
      window.removeEventListener('resize', restart)
      reducedMotion.removeEventListener('change', restart)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-60"
    />
  )
}

const linkClass =
  'group inline-flex items-center gap-2 text-sm text-[#686D78] transition-colors duration-200 hover:text-[#6D56D2] dark:text-[#C0C4D0] dark:hover:text-[#B8A9FF]'

function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="relative isolate overflow-hidden border-t border-[#E5E2D9] bg-[#F5F3ED] px-5 pt-14 text-[#20232B] transition-colors duration-300 dark:border-[#363A49] dark:bg-[#11131A] dark:text-white sm:px-8 lg:px-10 lg:pt-16">

      {/* Animated particle background */}
      <FooterParticleField />

      {/* Stellar watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-0 -z-10 h-[420px] w-[420px] sm:-right-10 sm:h-[550px] sm:w-[550px] lg:right-[5%] lg:top-[-80px] lg:h-[650px] lg:w-[650px]"
      >
        <img
          src={stellarLogo}
          alt=""
          draggable={false}
          className="h-full w-full object-contain opacity-[0.06] blur-[1px] dark:opacity-[0.09] dark:mix-blend-screen"
        />
      </div>

      {/* Ambient lighting */}
      <div className="pointer-events-none absolute -right-20 top-0 -z-10 h-[360px] w-[360px] rounded-full bg-[#6D56D2]/[0.08] blur-[120px] dark:bg-[#9A83FF]/[0.10]" />

      <div className="pointer-events-none absolute bottom-0 left-0 -z-10 h-[250px] w-[250px] rounded-full bg-[#E47745]/[0.05] blur-[100px]" />

      <div className="relative z-10 mx-auto max-w-[1440px]">

        {/* Main footer */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 border-b border-[#E5E2D9] pb-12 dark:border-[#363A49] lg:grid-cols-[1.8fr_1fr_1fr]">

          {/* Brand */}
          <div className="col-span-2 max-w-[430px] lg:col-span-1">
            <Link
              to="/"
              aria-label="AgentPit home"
              className="inline-flex items-center transition-transform duration-200 hover:scale-[1.02]"
            >
              <img
                src={agentPitLightLogo}
                alt="AgentPit"
                draggable={false}
                className="h-auto w-[200px] max-w-full object-contain sm:w-[230px] dark:hidden"
              />

              <img
                src={agentPitDarkLogo}
                alt="AgentPit"
                draggable={false}
                className="hidden h-auto w-[200px] max-w-full object-contain sm:w-[230px] dark:block"
              />
            </Link>

            <p className="mt-5 max-w-[360px] text-sm leading-7 text-[#686D78] dark:text-[#C0C4D0]">
              The evaluation arena for AI payment agents.
              Test decisions, validate policies and verify
              payment behaviour before you trust.
            </p>

            {/* Stellar attribution */}
            <div className="mt-6 inline-flex items-center gap-3">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#777D88] dark:text-[#969AAA]">
                Built on
              </span>

              <img
                src={stellarLogo}
                alt=""
                aria-hidden="true"
                className="h-5 w-5 object-contain opacity-80 dark:mix-blend-screen"
              />

              <span className="text-sm font-semibold text-[#20232B] dark:text-white">
                Stellar
              </span>
            </div>
          </div>

          {/* Platform */}
          <div>
            <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#20232B] dark:text-white">
              Platform
            </h3>

            <ul className="space-y-4">
              {footerLinks.Platform.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className={linkClass}
                  >
                    {link.label}

                    <ArrowUpRight
                      size={13}
                      aria-hidden="true"
                      className="opacity-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#20232B] dark:text-white">
              Resources
            </h3>

            <ul className="space-y-4">
              {footerLinks.Resources.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className={linkClass}
                  >
                    {link.label}

                    <ArrowUpRight
                      size={13}
                      aria-hidden="true"
                      className="opacity-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-start justify-between gap-4 py-6 sm:flex-row sm:items-center">

          <p className="text-xs text-[#777D88] dark:text-[#969AAA]">
            © {year} AgentPit. All rights reserved.
          </p>

          <div className="inline-flex items-center gap-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />

            <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#686D78] dark:text-[#C0C4D0]">
              Test before you trust.
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer