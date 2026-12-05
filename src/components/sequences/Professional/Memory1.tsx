import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState, type CSSProperties } from 'react';
import data from '../../../data/personas.json';
import linkedin from '../../../assets/logos/linkedin.svg';
import github from '../../../assets/logos/github.svg';
import portrait from '../../../assets/pics/Portrait.webp';
import './styles/Memory1.css';

const METADATA = [
  { label: 'CURRENT ROLES', values: ['3rd Year B. Tech. CSE Student', 'Organizer at GDGoC BPPIMT', 'Private Math Tutor'] },
  { label: 'PRIMARY FIELD', values: ['Full Stack Development', 'Generative AI', 'Competitive Programming'] },
  { label: 'CURRENT FOCUS', values: ['MongoDB', 'Express.js', 'React', 'Node.js', 'TypeScript', 'Python', 'Java', 'AI/ML', 'Data Structures & Algorithms'] },
] as const;

const SOCIALS = [
  { name: 'LinkedIn', icon: linkedin, url: 'https://linkedin.com/in/sagnikmaitra' },
  { name: 'GitHub', icon: github, url: 'https://github.com/HeX-ecutioner' },
] as const;

const fadeContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

const fadeItem = {
  hidden: { opacity: 0, x: -12 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.28, ease: 'easeOut' as const } },
};

function useSequentialTypewriter(first: string, second: string, instant: boolean) {
  const total = first.length + second.length;
  const [step, setStep] = useState(instant ? total : -1);

  useEffect(() => {
    if (instant) {
      setStep(total);
      return;
    }
    if (step >= total) return;

    const delay = step === -1 ? 140 : step === first.length ? 160 : 48;
    const id = window.setTimeout(() => setStep((s) => s + 1), delay);
    return () => window.clearTimeout(id);
  }, [step, total, first.length, instant]);

  const activeStep = Math.max(0, step);
  return {
    firstText: first.slice(0, Math.min(activeStep, first.length)),
    secondText: second.slice(0, Math.max(0, activeStep - first.length)),
    cursorTarget: step >= 0 && step < first.length ? 'first' : step >= first.length && step < total ? 'second' : null,
  };
}

export default function ProfessionalMemory1() {
  const reduce = Boolean(useReducedMotion());
  const { accent, accentSoft } = data.personas.professional;
  const { firstText, secondText, cursorTarget } = useSequentialTypewriter("Hello, world!", "I am Sagnik Maitra", reduce);

  return (
    <motion.section
      className="professional-bio"
      style={{ '--professional-accent': accent, '--professional-accent-soft': accentSoft } as CSSProperties}
      initial={reduce ? false : 'hidden'}
      animate="visible"
      variants={fadeContainer}
      aria-labelledby="professional-bio-title"
    >
      <motion.div className="professional-bio__portrait-column" variants={fadeItem}>
        <figure className="professional-bio__portrait-frame">
          <div className="professional-bio__portrait-media">
            <div className="professional-bio__portrait-scanline" />
            <img className="professional-bio__portrait" src={portrait} alt="Portrait of Sagnik Maitra" decoding="async" />
          </div>
          <figcaption className="professional-bio__caption">
            <span>SUBJECT // PHOTOGRAPH</span>
          </figcaption>
        </figure>

        <nav className="professional-bio__actions" aria-label="Professional profile links">
          {SOCIALS.map(({ name, icon, url }) => (
            <a key={name} className="professional-bio__social-action" href={url} target="_blank" rel="noopener noreferrer" aria-label={name}>
              <img src={icon} alt="" aria-hidden="true" />
            </a>
          ))}
          <button className="professional-bio__resume-action" type="button" disabled>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.5h6l4 4v11H5zM11 2.5v4h4M7.5 10h5M7.5 13h5" /></svg>
            <span>RESUME</span>
            <span className="professional-bio__pending-mark">COMING SOON</span>
          </button>
        </nav>
      </motion.div>

      <div className="professional-bio__content-wrapper">
        <header className="professional-bio__header">
          <div className="professional-bio__sys-tag">
            {firstText}
            {cursorTarget === 'first' && <span className="professional-bio__cursor" aria-hidden="true" />}
          </div>
          <h1 id="professional-bio-title" className="professional-bio__title">
            {secondText}
            {cursorTarget === 'second' && <span className="professional-bio__cursor" aria-hidden="true" />}
          </h1>
        </header>

        <motion.dl className="professional-bio__metadata" variants={fadeContainer}>
          {METADATA.map(({ label, values }, index) => (
            <motion.div className="professional-bio__metadata-row" key={label} variants={fadeItem}>
              <dt><span className="professional-bio__metadata-index">0{index + 1}</span>{label}</dt>
              <dd>
                <ul className={label === 'CURRENT FOCUS' ? 'professional-bio__focus-list' : 'professional-bio__value-list'}>
                  {values.map((v) => <li key={v}>{v}</li>)}
                </ul>
              </dd>
            </motion.div>
          ))}
        </motion.dl>

        <motion.section className="professional-bio__section" variants={fadeItem}>
          <h2>SUBJECT OVERVIEW</h2>
          <p>A third-year Computer Science and Engineering student at BPPIMT, primarily focused on full-stack software development.
            I build across the entire application lifecycle, shaping responsive front-end interfaces while architecting the APIs,
            databases, and server logic behind them. Rather than overcomplicating systems, I aim to turn tangled requirements into
            clean, maintainable software.</p>
          <p>In my daily workflow, I treat AI as a practical accelerator to speed up boilerplate and debugging,
            while relying on my own architectural judgment, fundamentals, and code review to ensure
            the final product is reliable and genuinely understood.</p>
        </motion.section>

        <motion.section className="professional-bio__section professional-bio__section--principle" variants={fadeItem}>
          <h2>OPERATING PRINCIPLE</h2>
          <p><span style={{ color: '#ef4444' }}>Nothing is true</span> until benchmarked-assumptions fail under real traffic.
            Isolate the actual bottlenecks first, and fix them through focused and disciplined testing rather than guesswork.</p>
          <p><span style={{ color: '#ef4444' }}>Everything is permitted</span> in coding; no paradigm, or tool is off-limits if
            it delivers a cleaner result. Question conventions freely, experiment across the stack, and ship the best solution.</p>
        </motion.section>
      </div>
    </motion.section>
  );
}