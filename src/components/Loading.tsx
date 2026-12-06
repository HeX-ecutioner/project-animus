import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { SecretLoading } from './secrets/SecretLoading';
import data from '../../package.json';
import logo from '../assets/aclogo.webp';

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

  return (
    <motion.canvas className="pointer-events-none absolute inset-0 -z-2 h-full w-full"
      aria-hidden="true" ref={canvasRef} transition={{ duration: 0.8 }}
      animate={active ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.12 }}/>
  );
}

export function Loading({ onComplete }: LoadingProps) {
  const [secretActive] = useState(() => Math.random() < 0.02); // 2% chance to show secret loading screen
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
    const zoomTimer = window.setTimeout(() => setZooming(true), 160), completeTimer = window.setTimeout(onComplete, 700);
    return () => {
      window.clearTimeout(zoomTimer); window.clearTimeout(completeTimer);
    };
  }, [progress, onComplete]);

  return (
    <motion.main className="pointer-events-none fixed inset-0 z-9999 isolate h-screen w-screen overflow-hidden bg-[#01070f] bg-[radial-gradient(circle_at_50%_46%,rgba(31,83,111,0.18),transparent_30%),radial-gradient(circle_at_50%_50%,rgba(10,39,57,0.45),transparent_65%)] font-animus text-[#dff9ff]"
      initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease: 'easeOut' }}>
      <div className="animate-atmosphere motion-reduce:animate-none absolute inset-[-15%] -z-5 blur-md bg-[radial-gradient(ellipse_at_center,rgba(85,174,210,0.1),transparent_40%),linear-gradient(115deg,transparent_35%,rgba(97,211,244,0.025)_50%,transparent_65%)]"
        aria-hidden="true"/>
      <div className="mask-grid-radial absolute inset-0 -z-4 opacity-[0.22] bg-size-[64px_64px] bg-[linear-gradient(rgba(104,194,222,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(104,194,222,0.06)_1px,transparent_1px)]"
        aria-hidden="true"/>
      <MemoryField active={!zooming} />
      <div className="pointer-events-none absolute inset-0 z-5 opacity-[0.07] mix-blend-screen bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_3px,rgba(180,240,255,0.2)_4px)]"
        aria-hidden="true"/>
      <div className="pointer-events-none absolute inset-0 z-4 bg-[radial-gradient(ellipse_at_center,transparent_42%,rgba(0,0,0,0.28)_72%,rgba(0,0,0,0.82)_100%)]"
        aria-hidden="true"/>

      <motion.div className="relative flex h-full w-full origin-center flex-col pt-[clamp(24px,4vh,46px)] pr-[clamp(28px,5vw,72px)] pb-[clamp(20px,3vh,36px)] pl-[clamp(28px,5vw,72px)] will-change-[transform,opacity,filter] max-sm:px-5 max-sm:pt-5.5 max-sm:pb-4.5 motion-reduce:transition-none"
        animate={zooming ? { scale: 7, opacity: 0 } : { scale: 1, opacity: 1 }} transition={{ duration: 0.43, ease: [0.55, 0, 1, 0.45] }}>
        <header className="grid w-full grid-cols-[1fr_auto_1fr] items-center text-[11px] font-medium uppercase leading-none tracking-[0.22em] text-[#bae5f2]/72 max-[900px]:text-[10px] max-[900px]:tracking-[0.16em] max-sm:grid-cols-[1fr_auto] max-sm:text-[9px]">
          <span className="text-left">PROJECT ANIMUS</span>
          <span className="text-center text-[#dcf7ff]/88" />
          <span className="text-right max-sm:hidden">{new Date().toUTCString()}</span>
        </header>

        <div className="relative min-h-0 w-full flex-1">
          <div className="fixed top-1/2 left-[clamp(28px,5vw,72px)] flex -translate-y-1/2 flex-col gap-2.25 whitespace-nowrap text-left text-[9px] font-medium uppercase leading-[1.3] tracking-[0.18em] text-[#87c9db]/42 max-[900px]:text-[8px] max-sm:hidden"
            aria-hidden="true">
            <span>GENETIC MEMORY</span><span>SUBJECT // SAGNIK</span><span>SEQUENCES // 03</span>
          </div>

          <div className="fixed top-1/2 left-1/2 grid h-[min(42vw,520px)] w-[min(42vw,520px)] -translate-x-1/2 -translate-y-1/2 origin-center place-items-center will-change-transform max-[900px]:h-[min(55vw,480px)] max-[900px]:w-[min(55vw,480px)] max-sm:h-[82vw] max-sm:w-[82vw]">
            <div className="pointer-events-none absolute top-1/2 right-[-45%] left-[-45%] z-1 h-px -translate-y-1/2 bg-[#8edaf0]/10" />
            <div className="pointer-events-none absolute top-[-45%] bottom-[-45%] left-1/2 z-1 w-px -translate-x-1/2 bg-[#8edaf0]/10" />
            <motion.img className="relative -top-12.5 z-3 h-auto w-[clamp(150px,20vw,260px)] select-none object-contain brightness-0 invert drop-shadow-[0_0_22px_rgba(190,245,255,0.16)] will-change-[transform,filter] [-webkit-user-drag:none] max-[900px]:w-[clamp(240px,50vw,440px)] max-sm:w-[min(74vw,390px)]"
              src={logo} animate={zooming ? { scale: 1.28 } : { scale: [1, 1.018, 1] }}
              transition={zooming ? { duration: 1, ease: 'easeIn' } : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }} />
          </div>

          <div className="fixed top-1/2 right-[clamp(28px,5vw,72px)] flex -translate-y-1/2 flex-col gap-2.25 whitespace-nowrap text-right text-[9px] font-medium uppercase leading-[1.3] tracking-[0.18em] text-[#87c9db]/42 max-[900px]:text-[8px] max-sm:hidden"
            aria-hidden="true">
            <span>DNA MATRIX</span><span>SYNC // ACTIVE</span><span>MEMORIES // 18</span>
          </div>
        </div>

        <div className="-.5 flex min-h-5.5 justify-center text-center text-[11px] uppercase leading tracking-[0.14em] text-[#bde6f2]/72 max-sm:text-[9px] max-sm:tracking-widest">
          <AnimatePresence mode="wait">
            <motion.p key={message} initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }} transition={{ duration: 0.22 }}>
              <span className="text-[#73daf9]/85">&gt;&#95;</span>{' '}{message}
              <span className="inline-block w-[3ch] text-left">{'.'.repeat(dotCount)}</span>
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="mx-auto mt-[clamp(18px,2.5vh,28px)] w-[min(760px,72vw)] max-[900px]:w-[82vw] max-sm:w-full"
          role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
          <div className="mb-2 flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.18em] text-[#b1e0ed]/72 max-sm:text-[8px]">
            <span>SYNCHRONIZING...</span><span>{String(progress).padStart(3, '0')}%</span>
          </div>
          <div className="relative h-0.5 w-full overflow-visible bg-[#6fbed7]/14">
            <motion.div className="absolute top-0 left-0 h-full bg-[linear-gradient(90deg,rgba(107,202,235,0.4),rgba(218,250,255,0.92))] shadow-[0_0_8px_rgba(134,221,245,0.5)] will-change-[width]"
              animate={{ width: `${progress}%` }} transition={{ duration: 0.08, ease: 'linear' }} />
            <motion.div className="absolute top-1/2 h-0.75 w-0.75 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#e7fbff] shadow-[0_0_5px_rgba(224,250,255,0.95),0_0_13px_rgba(143,226,248,0.9)]"
              animate={{ left: `${progress}%` }} transition={{ duration: 0.08, ease: 'linear' }} />
          </div>
          <div className="mt-2.25 flex justify-between text-[9px] uppercase tracking-[0.16em] text-[#87c9db]/42 max-sm:text-[8px]">
            <span>SERVER LINKED</span><span>CONNECTION STABLE</span>
          </div>
        </div>

        <footer className="mt-[clamp(20px,3vh,36px)] flex items-center justify-between text-[9.25px] uppercase tracking-[0.16em] text-[#aeedff]/65 max-sm:text-[8px]">
          <span>ANIMUS v{data.version}-{data.codename}</span><span>© HIDDEN_ONE_2012</span>
        </footer>
      </motion.div>
    </motion.main>
  );
}