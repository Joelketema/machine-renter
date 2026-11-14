import React from "react";

/* Slow, decorative motion. Turned off for people who ask for reduced motion. */
const MOTION_CSS = `
.pb-float{animation:pb-float 9s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes pb-float{0%,100%{transform:translateY(0) rotate(0deg)}50%{transform:translateY(-10px) rotate(1.5deg)}}
.pb-bob{animation:pb-bob 6s ease-in-out infinite;transform-box:fill-box;transform-origin:bottom center}
@keyframes pb-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
.pb-drift{animation:pb-drift 26s ease-in-out infinite}
.pb-drift-rev{animation:pb-drift 32s ease-in-out infinite reverse}
@keyframes pb-drift{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(48px,-36px) scale(1.1)}}
.pb-spin{animation:pb-spin 70s linear infinite;transform-box:fill-box;transform-origin:center}
.pb-spin-rev{animation:pb-spin 50s linear infinite reverse;transform-box:fill-box;transform-origin:center}
@keyframes pb-spin{to{transform:rotate(360deg)}}
.pb-dash{animation:pb-dash 60s linear infinite}
@keyframes pb-dash{to{stroke-dashoffset:-2040}}
.pb-twinkle{animation:pb-twinkle 7s ease-in-out infinite}
@keyframes pb-twinkle{0%,100%{opacity:1}50%{opacity:.3}}
.pb-sway{animation:pb-sway 7s ease-in-out infinite;transform-box:view-box}
@keyframes pb-sway{0%,100%{transform:translateX(0)}50%{transform:translateX(-30px)}}
@media (prefers-reduced-motion: reduce){.pb-root *{animation:none!important}}
`;

/**
 * Renter backdrop: a translucent city of skyscrapers, a suspension bridge and roads,
 * layered over a sky gradient. Purely decorative; sits behind everything and ignores the pointer.
 */

// Deterministic skyline: [x, width, height]
const FAR: [number, number, number][] = [
  [0, 70, 260], [60, 50, 330], [105, 80, 220], [180, 46, 380], [222, 70, 290], [290, 54, 420], [340, 90, 250],
  [925, 60, 300], [980, 80, 360], [1055, 50, 440], [1100, 90, 280], [1185, 60, 390], [1240, 80, 310], [1315, 60, 460], [1370, 70, 300],
];
const NEAR: [number, number, number, string][] = [
  [20, 96, 420, "tower"], [130, 74, 520, "spire"], [212, 110, 360, "tower"], [1030, 100, 540, "spire"], [1140, 120, 400, "tower"], [1270, 90, 480, "stepped"],
];

const BASE = 640; // ground line of the city

const Tower: React.FC<{ x: number; w: number; h: number; kind: string }> = ({ x, w, h, kind }) => {
  const top = BASE - h;
  return (
    <g>
      {kind === "spire" && <path d={`M${x + w / 2} ${top - 70} L${x + w / 2 + 6} ${top} L${x + w / 2 - 6} ${top} Z`} fill="url(#rn-glass)" />}
      {kind === "stepped" && <rect x={x + w * 0.2} y={top - 50} width={w * 0.6} height={50} fill="url(#rn-glass)" />}
      <rect x={x} y={top} width={w} height={h} fill="url(#rn-glass)" stroke="currentColor" strokeOpacity="0.35" />
      <rect className="pb-twinkle" style={{ animationDelay: `${-(x % 7)}s` }} x={x} y={top} width={w} height={h} fill="url(#rn-windows)" />
      <path d={`M${x} ${top} L${x + w * 0.45} ${top} L${x} ${top + h * 0.6} Z`} fill="#ffffff" opacity="0.28" />
    </g>
  );
};

// Suspension bridge across the middle-bottom.
const BRIDGE_Y = 690;
const T1 = 470;
const T2 = 970;
const hangers = Array.from({ length: 41 }).map((_, i) => {
  const x = 360 + i * 18;
  // Cable: parabola between towers, sagging to the deck at the ends.
  let cy: number;
  if (x < T1) cy = BRIDGE_Y - ((x - 360) / (T1 - 360)) * 150;
  else if (x > T2) cy = BRIDGE_Y - ((1080 - x) / (1080 - T2)) * 150;
  else {
    const t = (x - T1) / (T2 - T1);
    cy = BRIDGE_Y - 150 + 4 * 120 * t * (1 - t);
  }
  return { x, cy };
});

export const PortalBackdrop: React.FC = () => (
  <div aria-hidden className="pb-root pointer-events-none fixed inset-0 -z-10 overflow-hidden">
    <style>{MOTION_CSS}</style>
    <div className="absolute inset-0 bg-gradient-to-b from-sky-50 via-background to-indigo-50 dark:from-sky-950/30 dark:via-background dark:to-indigo-950/30" />
    <div className="pb-drift absolute top-10 right-1/4 w-[28rem] h-[28rem] rounded-full bg-amber-200/25 dark:bg-amber-400/5 blur-3xl" />
    <svg className="absolute inset-0 w-full h-full text-primary opacity-[0.32] dark:opacity-[0.18]" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
      <defs>
        <linearGradient id="rn-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#60a5fa" stopOpacity="0.45" />
          <stop offset="1" stopColor="#4f46e5" stopOpacity="0.25" />
        </linearGradient>
        <linearGradient id="rn-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#818cf8" stopOpacity="0.22" />
          <stop offset="1" stopColor="#818cf8" stopOpacity="0.05" />
        </linearGradient>
        <pattern id="rn-windows" width="14" height="18" patternUnits="userSpaceOnUse">
          <rect x="3" y="4" width="8" height="10" rx="1" fill="#ffffff" opacity="0.35" />
        </pattern>
        <linearGradient id="rn-road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#334155" stopOpacity="0.35" />
          <stop offset="1" stopColor="#0f172a" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="rn-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#38bdf8" stopOpacity="0.25" />
          <stop offset="1" stopColor="#6366f1" stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {/* Translucent rings for a creative, airy layer */}
      {[[260, 180, 140], [1180, 150, 180], [720, 120, 90]].map(([cx, cy, r], i) => (
        <circle key={i} className={i % 2 ? "pb-spin-rev" : "pb-spin"} cx={cx} cy={cy} r={r} fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1.5" strokeDasharray="2 6" />
      ))}

      {/* Far skyline */}
      {FAR.map(([x, w, h], i) => (
        <g key={i}>
          <rect x={x} y={BASE - h} width={w} height={h} fill="url(#rn-far)" />
          <rect x={x} y={BASE - h} width={w} height={h} fill="url(#rn-windows)" opacity="0.5" />
        </g>
      ))}

      {/* Near towers */}
      {NEAR.map(([x, w, h, k], i) => (
        <Tower key={i} x={x} w={w} h={h} kind={k} />
      ))}

      {/* Water under the bridge */}
      <rect x="330" y={BRIDGE_Y + 10} width="780" height="120" fill="url(#rn-water)" />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${360 + i * 30} ${BRIDGE_Y + 40 + i * 22} q40 -8 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0`} className="pb-sway" style={{ animationDelay: `${-i * 1.5}s` }} stroke="#ffffff" strokeOpacity="0.45" fill="none" />
      ))}

      {/* Suspension bridge */}
      <g stroke="currentColor" fill="none">
        <path d={`M360 ${BRIDGE_Y} L${T1} ${BRIDGE_Y - 150} Q${(T1 + T2) / 2} ${BRIDGE_Y + 90} ${T2} ${BRIDGE_Y - 150} L1080 ${BRIDGE_Y}`} strokeWidth="3" strokeOpacity="0.55" />
        {hangers.map((h, i) => (
          <line key={i} x1={h.x} y1={h.cy} x2={h.x} y2={BRIDGE_Y} strokeWidth="1" strokeOpacity="0.4" />
        ))}
      </g>
      {[T1, T2].map((x) => (
        <g key={x}>
          <rect x={x - 9} y={BRIDGE_Y - 175} width="18" height="215" rx="3" fill="currentColor" fillOpacity="0.45" />
          <rect x={x - 14} y={BRIDGE_Y - 120} width="28" height="8" fill="currentColor" fillOpacity="0.5" />
          <rect x={x - 14} y={BRIDGE_Y - 60} width="28" height="8" fill="currentColor" fillOpacity="0.5" />
          <rect x={x - 9} y={BRIDGE_Y - 175} width="5" height="215" fill="#ffffff" opacity="0.35" />
        </g>
      ))}
      <rect x="340" y={BRIDGE_Y} width="760" height="12" rx="2" fill="currentColor" fillOpacity="0.5" />
      <path className="pb-dash" d={`M340 ${BRIDGE_Y + 6} H1100`} stroke="#ffffff" strokeOpacity="0.8" strokeWidth="1.5" strokeDasharray="14 10" />

      {/* Roads: a perspective avenue and a curving overpass */}
      <path d="M560 900 L700 740 L740 740 L880 900 Z" fill="url(#rn-road)" />
      <path className="pb-dash" d="M720 900 L720 744" stroke="#fde047" strokeOpacity="0.85" strokeWidth="3" strokeDasharray="18 16" />
      <path d="M0 800 C 300 720, 520 860, 760 790 S 1200 700, 1440 780" stroke="#334155" strokeOpacity="0.35" strokeWidth="34" fill="none" />
      <path d="M0 800 C 300 720, 520 860, 760 790 S 1200 700, 1440 780" className="pb-dash" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="2" strokeDasharray="16 14" fill="none" />
      {[120, 420, 1000, 1300].map((x) => (
        <rect key={x} x={x} y="790" width="10" height="110" fill="currentColor" fillOpacity="0.25" />
      ))}
      <rect x="0" y={BASE} width="1440" height="4" fill="currentColor" fillOpacity="0.2" />
    </svg>
  </div>
);
