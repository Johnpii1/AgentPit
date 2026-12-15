
import { useEffect, useState } from 'react'
import type { MouseEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowUpRight, Menu, X, Wallet } from 'lucide-react'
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

  const renderWalletButton = (mobile = false) => (
    <button
      type="button"
      disabled
      title="Wallet connection coming soon"
      className={`group flex cursor-not-allowed items-center justify-center gap-2 rounded-full border border-[#6D56D2]/20 bg-white font-bold text-[#6D56D2]/70 opacity-80 ${
        mobile
          ? 'w-full px-5 py-3.5 text-sm'
          : 'px-4 py-2.5 text-[13px]'
      }`}
    >
      <Wallet size={15} />
      Connect Wallet
      <span className="rounded-full bg-[#6D56D2]/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide">
        Soon
      </span>
    </button>
  )

  const renderNavLink = (
    link: (typeof navLinks)[number],
    mobile = false,
  ) => {
    const isActive = activeSection === link.label

    const className = `group relative ${
      mobile
        ? 'flex items-center justify-between border-b border-[#E5E2D9] py-4 text-sm'
        : 'py-2 text-[13px]'
    } font-semibold transition-colors duration-200 ${
      isActive ? 'text-[#6D56D2]' : 'text-[#686D78] hover:text-[#6D56D2]'
    }`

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
              className={`h-1.5 w-1.5 rounded-full bg-[#6D56D2] transition-opacity ${
                isActive ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ) : (
            <span
              className={`absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#6D56D2] transition-all duration-200 ${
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
            className={`h-1.5 w-1.5 rounded-full bg-[#6D56D2] transition-opacity ${
              isActive ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ) : (
          <span
            className={`absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#6D56D2] transition-all duration-200 ${
              isActive ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
            }`}
          />
        )}
      </a>
    )
  }

  return (
    <header className="sticky top-0 z-50 w-full px-4 pt-4 sm:px-6 lg:px-10">
      <motion.nav
        animate={{
          height: isScrolled ? 70 : 76,
          borderRadius: 24,
        }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="relative mx-auto flex max-w-[1440px] items-center justify-between bg-[#F5F3ED] px-5 sm:px-8"
      >
        {/* LOGO */}
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-[#20232B]">logo</h1>
          <Link
            to="/"
            onClick={handleHomeClick}
            className="flex h-12 w-12 shrink-0 items-center"
            aria-label="AgentPit home"
          />
        </div>

        {/* DESKTOP NAVIGATION */}
        <div className="hidden items-center gap-9 lg:flex">
          {navLinks.map((link) => renderNavLink(link))}
        </div>

        {/* DESKTOP ACTIONS */}
        <div className="hidden items-center gap-4 lg:flex">
          <a
            href="https://github.com/Johnpii1/AgentPit"
            target="_blank"
            rel="noreferrer"
            className="text-[13px] font-semibold text-[#20232B] transition-colors hover:text-[#6D56D2]"
          >
            GitHub
          </a>

          {renderWalletButton()}

          <a
            href="#challenges"
            onClick={(event) =>
              handleSectionClick(event, '#challenges', 'Challenges')
            }
            className="group flex items-center gap-2 rounded-full bg-[#6D56D2] px-5 py-3 text-[13px] font-bold text-white transition-all duration-200 hover:bg-[#5B45BD]"
          >
            Enter the Arena
            <ArrowUpRight
              size={15}
              className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E2D9] text-[#20232B] transition-colors hover:border-[#6D56D2] hover:text-[#6D56D2] lg:hidden"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={19} /> : <Menu size={19} />}
        </button>

        {/* SCROLL PROGRESS */}
        <div className="absolute bottom-0 left-5 right-5 h-[2px] overflow-hidden rounded-full bg-[#E5E2D9]">
          <motion.div
            className="h-full rounded-full bg-[#6D56D2]"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      </motion.nav>

      {/* MOBILE NAVIGATION */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="mx-auto mt-3 max-w-[1440px] rounded-[22px] border border-[#E5E2D9] bg-[#F5F3ED] p-5 shadow-xl lg:hidden"
          >
            <div className="flex flex-col">
              {navLinks.map((link) => renderNavLink(link, true))}

              <a
                href="https://github.com/Johnpii1/AgentPit"
                target="_blank"
                rel="noreferrer"
                onClick={closeMobileMenu}
                className="py-4 text-sm font-semibold text-[#20232B] transition-colors hover:text-[#6D56D2]"
              >
                GitHub
              </a>

              <div className="mt-3">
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
  )
}

export default Navbar
