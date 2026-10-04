// SECRET LOADING SCREEN NOT CONFIGURED YET

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import packageJson from '../../package.json';
import acLogo from '../assets/aclogo.png';
import './styles/Loading.css';

type LoadingProps = {
  onComplete: () => void;
};

const PROJECT_VERSION = packageJson.version,
  PROJECT_CODENAME = packageJson.codename,
  NORMAL_MESSAGES = [
    'INITIALIZING ANIMUS...',
    'LOADING MEMORY BLOCK...',
    'SYNCHRONIZING DNA...',
    'ACCESSING GENETIC MEMORY...',
  ];

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  opacity: number;
};

function MemoryField({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext('2d');
    if (!context) return;

    let animationFrame = 0;
    let particles: Particle[] = [];

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);

      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;

      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      const area = window.innerWidth * window.innerHeight;
      const count = Math.min(
        120,
        Math.max(34, Math.floor(area / 14000)),
      );

      particles = Array.from({ length: count }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.34,
        vy: (Math.random() - 0.5) * 0.34,
        radius: Math.random() * 1.5 + 0.35,
        opacity: Math.random() * 0.36 + 0.22,
      }));
    };

    const render = () => {
      context.clearRect(
        0,
        0,
        window.innerWidth,
        window.innerHeight,
      );

      const maxDistance = window.innerWidth < 768 ? 105 : 155;

      for (const particle of particles) {
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (
          particle.x < -20 ||
          particle.x > window.innerWidth + 20
        ) {
          particle.vx *= -1;
        }

        if (
          particle.y < -20 ||
          particle.y > window.innerHeight + 20
        ) {
          particle.vy *= -1;
        }

        context.beginPath();

        context.arc(
          particle.x,
          particle.y,
          particle.radius,
          0,
          Math.PI * 2,
        );

        const centerDistance = Math.hypot(
          particle.x - window.innerWidth / 2,
          particle.y - window.innerHeight / 2,
        );

        const centerCalm = Math.min(
          1,
          centerDistance /
          (Math.min(window.innerWidth, window.innerHeight) * 0.42),
        );

        context.fillStyle = `rgba(125, 211, 252, ${particle.opacity * (0.62 + centerCalm * 0.38)
          })`;

        context.fill();
      }

      for (let i = 0; i < particles.length; i += 1) {
        for (let j = i + 1; j < particles.length; j += 1) {
          const a = particles[i];
          const b = particles[j];

          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distance = Math.hypot(dx, dy);

          if (distance > maxDistance) continue;

          context.beginPath();
          context.moveTo(a.x, a.y);
          context.lineTo(b.x, b.y);

          const centerDistance = Math.hypot(
            (a.x + b.x) / 2 - window.innerWidth / 2,
            (a.y + b.y) / 2 - window.innerHeight / 2,
          );

          const centerCalm = Math.min(
            1,
            centerDistance /
            (Math.min(window.innerWidth, window.innerHeight) * 0.42),
          );

          context.strokeStyle = `rgba(125, 211, 252, ${0.11 *
            (0.58 + centerCalm * 0.42) *
            (1 - distance / maxDistance)
            })`;

          context.lineWidth = 0.65;
          context.stroke();
        }
      }

      if (!reducedMotion) {
        animationFrame = requestAnimationFrame(render);
      }
    };

    resize();
    render();

    window.addEventListener('resize', resize);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <motion.canvas
      ref={canvasRef}
      className="animus-loading__memory-field"
      aria-hidden="true"
      animate={
        active
          ? { opacity: 1, scale: 1 }
          : { opacity: 0, scale: 1.12 }
      }
      transition={{ duration: 0.8 }}
    />
  );
}

function SecretLoading({ onComplete }: LoadingProps) {
  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setProgress((value) => {
        if (value >= 100) {
          window.clearInterval(timer);
          return 100;
        }

        return value + 2;
      });
    }, 42);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (progress < 100) return;

    const timer = window.setTimeout(
      () => setFading(true),
      450,
    );

    return () => window.clearTimeout(timer);
  }, [progress]);

  useEffect(() => {
    if (!fading) return;

    const timer = window.setTimeout(onComplete, 900);

    return () => window.clearTimeout(timer);
  }, [fading, onComplete]);

  return (
    <motion.main
      className="animus-loading animus-loading--secret"
      initial={{ opacity: 1 }}
      animate={{ opacity: fading ? 0 : 1 }}
      exit={{
        opacity: 0,
        scale: 1.12,
        filter: 'blur(12px)'
      }}
      transition={{
        duration: 0.75,
        ease: [0.76, 0, 0.24, 1],
      }}
      aria-label="Secret Animus loading screen"
    >
      <div className="secret-grid" aria-hidden="true" />
      <div className="secret-noise" aria-hidden="true" />

      <section className="secret-terminal">
        <header className="secret-terminal__header">
          <span>PROJECT ANIMUS</span>
          <span>UNKNOWN MEMORY</span>
        </header>

        <div className="secret-terminal__body">
          <div className="secret-glyph" aria-hidden="true">
            <img src={acLogo} alt="" />
          </div>

          <div className="secret-lines" aria-hidden="true">
            {Array.from({ length: 8 }).map((_, index) => (
              <span
                key={index}
                style={{
                  width: `${28 + ((index * 17) % 57)}%`,
                }}
              />
            ))}
          </div>

          <div className="secret-prompt">
            PRESS ENTER TO CONTINUE_
          </div>
        </div>

        <footer className="secret-terminal__footer">
          <span>MEMORY INTEGRITY</span>
          <span>{progress}%</span>
        </footer>
      </section>
    </motion.main>
  );
}

export const Loading = ({ onComplete }: LoadingProps) => {
  const [isSecret] = useState(() => {
    const params = new URLSearchParams(window.location.search);

    if (params.get('animusSecret') === '1') {
      return true;
    }

    return Math.random() < 0.02; // 2% chance to trigger secret loading screen
  });

  const [progress, setProgress] = useState(0);
  const [messageIndex, setMessageIndex] = useState(0);
  const [zooming, setZooming] = useState(false);

  const message = useMemo(
    () => NORMAL_MESSAGES[messageIndex],
    [messageIndex],
  );

  useEffect(() => {
    if (isSecret) return;

    const timer = window.setInterval(() => {
      setProgress((value) => {
        if (value >= 100) {
          window.clearInterval(timer);
          return 100;
        }

        return value + 1;
      });
    }, 34);

    return () => window.clearInterval(timer);
  }, [isSecret]);

  useEffect(() => {
    if (isSecret) return;

    const timer = window.setInterval(() => {
      setMessageIndex(
        (index) => (index + 1) % NORMAL_MESSAGES.length,
      );
    }, 1050);

    return () => window.clearInterval(timer);
  }, [isSecret]);

  useEffect(() => {
    if (isSecret || progress < 100) return;

    const zoomTimer = window.setTimeout(
      () => setZooming(true),
      350,
    );

    const completeTimer = window.setTimeout(
      onComplete,
      1000,
    );

    return () => {
      window.clearTimeout(zoomTimer);
      window.clearTimeout(completeTimer);
    };
  }, [isSecret, progress, onComplete]);

  if (isSecret) {
    return <SecretLoading onComplete={onComplete} />;
  }

  return (
    <motion.main
      className="animus-loading"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{
        opacity: 0,
        scale: 1.16,
        filter: 'blur(14px)'
      }}
      transition={{
        duration: 0.25,
        ease: [0.76, 0, 0.24, 1],
      }}
      aria-label="Animus synchronization loading screen"
    >
      <div
        className="animus-loading__atmosphere"
        aria-hidden="true"
      />

      <div
        className="animus-loading__grid"
        aria-hidden="true"
      />

      <MemoryField active={!zooming} />

      <div
        className="animus-loading__scanlines"
        aria-hidden="true"
      />

      <div
        className="animus-loading__vignette"
        aria-hidden="true"
      />
      <motion.div
        className="animus-loading__content"
        animate={
          zooming
            ? {
              scale: 24,
              opacity: 0,
              filter: 'blur(7px)',
            }
            : {
              scale: 1,
              opacity: 1,
              filter: 'blur(0px)',
            }
        }
        transition={{
          duration: 0.75,
          ease: [0.76, 0, 0.24, 1],
        }}
      >
        <header className="animus-loading__topline">
          <span>VERSION {PROJECT_VERSION}</span>
          <span>PROJECT ANIMUS</span>
          <span>MEMORY INITIALIZATION</span>
        </header>

        <div className="animus-loading__stage">
          <div
            className="animus-loading__side-data animus-loading__side-data--left"
            aria-hidden="true"
          >
            <span>GENETIC MEMORY</span>
            <span>SUBJECT // SAGNIK</span>
            <span>BLOCK 001</span>
          </div>

          <div className="animus-loading__logo-wrap">
            <div className="animus-loading__crosshair animus-loading__crosshair--horizontal" />
            <div className="animus-loading__crosshair animus-loading__crosshair--vertical" />

            <motion.div className="animus-loading__ring animus-loading__ring--one" />
            <motion.div className="animus-loading__ring animus-loading__ring--two" />
            <motion.div className="animus-loading__ring animus-loading__ring--three" />

            <motion.img
              src={acLogo}
              alt="Assassin's Creed inspired Animus mark"
              className="animus-loading__logo"
              animate={
                zooming
                  ? { scale: 1.28 }
                  : { scale: [1, 1.018, 1] }
              }
              transition={
                zooming
                  ? { duration: 1.45, ease: 'easeIn' }
                  : {
                    duration: 2.8,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }
              }
            />
          </div>

          <div
            className="animus-loading__side-data animus-loading__side-data--right"
            aria-hidden="true"
          >
            <span>DNA MATRIX</span>
            <span>SYNC // ACTIVE</span>
            <span>MEMORY LINK</span>
          </div>
        </div>

        <div className="animus-loading__copy">
          <AnimatePresence mode="wait">
            <motion.p
              key={message}
              initial={{
                opacity: 0,
                y: 8,
                filter: 'blur(4px)',
              }}
              animate={{
                opacity: 1,
                y: 0,
                filter: 'blur(0px)',
              }}
              exit={{
                opacity: 0,
                y: -8,
                filter: 'blur(4px)',
              }}
              transition={{ duration: 0.22 }}
            >
              <span className="animus-loading__copy-prefix">
                &gt;&gt;
              </span>{' '}
              {message}
              <span className="blink">_</span>
            </motion.p>
          </AnimatePresence>
        </div>

        <div
          className="animus-loading__progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div className="animus-loading__progress-labels">
            <span>MEMORY SYNCHRONIZATION</span>
            <span>
              {String(progress).padStart(3, '0')}%
            </span>
          </div>

          <div className="animus-loading__progress-track">
            <motion.div
              className="animus-loading__progress-fill"
              animate={{ width: `${progress}%` }}
              transition={{
                duration: 0.08,
                ease: 'linear',
              }}
            />

            <motion.div
              className="animus-loading__progress-glow"
              animate={{ left: `${progress}%` }}
              transition={{
                duration: 0.08,
                ease: 'linear',
              }}
            />
          </div>

          <div className="animus-loading__progress-meta">
            <span>DNA // 001</span>
            <span>CONNECTION STABLE</span>
          </div>
        </div>

        <footer className="animus-loading__bottomline">
          <span>ANIMUS {PROJECT_CODENAME}</span>
          <span>© HIDDEN_ONE_2012</span>
        </footer>
      </motion.div>
    </motion.main>
  );
};