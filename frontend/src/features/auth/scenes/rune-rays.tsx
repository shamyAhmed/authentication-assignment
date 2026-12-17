import { useId } from "react";

/* Light around a lit rune: tapered rays that fade outward. They start outside the
 * character (its glyph spans about 38px), so the gold character stays on the dark
 * stone and never under the light. Coordinates are the stone's own: the glyph is
 * centered at (30, 53). Artwork colors, like the rest of the scene. */

const CX = 30;
const CY = 53;
const INNER = 21; // rays start outside the character, never over it
const HALF_BASE = 2.4; // half the width of a ray at its base

// Sixteen rays, long and short alternating; slightly turned so none points straight up.
const RAYS = Array.from({ length: 16 }, (_, i) => ({
  angle: ((i * 22.5 + 11.25) * Math.PI) / 180,
  length: i % 2 === 0 ? 20 : 11,
}));

const round = (n: number) => Math.round(n * 10) / 10;

function rayPath(angle: number, length: number): string {
  const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
  const [px, py] = [-dy * HALF_BASE, dx * HALF_BASE]; // perpendicular, for the base
  const bx = CX + dx * INNER;
  const by = CY + dy * INNER;
  const tx = CX + dx * (INNER + length);
  const ty = CY + dy * (INNER + length);
  return `M${round(bx + px)} ${round(by + py)}L${round(tx)} ${round(ty)}L${round(bx - px)} ${round(by - py)}Z`;
}

const RAY_PATHS = RAYS.map(({ angle, length }) => rayPath(angle, length));

export function RuneRays() {
  // Both scene variants are in the page at once: gradient ids must be unique.
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const raysId = `rune-rays-${id}`;

  return (
    <>
      <defs>
        <radialGradient id={raysId} gradientUnits="userSpaceOnUse" cx={CX} cy={CY} r={INNER + 20}>
          <stop offset={INNER / (INNER + 20)} stopColor="#F7C766" stopOpacity="0.9" />
          <stop offset="1" stopColor="#F7C766" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g fill={`url(#${raysId})`}>
        {RAY_PATHS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </>
  );
}
