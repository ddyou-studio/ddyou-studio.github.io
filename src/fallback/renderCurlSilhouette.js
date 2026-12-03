// 같은 곡선 데이터에서 2D SVG 실루엣을 만든다 (하단 아이콘 + WebGL 대체 화면 공용).
import { headingArray, centerline, radiusAt } from "../scene/curvePresets.js";

// 가늘어지는 리본 형태의 path (채움)
export function silhouettePath(preset, scale = 100) {
  const pts = centerline(headingArray(preset)).map(([x, y]) => [x * scale, -y * scale]);
  const left = [], right = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0];
    const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const r = radiusAt(i / (pts.length - 1)) * scale;
    left.push([pts[i][0] + nx * r, pts[i][1] + ny * r]);
    right.push([pts[i][0] - nx * r, pts[i][1] - ny * r]);
  }
  const f = (p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
  return "M" + left.map(f).join(" L") + " L" + right.reverse().map(f).join(" L") + " Z";
}

// 모든 프리셋을 공통 viewBox에 넣어야 비교가 정확하다
export function sharedViewBox(presets, scale = 100, pad = 6) {
  let minX = 0, minY = 0, maxX = 0, maxY = 0;
  for (const p of presets) {
    for (const [x, y] of centerline(headingArray(p))) {
      minX = Math.min(minX, x * scale); maxX = Math.max(maxX, x * scale);
      minY = Math.min(minY, -y * scale); maxY = Math.max(maxY, -y * scale);
    }
  }
  return [minX - pad, minY - pad, maxX - minX + pad * 2, maxY - minY + pad * 2];
}

export function curlSvg(preset, presets, { cls = "", title = "" } = {}) {
  const vb = sharedViewBox(presets).map((v) => v.toFixed(1)).join(" ");
  return `<svg class="${cls}" viewBox="${vb}" aria-hidden="true" focusable="false">${title ? `<title>${title}</title>` : ""}<circle cx="0" cy="0" r="3.2" class="curl-root"/><path d="${silhouettePath(preset)}" class="curl-path"/></svg>`;
}
