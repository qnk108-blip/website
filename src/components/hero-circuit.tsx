import type { ReactNode } from "react";

type Trace = { d: string; node: [number, number]; gold?: boolean; delay: number };

// خطوط بزوايا 45 درجة كخطوط الشعار، تدخل من الأطراف وتنتهي بعقدة قبل الصورة.
const TRACES: Trace[] = [
  { d: "M0 44 H82 L135 97", node: [140, 102], gold: true, delay: 0 },
  { d: "M392 0 V44 L352 84", node: [347, 89], delay: 2.1 },
  { d: "M640 118 H566 L532 152", node: [527, 157], gold: true, delay: 4.2 },
  { d: "M640 412 H512 L462 362", node: [457, 357], delay: 1.2 },
  { d: "M212 480 V428 L262 378", node: [267, 373], gold: true, delay: 3.3 },
  { d: "M0 338 H66 L104 300", node: [109, 295], delay: 5.4 },
];

export function HeroCircuit({ children }: { children: ReactNode }) {
  return (
    <div className="relative mx-auto grid aspect-4/3 w-full max-w-xl place-items-center">
      <svg viewBox="0 0 640 480" fill="none" aria-hidden className="absolute inset-0 size-full">
        {TRACES.map(({ d, node, gold, delay }) => {
          const color = gold ? "#d7bc74" : "#237bc7";
          return (
            <g key={d} stroke={color} strokeWidth="2.5">
              <path d={d} opacity="0.4" />
              <path d={d} className="pulse" style={{ animationDelay: `${delay}s` }} strokeLinecap="round" />
              <circle cx={node[0]} cy={node[1]} r="7" strokeWidth="4" />
            </g>
          );
        })}
      </svg>
      {children}
    </div>
  );
}
