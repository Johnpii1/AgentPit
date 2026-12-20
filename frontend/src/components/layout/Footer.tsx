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
    { label: 'On-chain proof', href: '#proof' },
    { label: 'FAQ', href: '#faq' },
  ],
  Resources: [
    { label: 'Documentation', href: 'https://github.com/Johnpii1/AgentPit#readme' },
    { label: 'Get Started', href: '/dashboard' },
  ],
}

type Particle = {
  x: number
  y: number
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
      '#F5F3ED',
      '#D6C9FF',
    ]

    const createParticles = () => {
      const isMobile = window.innerWidth < 768
      const count = isMobile ? 100 : 230

      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        baseY: Math.random() * height,
        speed: 0.12 + Math.random() * 0.35,
        size: 0.5 + Math.random() * 1.15,
        alpha: 0.18 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        amplitude: 3 + Math.random() * 15,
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

      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)

      createParticles()
    }

    const draw = () => {
      context.clearRect(0, 0, width, height)

      time += 0.006

      particles.forEach((particle) => {
        particle.x += particle.speed

        // Gentle organic movement while the main motion stays horizontal.
        particle.y =
          particle.baseY +
          Math.sin(time + particle.phase + particle.x * 0.002) *
            particle.amplitude

        // Wrap particles around the canvas.
        if (particle.x > width + 5) {
          particle.x = -5
          particle.baseY = Math.random() * height
        }

        context.beginPath()
        context.arc(
          particle.x,
          particle.y,
          particle.size,
          0,
          Math.PI * 2,
        )

        context.globalAlpha = particle.alpha
        context.fillStyle = particle.color
        context.fill()

        // Soft glow on a few brighter particles.
        if (particle.size > 1.2) {
          context.beginPath()
          context.arc(
            particle.x,
            particle.y,
            particle.size * 3,
            0,
            Math.PI * 2,
          )

          context.globalAlpha = particle.alpha * 0.12
          context.fillStyle = particle.color
          context.fill()
        }
      })

      context.globalAlpha = 1

      animationFrame = window.requestAnimationFrame(draw)
    }

    resizeCanvas()
    draw()

    window.addEventListener('resize', resizeCanvas)

    return () => {
      window.cancelAnimationFrame(animationFrame)
      window.removeEventListener('resize', resizeCanvas)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-80"
    />
  )
}

function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="relative isolate overflow-hidden border-t border-[#E5E2D9] bg-[#F5F3ED] px-5 pt-14 text-[#20232B] transition-colors duration-300 dark:border-[#363A49] dark:bg-[#11131A] dark:text-white sm:px-8 lg:px-10">

      {/* Moving particle background */}
      <FooterParticleField />

      {/* Large Stellar background watermark */}
      <div className="pointer-events-none absolute -right-24 top-[-100px] -z-10 h-[650px] w-[650px] sm:-right-10 sm:top-[-150px] sm:h-[800px] sm:w-[800px] lg:right-[2%] lg:top-[-230px] lg:h-[950px] lg:w-[950px]">
        <img
          src={stellarLogo}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-contain opacity-[0.11] blur-[2px] mix-blend-multiply dark:opacity-[0.13] dark:mix-blend-screen"
        />
      </div>

      {/* Ambient purple and orange lighting */}
      <div className="pointer-events-none absolute -right-20 top-10 -z-10 h-[450px] w-[450px] rounded-full bg-[#6D56D2]/[0.10] blur-[130px] dark:bg-[#9A83FF]/[0.12]" />

      <div className="pointer-events-none absolute right-[15%] top-[35%] -z-10 h-[300px] w-[300px] rounded-full bg-[#E47745]/[0.07] blur-[120px]" />

      <div className="pointer-events-none absolute -left-40 bottom-0 -z-10 h-[300px] w-[300px] rounded-full bg-[#6D56D2]/[0.05] blur-[120px] dark:bg-[#9A83FF]/[0.08]" />

      <div className="relative z-10 mx-auto max-w-[1440px]">

        {/* Main footer content */}
        <div className="grid gap-10 border-b border-[#E5E2D9] pb-10 dark:border-[#363A49] md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]">

          {/* Brand */}
          <div className="max-w-[430px]">
            <Link
              to="/"
              aria-label="AgentPit home"
              className="inline-flex items-center transition-transform duration-200 hover:scale-[1.02]"
            >
              {/* Light mode logo */}
              <img
                src={agentPitLightLogo}
                alt="AgentPit - Test. Challenge. Trust."
                className="h-auto w-[220px] max-w-full object-contain sm:w-[250px] dark:hidden"
                draggable={false}
              />

              {/* Dark mode logo */}
              <img
                src={agentPitDarkLogo}
                alt="AgentPit - Test. Challenge. Trust."
                className="hidden h-auto w-[220px] max-w-full object-contain sm:w-[250px] dark:block"
                draggable={false}
              />
            </Link>

            <p className="mt-5 max-w-[360px] text-sm leading-7 text-[#686D78] dark:text-[#C0C4D0]">
              The testing arena for autonomous payment agents.
              Simulate decisions, validate policies and test payment
              behaviour before real money moves.
            </p>

            {/* Stellar attribution */}
            <div className="mt-8 inline-flex items-center gap-3">
              <span className="text-[10px] uppercase tracking-[0.15em] text-[#89909A] dark:text-[#85899A]">
                Built on
              </span>

              <img
                src={stellarLogo}
                alt="Stellar"
                className="h-6 w-6 object-contain opacity-75 dark:opacity-90 dark:mix-blend-screen"
              />

              <span className="text-sm font-medium text-[#686D78] dark:text-[#C0C4D0]">
                Stellar
              </span>
            </div>
          </div>

          {/* Platform links */}
          <div>
            <h3 className="mb-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#20232B] dark:text-white">
              Platform
            </h3>

            <ul className="space-y-4">
              {footerLinks.Platform.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-sm text-[#686D78] transition-colors hover:text-[#6D56D2] dark:text-[#C0C4D0] dark:hover:text-[#9A83FF]"
                  >
                    {link.label}

                    <ArrowUpRight
                      size={13}
                      className="opacity-0 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources links */}
          <div>
            <h3 className="mb-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#20232B] dark:text-white">
              Resources
            </h3>

            <ul className="space-y-4">
            {footerLinks.Resources.map((link) => {
                const cls =
                  'group inline-flex items-center gap-2 text-sm text-[#686D78] transition-colors hover:text-[#6D56D2] dark:text-[#C0C4D0] dark:hover:text-[#9A83FF]'
                const arrow = (
                  <ArrowUpRight
                    size={13}
                    className="opacity-0 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                  />
                )

                return (
                  <li key={link.label}>
                    {link.href.startsWith('/') ? (
                      <Link to={link.href} className={cls}>
                        {link.label}
                        {arrow}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        className={cls}
                      >
                        {link.label}
                        {arrow}
                      </a>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        </div>

        {/* Bottom footer */}
        <div className="flex flex-col items-start justify-between gap-5 py-7 sm:flex-row sm:items-center">
          <p className="text-xs text-[#89909A] dark:text-[#85899A]">
            © {year} AgentPit. All rights reserved.
          </p>

          <div className="flex items-center gap-3">
            <img
              src={stellarLogo}
              alt=""
              aria-hidden="true"
              className="h-5 w-5 object-contain opacity-60 dark:opacity-80 dark:mix-blend-screen"
            />

            <span className="h-1.5 w-1.5 rounded-full bg-[#6D56D2] dark:bg-[#9A83FF]" />

            <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#686D78] dark:text-[#C0C4D0]">
              Built for the future of AI payments
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer