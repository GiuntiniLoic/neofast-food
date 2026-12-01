import { useMemo } from 'react';

const SIZE = 25; // modules per side

/** Small deterministic pseudo-random generator, seeded by the order code. */
function seededRandom(seedText) {
  let seed = 0;
  for (const char of seedText) seed = (seed * 31 + char.charCodeAt(0)) >>> 0;
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

function isInFinder(x, y) {
  const corners = [[0, 0], [SIZE - 7, 0], [0, SIZE - 7]];
  return corners.some(([cx, cy]) => x >= cx - 1 && x <= cx + 7 && y >= cy - 1 && y <= cy + 7);
}

/**
 * OrderQrCode — QR-code-looking visual for the pre-order code.
 * It is a mock for the prototype (it is not a scannable QR code):
 * the pattern is derived from the code, so each order gets its own drawing.
 */
export default function OrderQrCode({ value, size = 100 }) {
  const modules = useMemo(() => {
    const random = seededRandom(value);
    const cells = [];
    for (let y = 0; y < SIZE; y += 1) {
      for (let x = 0; x < SIZE; x += 1) {
        if (!isInFinder(x, y) && random() > 0.5) cells.push([x, y]);
      }
    }
    return cells;
  }, [value]);

  const finder = (x, y) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width="7" height="7" fill="currentColor" />
      <rect x={x + 1} y={y + 1} width="5" height="5" fill="#ffffff" />
      <rect x={x + 2} y={y + 2} width="3" height="3" fill="currentColor" />
    </g>
  );

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`QR code de la précommande ${value}`}
    >
      <rect width={SIZE} height={SIZE} fill="#ffffff" />
      {modules.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="currentColor" />
      ))}
      {finder(0, 0)}
      {finder(SIZE - 7, 0)}
      {finder(0, SIZE - 7)}
    </svg>
  );
}
