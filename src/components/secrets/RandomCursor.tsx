import { useEffect, useRef } from 'react'
import { usePersona } from '../../context'

export type CursorMode = 'sparkles' | 'hearts' | 'fireworks'

type PointerState = { x: number, y: number, mx: number, my: number }

const SPARKLE_COLORS = ['#ffb700ff', '#ffd700', '#ffe06eff', '#ffffb5ff', '#ffffff'],
  HEART_COLORS = ['#ff0000', '#ff69b4', '#ff004cff', '#ffb6c1', '#ff1493'],
  KONAMI_CODE = [
    'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a', 'Enter'
  ];

const MS_PER_FRAME = 1000 / 60 // 60 FPS

class Particle {
  x: number
  y: number
  size: number
  decay: number
  spreadX: number
  spreadY: number
  color: string
  rotation: number
  rotationSpeed: number
  life: number
  mode: CursorMode

  constructor(pointer: PointerState, mode: CursorMode, hue: number, spread: number, speed: number) {
    this.mode = mode; this.x = pointer.x; this.y = pointer.y

    const mx = pointer.mx * 0.1, my = pointer.my * 0.1, particleSpread = spread * speed * 0.08;

    this.spreadX = (Math.random() - 0.5) * particleSpread - mx;
    this.spreadY = (Math.random() - 0.5) * particleSpread - my;
    this.rotation = Math.random() * Math.PI * 2;
    this.rotationSpeed = (Math.random() - 0.5) * 0.05;
    this.life = 0;

    if (mode === 'sparkles') {
      this.size = (Math.random() + 1) * 3;
      this.decay = 0.02;
      this.color = SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)];
    } else if (mode === 'hearts') {
      this.size = (Math.random() + 1) * 2;
      this.decay = 0.02;
      this.color = HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)];
    } else {
      this.size = Math.random() + 1;
      this.decay = 0.01;
      this.color = `hsl(${hue}deg 90% 60%)`;
    }
  }

  drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, spikes: number, outerRadius: number, innerRadius: number) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;

    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
      let x = cx + Math.cos(rot) * outerRadius, y = cy + Math.sin(rot) * outerRadius;
      ctx.lineTo(x, y);
      rot += step;

      x = cx + Math.cos(rot) * innerRadius; y = cy + Math.sin(rot) * innerRadius;
      ctx.lineTo(x, y);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerRadius); ctx.closePath();
  }

  drawHeart(ctx: CanvasRenderingContext2D) {
    const s = this.size;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.bezierCurveTo(this.x, this.y - s * 0.5, this.x - s, this.y - s * 0.5, this.x - s, this.y + s * 0.2);
    ctx.bezierCurveTo(this.x - s, this.y + s * 0.7, this.x, this.y + s * 1.2, this.x, this.y + s * 1.5);
    ctx.bezierCurveTo(this.x, this.y + s * 1.2, this.x + s, this.y + s * 0.7, this.x + s, this.y + s * 0.2);
    ctx.bezierCurveTo(this.x + s, this.y - s * 0.5, this.x, this.y - s * 0.5, this.x, this.y);
    ctx.fill(); ctx.closePath();
  }

  update(ctx: CanvasRenderingContext2D) {
    if (this.mode === 'sparkles') {
      ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(this.rotation);

      const twinkle = Math.abs(Math.sin(this.life * 0.2)) * 0.5 + 0.5, sparkleDrop = Math.random() > 0.95 ? 0.3 : 1.0;

      ctx.globalAlpha = twinkle * sparkleDrop;
      ctx.fillStyle = this.color;
      this.drawStar(ctx, 0, 0, 4, this.size, this.size / 2);
      ctx.fill(); ctx.restore();

      this.x += this.spreadX * this.size * 0.5; this.y += this.spreadY * this.size * 0.5;
      this.rotation += this.rotationSpeed; this.life += 1;
    } else if (this.mode === 'hearts') {
      ctx.fillStyle = this.color;
      this.drawHeart(ctx);
      this.x += this.spreadX * this.size * 0.5; this.y += this.spreadY * this.size * 0.5;
    } else {
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();

      this.x += this.spreadX * this.size; this.y += this.spreadY * this.size;
    }
    this.size -= this.decay;
  }

  isAlive() {
    return this.size > 0.1;
  }
}

function getPointerVelocity(movementX: number, movementY: number) {
  return Math.floor(Math.sqrt(movementX * movementX + movementY * movementY));
}

export function RandomCursor({ onDiscover, onActivityChange }: { onDiscover: () => void; onActivityChange: (active: boolean) => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { isShifterActive } = usePersona();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let active = false, currentMode: CursorMode = 'sparkles', previousTime = performance.now(),
      sequenceIndex = 0, hue = 0, animationFrameId = 0;

    const particles: Particle[] = [],
      pointer: PointerState = { x: 0, y: 0, mx: 0, my: 0 };

    const setCanvasDimensions = () => {
      const ratio = window.devicePixelRatio || 1, width = window.innerWidth, height = window.innerHeight;

      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    const setPointerValues = (event: PointerEvent | MouseEvent) => {
      pointer.x = event.clientX; pointer.y = event.clientY;
      pointer.mx = 'movementX' in event ? event.movementX : 0; pointer.my = 'movementY' in event ? event.movementY : 0;
    }

    const createParticles = (count: number, spread: number, speed: number) => {
      for (let i = 0; i < count; i++)
        particles.push(new Particle(pointer, currentMode, hue, spread, speed));
    }

    const onPointerMove = (event: PointerEvent) => {
      if (!active) return;
      setPointerValues(event);
      const speed = getPointerVelocity(event.movementX, event.movementY);
      const spawnCount = currentMode === 'fireworks' ? 20 : 10;
      createParticles(spawnCount, 1, speed);
    }

    const onClick = (event: MouseEvent) => {
      if (!active) return;
      setPointerValues(event);
      const burstCount = currentMode === 'sparkles' ? 100 : currentMode === 'hearts' ? 150 : 300;
      createParticles(burstCount, Math.random() + 50, Math.random() + 1);
    }

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const now = performance.now(), passed = now - previousTime;

      if (passed < MS_PER_FRAME) return;
      previousTime = now - (passed % MS_PER_FRAME);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      hue = hue > 360 ? 0 : hue + 3;
      for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update(ctx);
        if (!particles[i].isAlive()) particles.splice(i, 1);
      }
    }

    const triggerEasterEgg = () => {
      const modes: CursorMode[] = ['sparkles', 'hearts', 'fireworks'];
      currentMode = modes[Math.floor(Math.random() * modes.length)];
      onDiscover();

      if (!active) {
        active = true;
        onActivityChange(true);
        canvas.style.display = 'block';
        setCanvasDimensions();
        previousTime = performance.now();
        animationFrameId = requestAnimationFrame(animate);

        window.addEventListener('resize', setCanvasDimensions);
        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('click', onClick);
      }
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || isShifterActive) return;
      const target = event.target as HTMLElement | null;
      if (target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable || target.closest?.('[contenteditable="true"]'))) return;
      const key = event.key;
      if (key === KONAMI_CODE[sequenceIndex]) {
        if (key === 'b') event.stopImmediatePropagation();
        sequenceIndex++;
        if (sequenceIndex === KONAMI_CODE.length) {
          triggerEasterEgg(); sequenceIndex = 0;
        }
      } else sequenceIndex = key === KONAMI_CODE[0] ? 1 : 0;
    }

    window.addEventListener('keydown', onKeyDown, true);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('resize', setCanvasDimensions);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('click', onClick);
      onActivityChange(false);
      canvas.style.display = 'none';
      particles.length = 0;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, [isShifterActive, onActivityChange, onDiscover])

  return (<canvas ref={canvasRef} aria-hidden="true" style={{
    display: 'none',
    position: 'fixed',
    inset: 0,
    width: '100vw',
    height: '100vh',
    pointerEvents: 'none',
    zIndex: 2147483647,
  }} />
  )
}