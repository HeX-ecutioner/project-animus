import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState, type CSSProperties } from "react";
import data from "../../../data/personas.json";
import linkedin from "../../../assets/logos/linkedin.svg";
import github from "../../../assets/logos/github.svg";
import portrait from "../../../assets/pics/Portrait.webp";

const METADATA = [
  {
    label: "CURRENT ROLES",
    values: [
      "3rd Year B. Tech. CSE Student",
      "Organizer at GDGoC BPPIMT",
      "Private Math Tutor",
    ],
  },
  {
    label: "PRIMARY FIELD",
    values: [
      "Full Stack Development",
      "Generative AI",
      "Competitive Programming",
    ],
  },
  {
    label: "CURRENT FOCUS",
    values: [
      "MongoDB",
      "Express.js",
      "React",
      "Node.js",
      "TypeScript",
      "Python",
      "Java",
      "AI/ML",
      "Data Structures & Algorithms",
    ],
  },
] as const;

const SOCIALS = [
  { name: "LinkedIn", icon: linkedin, url: "https://linkedin.com/in/sagnikmaitra" },
  { name: "GitHub", icon: github, url: "https://github.com/HeX-ecutioner" },
] as const;

const fadeContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const fadeItem = {
  hidden: { opacity: 0, x: -12 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.28, ease: "easeOut" as const },
  },
};

const CURSOR_CLS = ".75 inline-block h-[0.9em] w-[0.52em] align-[-0.08em] bg-(--professional-accent) shadow-[0_0_8px_var(--professional-glow)] animate-bio-cursor motion-reduce:animate-none";

function useSequentialTypewriter(first: string, second: string, instant: boolean) {
  const total = first.length + second.length,
    [step, setStep] = useState(-1);

  useEffect(() => {
    if (instant || step >= total) return;
    const delay = step === -1 ? 140 : step === first.length ? 160 : 48;
    const id = window.setTimeout(() => setStep((s) => s + 1), delay);
    return () => window.clearTimeout(id);
  }, [step, total, first.length, instant]);

  const activeStep = instant ? total : Math.max(0, step);
  return {
    firstText: first.slice(0, Math.min(activeStep, first.length)),
    secondText: second.slice(0, Math.max(0, activeStep - first.length)),
    cursorTarget: activeStep < first.length ? "first" : activeStep < total ? "second" : null
  };
}

export default function ProfessionalMemory1() {
  const reduce = Boolean(useReducedMotion());
  const { accent, accentSoft } = data.personas.professional;
  const { firstText, secondText, cursorTarget } = useSequentialTypewriter("Hello, world!", "I am Sagnik Maitra.", reduce);

  return (
    <motion.section className="mx-auto grid h-full w-[min(1540px,100%)] grid-cols-[minmax(280px,340px)_minmax(0,1fr)] items-center gap-[clamp(32px,5vw,72px)] overflow-x-hidden overflow-y-auto px-[clamp(32px,6vw,90px)] pt-[clamp(20px,3vh,40px)] pb-[clamp(130px,16vh,160px)] text-[#f4f6f8] [text-rendering:optimizeLegibility] max-[1200px]:grid-cols-[minmax(220px,300px)_minmax(0,1fr)] max-[1200px]:gap-[clamp(24px,3vw,48px)] max-[1200px]:px-[clamp(24px,4vw,60px)] max-[960px]:grid-cols-1 max-[960px]:pb-35 max-[560px]:px-4"
      style={
        {
          "--professional-accent": accent,
          "--professional-accent-soft": accentSoft,
          "--professional-glow": "rgba(0, 240, 255, 0.35)",
          "--professional-rule": "rgba(0, 240, 255, 0.2)",
        } as CSSProperties
      }
      initial={reduce ? false : "hidden"} animate="visible" variants={fadeContainer} aria-labelledby="professional-bio-title">
      <motion.div className="w-full min-w-0 place-self-center"
        variants={fadeItem}>
        <figure className="relative mx-auto w-full max-w-80 border border-(--professional-rule) bg-[linear-gradient(135deg,rgba(16,22,30,0.95),rgba(8,11,16,0.98))] px-1.5 pt-1.5 pb-8 shadow-[0_0_25px_rgba(0,0,0,0.6),inset_0_0_15px_rgba(0,240,255,0.05)] transition-[border-color,box-shadow] duration-250 hover:border-(--professional-accent) hover:shadow-[0_0_30px_var(--professional-glow),inset_0_0_20px_rgba(0,240,255,0.1)] motion-reduce:duration-[0.01ms]">
          <span className="pointer-events-none absolute -top-0.5 -left-0.5 h-3.5 w-3.5 border-2 border-(--professional-accent) border-r-0 border-b-0" />
          <span className="pointer-events-none absolute -right-0.5 -bottom-0.5 h-3.5 w-3.5 border-2 border-(--professional-accent) border-t-0 border-l-0" />
          <div className="relative overflow-hidden">
            <div className="pointer-events-none absolute inset-x-0 top-0 z-3 h-0.5 bg-[linear-gradient(90deg,transparent,var(--professional-accent),transparent)] opacity-65 animate-scanline motion-reduce:animate-none" />
            <img className="aspect-3/4 w-full bg-[#0d1117] object-cover [object:center_25%] saturate-90 contrast-108"
              src={portrait} decoding="async" />
          </div>
          <figcaption className="absolute inset-x-2 bottom-2 text-[0.55rem] uppercase tracking-[0.12em] text-white/55"><span>SUBJECT // PHOTOGRAPH</span></figcaption>
        </figure>

        <nav className="mx-auto mt-3 grid max-w-80 grid-cols-[38px_38px_1fr] gap-2">
          {SOCIALS.map(({ name, icon, url }) => (
            <a className="inline-flex h-9.5 cursor-pointer items-center justify-center border border-white/18 bg-[#10161e]/60 text-[0.62rem] tracking-[0.12em] text-[#e8edf5] no-underline transition-all duration-180 hover:border-(--professional-accent) hover:bg-(--professional-accent-soft) hover:text-white hover:shadow-[0_0_12px_var(--professional-glow)] motion-reduce:duration-[0.01ms]"
              key={name} href={url} target="_blank" rel="noopener noreferrer">
              <img className="h-4 w-4 brightness-0 invert"
                src={icon} aria-hidden="true" />
            </a>
          ))}
          <button className="inline-flex h-9.5 cursor-pointer items-center justify-center border border-white/18 bg-[#10161e]/60 px-2.5 text-[0.62rem] tracking-[0.12em] text-[#e8edf5] transition-all duration-180 enabled:hover:border-(--professional-accent) enabled:hover:bg-(--professional-accent-soft) enabled:hover:text-white enabled:hover:shadow-[0_0_12px_var(--professional-glow)] disabled:cursor-not-allowed motion-reduce:duration-[0.01ms]"
            type="button" disabled>
            <svg className="mr-1.5 h-3.5 w-3.5 fill-none stroke-current [stroke-1.6]"
              viewBox="0 0 20 20" aria-hidden="true">
              <path d="M5 2.5h6l4 4v11H5zM11 2.5v4h4M7.5 10h5M7.5 13h5" />
            </svg>
            <span>RESUME</span>
            <span className="ml-auto font-bold text-(--professional-accent)">COMING SOON</span>
          </button>
        </nav>
      </motion.div>

      <div className="w-full max-w-220 border-l-2 border-(--professional-accent) bg-[#0c1118]/50 p-6 backdrop-blur-sm max-[1200px]:p-5 max-[960px]:max-w-none max-[560px]:p-4">
        <header className="border-b border-(--professional-rule) pb-3.5">
          <div className="mb-1 min-h-[1.4em] text-[clamp(0.9rem,1.5vw,1.15rem)] tracking-[0.2em] text-(--professional-accent)">
            {firstText}
            {cursorTarget === "first" && (
              <span className={CURSOR_CLS} aria-hidden="true" />
            )}
          </div>
          <h1 className=" min-h-[1.2em] text-[clamp(1.7rem,3.2vw,2.8rem)] leading-[1.2] tracking-[0.01em] text-white [text-shadow:0_0_15px_var(--professional-glow)]"
            id="professional-bio-title">
            {secondText}
            {cursorTarget === "second" && (
              <span className={CURSOR_CLS} aria-hidden="true" />
            )}
          </h1>
        </header>

        <motion.dl className="grid grid-cols-3 gap-4 border-b border-(--professional-rule) py-4 max-[960px]:grid-cols-1 max-[960px]:gap-3.5"
          variants={fadeContainer}>
          {METADATA.map(({ label, values }, index) => (
            <motion.div key={label} variants={fadeItem}>
              <dt className="flex items-center gap-1.5 text-[0.58rem] tracking-widest text-white/55">
                <span className="font-bold text-(--professional-accent)">
                  0{index + 1}
                </span>
                {label}
              </dt>
              <dd className="mt-1 mb-2 text-[0.78rem] font-semibold tracking-[0.03em] text-white">
                <ul className={label === "CURRENT FOCUS" ? "flex flex-wrap gap-x-1.75 gap-y-1.25" : "flex flex-col gap-1"}>
                  {values.map((v) => (
                    <li key={v} className={
                      label === "CURRENT FOCUS"
                        ? "overflow-anywhere border border-white/14 bg-white/[0.035] px-1.5 py-0.75 text-[0.68rem] leading-[1.3] text-white/92"
                        : "overflow-anywhere"}>
                      {v}
                    </li>
                  ))}
                </ul>
              </dd>
            </motion.div>
          ))}
        </motion.dl>

        <motion.section className="pt-3.5" variants={fadeItem}>
          <h2 className="mb-1.5 text-[0.62rem] tracking-[0.16em] text-(--professional-accent)">SUBJECT OVERVIEW</h2>
          <p className=" overflow-anywhere font-[Arial,Helvetica,sans-serif] text-[clamp(0.88rem,1vw,1.05rem)] leading-[1.75] text-[#f0f4f8]/88 max-[560px]:text-[0.9rem]">
            A third-year Computer Science and Engineering student at BPPIMT,
            primarily focused on full-stack software development. I build across
            the entire application lifecycle, shaping responsive front-end
            interfaces while architecting the APIs, databases, and server logic
            behind them. Rather than overcomplicating systems, I aim to turn
            tangled requirements into clean, maintainable software.
          </p>
          <p className=" overflow-anywhere font-[Arial,Helvetica,sans-serif] text-[clamp(0.88rem,1vw,1.05rem)] leading-[1.75] text-[#f0f4f8]/88 max-[560px]:text-[0.9rem]">
            In my daily workflow, I treat AI as a practical accelerator to speed
            up boilerplate and debugging, while relying on my own architectural
            judgment, fundamentals, and code review to ensure the final product
            is reliable and genuinely understood.
          </p>
        </motion.section>

        <motion.section className="mt-[calc(14px+1mm)] mb-3.5 border-t border-(--professional-rule) pt-3.5"
          variants={fadeItem}>
          <h2 className="mb-1.5 text-[0.62rem] tracking-[0.16em] text-(--professional-accent)">OPERATING PRINCIPLE</h2>
          <p className=" overflow-anywhere border-l-2 border-white/30 pl-2.5 font-inherit text-[clamp(0.88rem,1vw,1.05rem)] italic leading-[1.75] text-white max-[560px]:text-[0.9rem]">
            <span className="text-[#ef4444]">Nothing is true</span> until
            benchmarked-assumptions fail under real traffic. Isolate the actual
            bottlenecks first, and fix them through focused and disciplined
            testing rather than guesswork.
          </p>
          <p className=" overflow-anywhere border-l-2 border-white/30 pl-2.5 font-inherit text-[clamp(0.88rem,1vw,1.05rem)] italic leading-[1.75] text-white max-[560px]:text-[0.9rem]">
            <span className="text-[#ef4444]">Everything is permitted</span> in
            coding; no paradigm, or tool is off-limits if it delivers a cleaner
            result. Question conventions freely, experiment across the stack,
            and ship the best solution.
          </p>
        </motion.section>
      </div>
    </motion.section>
  );
}
