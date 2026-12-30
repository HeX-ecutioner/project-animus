import { useEffect, useRef } from 'react';

const COLS = 24;
const ROWS = 18;
const CELL = 18;
const STEP_MS = 110;

type Dir = { x: number; y: number };

const DIRECTIONS: Record<string, Dir> = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
};

const sameDir = (a: Dir, b: Dir) => a.x === b.x && a.y === b.y;
const opposite = (a: Dir, b: Dir) => a.x === -b.x && a.y === -b.y;

export default function Snake() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    canvas.width = COLS * CELL;
    canvas.height = ROWS * CELL;
    ctx.imageSmoothingEnabled = false;

    let snake: Array<{ x: number; y: number }> = [];
    let food = { x: 0, y: 0 };
    let direction: Dir = { x: 1, y: 0 };
    let inputQueue: Dir[] = [];
    let score = 0;
    let gameOver = false;
    let rafId = 0;
    let lastTime = 0;
    let accumulator = 0;

    const placeFood = () => {
      const open: Array<{ x: number; y: number }> = [];
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          if (!snake.some((p) => p.x === x && p.y === y)) open.push({ x, y });
        }
      }
      food = open[Math.floor(Math.random() * open.length)] ?? { x: 0, y: 0 };
    };

    const reset = () => {
      snake = [
        { x: 12, y: 9 },
        { x: 11, y: 9 },
        { x: 10, y: 9 },
      ];
      direction = { x: 1, y: 0 };
      inputQueue = [];
      score = 0;
      gameOver = false;
      accumulator = 0;
      lastTime = 0;
      placeFood();
      draw();
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(loop);
    };

    const draw = () => {
      ctx.fillStyle = '#050608';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = '#101820';
      ctx.lineWidth = 1;
      for (let x = 0; x <= canvas.width; x += CELL) ctx.strokeRect(x, 0, 1, canvas.height);
      for (let y = 0; y <= canvas.height; y += CELL) ctx.strokeRect(0, y, canvas.width, 1);

      ctx.fillStyle = '#f5d547';
      ctx.fillRect(food.x * CELL + 3, food.y * CELL + 3, CELL - 6, CELL - 6);

      snake.forEach((part, index) => {
        ctx.fillStyle = index === 0 ? '#75f28b' : '#39e75f';
        ctx.fillRect(part.x * CELL + 2, part.y * CELL + 2, CELL - 4, CELL - 4);
      });

      ctx.fillStyle = '#d9e0e7';
      ctx.font = '12px monospace';
      ctx.textBaseline = 'top';
      ctx.fillText(`SCORE ${score}`, 8, 6);

      if (gameOver) {
        ctx.fillStyle = '#ff5b5b';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('GAME OVER  //  PRESS R', canvas.width / 2, canvas.height / 2);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
      }
    };

    const step = () => {
      if (inputQueue.length) direction = inputQueue.shift()!;

      const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y,
      };
      const grow = head.x === food.x && head.y === food.y;
      const bodyToCheck = grow ? snake : snake.slice(0, -1);

      if (
        head.x < 0 ||
        head.x >= COLS ||
        head.y < 0 ||
        head.y >= ROWS ||
        bodyToCheck.some((part) => part.x === head.x && part.y === head.y)
      ) {
        gameOver = true;
        draw();
        return;
      }

      snake.unshift(head);
      if (grow) {
        score += 10;
        placeFood();
      } else {
        snake.pop();
      }

      draw();
    };

    const loop = (time: number) => {
      if (gameOver) return;

      if (!lastTime) lastTime = time;
      accumulator += Math.min(250, time - lastTime);
      lastTime = time;

      while (accumulator >= STEP_MS && !gameOver) {
        step();
        accumulator -= STEP_MS;
      }

      if (!gameOver) rafId = requestAnimationFrame(loop);
    };

    const key = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'r') {
        event.preventDefault();
        reset();
        return;
      }

      const next = DIRECTIONS[event.key];
      if (!next || gameOver) return;

      const reference = inputQueue[inputQueue.length - 1] ?? direction;
      if (opposite(reference, next) || sameDir(reference, next)) return;
      if (inputQueue.length < 2) inputQueue.push(next);

      event.preventDefault();
    };

    window.addEventListener('keydown', key);
    reset();

    return () => {
      window.removeEventListener('keydown', key);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return <><canvas ref={ref} /><p className="game-help">ARROW KEYS MOVE · R RESTART</p></>;
}
