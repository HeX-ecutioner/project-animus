import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState, type CSSProperties } from "react";
import data from "../../../data/personas.json";

const EDUCATION = [
  {
    id: "btech",
    numeral: "I",
    board: "MAKAUT · UG DEGREE",
    qualification: "B. Tech. (Honours) in Computer Science & Engineering",
    institution: "B. P. Poddar Institute of Management & Technology",
    location: "Kolkata, West Bengal",
    mapUrl: "https://maps.app.goo.gl/mVLMGanURdt87a8z7",
    period: "Aug 2024 — Present",
    resultLabel: "Current CGPA",
    result: "7.61 / 10.00",
    progress: 76.1,
    current: true,
    summary:
      "Pursuing core computer science foundations alongside full-stack software engineering and algorithmic problem-solving.",
    coursework: [
      "Programming Fundamentals",
      "Data Structures & Algorithms",
      "Operating Systems",
      "Database Management Systems",
      "Computer Networks",
    ],
  },
  {
    id: "isc",
    numeral: "II",
    board: "CISCE · ISC",
    qualification: "Indian School Certificate (Class XII)",
    institution: "Sri Aurobindo Institute of Education",
    location: "Kolkata, West Bengal",
    mapUrl: "https://maps.app.goo.gl/8o1wHUGBiAw24DAMA",
    period: "Jun 2022 — Mar 2024",
    resultLabel: "AGGREGATE SCORE",
    result: "89.75%",
    progress: 89.75,
    summary:
      "Completed senior secondary studies in the Science stream with a concentration in mathematics and computing.",
    coursework: [
      "English",
      "Physics",
      "Chemistry",
      "Mathematics",
      "Computer Science",
      "Second Language (Bengali)",
    ],
  },
  {
    id: "icse",
    numeral: "III",
    board: "CISCE · ICSE",
    qualification: "Indian Certificate of Secondary Education (Class X)",
    institution: "Sri Aurobindo Institute of Education",
    location: "Kolkata, West Bengal",
    mapUrl: "https://maps.app.goo.gl/8o1wHUGBiAw24DAMA",
    period: "Apr 2010 — Mar 2022",
    resultLabel: "AGGREGATE SCORE",
    result: "90.00%",
    progress: 90,
    summary:
      "Built a strong foundation of analytical, quantitative, and structured skills across twelve years of foundational schooling.",
    coursework: [
      "English",
      "Science",
      "Mathematics",
      "History, Civics & Geography",
      "Second Language (Bengali)",
      "Computer Applications",
    ],
  },
];

export default function Memory2() {
  const reduce = useReducedMotion();
  const [selectedId, setSelectedId] = useState(EDUCATION[0].id);
  const active = EDUCATION.find((e) => e.id === selectedId) ?? EDUCATION[0];
  const fadeUp = (delay = 0) =>
    reduce
      ? {}
      : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        transition: {
          duration: 0.38,
          delay,
          ease: [0.22, 1, 0.36, 1] as const,
        },
      };

  return (
    <motion.main className="mx-auto mt-[clamp(44px,6.5vh,80px)] mb-[clamp(88px,12vh,120px)] w-[min(1240px,calc(100%-48px))] text-[#f8fafc] max-sm:mt-6 max-sm:w-[calc(100%-24px)]"
      style={{ "--edu-accent": data.personas.professional.accent } as CSSProperties}
      aria-labelledby="memory2-title" {...fadeUp()}>
      <div className="relative flex flex-col gap-[clamp(18px,2.2vh,24px)] rounded-md border border-[#e2e8f0]/12 bg-[radial-gradient(circle_at_92%_6%,rgba(216,180,103,0.09),transparent_40%),linear-gradient(170deg,#101724,#0a0f18)] p-[clamp(24px,3.2vw,40px)] shadow-[0_24px_55px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.07)]">
        <span className="pointer-events-none absolute inset-1.75 rounded-[3px] border border-white/4.5" />
        <header className="relative flex min-h-28 items-center pr-39 max-sm:min-h-0 max-sm:pr-0">
          <div>
            <h1 className="font-blog-serif text-[clamp(3rem,4vw,5rem)] leading-[1.05] font-bold" id="memory2-title">Education</h1>
            <p className="mt-2.5 font-blog-sans text-[0.94rem] leading-[1.45] font-medium text-[#cbd5e1]">
              Chronological record of formal academic qualifications,
              institutional affiliations, and core coursework.
            </p>
          </div>

          <div className="pointer-events-none absolute top-1/2 right-0 h-34 w-34 -translate-y-1/2 text-[#d8b467] drop-shadow-[0_0_14px_rgba(216,180,103,0.16)] max-sm:hidden"
            aria-hidden="true">
            <svg className="block h-full w-full"
              viewBox="0 0 112 112" fill="none">
              <g className="origin-[56px_56px] animate-edu-spin motion-reduce:animate-none">
                <circle cx="56" cy="56" r="52" stroke="currentColor" strokeDasharray="3 5" strokeOpacity="0.55" />
                <circle cx="56" cy="56" r="48" stroke="currentColor" strokeWidth="0.9" strokeDasharray="16 8 2 8" strokeOpacity="0.4" />
              </g>
              <g className="origin-[56px_56px] animate-edu-spin-reverse motion-reduce:animate-none">
                <circle cx="56" cy="56" r="42" stroke="currentColor" strokeWidth="1.1" strokeDasharray="2 4" strokeOpacity="0.7" />
                {[[56, 4], [56, 108], [4, 56], [108, 56]].map(([cx, cy], i) => (
                  <circle key={i} cx={cx} cy={cy} r="1.8" fill="currentColor" opacity="0.8" />
                ))}
              </g>
              <circle cx="56" cy="56" r="36" stroke="currentColor" strokeOpacity="0.28" />
              <path d="M27 44L56 31L85 44L56 57L27 44ZM38 50V62C38 62 46 69 56 69C66 69 74 62 74 62V50M85 44V61M43 77H69"
                stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M47 82H65" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.7" />
              <circle cx="85" cy="63" r="2.2" fill="currentColor" />
            </svg>
          </div>
        </header>

        <hr className="h-px bg-[linear-gradient(90deg,rgba(216,180,103,0.45),rgba(226,232,240,0.12)_60%,transparent)]" />
        <ol className="grid grid-cols-3 gap-[clamp(16px,2vw,24px)] max-[960px]:grid-cols-1">
          {EDUCATION.map((entry, i) => {
            const isSelected = entry.id === active.id;
            const select = () => setSelectedId(entry.id);
            return (
              <motion.li className="group flex min-w-0 flex-col gap-3"
                key={entry.id} data-selected={isSelected} {...fadeUp(i * 0.08)}>
                <div className="flex items-center justify-between gap-2.5"
                  aria-hidden="true">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[#e2e8f0]/12 bg-[#0e141f] font-blog-serif text-[0.78rem] font-semibold text-[#8b9bb0] transition-all duration-200 group-data-[selected=true]:border-[#d8b467]/45 group-data-[selected=true]:bg-[#d8b467]/14 group-data-[selected=true]:text-[#d8b467] group-data-[selected=true]:shadow-[0_0_12px_rgba(216,180,103,0.22)] motion-reduce:transition-none">{entry.numeral}</span>
                  <span className="h-px flex-1 bg-[linear-gradient(90deg,rgba(226,232,240,0.18),rgba(226,232,240,0.04))]" />
                </div>

                <div className="flex flex-1 cursor-pointer flex-col justify-between gap-3.5 rounded-[5px] border border-[#e2e8f0]/12 bg-[linear-gradient(165deg,rgba(21,29,43,0.88),rgba(13,19,30,0.95))] px-5 pt-5 pb-4.5 text-inherit transition-all duration-220 hover:-translate-y-0.5 hover:border-[#d8b467]/34 hover:bg-[linear-gradient(165deg,rgba(25,35,52,0.94),rgba(15,22,34,0.98))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8b467] group-data-[selected=true]:border-[#d8b467]/72 group-data-[selected=true]:bg-[linear-gradient(165deg,rgba(27,37,54,0.98),#0e1521)] group-data-[selected=true]:shadow-[0_0_0_1px_rgba(216,180,103,0.32),0_0_24px_rgba(216,180,103,0.16),0_14px_32px_rgba(0,0,0,0.45),inset_0_0_18px_rgba(216,180,103,0.06)] motion-reduce:transition-none"
                  aria-pressed={isSelected} role="button" tabIndex={0} onClick={select}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), select())}>
                  <div className="flex items-center justify-between gap-2.5">
                    <span className="font-blog-mono text-[0.64rem] font-medium tracking-[0.08em] text-[#8b9bb0]">{entry.board}</span>
                    <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-blog-sans text-[0.64rem] font-medium text-[#cbd5e1] data-[active=true]:border-[#d8b467]/45 data-[active=true]:bg-[#d8b467]/14 data-[active=true]:text-[#d8b467]"
                      data-active={Boolean(entry.current)}>
                      {entry.current ? "In Progress" : "Completed"}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col gap-1.25">
                    <h2 className="font-blog-serif text-[clamp(1.06rem,1.25vw,1.22rem)] leading-[1.3] font-bold text-white">{entry.qualification}</h2>
                    <p className="font-blog-sans text-[0.85rem] leading-[1.45] font-medium text-[#cbd5e1]">{entry.institution}</p>
                    <div className="mt-auto flex items-center justify-between gap-2.5 pt-1">
                      <span className="font-blog-sans text-[0.74rem] text-[#8b9bb0]">{entry.location}</span>
                      <a className="inline-flex items-center gap-1 rounded border border-[#d8b467]/28 bg-[#d8b467]/8 px-1.75 py-0.75 font-blog-mono text-[0.58rem] font-medium tracking-[0.08em] text-[#d8b467] no-underline transition-all duration-160 hover:-translate-y-px hover:border-[#d8b467] hover:bg-[#d8b467]/20 hover:text-white motion-reduce:transition-none"
                        href={entry.mapUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
                        <svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden="true">
                          <path stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"
                            d="M8 1.75C5.38 1.75 3.25 3.84 3.25 6.42C3.25 9.78 8 14.25 8 14.25C8 14.25 12.75 9.78 12.75 6.42C12.75 3.84 10.62 1.75 8 1.75Z" />
                          <circle cx="8" cy="6.4" r="1.65" stroke="currentColor" strokeWidth="1.3" />
                        </svg>
                        <span>LOCATION</span>
                      </a>
                    </div>
                  </div>

                  <div className="flex items-end justify-between gap-2.5 border-t border-[#e2e8f0]/9 pt-3">
                    <div className="flex flex-col gap-0.75">
                      <span className="font-blog-mono text-[0.58rem] font-medium tracking-widest text-[#8b9bb0]">PERIOD</span>
                      <strong className="font-blog-mono text-[0.78rem] font-medium text-[#f8fafc]">{entry.period}</strong>
                    </div>
                    <div className="flex flex-col gap-0.75 text-right">
                      <span className="font-blog-mono text-[0.58rem] font-medium tracking-widest text-[#8b9bb0]">{entry.resultLabel}</span>
                      <strong className="font-blog-mono text-[0.88rem] font-semibold text-[#d8b467]">{entry.result}</strong>
                    </div>
                  </div>

                  <div className="h-0.75 overflow-hidden rounded-full bg-white/[0.07]"
                    aria-hidden="true">
                    <motion.span className="block h-full origin-left bg-[linear-gradient(90deg,var(--edu-accent),#d8b467)]"
                      style={{ width: `${entry.progress}%` }} initial={reduce ? false : { scaleX: 0 }} animate={{ scaleX: 1 }} transition={{
                        duration: reduce ? 0 : 0.7,
                        delay: reduce ? 0 : 0.2 + i * 0.1,
                        ease: [0.22, 1, 0.36, 1],
                      }} />
                  </div>
                </div>
              </motion.li>
            );
          })}
        </ol>

        <section className="rounded-[5px] border border-[#e2e8f0]/12 bg-[#090e16]/72 px-5 py-4.5" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-6 max-[960px]:grid-cols-1"
              key={active.id} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }} transition={{ duration: 0.2, ease: "easeOut" }}>
              <div>
                <span className="font-blog-mono text-[0.65rem] font-extrabold tracking-[0.12em] text-[#d8b467]">SUMMARY</span>
                <p className="mt-1.5 font-blog-sans text-[0.88rem] leading-[1.6] text-[#cbd5e1]">{active.summary}</p>
              </div>
              <div>
                <span className="font-blog-mono text-[0.65rem] font-extrabold tracking-[0.12em] text-[#d8b467]">KEY SUBJECTS &amp; COURSEWORK</span>
                <ul className="mt-2 flex flex-wrap gap-1.75">
                  {active.coursework.map((subject) => (
                    <li className="rounded border border-[#e2e8f0]/12 bg-white/4 px-2.5 py-1 font-blog-sans text-[0.74rem] font-medium" key={subject}>{subject}</li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </AnimatePresence>
        </section>
      </div>
    </motion.main>
  );
}