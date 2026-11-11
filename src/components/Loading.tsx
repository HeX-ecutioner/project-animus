import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import packageJson from '../../package.json';
import acLogo from '../assets/aclogo.png';
import './styles/Loading.css';
import { SecretLoading } from './secrets/SecretLoading';

type LoadingProps = { onComplete: () => void };
type Particle = Record<'x' | 'y' | 'vx' | 'vy' | 'radius' | 'opacity', number>;

const VERSION = packageJson.version, CODENAME = packageJson.codename,
  MESSAGES = ['INITIALIZING ANIMUS...', 'LOADING MEMORY SEQUENCES...', 'ACCESSING MEMORIES...', 'SYNCHRONIZING DATA...'];

function MemoryField({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    let animationFrame = 0, particles: Particle[] = [];
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth, height = window.innerHeight;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(120, Math.max(34, Math.floor((width * height) / 14000)),);
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.34,
        vy: (Math.random() - 0.5) * 0.34,
        radius: Math.random() * 1.5 + 0.35,
        opacity: Math.random() * 0.36 + 0.22,
      }));
    };

    const render = () => {
      if (!canvasRef.current) return;
      const width = window.innerWidth, height = window.innerHeight;
      context.clearRect(0, 0, width, height);
      const maxDistance = width < 768 ? 105 : 155;

      for (const particle of particles) {
        particle.x += particle.vx; particle.y += particle.vy;
        if (particle.x < -20 || particle.x > width + 20) particle.vx *= -1;
        if (particle.y < -20 || particle.y > height + 20) particle.vy *= -1;

        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);

        const centerDistance = Math.hypot(particle.x - width / 2, particle.y - height / 2,),
          centerCalm = Math.min(1, centerDistance / (Math.min(width, height) * 0.42),);

        context.fillStyle = `rgba(125, 211, 252, ${particle.opacity * (0.62 + centerCalm * 0.38)})`;
        context.fill();
      }

      for (let i = 0; i < particles.length; i += 1) {
        for (let j = i + 1; j < particles.length; j += 1) {
          const a = particles[i], b = particles[j];
          if (!a || !b) continue;
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          if (distance > maxDistance) continue;

          context.beginPath();
          context.moveTo(a.x, a.y); context.lineTo(b.x, b.y);

          const centerDistance = Math.hypot((a.x + b.x) / 2 - width / 2, (a.y + b.y) / 2 - height / 2,),
            centerCalm = Math.min(1, centerDistance / (Math.min(width, height) * 0.42),);

          context.strokeStyle = `rgba(125, 211, 252, ${0.11 * (0.58 + centerCalm * 0.42) * (1 - distance / maxDistance)})`;
          context.lineWidth = 0.65; context.stroke();
        }
      }
      if (!reducedMotion) animationFrame = requestAnimationFrame(render);
    };

    resize(); render();
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <motion.canvas ref={canvasRef} className="animus-loading__memory-field" aria-hidden="true"
      animate={active ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.12 }} transition={{ duration: 0.8 }}
    />
  );
}

export function Loading({ onComplete }: LoadingProps) {
  const [secretActive] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('animusSecret') === '1') return true;
    return Math.random() < 0.02; // 2% chance to trigger secret loading screen
  });
  return secretActive ? <SecretLoading onComplete={onComplete} /> : <NormalLoading onComplete={onComplete} />;
}

function NormalLoading({ onComplete }: LoadingProps) {
  const [progress, setProgress] = useState(0),
    [messageIndex, setMessageIndex] = useState(0),
    [zooming, setZooming] = useState(false);

  const message = useMemo(
    () => MESSAGES[messageIndex] ?? MESSAGES[0],
    [messageIndex],
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setProgress((value) => Math.min(value + 1, 100));
    }, 34);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMessageIndex((index) => (index + 1) % MESSAGES.length);
    }, 1050);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (progress < 100) return;

    const zoomTimer = window.setTimeout(() => setZooming(true), 350),
      completeTimer = window.setTimeout(onComplete, 1100);

    return () => {
      window.clearTimeout(zoomTimer);
      window.clearTimeout(completeTimer);
    };
  }, [progress, onComplete]);

  return (
    <motion.main
      className="animus-loading"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.16, filter: 'blur(14px)' }}
      transition={{ duration: 0.25, ease: [0.76, 0, 0.24, 1] }}
      aria-label="Animus synchronization loading screen"
    >
      <div className="animus-loading__atmosphere" aria-hidden="true" />
      <div className="animus-loading__grid" aria-hidden="true" />
      <MemoryField active={!zooming} />
      <div className="animus-loading__scanlines" aria-hidden="true" />
      <div className="animus-loading__vignette" aria-hidden="true" />

      <motion.div className="animus-loading__content"
        animate={ zooming ? { scale: 24, opacity: 0, filter: 'blur(7px)' } : { scale: 1, opacity: 1, filter: 'blur(0px)' } }
        transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
      >
        <header className="animus-loading__topline">
          <span>PROJECT ANIMUS</span>
          <span></span>
          <span>{new Date().toUTCString()}</span>
        </header>

        <div className="animus-loading__stage">
          <div className="animus-loading__side-data animus-loading__side-data--left" aria-hidden="true">
            <span>GENETIC MEMORY</span>
            <span>SUBJECT // SAGNIK</span>
            <span>SEQUENCES // 03</span>
          </div>

          <div className="animus-loading__logo-wrap">
            <div className="animus-loading__crosshair animus-loading__crosshair--horizontal" />
            <div className="animus-loading__crosshair animus-loading__crosshair--vertical" />
            <div className="animus-loading__ring animus-loading__ring--one" />
            <div className="animus-loading__ring animus-loading__ring--two" />
            <div className="animus-loading__ring animus-loading__ring--three" />

            <motion.img
              src={acLogo}
              alt="Assassin's Creed inspired Animus mark"
              className="animus-loading__logo"
              animate={ zooming ? { scale: 1.28 } : { scale: [1, 1.018, 1] }}
              transition={ zooming ? { duration: 1.45, ease: 'easeIn' } : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' } }
            />
          </div>

          <div className="animus-loading__side-data animus-loading__side-data--right" aria-hidden="true">
            <span>DNA MATRIX</span>
            <span>SYNC // ACTIVE</span>
            <span>MEMORIES // 18</span>
          </div>
        </div>

        <div className="animus-loading__copy">
          <AnimatePresence mode="wait">
            <motion.p
              key={message}
              initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
              transition={{ duration: 0.22 }}
            >
              <span className="animus-loading__copy-prefix">&gt;&#95;</span>{' '}
              {message}
              <span className="blink">_</span>
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="animus-loading__progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
          <div className="animus-loading__progress-labels">
            <span>SYNCHRONIZING...</span>
            <span>{String(progress).padStart(3, '0')}%</span>
          </div>

          <div className="animus-loading__progress-track">
            <motion.div
              className="animus-loading__progress-fill"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.08, ease: 'linear' }}
            />
            <motion.div
              className="animus-loading__progress-glow"
              animate={{ left: `${progress}%` }}
              transition={{ duration: 0.08, ease: 'linear' }}
            />
          </div>

          <div className="animus-loading__progress-meta">
            <span>SERVER LINKED</span>
            <span>CONNECTION STABLE</span>
          </div>
        </div>

        <footer className="animus-loading__bottomline">
          <span>ANIMUS v{VERSION}-{CODENAME}</span>
          <span>© HIDDEN_ONE_2012</span>
        </footer>
      </motion.div>
    </motion.main>
  );
}