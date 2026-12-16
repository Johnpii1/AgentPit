
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { ChevronUp } from 'lucide-react'

import Navbar from '../components/layout/Navbar'
import Hero from '../components/sections/Hero'
import HowItWorks from '../components/sections/HowItWorks'
import Problem from '../components/sections/Problem'
import Challenges from '../components/sections/ChallengeArena'
import Features from '../components/sections/Features'
import Stellar from '../components/sections/StellarIntegration'
import FAQ from '../components/sections/FAQ'
import Finalata from '../components/sections/FinalCTA'
import Footer from '../components/layout/Footer'

function HomePage() {
  const [showScrollTop, setShowScrollTop] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 450)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  return (
    <div className="relative min-h-screen bg-[#F5F3ED] text-[#171923] transition-colors duration-300 dark:bg-[#11131A] dark:text-white">

      {/* Sticky Navbar */}
      <Navbar />

      {/* Hero */}
      <div className="relative bg-[#F5F3ED] dark:bg-[#11131A]">
        <Hero />
      </div>

      {/* Main sections */}
      <main className="relative bg-[#F5F3ED] dark:bg-[#11131A]">
        <Problem />
        <HowItWorks />
        <Challenges />
        <Features />
        <Stellar />
        <FAQ />
        <Finalata />
      </main>

      {/* Footer */}
      <Footer />

      {/* Scroll to top */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            type="button"
            onClick={scrollToTop}
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.8 }}
            whileHover={{ y: -4, scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            transition={{ duration: 0.25 }}
            aria-label="Scroll to top"
            title="Back to top"
            className="fixed bottom-6 right-6 z-[100] flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#6D56D2] text-white shadow-[0_8px_30px_rgba(32,35,43,0.18)] transition-colors hover:bg-[#5B45BD] sm:bottom-8 sm:right-8"
          >
            <ChevronUp size={22} strokeWidth={2} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}

export default HomePage
