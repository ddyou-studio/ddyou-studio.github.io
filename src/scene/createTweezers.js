// 프로시저럴 블랙 정밀 핀셋 (레퍼런스 기반 시각적 구현 — 실물 제품 스캔 모델이 아님)
// 로컬 좌표: 팁 = 원점, 몸체는 +X 방향. 두 암은 Z축(집는 방향)으로 나뉘고, 폭은 XY 평면에 있다.
// 팁 쪽 0.5 구간은 XY 평면에서 꺾인 앵글형 팁.
import * as THREE from "three";

const LEN = 3.9;
const STEPS = 120;
const RING = 28;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// 팁에서 몸체 쪽으로 진행하는 중심선(spine)
function spine() {
  const pts = [], heads = [];
  let x = 0, y = 0;
  const ds = LEN / STEPS;
  for (let i = 0; i <= STEPS; i++) {
    const u = i * ds;
    const h = THREE.MathUtils.degToRad(38 * (1 - smooth(0.08, 0.62, u)));
    heads.push(h);
    pts.push(new THREE.Vector2(x, y));
    x += Math.cos(h) * ds; y += Math.sin(h) * ds;
  }
  return { pts, heads, ds };
}

const widthAt = (u) => 0.02 + 0.11 * smooth(0, 0.95, u) + 0.1 * smooth(0.95, 2.2, u);
const thickAt = (u) => 0.012 + 0.026 * smooth(0, 1.3, u);
// 두 암의 간격(Z 중심 오프셋): 팁에서는 속눈썹을 집을 만큼만 벌어지고, 중간에서 넓어졌다가 뒤에서 다시 붙는다
const gapAt = (u) => 0.026 + 0.11 * Math.pow(Math.sin(Math.PI * Math.min(u / (LEN + 0.15), 1)), 1.2);

function superellipse(theta, a, b, n = 5) {
  const c = Math.cos(theta), s = Math.sin(theta);
  return [Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * a, Math.sign(s) * Math.pow(Math.abs(s), 2 / n) * b];
}

function armGeometry(side) {
  const { pts, heads } = spine();
  const pos = [], idx = [];
  for (let i = 0; i <= STEPS; i++) {
    const u = (i / STEPS) * LEN;
    const p = pts[i], h = heads[i];
    const nx = -Math.sin(h), ny = Math.cos(h);          // 폭 방향(평면 내 법선)
    const w = widthAt(u) / 2, t = thickAt(u) / 2;
    const zc = side * (gapAt(u) / 2 + t);
    // 앵글 팁: 끝부분을 폭 방향으로 비스듬히 깎는다
    const slant = (1 - smooth(0, 0.14, u)) * 0.05;
    for (let k = 0; k < RING; k++) {
      const [a, b] = superellipse((k / RING) * Math.PI * 2, w, t);
      const along = slant * (a / Math.max(w, 1e-4));
      pos.push(p.x + nx * a + Math.cos(h) * along, p.y + ny * a + Math.sin(h) * along, zc + b);
    }
  }
  for (let i = 0; i < STEPS; i++) for (let k = 0; k < RING; k++) {
    const a = i * RING + k, b = i * RING + ((k + 1) % RING), c = a + RING, d = b + RING;
    idx.push(a, c, b, b, c, d);
  }
  // 양 끝 캡
  const capStart = pos.length / 3; pos.push(pts[0].x, pts[0].y, side * (gapAt(0) / 2 + thickAt(0) / 2));
  for (let k = 0; k < RING; k++) idx.push(capStart, k, (k + 1) % RING);
  const last = STEPS * RING;
  const capEnd = pos.length / 3; const pe = pts[STEPS];
  pos.push(pe.x, pe.y, side * (gapAt(LEN) / 2 + thickAt(LEN) / 2));
  for (let k = 0; k < RING; k++) idx.push(capEnd, last + ((k + 1) % RING), last + k);

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// 그립 패턴: 바깥 면에 촘촘한 가로 홈(얇게 돌출된 리지)
function gripRidges(side, material) {
  const { pts, heads } = spine();
  const count = 26;
  const geo = new THREE.BoxGeometry(0.011, 1, 0.006);
  const mesh = new THREE.InstancedMesh(geo, material, count);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), v = new THREE.Vector3();
  for (let j = 0; j < count; j++) {
    const u = 1.75 + j * 0.034;
    const i = Math.round((u / LEN) * STEPS);
    const p = pts[i], h = heads[i];
    const zc = side * (gapAt(u) / 2 + thickAt(u) + 0.0015);
    v.set(p.x, p.y, zc);
    q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), h);
    s.set(1, widthAt(u) * 0.78, 1);
    m.compose(v, q, s);
    mesh.setMatrixAt(j, m);
  }
  mesh.castShadow = true;
  return mesh;
}

export function createTweezers() {
  const metal = new THREE.MeshPhysicalMaterial({
    color: 0x1b1c1f, metalness: 0.88, roughness: 0.3,
    clearcoat: 0.35, clearcoatRoughness: 0.22, envMapIntensity: 1.0,
  });
  const grip = new THREE.MeshPhysicalMaterial({ color: 0x18191b, metalness: 0.8, roughness: 0.48, envMapIntensity: 0.9 });
  const group = new THREE.Group();
  group.name = "tweezers";
  for (const side of [1, -1]) {
    const arm = new THREE.Mesh(armGeometry(side), metal);
    arm.castShadow = true;
    group.add(arm, gripRidges(side, grip));
  }
  // 뒤쪽 용접 블록(프레임 밖)
  const end = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.24, 0.14), metal);
  const { pts } = spine();
  end.position.set(pts[STEPS].x + 0.2, pts[STEPS].y, 0);
  group.add(end);
  group.userData.dispose = () => group.traverse((o) => { o.geometry?.dispose(); });
  group.userData.materials = [metal, grip];
  return group;
}
