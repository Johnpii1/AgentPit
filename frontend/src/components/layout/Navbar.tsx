import { useEffect, useState } from 'react'
import type { MouseEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  Menu,
  X,
  Wallet,
  Info,
  LayoutDashboard,
} from 'lucide-react'
import agentPitDarkLogo from '../../assets/images/agentpit.light.png'
import agentPitLightLogo from '../../assets/images/agentpit.png'
import { motion, AnimatePresence } from 'motion/react'

const navLinks = [
  { label: 'Home', href: '/', type: 'route' },
  { label: 'How It Works', href: '#how-it-works', type: 'section' },
  { label: 'Challenges', href: '#challenges', type: 'section' },
  { label: 'Features', href: '#features', type: 'section' },
  { label: 'Stellar', href: '#stellar', type: 'section' },
]

function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('Home')
  const [walletNoticeOpen, setWalletNoticeOpen] = useState(false)

  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY
      const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight

      setIsScrolled(scrollTop > 40)

      setScrollProgress(
        scrollableHeight > 0
          ? Math.min((scrollTop / scrollableHeight) * 100, 100)
          : 0,
      )

      const sections = navLinks
        .filter((link) => link.type === 'section')
        .map((link) => ({
          label: link.label,
          element: document.querySelector(link.href),
        }))
        .filter(
          (item): item is { label: string; element: Element } =>
            item.element !== null,
        )

      let currentSection = 'Home'

      for (const section of sections) {
        const rect = section.element.getBoundingClientRect()

        if (rect.top <= 150) {
          currentSection = section.label
        }
      }

      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 5
      ) {
        currentSection = sections[sections.length - 1]?.label ?? 'Home'
      }

      setActiveSection(currentSection)
    }

    handleScroll()

    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll)

    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
    }
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''

    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  const closeMobileMenu = () => setMobileOpen(false)

  const handleHomeClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    closeMobileMenu()
    setActiveSection('Home')

    if (location.pathname !== '/') {
      navigate('/')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  const handleSectionClick = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
    label: string,
  ) => {
    event.preventDefault()

    if (location.pathname !== '/') {
      navigate('/')

      setTimeout(() => {
        document.querySelector(href)?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })
      }, 100)
    } else {
      document.querySelector(href)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }

    setActiveSection(label)
    closeMobileMenu()
  }

  const handleWalletClick = () => {
    setWalletNoticeOpen(true)
    closeMobileMenu()
  }

  const renderWalletButton = (mobile = false) => (
    <button
      type="button"
      onClick={handleWalletClick}
      className={`group flex cursor-pointer items-center justify-center gap-2 rounded-full border border-[#9A83FF]/25 bg-white/[0.04] font-bold text-[#A995FF] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#9A83FF]/70 hover:bg-[#6D56D2]/15 hover:text-white hover:shadow-md hover:shadow-[#6D56D2]/10 ${
        mobile
          ? 'w-full px-5 py-3.5 text-sm'
          : 'px-4 py-2.5 text-[13px]'
      }`}
    >
      <Wallet
        size={15}
        className="transition-transform group-hover:scale-110"
      />
      Connect Wallet
      <ArrowUpRight
        size={13}
        className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </button>
  )

  const renderNavLink = (
    link: (typeof navLinks)[number],
    mobile = false,
  ) => {
    const isActive = activeSection === link.label

    const className = `group relative ${
      mobile
        ? 'flex items-center justify-between border-b border-[#E5E2D9] py-4 dark:border-white/10'
        : 'py-2'
    } text-[13px] font-semibold transition-colors duration-200 ${
      isActive
        ? 'text-[#6D56D2] dark:text-[#A995FF]'
        : 'text-[#454B58] hover:text-[#6D56D2] dark:text-white/85 dark:hover:text-[#A995FF]'
    } ${mobile ? 'text-sm' : ''}`

    if (link.type === 'route') {
      return (
        <a
          key={link.label}
          href={link.href}
          onClick={handleHomeClick}
          className={className}
        >
          {link.label}

          {mobile ? (
            <span
              className={`h-1.5 w-1.5 rounded-full bg-[#9A83FF] transition-opacity ${
                isActive ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ) : (
            <span
              className={`absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#9A83FF] transition-all duration-200 ${
                isActive ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
              }`}
            />
          )}
        </a>
      )
    }

    return (
      <a
        key={link.label}
        href={link.href}
        onClick={(event) =>
          handleSectionClick(event, link.href, link.label)
        }
        className={className}
      >
        {link.label}

        {mobile ? (
          <span
            className={`h-1.5 w-1.5 rounded-full bg-[#9A83FF] transition-opacity ${
              isActive ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ) : (
          <span
            className={`absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#9A83FF] transition-all duration-200 ${
              isActive ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
            }`}
          />
        )}
      </a>
    )
  }

  return (
    <>
      {/* FIXED FLOATING NAVBAR */}
      <header className="fixed left-0 right-0 top-0 z-50 w-full px-3 pt-3 sm:px-6 sm:pt-4">
        <motion.nav
          animate={{
            height: isScrolled ? 66 : 72,
            borderRadius: 24,
          }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="relative mx-auto flex max-w-[1340px] items-center justify-between border border-[#E5E2D9] bg-[#F5F3ED]/95 px-4 shadow-[0_12px_45px_rgba(0,0,0,0.08)] backdrop-blur-2xl dark:border-white/[0.09] dark:bg-[#111119]/95 dark:shadow-[0_12px_45px_rgba(0,0,0,0.22)] sm:px-7"
        >
          {/* AGENTPIT LOGO */}
          <Link
            to="/"
            onClick={handleHomeClick}
            aria-label="AgentPit home"
            className="flex h-full shrink-0 items-center"
          >
            <img
              src={agentPitLightLogo}
              alt="AgentPit - Test. Challenge. Trust."
              className="h-10 w-auto max-w-[145px] object-contain dark:hidden sm:h-12 sm:max-w-[190px]"
              draggable={false}
            />
            <img
              src={agentPitDarkLogo}
              alt="AgentPit - Test. Challenge. Trust."
              className="hidden h-10 w-auto max-w-[145px] object-contain dark:block sm:h-12 sm:max-w-[190px]"
              draggable={false}
            />
          </Link>

          {/* DESKTOP NAVIGATION */}
          <div className="hidden items-center gap-7 lg:flex xl:gap-9">
            {navLinks.map((link) => renderNavLink(link))}
          </div>

          {/* DESKTOP ACTIONS */}
          <div className="hidden items-center gap-3 lg:flex xl:gap-4">
            <Link
              to="/dashboard"
              className="flex items-center gap-2 text-[13px] font-semibold text-[#454B58] transition-colors hover:text-[#6D56D2] dark:text-white/90 dark:hover:text-[#A995FF]"
            >
              <LayoutDashboard size={16} />
              Dashboard
            </Link>

            {renderWalletButton()}

            <a
              href="#challenges"
              onClick={(event) =>
                handleSectionClick(event, '#challenges', 'Challenges')
              }
              className="group flex items-center gap-2 rounded-full bg-[#6D56D2] px-5 py-3 text-[13px] font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#5B45BD]"
            >
              Enter the Arena
              <ArrowUpRight
                size={15}
                className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          </div>

          {/* MOBILE ACTIONS */}
          <div className="flex items-center gap-3 lg:hidden">
            <Link
              to="/dashboard"
              onClick={closeMobileMenu}
              aria-label="Open Dashboard"
              title="Dashboard"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E2D9] bg-white/70 text-[#6D56D2] transition-all hover:border-[#9A83FF] hover:bg-[#6D56D2]/10 dark:border-white/15 dark:bg-white/[0.05] dark:text-[#A995FF] dark:hover:border-[#9A83FF] dark:hover:bg-[#6D56D2]/15"
            >
              <LayoutDashboard size={19} />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E2D9] bg-white/70 text-[#20232B] transition-colors hover:border-[#9A83FF] hover:text-[#6D56D2] dark:border-white/15 dark:bg-white/[0.05] dark:text-white dark:hover:text-[#A995FF]"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>

          {/* SCROLL PROGRESS */}
          <div className="absolute bottom-0 left-5 right-5 h-[2px] overflow-hidden rounded-full bg-[#20232B]/10 dark:bg-white/10">
            <motion.div
              className="h-full rounded-full bg-[#9A83FF]"
              style={{ width: `${scrollProgress}%` }}
            />
          </div>
        </motion.nav>

        {/* MOBILE NAVIGATION */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="mx-auto mt-3 max-w-[1340px] rounded-[22px] border border-[#E5E2D9] bg-[#F5F3ED]/95 p-5 shadow-2xl shadow-black/10 backdrop-blur-2xl dark:border-white/10 dark:bg-[#111119]/95 dark:shadow-black/30 lg:hidden"
            >
              <div className="flex flex-col">
                {navLinks.map((link) => renderNavLink(link, true))}

                <div className="mt-5">
                  {renderWalletButton(true)}
                </div>

                <a
                  href="#challenges"
                  onClick={(event) =>
                    handleSectionClick(event, '#challenges', 'Challenges')
                  }
                  className="mt-3 flex items-center justify-center gap-2 rounded-full bg-[#6D56D2] px-5 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#5B45BD]"
                >
                  Enter the Arena
                  <ArrowUpRight size={16} />
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* WALLET NOTICE */}
      <AnimatePresence>
        {walletNoticeOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setWalletNoticeOpen(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#20232B]/60 px-5 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              onClick={(event) => event.stopPropagation()}
              className="relative w-full max-w-md rounded-[28px] border border-[#E5E2D9] bg-[#F5F3ED] p-7 shadow-2xl dark:border-[#363443] dark:bg-[#1B1A25] sm:p-9"
            >
              <button
                type="button"
                onClick={() => setWalletNoticeOpen(false)}
                aria-label="Close wallet notice"
                className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E2D9] text-[#686D78] transition-colors hover:border-[#6D56D2] hover:text-[#6D56D2] dark:border-[#363443] dark:text-[#A6A8B5] dark:hover:border-[#9A83FF] dark:hover:text-[#A995FF]"
              >
                <X size={17} />
              </button>

              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#6D56D2]/10 text-[#6D56D2] dark:bg-[#9A83FF]/15 dark:text-[#A995FF]">
                <Wallet size={26} />
              </div>

              <div className="mb-3 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#E47745]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#686D78] dark:text-[#A6A8B5]">
                  Wallet integration
                </span>
              </div>

              <h2 className="mb-3 text-2xl font-bold tracking-tight text-[#20232B] dark:text-[#F1F0F5]">
                Wallet connection is coming.
              </h2>

              <p className="mb-7 text-sm leading-7 text-[#686D78] dark:text-[#A6A8B5]">
                We're preparing wallet connectivity for the AgentPit arena.
                You'll be able to connect your Stellar wallet and link it
                with your testing environment soon.
              </p>

              <div className="mb-7 flex items-start gap-3 rounded-2xl border border-[#6D56D2]/15 bg-white/70 p-4 dark:border-[#9A83FF]/20 dark:bg-[#252331]">
                <Info
                  size={18}
                  className="mt-0.5 shrink-0 text-[#6D56D2] dark:text-[#A995FF]"
                />
                <p className="text-xs leading-6 text-[#686D78] dark:text-[#A6A8B5]">
                  Wallet integration is being handled separately. No wallet
                  connection or transaction is performed yet.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setWalletNoticeOpen(false)}
                className="w-full rounded-full bg-[#6D56D2] px-6 py-4 text-sm font-bold text-white transition-colors hover:bg-[#5B45BD]"
              >
                Got it
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default Navbar