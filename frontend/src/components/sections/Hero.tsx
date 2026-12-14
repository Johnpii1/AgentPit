
import { motion } from 'motion/react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import heroImage from '../../assets/images/hero5.png'

function Hero() {
  return (
    <section className="relative isolate min-h-[850px] overflow-hidden bg-[#F5F3ED] px-5 pb-20 pt-24 sm:px-8 lg:min-h-[950px] lg:px-10 lg:pt-28">

      {/* AMBIENT LIGHT */}
      <div className="pointer-events-none absolute -left-40 top-40 h-[420px] w-[420px] rounded-full bg-[#6D56D2]/10 blur-[130px]" />
      <div className="pointer-events-none absolute -right-40 top-80 h-[400px] w-[400px] rounded-full bg-[#E47745]/10 blur-[130px]" />

      <div className="relative mx-auto flex max-w-[1440px] flex-col items-center text-center">

        {/* EYEBROW */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8 inline-flex items-center gap-3 rounded-full border border-[#E5E2D9] bg-white/60 px-5 py-2.5 backdrop-blur-xl"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-[#6D56D2] opacity-40" />
            <span className="relative h-2 w-2 rounded-full bg-[#6D56D2]" />
          </span>

          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#686D78] sm:text-xs">
            The AI payment testing arena
          </span>
        </motion.div>

        {/* HEADLINE */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.1 }}
          className="relative z-10"
        >
          <h1 className="text-[clamp(3.5rem,9vw,8.5rem)] font-extrabold leading-[0.88] tracking-[-0.085em] text-[#20232B]">
            Don't trust
            <br />
            the decision.
            <br />
            <span className="text-[#6D56D2]">
              Test it<span className="text-[#E47745]">.</span>
            </span>
          </h1>

          <p className="mx-auto mt-8 max-w-[620px] text-base leading-8 text-[#686D78] sm:text-lg">
            AI agents are becoming payment operators.
            AgentPit gives them a place to prove their decisions
            before real money moves.
          </p>
        </motion.div>

        {/* ACTION BUTTONS */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-4"
        >
          <a
            href="#challenges"
            className="group inline-flex items-center gap-3 rounded-full bg-[#6D56D2] px-7 py-4 text-sm font-bold text-white shadow-[0_10px_30px_rgba(109,86,210,0.22)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#5B45BD]"
          >
            Enter the Arena

            <ArrowUpRight
              size={17}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>

          <a
            href="#how-it-works"
            className="inline-flex items-center gap-2 rounded-full border border-[#E5E2D9] bg-white/60 px-6 py-4 text-sm font-bold text-[#20232B] backdrop-blur-md transition-colors hover:border-[#6D56D2] hover:text-[#6D56D2]"
          >
            Explore AgentPit
            <ArrowDown size={16} />
          </a>
        </motion.div>

        {/* HERO IMAGE */}
        <motion.div
          initial={{ opacity: 0, y: 45, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1, delay: 0.35, ease: 'easeOut' }}
          className="relative mt-16 w-full max-w-[1050px] sm:mt-20"
        >
          <div className="absolute left-1/2 top-1/2 h-[300px] w-[75%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#6D56D2]/15 blur-[100px]" />

          <div className="relative aspect-[16/8.5] w-full overflow-hidden rounded-[28px] border border-white/80 bg-[#E9E5DF] shadow-[0_35px_100px_rgba(32,35,43,0.15)] sm:rounded-[40px]">
            <img
              src={heroImage}
              alt="AgentPit AI payment network"
              className="absolute inset-0 h-full w-full object-cover"
            />

            {/* MOVING ENERGY */}
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 1648 900"
              preserveAspectRatio="none"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <filter
                  id="energy-glow"
                  x="-50%"
                  y="-50%"
                  width="200%"
                  height="200%"
                >
                  <feGaussianBlur stdDeviation="7" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* UPPER ENERGY PIPE */}
              <path
                d="M 300 350 C 390 365 425 420 515 450 C 610 480 700 475 820 475"
                className="energy-base"
              />

              {/* LOWER ENERGY PIPE */}
              <path
                d="M 300 575 C 390 565 430 525 515 505 C 610 480 700 475 820 475"
                className="energy-base"
              />

              {/* UPPER MOVING ENERGY */}
              <path
                d="M 300 350 C 390 365 425 420 515 450 C 610 480 700 475 820 475"
                className="energy-flow"
                filter="url(#energy-glow)"
              />

              {/* LOWER MOVING ENERGY */}
              <path
                d="M 300 575 C 390 565 430 525 515 505 C 610 480 700 475 820 475"
                className="energy-flow energy-flow-delay"
                filter="url(#energy-glow)"
              />

              {/* CENTRAL ENERGY */}
              <path
                d="M 515 478 C 625 478 720 475 820 475"
                className="energy-core"
                filter="url(#energy-glow)"
              />
            </svg>
          </div>
        </motion.div>
      </div>

      {/* ENERGY ANIMATION */}
      <style>{`
        .energy-base {
          fill: none;
          stroke: #A66BFF;
          stroke-width: 13;
          stroke-linecap: round;
          opacity: 0.12;
          filter: blur(5px);
        }

        .energy-flow {
          fill: none;
          stroke: #A66BFF;
          stroke-width: 7;
          stroke-linecap: round;
          stroke-dasharray: 14 32;
          animation: energyMove 1.1s linear infinite;
        }

        .energy-flow-delay {
          animation-delay: -0.55s;
        }

        .energy-core {
          fill: none;
          stroke: #D9B8FF;
          stroke-width: 4;
          stroke-linecap: round;
          stroke-dasharray: 5 22;
          animation: energyMove 0.8s linear infinite;
        }

        @keyframes energyMove {
          to {
            stroke-dashoffset: -92;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .energy-flow,
          .energy-core {
            animation: none;
          }
        }
      `}</style>
    </section>
  )
}

export default Hero
