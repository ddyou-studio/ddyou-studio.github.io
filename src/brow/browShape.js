// 눈썹 형태 데이터. 3D, 아래 탭 아이콘, WebGL 대체 화면이 모두 이 파일에서 나온다.
// 왼쪽이 눈썹 머리(u=0), 오른쪽이 꼬리(u=1), v는 아래(0)에서 위(1). 세 종류가 같은 윤곽을 쓰므로 차이는 결과 음영에서만 생긴다.
//   natural 결만   shadow 고운 입자만   combo 머리 쪽은 결, 몸통에서 꼬리로 갈수록 입자가 더해짐
// 상담용 개념 도식이며 실제 시술 결과를 정량적으로 나타내지 않는다.
export const KINDS = ["natural", "shadow", "combo"];
export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const spline = (pts) => (u) => {       // 점을 모두 지나는 매끄러운 곡선
  let i = 0; while (i < pts.length - 2 && u > pts[i + 1][0]) i++;
  const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], h = x1 - x0, t = (u - x0) / h, s = (a, b) => (b[1] - a[1]) / (b[0] - a[0]);
  const m0 = i ? (s(pts[i - 1], pts[i]) + s(pts[i], pts[i + 1])) / 2 : s(pts[0], pts[1]), m1 = i < pts.length - 2 ? (s(pts[i], pts[i + 1]) + s(pts[i + 1], pts[i + 2])) / 2 : s(pts[i], pts[i + 1]);
  const a = t * t, b = a * t; return (2 * b - 3 * a + 1) * y0 + (b - 2 * a + t) * h * m0 + (3 * a - 2 * b) * y1 + (b - a) * h * m1;
};
const top = spline([[0, -0.12], [0.05, 0.02], [0.3, 0.17], [0.6, 0.295], [0.74, 0.28], [0.88, 0.16], [1, -0.02]]);
const low = spline([[0, -0.2], [0.05, -0.285], [0.3, -0.145], [0.6, 0.045], [0.74, 0.1], [0.88, 0.06], [1, -0.035]]);
export const place = (u, v) => ({ x: -1.27 + 2.54 * u, y: mix(low(u), top(u), v) });
const slope = (u) => { const a = place(Math.max(0, u - 0.02), 0.5), b = place(Math.min(1, u + 0.02), 0.5); return Math.atan2(b.y - a.y, b.x - a.x); };
const relief = (v) => 0.05 * (1 - (2 * v - 1) ** 2);      // 가운데가 살짝 도톰하다
function dice(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// 결: 아랫줄은 위로, 윗줄은 아래로 누워 가운데에서 만나고, 머리 쪽은 위로 선다
export const HAIR_STEPS = 14;
export function hairs() {
  const r = dice(11), out = [];
  for (const [v, n, from, to] of [[0.02, 50, 0.012, 0.97], [0.25, 46, 0.018, 0.93], [0.48, 40, 0.03, 0.9], [0.74, 30, 0.2, 0.92], [0.96, 34, 0.24, 0.985]]) for (let i = 0; i < n; i++) {
    const u = Math.min(0.985, mix(from, to, (i + 0.5 + (r() - 0.5) * 0.55) / n)), vv = Math.min(1, Math.max(0, v + (r() - 0.5) * 0.12)), t = slope(u), head = 1 - smooth(0.03, 0.27, u), tail = smooth(0.6, 1, u);
    const D = Math.PI / 180, lie = mix(40, -21, smooth(0.42, 0.86, vv)) * (1 - tail * 0.5), a0 = t + D * (mix(lie, 80 - vv * 16 - u * 60, head) + (r() - 0.5) * 7), a1 = t + D * mix(vv < 0.6 ? 2 : -5, 40, head * 0.8);
    const len = mix(0.255, 0.24, head) * (1 - tail * 0.3) * (0.86 + r() * 0.26) * (vv > 0.35 && head > 0.4 ? 0.72 : 1), p = place(u, vv), z0 = relief(vv), lift = 0.03 + r() * 0.035, pts = [];
    let { x, y } = p; for (let k = 0; k <= HAIR_STEPS; k++) { const s = k / HAIR_STEPS, a = mix(a0, a1, Math.pow(s, 1.25)); if (k) { x += (Math.cos(a) * len) / HAIR_STEPS; y += (Math.sin(a) * len) / HAIR_STEPS; } pts.push([x, y, z0 + Math.sin(s * Math.PI * 0.8) * lift]); }
    out.push({ u, v: vv, pts, r: 0.0052 * (0.84 + r() * 0.3), d: r(), natural: 1, shadow: 0, combo: r() < mix(1, 0.62, smooth(0.25, 0.6, u)) ? 0.97 : 0 });
  }
  return out;
}
// 입자: 머리는 옅고 꼬리로 갈수록 촘촘하다. 아래 선은 또렷하고 위쪽은 부드럽게 흩어진다
export function grains(n) {
  const r = dice(29), out = [];
  while (out.length < n) {
    const u = r(), v = r() * 1.16 - 0.06, w = (top(u) - low(u)) / 0.32; if (r() > w || u < 0.004) continue;
    const edge = smooth(-0.06, 0.1, v) * (1 - smooth(0.62, 1.1, v) * 0.9), k = r(), body = mix(0.07, 1, smooth(0, 0.46, u)), p = place(u, v), c = 0.62 + r() * 0.62;
    const shadow = k < edge * body ? c : 0, combo = k < edge * mix(0.02, 0.74, smooth(0.1, 0.62, u)) ? c * 0.9 : 0; if (!shadow && !combo) continue;
    out.push({ u, v, x: p.x, y: p.y, z: relief(Math.min(1, Math.max(0, v))) * 0.9 + r() * 0.012, d: r(), natural: 0, shadow, combo });
  }
  return out;
}
// 같은 데이터의 2D 도식. mini는 탭 아이콘(선을 줄이고 굵게)
let memo; export function browSvg(kind, { cls = "", mini = false } = {}) {
  memo ??= { h: hairs(), g: grains(2600) }; const f = (n) => (n * 100).toFixed(1), h = memo.h.filter((x, i) => x[kind] && (!mini || i % 4 === 0)), g = memo.g.filter((x, i) => x[kind] && (!mini || i % 9 === 0));
  return `<svg class="${cls}" viewBox="-134 -38 268 76" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="${mini ? 2.7 : 1.1}">${h.map((x) => `<path d="M${x.pts.filter((_, i) => i % 7 === 0).map((p, i) => `${i === 1 ? "Q" : ""}${f(p[0])} ${f(-p[1])}`).join(" ")}"/>`).join("")}</g><g fill="currentColor">${g.map((x) => `<circle cx="${f(x.x)}" cy="${f(-x.y)}" r="${mini ? 1.9 : 0.75}"/>`).join("")}</g></svg>`;
}
