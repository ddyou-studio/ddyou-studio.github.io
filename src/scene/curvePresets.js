// 속눈썹 곡선 데이터 — 3D 메시, 하단 아이콘, SVG 대체 화면이 모두 이 파일에서 파생된다.
// 곡선은 "호 길이에 따른 진행 방향(heading)"으로 정의한다.
//   heading 180° = 뿌리에서 바깥쪽(화면 왼쪽), 90° = 위쪽.
// 세 컬 모두 같은 길이·같은 샘플 수·같은 뿌리점(0,0)을 공유하므로 차이는 곡률에서만 생긴다.
// 상담용 개념 도식이며 실제 시술 각도·효과를 정량적으로 나타내지 않는다.

export const SAMPLES = 64;
export const LASH_LENGTH = 1.6;

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// 각 프리셋: s(0~1)에서의 heading(도)
const headingFns = {
  // 완만하게 이어지는 낮은 곡률: 거의 일정한 곡률로 약 58° 상승
  natural: (s) => 172 - 58 * s,
  // 뿌리에서 끝까지 고르게 둥글게 말림: 일정 곡률로 약 150° 회전
  round: (s) => 176 - 150 * s,
  // 뿌리부터 부드럽게 일으켜 세운 뒤 위로 길게 뻗음 (L자 꺾임 아님)
  lift: (s) => 176 - 76 * smooth(0, 0.34, s) - 9 * s,
};

export function headingArray(preset) {
  const fn = headingFns[preset];
  return Float32Array.from({ length: SAMPLES }, (_, i) => fn(i / (SAMPLES - 1)));
}

// heading 배열 → 중심선 점들 (뿌리 = 0,0)
export function centerline(headings, length = LASH_LENGTH) {
  const n = headings.length;
  const ds = length / (n - 1);
  const pts = [[0, 0]];
  let x = 0, y = 0;
  for (let i = 1; i < n; i++) {
    const a = ((headings[i - 1] + headings[i]) / 2) * (Math.PI / 180);
    x += Math.cos(a) * ds;
    y += Math.sin(a) * ds;
    pts.push([x, y]);
  }
  return pts;
}

// 뿌리→끝 가변 반경(점점 가늘어짐)
export function radiusAt(s) {
  const root = 0.45 + 0.55 * smooth(0, 0.035, s);   // 뿌리 끝을 둥글게 마무리
  return (0.025 * Math.pow(1 - s, 0.85) + 0.0016) * root;
}

export const PRESET_IDS = Object.keys(headingFns);
