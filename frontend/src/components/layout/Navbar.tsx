import { useEffect, useState } from 'react'
import type { MouseEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  Menu,
  X,
  LayoutDashboard,
} from 'lucide-react'
import agentPitDarkLogo from '../../assets/images/agentpit.light.png'
import agentPitLightLogo from '../../assets/images/agentpit.png'
import { motion, AnimatePresence } from 'motion/react'

const navLinks = [
  { label: 'Home', href: '/', type: 'route' },
  { label: 'How It Works', href: '#how-it-works', type: 'section' },
  { label: 'Challenges', href: '#challenges', type: 'section' },
  { label: 'On-chain proof', href: '#proof', type: 'section' },
  { label: 'FAQ', href: '#faq', type: 'section' },
]

function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('Home')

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

            <Link
              to="/dashboard"
              className="group flex items-center gap-2 rounded-full bg-[#6D56D2] px-5 py-3 text-[13px] font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#5B45BD]"
            >
              Enter the Arena
              <ArrowUpRight
                size={15}
                className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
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

                <Link
                  to="/dashboard"
                  onClick={closeMobileMenu}
                  className="mt-5 flex items-center justify-center gap-2 rounded-full bg-[#6D56D2] px-5 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#5B45BD]"
                >
                  Enter the Arena
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  )
}

export default Navbar