// Chart colours. The first set is hand-picked; past that we keep turning the hue wheel by
// the golden angle, which keeps neighbouring slices apart for any number of plans.
const PICKED = ['#1d5c73', '#d9733f', '#dfa326', '#1f6b3f', '#6b4fa0', '#b3261e', '#4a9fb5', '#8c7a6b', '#c4568a', '#35414a', '#8aa63a', '#3f5fc0'];

export function sliceColor(index: number): string {
  if (index < PICKED.length) return PICKED[index];
  return `hsl(${((index * 137.508) % 360).toFixed(2)} 45% 42%)`;
}
