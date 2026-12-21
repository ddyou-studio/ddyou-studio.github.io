// 부위별 3D 조형물 6종(직접 모델링). scripts/render-icons3d.mjs가 이 장면을 투명 WebP로 구워 낸다.
// 사이트에서는 구운 이미지만 쓰므로 홈 화면에서 WebGL을 켜지 않는다.
import * as THREE from "three";

const N = 260, SPAN = 400;                       // 2D 윤곽(400×400 좌표)을 부풀려 입체로 만드는 격자
const UNIT = 100;                                // 100 좌표 = 1 unit

// 윤곽 안쪽에서 ∇²u = -1을 풀고 √u를 높이로 써서 풍선처럼 매끈한 형태를 만든다.
function inflate(d, { height = 0.6, base = () => 0, back = 0.35 } = {}) {
  const cv = document.createElement("canvas"); cv.width = cv.height = N;
  const g = cv.getContext("2d", { willReadFrequently: true });
  g.scale(N / SPAN, N / SPAN); g.filter = "blur(0.8px)"; g.fill(new Path2D(d));
  const a = g.getImageData(0, 0, N, N).data, m = new Float32Array(N * N), u = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) m[i] = a[i * 4 + 3] / 255;
  for (let k = 0; k < 900; k++) for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
    const i = y * N + x; if (m[i] <= 0.5) continue;
    u[i] += 1.96 * ((u[i - 1] + u[i + 1] + u[i - N] + u[i + N] + 1) / 4 - u[i]);
  }
  let mx = 0; for (const v of u) mx = Math.max(mx, v);
  const pos = [], idx = [], key = new Map();
  const vert = (id, x, y, h, s) => {
    const k = id + (h > 0 ? s : 0); if (key.has(k)) return key.get(k);
    const X = (x * SPAN / N - 200) / UNIT, Y = (200 - y * SPAN / N) / UNIT;
    const n = pos.length / 3; pos.push(X, Y, base(X, Y) + (s > 0 ? h * height : -h * height * back)); key.set(k, n); return n;
  };
  for (let y = 0; y < N - 1; y++) for (let x = 0; x < N - 1; x++) {
    const c = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], v = c.map(([p, q]) => m[q * N + p]);
    if (v.every((t) => t <= 0.5)) continue;
    for (const s of [1, -1]) {
      const poly = [];
      for (let e = 0; e < 4; e++) {
        const f = (e + 1) % 4, [ax, ay] = c[e], [bx, by] = c[f];
        if (v[e] > 0.5) poly.push(vert(`p${ax},${ay}`, ax, ay, Math.sqrt(Math.max(1e-4, u[ay * N + ax]) / mx), s));
        if ((v[e] > 0.5) !== (v[f] > 0.5)) {
          const t = (0.5 - v[e]) / (v[f] - v[e]), k = [`${ax},${ay}`, `${bx},${by}`].sort().join("|");
          poly.push(vert("e" + k, ax + (bx - ax) * t, ay + (by - ay) * t, 0, s));
        }
      }
      for (let i = 1; i < poly.length - 1; i++) s > 0 ? idx.push(poly[0], poly[i + 1], poly[i]) : idx.push(poly[0], poly[i], poly[i + 1]);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
  smooth(geo, 12); geo.computeVertexNormals(); return geo;
}
function smooth(geo, times) {
  const p = geo.attributes.position, ix = geo.index.array, nb = Array.from({ length: p.count }, () => new Set());
  for (let i = 0; i < ix.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { nb[ix[i + a]].add(ix[i + b]); nb[ix[i + b]].add(ix[i + a]); }
  for (let t = 0; t < times; t++) {
    const q = p.array.slice();
    nb.forEach((s, i) => { for (let c = 0; c < 3; c++) { let v = 0; for (const j of s) v += q[j * 3 + c]; p.array[i * 3 + c] = q[i * 3 + c] * 0.4 + (v / s.size) * 0.6; } });
  }
}
// 뿌리는 굵고 끝은 가는 털
function hair(pts, r) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), T = 40, R = 14;
  const geo = new THREE.TubeGeometry(curve, T, r, R, false), p = geo.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= T; i++) {
    curve.getPointAt(i / T, c); const t = i / T, k = Math.pow(1 - t, 0.7) * 0.97 + 0.03, cap = Math.min(1, 0.55 + t * 8);
    for (let j = 0; j <= R; j++) { const n = i * (R + 1) + j; v.fromBufferAttribute(p, n).sub(c).multiplyScalar(k * cap).add(c); p.setXYZ(n, v.x, v.y, v.z); }
  }
  geo.computeVertexNormals();
  const g = new THREE.Group(), tip = new THREE.SphereGeometry(r * 0.56, 16, 12);
  const s = new THREE.Mesh(tip); s.position.copy(curve.getPointAt(0)); g.add(new THREE.Mesh(geo), s); return g;
}

const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.2, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, side: THREE.DoubleSide, ...o });
const M = {
  pearl: mat("#fbf6ee", { roughness: 0.28, iridescence: 0.5, iridescenceIOR: 1.35, sheen: 0.4, sheenColor: new THREE.Color("#f3e6d2") }),
  ice: mat("#e6d8c4", { roughness: 0.16, iridescence: 0.35, iridescenceIOR: 1.3 }),
  deep: mat("#1a2452", { roughness: 0.14 }),
  ink: mat("#0c1230", { roughness: 0.2 }),
  chrome: new THREE.MeshPhysicalMaterial({ color: "#efe8dc", metalness: 1, roughness: 0.1 }),
};
const add = (g, geo, m, p = [0, 0, 0]) => { const o = geo.isObject3D ? geo : new THREE.Mesh(geo); o.traverse((x) => { if (x.isMesh) x.material = m; }); o.position.add(new THREE.Vector3(...p)); g.add(o); return o; };
const dome = (R, c = 0) => (x, y) => Math.sqrt(Math.max(0.02, R * R - x * x - (y - c) * (y - c))) - R;

// 모형 표면의 높이(점·털을 표면에 정확히 앉히기 위해)
function surface(mesh) {
  const ray = new THREE.Raycaster(), o = new THREE.Vector3(), d = new THREE.Vector3(0, 0, -1); mesh.updateMatrixWorld(true);
  return (x, y) => { ray.set(o.set(x, y, 9), d); return ray.intersectObject(mesh)[0]?.point.z ?? 0; };
}

const build = {
  lip(g) {
    const b = dome(3.1);
    add(g, inflate("M34 204C84 160 134 106 170 106C185 106 194 118 200 124C206 118 215 106 230 106C266 106 316 160 366 204C308 208 252 222 200 218C148 222 92 208 34 204Z", { height: 0.66, base: b }), M.ice);
    add(g, inflate("M44 203C98 198 150 208 200 205C250 208 302 198 356 203C326 270 262 306 200 306C138 306 74 270 44 203Z", { height: 0.86, base: (x, y) => b(x, y) + 0.02 }), M.ice);
  },
  lash(g) {
    const b = dome(3.4);
    add(g, inflate("M30 262C74 168 136 138 200 138C264 138 326 168 370 262C380 280 362 290 348 276C308 236 258 218 200 218C142 218 92 236 52 276C38 290 20 280 30 262Z", { height: 0.5, base: b }), M.ice);
    for (let i = 0; i < 9; i++) {
      const t = (i - 4) / 4, x = t * 1.45, y = 0.02 - t * t * 0.52, L = 1.12 - Math.abs(t) * 0.2, z = b(x, y) + 0.36;
      add(g, hair([[x, y, z], [x + t * 0.08, y + L * 0.22, z + 0.42], [x + t * 0.3, y + L * 0.78, z + 0.62], [x + t * 0.56, y + L * 1.28, z + 0.44]], 0.1), M.ink);
    }
  },
  eyeliner(g) {
    const b = dome(3.2);
    add(g, inflate("M52 222C96 148 150 126 204 126C262 126 306 160 338 208C294 262 246 282 196 282C138 282 92 258 52 222Z", { height: 0.5, base: b }), M.pearl);
    const iris = new THREE.SphereGeometry(0.56, 64, 48); iris.scale(1, 1, 0.42); add(g, iris, M.ice, [0, -0.03, 0.4]);
    const pu = new THREE.SphereGeometry(0.27, 48, 32); pu.scale(1, 1, 0.45); add(g, pu, M.ink, [0, -0.03, 0.56]);
    add(g, inflate("M40 226C86 136 146 104 206 104C266 104 306 134 330 170C346 168 366 152 384 128C380 178 352 214 326 214C296 168 254 144 204 144C148 144 94 172 56 228C48 236 36 234 40 226Z", { height: 0.36, base: (x, y) => b(x, y) + 0.2 }), M.ink);
  },
  scalp(g) {                                    // 빗어 넘긴 머리 다발 + 헤어라인을 채우는 점
    const top = add(g, inflate("M200 62C296 62 352 128 352 206C352 290 290 338 200 338C110 338 48 290 48 206C48 128 104 62 200 62Z", { height: 1.1, back: 0.9 }), M.ice), z = surface(top);
    add(g, inflate("M44 192C44 118 104 56 200 56C296 56 356 118 356 192C330 172 270 160 200 160C130 160 70 172 44 192Z", { height: 0.26, back: 4.4, base: (x, y) => z(x, y) - 0.1 }), M.ink);
    for (let row = 0; row < 2; row++) { const n = 11 - row; for (let i = 0; i < n; i++) {
      const t = (i - (n - 1) / 2) / 5, x = t * 1.46, y = 0.2 - t * t * 0.3 + row * 0.42, pts = [];
      for (let k = 0; k <= 5; k++) { const f = k / 5, px = x * (1 - f * 0.42) + 0.1 * Math.sin(f * Math.PI), py = y + f * (1.28 - y) + 0.16 * Math.sin(f * Math.PI); pts.push([px, py, Math.max(z(px, py), 0.02) - 0.02 + 0.16 * Math.sin(Math.PI * Math.min(1, f * 1.1 + 0.08))]); }
      add(g, hair(pts, 0.17), M.ink);
    } }
    for (let r = 0; r < 3; r++) { const n = 11 - r; for (let i = 0; i < n; i++) { const t = (i - (n - 1) / 2) / 5, x = t * 1.24, y = -0.06 - r * 0.17 - t * t * 0.3; add(g, new THREE.SphereGeometry(0.058 - r * 0.013, 24, 16), M.ink, [x, y, z(x, y) + 0.015]); } }
  },
  point(g) {                                    // 감은 눈 아래 찍은 점 하나
    const top = add(g, inflate("M200 78C296 78 356 138 356 214C356 288 296 336 200 336C104 336 44 288 44 214C44 138 104 78 200 78Z", { height: 0.85, back: 0.7 }), M.ice);
    const z = surface(top);
    add(g, inflate("M82 146C114 202 158 224 204 224C250 224 292 202 322 146C330 138 342 146 338 158C312 222 262 254 204 254C146 254 94 222 68 158C64 146 76 138 82 146Z", { height: 0.2, back: 0.4, base: (x, y) => z(x, y) + 0.02 }), M.ink);
    for (const x of [-1.02, -0.6, 0.64, 1.06]) { const y = -0.42 + 0.34 * x * x, s = Math.sign(x), d = z(x, y) + 0.06; add(g, hair([[x, y, d], [x + s * 0.12, y - 0.16, d + 0.1], [x + s * 0.34, y - 0.26, d + 0.12]], 0.085), M.ink); }
    add(g, new THREE.SphereGeometry(0.17, 64, 48), M.ink, [0.56, -0.9, z(0.56, -0.9) + 0.06]);
  },
  brow(g) {                                     // 굵은 결이 겹쳐 하나의 눈썹 모양을 이룬다
    const top = add(g, inflate("M26 262C40 196 108 140 196 124C274 112 340 130 384 186C392 202 378 214 360 212C300 202 238 208 180 226C134 240 96 262 62 290C40 302 20 288 26 262Z", { height: 0.55, back: 0.6 }), M.ice), z = surface(top);
    const mid = new THREE.CatmullRomCurve3([[-1.42, -0.5], [-0.86, 0.02], [0, 0.32], [0.9, 0.36], [1.6, 0.08]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
    for (let i = 0; i < 17; i++) for (const row of [1, 0]) {
      const t = (i + row * 0.5) / 18, c = mid.getPoint(t), q = mid.getTangent(t), a0 = Math.atan2(q.y, q.x), w = 0.25 * (1 - t * 0.72);
      const x = c.x + Math.sin(a0) * w * (row ? -0.35 : 1), y = c.y - Math.cos(a0) * w * (row ? -0.35 : 1), d = z(x, y) + 0.03;
      const a = a0 + (row ? 0.28 : 0.85) * (1 - t * 0.8), l = (row ? 0.78 : 0.7) * (1 - t * 0.4);
      add(g, hair([[x, y, d], [x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5, d + 0.1], [x + Math.cos(a) * l * 0.5 + Math.cos(a - 0.35) * l * 0.55, y + Math.sin(a) * l * 0.5 + Math.sin(a - 0.35) * l * 0.55, d + 0.04]], 0.088 * (1 - t * 0.4)), M.ink);
    }
  },
};

// 스튜디오 조명: 큰 소프트박스들이 유광 표면에 길게 비치도록 직접 구성
function studio(r) {
  const s = new THREE.Scene(); s.background = new THREE.Color("#b3a795");
  const box = (w, h, p, i, c = "#ffffff") => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); };
  box(7, 3.2, [-3, 7, 4], 9); box(1.6, 7, [-7, 1, 3], 6); box(1.2, 6, [7, 1, 2], 7, "#fff3e2"); box(9, 4, [0, -6, 2], 1.1, "#cdbca2"); box(6, 5, [0, 1, 9], 0.9); box(5, 5, [2, 3, -8], 1.8, "#f6e6cf");
  return new THREE.PMREMGenerator(r).fromScene(s, 0.02).texture;
}
const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 0.92; R.setClearColor(0, 0); document.body.append(R.domElement);
const scene = new THREE.Scene(); scene.environment = studio(R);
const key = new THREE.DirectionalLight("#fff", 1.4); key.position.set(-3, 5, 6); scene.add(key);
const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 50); cam.position.set(0, 0, 10.6);
let cur = null;
window.iconIds = Object.keys(build);
window.load = (id) => { if (cur) scene.remove(cur); const g = new THREE.Group(); build[id](g); const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()); g.children.forEach((x) => x.position.sub(c)); const k = 3.45 / Math.max(z.x, z.y); g.scale.multiplyScalar(k); cur = new THREE.Group(); cur.add(g); scene.add(cur); };
window.shot = (size, yaw, pitch) => { R.setPixelRatio(1); R.setSize(size, size); cur.rotation.set(pitch, yaw, 0); R.render(scene, cam); return R.domElement.toDataURL("image/png"); };
window.ready = true;
