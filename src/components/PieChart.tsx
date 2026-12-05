// The breakdown pie, drawn from live data. Each slice is a thick arc on a circle
// whose circumference is exactly 100, so a share in percent is its dash length.

import { sliceColor } from '../domain/colors';

const RADIUS = 100 / (2 * Math.PI);

export function PieChart({ shares, label }: { shares: number[]; label: string }) {
  let used = 0;
  return (
    <svg className="pie" viewBox={`0 0 ${RADIUS * 4} ${RADIUS * 4}`} role="img" aria-label={label}>
      {shares.map((share, i) => {
        const offset = -used;
        used += share;
        return (
          <circle
            key={i} cx={RADIUS * 2} cy={RADIUS * 2} r={RADIUS} fill="none"
            stroke={sliceColor(i)} strokeWidth={RADIUS * 2}
            strokeDasharray={`${share} ${100 - share}`} strokeDashoffset={offset}
          />
        );
      })}
    </svg>
  );
}
