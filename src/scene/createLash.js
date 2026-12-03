// 가변 반경 튜브로 만든 한 가닥 속눈썹. 중심선은 curvePresets의 heading 배열에서 계산한다.
// 세 컬이 같은 샘플 수를 쓰므로 heading 배열 보간만으로 자연스럽게 morph된다.
import * as THREE from "three";
import { SAMPLES, centerline, radiusAt, headingArray } from "./curvePresets.js";

const RING = 12;

export function createLash(initialPreset) {
  const headings = headingArray(initialPreset);
  const vertCount = SAMPLES * RING + 2;
  const positions = new Float32Array(vertCount * 3);
  const idx = [];
  for (let i = 0; i < SAMPLES - 1; i++) for (let k = 0; k < RING; k++) {
    const a = i * RING + k, b = i * RING + ((k + 1) % RING), c = a + RING, d = b + RING;
    idx.push(a, b, c, b, d, c);
  }
  const rootC = SAMPLES * RING, tipC = rootC + 1;
  for (let k = 0; k < RING; k++) idx.push(rootC, (k + 1) % RING, k);
  const last = (SAMPLES - 1) * RING;
  for (let k = 0; k < RING; k++) idx.push(tipC, last + k, last + ((k + 1) % RING));

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setIndex(idx);

  const material = new THREE.MeshPhysicalMaterial({
    color: 0x0c0c0d, roughness: 0.38, metalness: 0.0,
    clearcoat: 0.7, clearcoatRoughness: 0.3, sheen: 0.4, sheenColor: new THREE.Color(0x3a3f45),
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.name = "lash";

  let pts = [];
  function update() {
    pts = centerline(headings);
    let o = 0;
    for (let i = 0; i < SAMPLES; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(SAMPLES - 1, i + 1)];
      let tx = b[0] - a[0], ty = b[1] - a[1];
      const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const nx = -ty, ny = tx;
      const r = radiusAt(i / (SAMPLES - 1));
      for (let k = 0; k < RING; k++) {
        const t = (k / RING) * Math.PI * 2;
        const c = Math.cos(t) * r, s = Math.sin(t) * r;
        positions[o++] = pts[i][0] + nx * c;
        positions[o++] = pts[i][1] + ny * c;
        positions[o++] = s;
      }
    }
    positions.set([pts[0][0], pts[0][1], 0, pts[SAMPLES - 1][0], pts[SAMPLES - 1][1], 0], o);
    geometry.attributes.position.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
  }
  update();

  return {
    mesh,
    headings,
    update,
    pointAt: (i) => pts[i],
    dispose() { geometry.dispose(); material.dispose(); },
  };
}
