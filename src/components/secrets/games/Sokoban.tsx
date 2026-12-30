import { useEffect, useRef } from 'react';

type Level = {
  map: string[];
  player: [number, number];
  boxes: [number, number][];
  goals: Set<string>;
};

const key = (x: number, y: number) => `${x},${y}`;

const randomInt = (max: number) => Math.floor(Math.random() * max);

const generateLevel = (levelNumber: number): Level => {
  const width = Math.min(9 + Math.max(0, levelNumber - 1) * 2, 13);
  const height = Math.min(6 + Math.max(0, levelNumber - 1), 8);
  const boxCount = Math.min(levelNumber, 8);
  const boxes: [number, number][] = [];
  const goals = new Set<string>();

  while (boxes.length < boxCount) {
    const position: [number, number] = [
      randomInt(width - 4) + 2,
      randomInt(height - 4) + 2,
    ];
    const occupied = position[0] === 2 && position[1] === 2;
    const overlapsBox = boxes.some(
      ([boxX, boxY]) =>
        (boxX === position[0] && boxY === position[1]) ||
        (position[0] - 1 === boxX && position[1] === boxY) ||
        (position[0] + 1 === boxX && position[1] === boxY),
    );

    if (!occupied && !overlapsBox) boxes.push(position);
  }

  while (goals.size < boxCount) {
    const x = randomInt(width - 2) + 1;
    const y = randomInt(height - 2) + 1;
    if (!boxes.some(([boxX, boxY]) => boxX === x && boxY === y)) {
      goals.add(key(x, y));
    }
  }

  const player: [number, number] = [2, 2];
  while (boxes.some(([x, y]) => x === player[0] && y === player[1])) {
    player[0] += 1;
    if (player[0] >= width - 1) {
      player[0] = 1;
      player[1] += 1;
    }
  }

  const map = Array.from({ length: height }, (_, y) =>
    Array.from({ length: width }, (_, x) =>
      x === 0 || x === width - 1 || y === 0 || y === height - 1
        ? '#'
        : ' ',
    ).join(''),
  );

  return { map, player, boxes, goals };
};

export default function Sokoban() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const tile = 32;

    let levelNumber = 1;
    let currentLevel = generateLevel(levelNumber);
    let player: [number, number] = [0, 0];
    let boxes: [number, number][] = [];
    let history: Array<{
      player: [number, number];
      boxes: [number, number][];
    }> = [];
    let moves = 0;
    let solved = false;

    const reset = () => {
      player = [...currentLevel.player];
      boxes = currentLevel.boxes.map((box) => [...box]);
      history = [];
      moves = 0;
      solved = false;
      draw();
    };

    const newLevel = () => {
      levelNumber += 1;
      currentLevel = generateLevel(levelNumber);
      reset();
    };

    const same = (
      a: [number, number],
      b: [number, number],
    ) => a[0] === b[0] && a[1] === b[1];

    const boxAt = (x: number, y: number) =>
      boxes.findIndex((box) => same(box, [x, y]));

    const blocked = (x: number, y: number) =>
      currentLevel.map[y]?.[x] === '#';

    const checkSolved = () =>
      currentLevel.goals.size ===
      boxes.filter((box) =>
        currentLevel.goals.has(key(box[0], box[1])),
      ).length;

    const undo = () => {
      const previous = history.pop();
      if (!previous) return;

      player = [...previous.player];
      boxes = previous.boxes.map((box) => [...box]);
      moves = Math.max(0, moves - 1);
      solved = false;
      draw();
    };

    const draw = () => {
      const rows = currentLevel.map;
      canvas.width = rows[0].length * tile;
      canvas.height = rows.length * tile + 28;

      ctx.fillStyle = '#050608';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      rows.forEach((row, y) => {
        [...row].forEach((cell, x) => {
          const px = x * tile;
          const py = y * tile;

          if (cell === '#') {
            ctx.fillStyle = '#39424d';
            ctx.fillRect(px + 1, py + 1, tile - 2, tile - 2);
          } else if (currentLevel.goals.has(key(x, y))) {
            ctx.fillStyle = '#e6c84a';
            ctx.fillRect(px + 12, py + 12, 8, 8);
          }
        });
      });

      boxes.forEach(([x, y]) => {
        const onGoal = currentLevel.goals.has(key(x, y));
        ctx.fillStyle = onGoal ? '#72ef8b' : '#c47b42';
        ctx.fillRect(x * tile + 4, y * tile + 4, tile - 8, tile - 8);
        ctx.strokeStyle = '#231a15';
        ctx.strokeRect(x * tile + 7, y * tile + 7, tile - 14, tile - 14);
      });

      ctx.fillStyle = '#54d6ff';
      ctx.fillRect(
        player[0] * tile + 7,
        player[1] * tile + 7,
        tile - 14,
        tile - 14,
      );

      ctx.fillStyle = '#d9e0e7';
      ctx.font = '10px monospace';
      ctx.fillText(
        solved ? 'SOLVED // ENTER NEXT' : `LEVEL ${levelNumber}  MOVES ${moves}`,
        8,
        rows.length * tile + 19,
      );
    };

    const move = (dx: number, dy: number) => {
      if (solved) return;

      const nx = player[0] + dx;
      const ny = player[1] + dy;

      if (blocked(nx, ny)) return;

      const index = boxAt(nx, ny);

      const previous = {
        player: [...player] as [number, number],
        boxes: boxes.map((box) => [...box] as [number, number]),
      };

      if (index >= 0) {
        const bx = nx + dx;
        const by = ny + dy;

        if (blocked(bx, by) || boxAt(bx, by) >= 0) return;

        boxes[index] = [bx, by];
      }

      history.push(previous);
      player = [nx, ny];
      moves += 1;

      if (checkSolved()) solved = true;
      draw();
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'r') {
        if (event.shiftKey) {
          currentLevel = generateLevel(levelNumber);
          reset();
        } else {
          reset();
        }
        event.preventDefault();
        return;
      }

      if (event.key.toLowerCase() === 'u') {
        undo();
        event.preventDefault();
        return;
      }

      if (solved && event.key === 'Enter') {
        newLevel();
        event.preventDefault();
        return;
      }

      const directions: Record<string, [number, number]> = {
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
      };

      const direction = directions[event.key];
      if (!direction) return;

      move(direction[0], direction[1]);
      event.preventDefault();
    };

    window.addEventListener('keydown', onKey);
    reset();

    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <canvas ref={ref} />
      <p className="game-help">
        ARROWS MOVE · U UNDO · R RESET · SHIFT+R NEW MAP · ENTER NEXT
      </p>
    </>
  );
}
