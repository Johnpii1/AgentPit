
import { useEffect } from 'react'
import { motion } from 'motion/react'
import agentPitDarkLogo  from '../../assets/images/agentpit.light.png'
import  agentPitLightLogo from '../../assets/images/agentpit.png'
import stellarLogo from '../../assets/images/stellar1.png'

interface LoadingScreenProps {
  onComplete?: () => void
}

function LoadingScreen({ onComplete }: LoadingScreenProps) {
  useEffect(() => {
    if (!onComplete) return

    const timeout = window.setTimeout(onComplete, 2500)

    return () => window.clearTimeout(timeout)
  }, [onComplete])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-[9999] flex min-h-screen items-center justify-center overflow-hidden bg-[#F5F3ED] text-[#20232B] transition-colors duration-500 dark:bg-[#11131A] dark:text-[#F1F0F5]"
    >
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          animate={{
            x: ['-15%', '15%', '-15%'],
            y: ['0%', '8%', '0%'],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 9,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute left-[10%] top-[25%] h-[400px] w-[400px] rounded-full bg-[#6D56D2]/10 blur-[130px] dark:bg-[#6D56D2]/20"
        />

        <motion.div
          animate={{
            x: ['15%', '-15%', '15%'],
            y: ['0%', '-10%', '0%'],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 11,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute bottom-[10%] right-[5%] h-[350px] w-[350px] rounded-full bg-[#E47745]/10 blur-[120px]"
        />
      </div>

      {/* Horizontal flowing energy */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((line) => (
          <motion.div
            key={line}
            initial={{ x: '-120%', opacity: 0 }}
            animate={{
              x: ['-120%', '120%'],
              opacity: [0, 0.8, 0.8, 0],
            }}
            transition={{
              duration: 4 + line * 0.65,
              delay: line * 0.35,
              repeat: Infinity,
              ease: 'linear',
            }}
            className="absolute h-px w-[85%]"
            style={{
              top: `${12 + line * 11}%`,
              background:
                line % 2 === 0
                  ? 'linear-gradient(90deg, transparent, rgba(109,86,210,0.65), rgba(109,86,210,0.08), transparent)'
                  : 'linear-gradient(90deg, transparent, rgba(228,119,69,0.5), rgba(228,119,69,0.06), transparent)',
            }}
          />
        ))}

        {/* Energy pulses */}
        {[0, 1, 2, 3, 4].map((particle) => (
          <motion.div
            key={particle}
            animate={{
              x: ['-15vw', '115vw'],
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              duration: 3.5,
              delay: particle * 0.85,
              repeat: Infinity,
              ease: 'linear',
            }}
            className="absolute h-[3px] w-16 rounded-full bg-gradient-to-r from-transparent via-[#6D56D2] to-transparent blur-[1px]"
            style={{
              top: `${30 + particle * 9}%`,
            }}
          />
        ))}
      </div>

      {/* Main content */}
      <div className="relative z-10 flex w-full max-w-4xl flex-col items-center px-6">

        {/* AgentPit identity - Light and Dark logos */}
        <motion.div
          initial={{ opacity: 0, y: -15, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-20 flex w-full items-center justify-center"
        >
          {/* Light mode logo */}
          <motion.img
            src={agentPitLightLogo}
            alt="AgentPit"
            animate={{ y: [0, -4, 0] }}
            transition={{
              duration: 3.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="block h-auto w-full max-w-[680px] object-contain drop-shadow-[0_8px_18px_rgba(109,86,210,0.12)] dark:hidden"
          />

          {/* Dark mode logo */}
          <motion.img
            src={agentPitDarkLogo}
            alt="AgentPit"
            animate={{ y: [0, -4, 0] }}
            transition={{
              duration: 3.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="hidden h-auto w-full max-w-[680px] object-contain drop-shadow-[0_8px_25px_rgba(109,86,210,0.15)] dark:block"
          />
        </motion.div>

        {/* Stellar background icon */}
        <div className="relative flex h-[220px] w-full items-center justify-center">
          <motion.div
            animate={{
              scale: [0.9, 1.12, 0.9],
              opacity: [0.1, 0.2, 0.1],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute size-100 rounded-full bg-[#6D56D2]/15 blur-[90px] dark:bg-[#9A83FF]/15"
          />

          <motion.img
            src={stellarLogo}
            alt=""
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{
              opacity: 0.12,
              scale: [1, 1.04, 1],
            }}
            transition={{
              opacity: { duration: 0.8 },
              scale: {
                duration: 5,
                repeat: Infinity,
                ease: 'easeInOut',
              },
            }}
            className="relative z-10 h-[240px] w-[240px] object-contain blur-[7px] sm:h-[280px] sm:w-[280px]"
          />
        </div>

        {/* Loading text */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.7 }}
          className="mt-2 text-center"
        >
          <h1 className="text-2xl font-semibold tracking-[-0.05em] text-[#20232B] dark:text-[#F1F0F5]">
            Preparing your workspace
          </h1>

          <p className="mt-2 text-sm text-[#686D78] dark:text-[#C0C4D0]">
            Building a secure environment for your agents.
          </p>
        </motion.div>

        {/* Loading progress */}
        <div className="mt-9 h-[3px] w-44 overflow-hidden rounded-full bg-[#E3DFD6] dark:bg-[#363A49]">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '250%' }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#6D56D2] to-[#E47745]"
          />
        </div>

        <motion.p
          animate={{ opacity: [0.4, 0.85, 0.4] }}
          transition={{
            duration: 2.2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="mt-5 text-[9px] font-semibold tracking-[0.25em] text-[#89909A] dark:text-[#9A9EAC]"
        >
          POWERED BY STELLAR
        </motion.p>
      </div>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="absolute bottom-8 text-center text-[10px] tracking-wide text-[#89909A] dark:text-[#777E8E]"
      >
        Your agents. Your workspace. Your control.
      </motion.div>
    </motion.div>
  )
}

export default LoadingScreen
