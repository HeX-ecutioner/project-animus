import { useEffect, useRef } from 'react';

type Matrix = number[][];
type Kind = 'I' | 'O' | 'T' | 'J' | 'L' | 'S' | 'Z';

type Piece = {
  kind: Kind;
  matrix: Matrix;
  x: number;
  y: number;
};

const W = 10;
const H = 20;
const CELL = 22;
const BOARD_W = W * CELL;
const BOARD_H = H * CELL;

const SHAPES: Record<Kind, Matrix> = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  O: [
    [0, 1, 1, 0],
    [0, 1, 1, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  T: [
    [0, 1, 0, 0],
    [1, 1, 1, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  J: [
    [1, 0, 0, 0],
    [1, 1, 1, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  L: [
    [0, 0, 1, 0],
    [1, 1, 1, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  S: [
    [0, 1, 1, 0],
    [1, 1, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  Z: [
    [1, 1, 0, 0],
    [0, 1, 1, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
};

const KINDS: Kind[] = ['I', 'O', 'T', 'J', 'L', 'S', 'Z'];

const COLORS: Record<Kind, string> = {
  I: '#46d9e8',
  O: '#f5d547',
  T: '#b875ff',
  J: '#4c8dff',
  L: '#ff9c4a',
  S: '#55e878',
  Z: '#ff6174',
};

const clone = (matrix: Matrix) => matrix.map((row) => [...row]);

const rotateCW = (matrix: Matrix): Matrix =>
  matrix[0].map((_, x) => matrix.map((row) => row[x]).reverse());

const rotateCCW = (matrix: Matrix): Matrix =>
  matrix[0].map((_, x) => matrix.map((row) => row[matrix[0].length - 1 - x]));

export default function Tetris() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    canvas.width = 360;
    canvas.height = 500;
    ctx.imageSmoothingEnabled = false;

    let board: number[][] = [];
    let bag: Kind[] = [];
    let queue: Kind[] = [];
    let piece: Piece = { kind: 'I', matrix: clone(SHAPES.I), x: 3, y: 0 };
    let score = 0;
    let lines = 0;
    let level = 1;
    let over = false;
    let last = 0;
    let fallAccumulator = 0;
    let rafId = 0;

    const refillBag = () => {
      bag = [...KINDS];
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
    };

    const nextKind = () => {
      if (!bag.length) refillBag();
      return bag.pop()!;
    };

    const fillQueue = () => {
      while (queue.length < 5) queue.push(nextKind());
    };

    const reset = () => {
      board = Array.from({ length: H }, () => Array(W).fill(0));
      bag = [];
      queue = [];
      fillQueue();
      score = 0;
      lines = 0;
      level = 1;
      over = false;
      last = 0;
      fallAccumulator = 0;
      spawn();
      draw();
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(loop);
    };

    const collides = (candidate: Piece, ox = 0, oy = 0) =>
      candidate.matrix.some((row, y) =>
        row.some(
          (value, x) =>
            value &&
            (candidate.x + x + ox < 0 ||
              candidate.x + x + ox >= W ||
              candidate.y + y + oy >= H ||
              (candidate.y + y + oy >= 0 && board[candidate.y + y + oy]?.[candidate.x + x + ox])
            ),
        ),
      );

    const spawn = () => {
      fillQueue();
      const kind = queue.shift()!;
      fillQueue();
      piece = {
        kind,
        matrix: clone(SHAPES[kind]),
        x: kind === 'I' ? 3 : 3,
        y: 0,
      };
      if (collides(piece)) over = true;
    };

    const tryMove = (dx: number, dy: number) => {
      if (!collides(piece, dx, dy)) {
        piece.x += dx;
        piece.y += dy;
        return true;
      }
      return false;
    };

    const tryRotate = (clockwise: boolean) => {
      if (piece.kind === 'O') return;
      const rotated = clockwise ? rotateCW(piece.matrix) : rotateCCW(piece.matrix);
      const previous = piece.matrix;
      piece.matrix = rotated;

      const kicks = [
        [0, 0],
        [-1, 0],
        [1, 0],
        [0, -1],
        [-2, 0],
        [2, 0],
        [0, -2],
      ];

      for (const [dx, dy] of kicks) {
        if (!collides(piece, dx, dy)) {
          piece.x += dx;
          piece.y += dy;
          return;
        }
      }

      piece.matrix = previous;
    };

    const lock = () => {
      let aboveTop = false;
      piece.matrix.forEach((row, y) =>
        row.forEach((value, x) => {
          if (!value) return;
          const bx = piece.x + x;
          const by = piece.y + y;
          if (by < 0) aboveTop = true;
          else board[by][bx] = 1 + Object.keys(COLORS).indexOf(piece.kind);
        }),
      );

      if (aboveTop) {
        over = true;
        return;
      }

      let cleared = 0;
      for (let y = H - 1; y >= 0; y--) {
        if (board[y].every(Boolean)) {
          board.splice(y, 1);
          board.unshift(Array(W).fill(0));
          cleared++;
          y++;
        }
      }

      if (cleared) {
        lines += cleared;
        score += [0, 100, 300, 500, 800][cleared] * level;
        level = Math.floor(lines / 10) + 1;
      }

      spawn();
    };

    const hardDrop = () => {
      let distance = 0;
      while (tryMove(0, 1)) distance++;
      score += distance * 2;
      lock();
      fallAccumulator = 0;
    };

    const drawBlock = (x: number, y: number, color: string, alpha = 1) => {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2);
      ctx.globalAlpha = 1;
    };

    const draw = () => {
      ctx.fillStyle = '#050608';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = '#101820';
      for (let x = 0; x <= W; x++) {
        ctx.beginPath();
        ctx.moveTo(x * CELL + 0.5, 0);
        ctx.lineTo(x * CELL + 0.5, BOARD_H);
        ctx.stroke();
      }
      for (let y = 0; y <= H; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * CELL + 0.5);
        ctx.lineTo(BOARD_W, y * CELL + 0.5);
        ctx.stroke();
      }

      board.forEach((row, y) =>
        row.forEach((value, x) => {
          if (value) drawBlock(x, y, COLORS[KINDS[value - 1]]);
        }),
      );

      let ghostY = piece.y;
      while (!collides({ ...piece, y: ghostY + 1 })) ghostY++;
      piece.matrix.forEach((row, y) =>
        row.forEach((value, x) => {
          if (value && ghostY + y >= 0) drawBlock(piece.x + x, ghostY + y, COLORS[piece.kind], 0.18);
        }),
      );

      piece.matrix.forEach((row, y) =>
        row.forEach((value, x) => {
          if (value && piece.y + y >= 0) drawBlock(piece.x + x, piece.y + y, COLORS[piece.kind]);
        }),
      );

      const uiX = BOARD_W + 18;
      ctx.fillStyle = '#d9e0e7';
      ctx.font = '12px monospace';
      ctx.fillText('TETRIS', uiX, 24);
      ctx.fillText(`SCORE ${score}`, uiX, 58);
      ctx.fillText(`LINES ${lines}`, uiX, 78);
      ctx.fillText(`LEVEL ${level}`, uiX, 98);
      ctx.fillText('NEXT', uiX, 140);

      const next = queue[0];
      if (next) {
        queueMatrix(next).forEach((row, y) =>
          row.forEach((value, x) => {
            if (value) {
              ctx.fillStyle = COLORS[next];
              ctx.fillRect(uiX + x * 18, 156 + y * 18, 16, 16);
            }
          }),
        );
      }

      if (over) {
        ctx.fillStyle = 'rgba(5, 6, 8, 0.8)';
        ctx.fillRect(0, 0, BOARD_W, BOARD_H);
        ctx.fillStyle = '#ff5b5b';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', BOARD_W / 2, BOARD_H / 2 - 8);
        ctx.fillText('PRESS R', BOARD_W / 2, BOARD_H / 2 + 14);
        ctx.textAlign = 'left';
      }
    };

    const queueMatrix = (kind: Kind) => SHAPES[kind];

    const loop = (time: number) => {
      const delta = last ? Math.min(250, time - last) : 0;
      last = time;

      if (!over) {
        fallAccumulator += delta;
        const interval = Math.max(80, 650 - (level - 1) * 50);
        while (fallAccumulator >= interval && !over) {
          if (!tryMove(0, 1)) lock();
          fallAccumulator -= interval;
        }
      }

      draw();
      rafId = requestAnimationFrame(loop);
    };

    const key = (event: KeyboardEvent) => {
      const key = event.key;

      if (key.toLowerCase() === 'r') {
        event.preventDefault();
        reset();
        return;
      }

      if (over) return;

      if (key === 'ArrowLeft') tryMove(-1, 0);
      else if (key === 'ArrowRight') tryMove(1, 0);
      else if (key === 'ArrowDown') {
        if (tryMove(0, 1)) score += 1;
      } else if (key === 'ArrowUp' || key.toLowerCase() === 'x') {
        tryRotate(true);
      } else if (key.toLowerCase() === 'z') {
        tryRotate(false);
      } else if (key === ' ') {
        hardDrop();
      } else {
        return;
      }

      event.preventDefault();
      draw();
    };

    window.addEventListener('keydown', key);
    reset();

    return () => {
      window.removeEventListener('keydown', key);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return <><canvas ref={ref} /><p className="game-help">ARROWS MOVE/ROTATE · Z/X ROTATE · SPACE DROP · R RESTART</p></>;
}
