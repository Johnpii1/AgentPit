
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import stellarLogo from '../../assets/images/stellar1.png'
import agentPitLogo from '../../assets/images/agentpit.png'

const footerLinks = {
  Platform: [
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Challenges', href: '#challenges' },
    { label: 'Features', href: '#features' },
    { label: 'Stellar', href: '#stellar' },
  ],
  Resources: [
    { label: 'Documentation', href: '#documentation' },
    { label: 'Get Started', href: '#challenges' },
  ],
}

function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="relative isolate overflow-hidden border-t border-[#E5E2D9] bg-[#F5F3ED] px-5 pt-20 text-[#20232B] transition-colors duration-300 dark:border-[#363A49] dark:bg-[#11131A] dark:text-white sm:px-8 lg:px-10">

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

      <div className="relative mx-auto max-w-[1440px]">

        {/* Main footer content */}
        <div className="grid gap-16 border-b border-[#E5E2D9] pb-16 dark:border-[#363A49] md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]">

          {/* Brand */}
          <div className="max-w-[430px]">
            <Link
              to="/"
              aria-label="AgentPit home"
              className="inline-flex items-center transition-transform duration-200 hover:scale-[1.02]"
            >
              <img
                src={agentPitLogo}
                alt="AgentPit - Test. Challenge. Trust."
                className="h-auto w-[220px] max-w-full object-contain sm:w-[250px]"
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
              {footerLinks.Resources.map((link) => (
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
