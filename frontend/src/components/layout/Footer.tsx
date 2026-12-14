
import { motion } from 'motion/react'
import { ArrowDown, ArrowUpRight, ShieldCheck, Zap } from 'lucide-react'

const nodes = [
  { label: 'AI AGENT', detail: 'Decision engine', position: 'left-[8%] top-[24%]', color: '#6D56D2' },
  { label: 'PAYMENT REQUEST', detail: '2,400 USDC', position: 'right-[7%] top-[20%]', color: '#E47745' },
  { label: 'POLICY ENGINE', detail: 'Rules verified', position: 'left-[15%] bottom-[15%]', color: '#6D56D2' },
  { label: 'STELLAR NETWORK', detail: 'Transaction layer', position: 'right-[12%] bottom-[13%]', color: '#E47745' },
]

function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-[#F5F3ED] px-5 pb-16 pt-28 sm:px-8 sm:pt-32 lg:px-12">
      {/* Background atmosphere */}
      <div className="pointer-events-none absolute left-1/2 top-[30%] -z-10 h-[650px] w-[650px] -translate-x-1/2 rounded-full bg-[#6D56D2]/[0.07] blur-[130px]" />
      <div className="pointer-events-none absolute -right-40 top-[45%] -z-10 h-[400px] w-[400px] rounded-full bg-[#E47745]/[0.06] blur-[120px]" />

      <div className="mx-auto max-w-[1500px]">
        {/* Hero introduction */}
        <div className="relative z-10 mx-auto max-w-5xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="mb-7 inline-flex items-center gap-3 rounded-full border border-[#E5E2D9] bg-white/70 px-4 py-2 backdrop-blur-md"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#6D56D2] opacity-40" />
              <span className="relative h-2 w-2 rounded-full bg-[#6D56D2]" />
            </span>
            <span className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#686D78] sm:text-xs">
              AI payment testing infrastructure
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-[clamp(3.5rem,8.5vw,8rem)] font-extrabold leading-[0.88] tracking-[-0.085em] text-[#20232B]"
          >
            Before AI moves
            <br />
            <span className="text-[#6D56D2]">money, test it.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="mx-auto mt-7 max-w-2xl text-sm leading-7 text-[#686D78] sm:text-base sm:leading-8"
          >
            Put autonomous payment decisions through their toughest tests.
            Validate agent behaviour, enforce policies and simulate transactions
            before real money moves.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-5"
          >
            <a
              href="#challenges"
              className="group inline-flex items-center gap-3 rounded-full bg-[#6D56D2] px-7 py-4 text-sm font-bold text-white shadow-[0_10px_30px_rgba(109,86,210,0.22)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#5B45BD]"
            >
              Enter the Arena
              <ArrowUpRight size={17} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>

            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#20232B] transition-colors hover:text-[#6D56D2]"
            >
              Explore the process
              <ArrowDown size={16} />
            </a>
          </motion.div>
        </div>

        {/* Immersive testing world */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 35 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.35 }}
          className="relative mx-auto mt-10 h-[520px] max-w-[1250px] overflow-hidden sm:mt-14 sm:h-[650px] lg:h-[740px]"
        >
          {/* Scene floor and atmosphere */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute left-1/2 top-[48%] h-[500px] w-[850px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#6D56D2]/[0.06] blur-[90px]" />

            <div className="absolute inset-x-0 bottom-0 h-[48%] opacity-40"
              style={{
                backgroundImage: 'linear-gradient(rgba(109,86,210,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(109,86,210,0.12) 1px, transparent 1px)',
                backgroundSize: '48px 48px',
                transform: 'perspective(420px) rotateX(62deg) scale(1.7)',
                transformOrigin: 'center bottom',
                maskImage: 'linear-gradient(to bottom, transparent, black 40%, transparent)',
              }}
            />
          </div>

          {/* Orbital network paths */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 1200 740"
            fill="none"
            preserveAspectRatio="xMidYMid meet"
          >
            <defs>
              <filter id="purple-glow">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="orange-glow">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <ellipse cx="600" cy="355" rx="390" ry="150" stroke="#6D56D2" strokeOpacity=".18" strokeWidth="1.5" transform="rotate(-17 600 355)" />
            <ellipse cx="600" cy="355" rx="330" ry="205" stroke="#E47745" strokeOpacity=".18" strokeWidth="1.5" transform="rotate(28 600 355)" />

            <path d="M160 190 C340 170 390 330 600 355 S900 230 1050 180" stroke="#6D56D2" strokeOpacity=".25" strokeWidth="2" strokeDasharray="8 12" />
            <path d="M210 555 C380 530 450 410 600 355 S850 510 1010 560" stroke="#E47745" strokeOpacity=".25" strokeWidth="2" strokeDasharray="8 12" />

            <path d="M160 190 C340 170 390 330 600 355 S900 230 1050 180" className="network-flow" filter="url(#purple-glow)" />
            <path d="M210 555 C380 530 450 410 600 355 S850 510 1010 560" className="network-flow network-flow-orange" filter="url(#orange-glow)" />

            <circle cx="160" cy="190" r="5" fill="#6D56D2" filter="url(#purple-glow)" />
            <circle cx="1050" cy="180" r="5" fill="#E47745" filter="url(#orange-glow)" />
            <circle cx="210" cy="555" r="5" fill="#E47745" filter="url(#orange-glow)" />
            <circle cx="1010" cy="560" r="5" fill="#6D56D2" filter="url(#purple-glow)" />
          </svg>

          {/* Central AI core */}
          <div className="absolute left-1/2 top-[47%] z-10 h-[290px] w-[290px] -translate-x-1/2 -translate-y-1/2 sm:h-[410px] sm:w-[410px]">
            {/* Outer orbit */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 35, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-0 rounded-full border border-dashed border-[#6D56D2]/30"
            />

            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-[12%] rounded-full border border-[#E47745]/25"
              style={{ transform: 'rotateX(65deg)' }}
            />

            {/* Glow */}
            <motion.div
              animate={{ scale: [0.92, 1.08, 0.92], opacity: [0.45, 0.7, 0.45] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-[20%] rounded-full bg-[#6D56D2]/30 blur-[50px]"
            />

            {/* Core body */}
            <motion.div
              animate={{ y: [0, -9, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-[24%] flex items-center justify-center rounded-[34%] border border-white/80 bg-gradient-to-br from-white via-[#EAE5F8] to-[#B8A8E7] shadow-[inset_0_8px_30px_rgba(255,255,255,0.95),0_30px_90px_rgba(109,86,210,0.25)]"
              style={{
                transform: 'rotate(45deg)',
                boxShadow: 'inset 0 8px 30px rgba(255,255,255,.95), 0 30px 90px rgba(109,86,210,.25)',
              }}
            >
              <div className="flex h-[75%] w-[75%] items-center justify-center rounded-[34%] border border-[#6D56D2]/30 bg-gradient-to-br from-[#6D56D2] via-[#7055C7] to-[#35256F] shadow-[inset_0_5px_20px_rgba(255,255,255,.25)]">
                <div className="flex h-[65%] w-[65%] items-center justify-center rounded-full border border-white/30 bg-white/10 shadow-[0_0_50px_rgba(255,255,255,.2)]">
                  <ShieldCheck className="h-12 w-12 text-white sm:h-16 sm:w-16" strokeWidth={1.2} />
                </div>
              </div>
            </motion.div>

            {/* Orbiting signal */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-0"
            >
              <div className="absolute left-1/2 top-[-5px] h-4 w-4 -translate-x-1/2 rounded-full border-2 border-white bg-[#E47745] shadow-[0_0_20px_rgba(228,119,69,.8)]" />
            </motion.div>
          </div>

          {/* Floating network labels */}
          {nodes.map((node, index) => (
            <motion.div
              key={node.label}
              animate={{ y: [0, index % 2 === 0 ? -9 : 9, 0] }}
              transition={{
                duration: 4 + index * 0.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className={`absolute z-20 ${node.position} hidden sm:block`}
            >
              <div className="rounded-2xl border border-white/90 bg-white/80 px-5 py-4 shadow-[0_15px_45px_rgba(32,35,43,0.08)] backdrop-blur-xl">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: node.color }} />
                  <span className="text-[9px] font-extrabold tracking-[0.14em] text-[#686D78]">
                    {node.label}
                  </span>
                </div>
                <p className="mt-2 text-sm font-extrabold text-[#20232B]">
                  {node.detail}
                </p>
              </div>
            </motion.div>
          ))}

          {/* Small signal markers */}
          <motion.div
            animate={{ x: [0, 30, 0], y: [0, -12, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute left-[24%] top-[42%] z-20 hidden h-12 w-12 items-center justify-center rounded-2xl border border-white bg-white/80 text-[#E47745] shadow-xl backdrop-blur-md sm:flex"
          >
            <Zap size={20} />
          </motion.div>

          <motion.div
            animate={{ x: [0, -25, 0], y: [0, 12, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute right-[23%] top-[55%] z-20 hidden h-12 w-12 items-center justify-center rounded-2xl border border-white bg-white/80 text-[#6D56D2] shadow-xl backdrop-blur-md sm:flex"
          >
            <ShieldCheck size={20} />
          </motion.div>

          {/* Core caption */}
          <div className="absolute bottom-5 left-1/2 z-20 -translate-x-1/2 text-center">
            <p className="text-[9px] font-extrabold uppercase tracking-[0.22em] text-[#686D78]">
              Autonomous decision engine
            </p>
            <p className="mt-1 text-xs font-extrabold tracking-wide text-[#20232B]">
              TEST • VALIDATE • EXECUTE
            </p>
          </div>
        </motion.div>

        {/* Bottom statement */}
        <div className="relative z-10 mx-auto mt-2 flex max-w-6xl flex-wrap items-center justify-between gap-5 border-t border-[#DEDAD1] pt-6">
          <p className="text-xs leading-6 text-[#686D78]">
            Every payment decision should earn the right to execute.
          </p>

          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.13em] text-[#6D56D2]">
            <span className="h-2 w-2 rounded-full bg-[#6D56D2]" />
            Built for the Stellar ecosystem
          </div>
        </div>
      </div>

      <style>{`
        .network-flow {
          fill: none;
          stroke: #6D56D2;
          stroke-width: 3;
          stroke-linecap: round;
          stroke-dasharray: 3 25;
          animation: networkMove 2s linear infinite;
        }

        .network-flow-orange {
          stroke: #E47745;
          animation-duration: 2.8s;
        }

        @keyframes networkMove {
          to {
            stroke-dashoffset: -112;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .network-flow {
            animation: none;
          }
        }
      `}</style>
    </section>
  )
}

export default Hero
