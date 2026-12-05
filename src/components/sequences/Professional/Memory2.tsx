import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useState, type CSSProperties } from 'react';
import data from '../../../data/personas.json';
import './styles/Memory2.css';

const EDUCATION = [
  {
    id: 'btech',
    numeral: 'I',
    board: 'MAKAUT · UG DEGREE',
    qualification: 'B. Tech. (Honours) in Computer Science & Engineering',
    institution: 'B. P. Poddar Institute of Management & Technology',
    location: 'Kolkata, West Bengal',
    mapUrl: 'https://maps.app.goo.gl/mVLMGanURdt87a8z7',
    period: 'Aug 2024 — Present',
    resultLabel: 'CGPA',
    result: '7.61 / 10.00',
    progress: 76.1,
    current: true,
    summary: 'Pursuing core computer science foundations alongside full-stack software engineering and algorithmic problem-solving.',
    coursework: ['Programming Fundamentals', 'Data Structures & Algorithms', 'Operating Systems', 'Database Management Systems', 'Computer Networks'],
  },
  {
    id: 'isc',
    numeral: 'II',
    board: 'CISCE · ISC',
    qualification: 'Indian School Certificate (Class XII)',
    institution: 'Sri Aurobindo Institute of Education',
    location: 'Kolkata, West Bengal',
    mapUrl: 'https://maps.app.goo.gl/8o1wHUGBiAw24DAMA',
    period: 'Jun 2022 — Mar 2024',
    resultLabel: 'AGGREGATE SCORE',
    result: '89.75%',
    progress: 89.75,
    summary: 'Completed senior secondary studies in the Science stream with a concentration in mathematics and computing.',
    coursework: ['English', 'Physics', 'Chemistry', 'Mathematics', 'Computer Science', 'Second Language (Bengali)'],
  },
  {
    id: 'icse',
    numeral: 'III',
    board: 'CISCE · ICSE',
    qualification: 'Indian Certificate of Secondary Education (Class X)',
    institution: 'Sri Aurobindo Institute of Education',
    location: 'Kolkata, West Bengal',
    mapUrl: 'https://maps.app.goo.gl/8o1wHUGBiAw24DAMA',
    period: 'Apr 2010 — Mar 2022',
    resultLabel: 'AGGREGATE SCORE',
    result: '90.00%',
    progress: 90,
    summary: 'Built a strong foundation of analytical, quantitative, and structured skills across twelve years of foundational schooling.',
    coursework: ['English', 'Science', 'Mathematics', 'History, Civics & Geography', 'Second Language (Bengali)', 'Computer Applications'],
  },
];

export default function Memory2() {
  const reduce = useReducedMotion();
  const [selectedId, setSelectedId] = useState(EDUCATION[0].id);
  const active = EDUCATION.find((e) => e.id === selectedId) ?? EDUCATION[0];
  const fadeUp = (delay = 0) =>
    reduce ? {} : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.38, delay, ease: [0.22, 1, 0.36, 1] as const } };

  return (
    <motion.main
      className="edu-archive"
      style={{ '--edu-accent': data.personas.professional.accent } as CSSProperties}
      aria-labelledby="memory2-title"
      {...fadeUp()}
    >
      <div className="edu-archive__paper">
        <header className="edu-archive__header">
          <div>
            <h1 id="memory2-title">Education</h1>
            <p className="edu-archive__subtitle">
              Chronological record of formal academic qualifications, institutional affiliations, and core coursework.
            </p>
          </div>

          <div className="edu-archive__crest" aria-hidden="true">
            <svg viewBox="0 0 112 112" fill="none">
              <g className="edu-archive__dial edu-archive__dial--outer">
                <circle cx="56" cy="56" r="52" stroke="currentColor" strokeDasharray="3 5" strokeOpacity="0.55" />
                <circle cx="56" cy="56" r="48" stroke="currentColor" strokeWidth="0.9" strokeDasharray="16 8 2 8" strokeOpacity="0.4" />
              </g>
              <g className="edu-archive__dial edu-archive__dial--inner">
                <circle cx="56" cy="56" r="42" stroke="currentColor" strokeWidth="1.1" strokeDasharray="2 4" strokeOpacity="0.7" />
                {[[56, 4], [56, 108], [4, 56], [108, 56]].map(([cx, cy], i) => (
                  <circle key={i} cx={cx} cy={cy} r="1.8" fill="currentColor" opacity="0.8" />
                ))}
              </g>
              <circle cx="56" cy="56" r="36" stroke="currentColor" strokeOpacity="0.28" />
              <path d="M27 44L56 31L85 44L56 57L27 44ZM38 50V62C38 62 46 69 56 69C66 69 74 62 74 62V50M85 44V61M43 77H69" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M47 82H65" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.7" />
              <circle cx="85" cy="63" r="2.2" fill="currentColor" />
            </svg>
          </div>
        </header>

        <hr className="edu-archive__divider" />

        <ol className="edu-archive__timeline" aria-label="Education history">
          {EDUCATION.map((entry, i) => {
            const isSelected = entry.id === active.id;
            const select = () => setSelectedId(entry.id);

            return (
              <motion.li key={entry.id} className={`edu-archive__item${isSelected ? ' is-selected' : ''}`} {...fadeUp(i * 0.08)}>
                <div className="edu-archive__step" aria-hidden="true">
                  <span className="edu-archive__numeral">{entry.numeral}</span>
                  <span className="edu-archive__step-line" />
                </div>

                <div
                  role="button"
                  tabIndex={0}
                  className="edu-archive__card"
                  aria-pressed={isSelected}
                  onClick={select}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), select())}
                >
                  <div className="edu-archive__row">
                    <span className="edu-archive__board">{entry.board}</span>
                    <span className={`edu-archive__badge${entry.current ? ' is-active' : ''}`}>
                      {entry.current ? 'In Progress' : 'Completed'}
                    </span>
                  </div>

                  <div className="edu-archive__card-main">
                    <h2 className="edu-archive__degree">{entry.qualification}</h2>
                    <p className="edu-archive__school">{entry.institution}</p>
                    <div className="edu-archive__row edu-archive__place-row">
                      <span className="edu-archive__place">{entry.location}</span>
                      <a
                        href={entry.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="edu-archive__map-btn"
                        aria-label={`Open ${entry.institution} location`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden="true">
                          <path d="M8 1.75C5.38 1.75 3.25 3.84 3.25 6.42C3.25 9.78 8 14.25 8 14.25C8 14.25 12.75 9.78 12.75 6.42C12.75 3.84 10.62 1.75 8 1.75Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                          <circle cx="8" cy="6.4" r="1.65" stroke="currentColor" strokeWidth="1.3" />
                        </svg>
                        <span>LOCATION</span>
                      </a>
                    </div>
                  </div>

                  <div className="edu-archive__row edu-archive__card-foot">
                    <div className="edu-archive__meta">
                      <span>PERIOD</span>
                      <strong>{entry.period}</strong>
                    </div>
                    <div className="edu-archive__meta is-right">
                      <span>{entry.resultLabel}</span>
                      <strong className="edu-archive__score">{entry.result}</strong>
                    </div>
                  </div>

                  <div className="edu-archive__meter" aria-hidden="true">
                    <motion.span
                      initial={reduce ? false : { scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: reduce ? 0 : 0.7, delay: reduce ? 0 : 0.2 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                      style={{ width: `${entry.progress}%` }}
                    />
                  </div>
                </div>
              </motion.li>
            );
          })}
        </ol>

        <section className="edu-archive__dossier" aria-live="polite" aria-label="Selected academic record details">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              className="edu-archive__dossier-inner"
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <div>
                <span className="edu-archive__dossier-label">SUMMARY</span>
                <p className="edu-archive__dossier-summary">{active.summary}</p>
              </div>
              <div className="edu-archive__coursework">
                <span style={{ color: 'var(--gold)', font: '800 0.65rem var(--mono)', letterSpacing: '0.12em' }}>KEY SUBJECTS &amp; COURSEWORK</span>
                <ul>{active.coursework.map((subject) => <li key={subject}>{subject}</li>)}</ul>
              </div>
            </motion.div>
          </AnimatePresence>
        </section>
      </div>
    </motion.main>
  );
}