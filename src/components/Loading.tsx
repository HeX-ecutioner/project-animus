import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { SecretLoading } from './secrets/SecretLoading';
import data from '../../package.json';
import logo from '../assets/aclogo.webp';
import './styles/Loading.css';

type LoadingProps = { onComplete: () => void };
type Particle = { x: number; y: number; vx: number; vy: number; radius: number; opacity: number };

const MESSAGES = ['INITIALIZING ANIMUS', 'LOADING MEMORY SEQUENCES', 'ACCESSING MEMORIES', 'SYNCHRONIZING DATA'];

function MemoryField({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current, context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    let frame = 0, particles: Particle[] = [];
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { innerWidth: width, innerHeight: height } = window;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(120, Math.max(34, Math.floor(width * height / 14000)));

      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width, y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.34, vy: (Math.random() - 0.5) * 0.34,
        radius: Math.random() * 1.5 + 0.35, opacity: Math.random() * 0.36 + 0.22,
      }));
    };

    const render = () => {
      const width = window.innerWidth, height = window.innerHeight;
      const centerX = width / 2, centerY = height / 2;
      const calmRadius = Math.min(width, height) * 0.42;
      const maxDistance = width < 768 ? 105 : 155, maxDistanceSquared = maxDistance ** 2;

      context.clearRect(0, 0, width, height);
      for (const particle of particles) {
        particle.x += particle.vx;
        particle.y += particle.vy;
        if (particle.x < -20 || particle.x > width + 20) particle.vx *= -1;
        if (particle.y < -20 || particle.y > height + 20) particle.vy *= -1;

        const dx = particle.x - centerX, dy = particle.y - centerY;
        const calm = Math.min(1, Math.hypot(dx, dy) / calmRadius);
        context.fillStyle = `rgba(125, 211, 252, ${particle.opacity * (0.62 + calm * 0.38)})`;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        if (!a) continue;
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          if (!b) continue;
          const dx = a.x - b.x, dy = a.y - b.y;
          const distanceSquared = dx * dx + dy * dy;
          if (distanceSquared > maxDistanceSquared) continue;

          const calm = Math.min(1, Math.hypot((a.x + b.x) / 2 - centerX, (a.y + b.y) / 2 - centerY) / calmRadius);
          context.strokeStyle = `rgba(125, 211, 252, ${0.11 * (0.58 + calm * 0.42) * (1 - Math.sqrt(distanceSquared) / maxDistance)})`;
          context.lineWidth = 0.65;
          context.beginPath();
          context.moveTo(a.x, a.y);
          context.lineTo(b.x, b.y);
          context.stroke();
        }
      }
      if (active && !reducedMotion) frame = requestAnimationFrame(render);
    };

    resize(); render();
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(frame);
    };
  }, [active]);

  return <motion.canvas ref={canvasRef} className="memory-field" aria-hidden="true"
    animate={active ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.12 }}
    transition={{ duration: 0.8 }} />;
}

export function Loading({ onComplete }: LoadingProps) {
  const [secretActive] = useState(() => Math.random() < 0.02); // 2% chance to trigger secret loading screen
  return secretActive ? <SecretLoading onComplete={onComplete} /> : <NormalLoading onComplete={onComplete} />;
}

function NormalLoading({ onComplete }: LoadingProps) {
  const [progress, setProgress] = useState(0),
    [messageIndex, setMessageIndex] = useState(0),
    [dotCount, setDotCount] = useState(1),
    [zooming, setZooming] = useState(false),
    message = MESSAGES[messageIndex];

  useEffect(() => {
    const progressTimer = window.setInterval(() => setProgress(value => Math.min(value + 1, 100)), 34),
      messageTimer = window.setInterval(() => setMessageIndex(index => (index + 1) % MESSAGES.length), 1050),
      dotTimer = window.setInterval(() => setDotCount(count => (count % 3) + 1), 350);
    return () => {
      window.clearInterval(progressTimer); window.clearInterval(messageTimer); window.clearInterval(dotTimer);
    };
  }, []);

  useEffect(() => {
    if (progress < 100) return;
    const zoomTimer = window.setTimeout(() => setZooming(true), 350), completeTimer = window.setTimeout(onComplete, 1100);
    return () => {
      window.clearTimeout(zoomTimer); window.clearTimeout(completeTimer);
    };
  }, [progress, onComplete]);

  return (
    <motion.main className="loading-screen" initial={{ opacity: 1 }} animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.16, filter: 'blur(14px)' }}
      transition={{ duration: 0.25, ease: [0.76, 0, 0.24, 1] }}
      aria-label="Animus synchronization loading screen">
      <div className="atmosphere" aria-hidden="true" />
      <div className="grid-overlay" aria-hidden="true" />
      <MemoryField active={!zooming} />
      <div className="scanlines" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />

      <motion.div className="content"
        animate={zooming ? { scale: 24, opacity: 0, filter: 'blur(7px)' } : { scale: 1, opacity: 1, filter: 'blur(0px)' }}
        transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}>
        <header className="topline"><span>PROJECT ANIMUS</span><span></span><span>{new Date().toUTCString()}</span></header>

        <div className="stage">
          <div className="side-data side-data-left" aria-hidden="true">
            <span>GENETIC MEMORY</span><span>SUBJECT // SAGNIK</span><span>SEQUENCES // 03</span>
          </div>

          <div className="logo-container">
            <div className="crosshair crosshair-horizontal" />
            <div className="crosshair crosshair-vertical" />
            <motion.img src={logo} alt="Assassin's Creed inspired Animus mark" className="logo"
              animate={zooming ? { scale: 1.28 } : { scale: [1, 1.018, 1] }}
              transition={zooming ? { duration: 1.45, ease: 'easeIn' } : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }} />
          </div>

          <div className="side-data side-data-right" aria-hidden="true">
            <span>DNA MATRIX</span><span>SYNC // ACTIVE</span><span>MEMORIES // 18</span>
          </div>
        </div>

        <div className="status-message">
          <AnimatePresence mode="wait">
            <motion.p key={message} initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
              transition={{ duration: 0.22 }}>
              <span className="copy-prefix">&gt;&#95;</span>{' '}{message}<span className="dots">{'.'.repeat(dotCount)}</span>
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
          <div className="progress-labels"><span>SYNCHRONIZING...</span><span>{String(progress).padStart(3, '0')}%</span></div>
          <div className="progress-track">
            <motion.div className="progress-fill" animate={{ width: `${progress}%` }}
              transition={{ duration: 0.08, ease: 'linear' }} />
            <motion.div className="progress-glow" animate={{ left: `${progress}%` }}
              transition={{ duration: 0.08, ease: 'linear' }} />
          </div>
          <div className="progress-meta"><span>SERVER LINKED</span><span>CONNECTION STABLE</span></div>
        </div>

        <footer className="bottomline"><span>ANIMUS v{data.version}-{data.codename}</span><span>© HIDDEN_ONE_2012</span></footer>
      </motion.div>
    </motion.main>
  );
}