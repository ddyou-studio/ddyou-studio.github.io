// 눈썹 3D: 검은 펜이 머리에서 꼬리로 지나가면 결이 한 올씩 자라고 입자가 내려앉는다.
// 속눈썹 컬 3D(scene/createScene.js)와 같은 조명, 재질, 그림자를 쓰고 필요할 때만 그린다.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { gsap } from "gsap";
import { hairs, grains, HAIR_STEPS, place, smooth } from "./browShape.js";

const RING = 7, GRAINS = 19000, SWEEP = 0.64, SPAN = 0.26;      // 전환 시간 중 펜이 지나가는 구간, 한 올이 자라는 구간
const FRAME = { w: 3.2, h: 1.3, cx: 0.13, cy: 0.06 }, REST = new THREE.Vector3(1.36, 0.02, 0.1);
const patch = (m, head, begin) => { m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${head}`).replace("#include <begin_vertex>", begin); }; return m; };

function hairMesh(list) {
  const row = HAIR_STEPS + 1, per = row * RING, n = list.length * per, pos = new Float32Array(n * 3), mid = new Float32Array(n * 3), nor = new Float32Array(n * 3), at = new Float32Array(n), grow = new Float32Array(n), idx = [], t = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
  list.forEach((h, j) => h.pts.forEach((p, i) => {
    const q = h.pts[Math.max(0, i - 1)], w = h.pts[Math.min(HAIR_STEPS, i + 1)], s = i / HAIR_STEPS, R = h.r * (0.5 + 0.5 * smooth(0, 0.08, s)) * (Math.pow(1 - s, 0.7) * 0.92 + 0.08);
    t.set(w[0] - q[0], w[1] - q[1], w[2] - q[2]).normalize(); a.crossVectors(Z, t).normalize(); b.crossVectors(t, a);
    for (let k = 0; k < RING; k++) {
      const v = j * per + i * RING + k, c = Math.cos((k / RING) * Math.PI * 2), d = Math.sin((k / RING) * Math.PI * 2); at[v] = s;
      for (let e = 0; e < 3; e++) { const o = a.getComponent(e) * c + b.getComponent(e) * d; nor[v * 3 + e] = o; mid[v * 3 + e] = p[e]; pos[v * 3 + e] = p[e] + o * R; }
      if (i < HAIR_STEPS) { const m = j * per + i * RING + ((k + 1) % RING); idx.push(v, m, v + RING, m, m + RING, v + RING); }
    }
  }));
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); g.setAttribute("aMid", new THREE.BufferAttribute(mid, 3)); g.setAttribute("aS", new THREE.BufferAttribute(at, 1)); g.setAttribute("aGrow", new THREE.BufferAttribute(grow, 1).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx);
  const head = "attribute vec3 aMid; attribute float aS; attribute float aGrow;", begin = "vec3 transformed = aMid + (position - aMid) * smoothstep(0.0, 0.14, aGrow * 1.14 - aS);";
  const m = new THREE.Mesh(g, patch(new THREE.MeshPhysicalMaterial({ color: 0x17110f, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.32, sheen: 0.4, sheenColor: new THREE.Color(0x4a3a34) }), head, begin));
  m.customDepthMaterial = patch(new THREE.MeshDepthMaterial(), head, begin); m.castShadow = true; m.frustumCulled = false;
  return { mesh: m, set(vals) { vals.forEach((v, j) => grow.fill(v, j * per, (j + 1) * per)); g.attributes.aGrow.needsUpdate = true; } };
}
const ball = (g) => { g.setAttribute("normal", g.attributes.position.clone()); g.normalizeNormals(); return g; };      // 면이 적어도 둥글게 보인다
function grainMesh(list) {
  const g = ball(new THREE.IcosahedronGeometry(0.0039, 0)), grow = new THREE.InstancedBufferAttribute(new Float32Array(list.length), 1).setUsage(THREE.DynamicDrawUsage), M = new THREE.Matrix4(); g.setAttribute("aGrow", grow);
  // 나타날 때는 위에서 내려앉고, 사라질 때는 위로 흩어진다
  const head = "attribute float aGrow;", begin = "float gr = min(aGrow, 1.0), up = 1.0 - smoothstep(0.0, 0.7, aGrow); vec3 transformed = position * aGrow + vec3(up * 0.05, up * 0.13, up * 0.2) * step(0.001, gr);";
  const m = new THREE.InstancedMesh(g, patch(new THREE.MeshPhysicalMaterial({ color: 0x2a1f1b, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.4 }), head, begin), list.length);
  m.customDepthMaterial = patch(new THREE.MeshDepthMaterial(), head, begin); list.forEach((p, i) => m.setMatrixAt(i, M.makeTranslation(p.x, p.y, p.z))); m.castShadow = true; m.frustumCulled = false;
  return { mesh: m, set(vals) { grow.array.set(vals); grow.needsUpdate = true; } };
}
// 핀셋과 같은 검은 금속의 가는 펜. 끝(0,0,0)이 바늘 끝이다
function createPen() {
  const metal = new THREE.MeshPhysicalMaterial({ color: 0x1b1c1f, metalness: 0.88, roughness: 0.3, clearcoat: 0.35, clearcoatRoughness: 0.22 }), steel = new THREE.MeshPhysicalMaterial({ color: 0xaeb6bf, metalness: 1, roughness: 0.24 });
  const turn = (p, m) => { const o = new THREE.Mesh(new THREE.LatheGeometry(p.map(([y, r]) => new THREE.Vector2(r, y)), 48), m); o.castShadow = true; return o; };
  const grip = []; for (let i = 0; i <= 15; i++) { const y = 0.5 + i * 0.03; grip.push([y, 0.064], [y + 0.008, 0.0605], [y + 0.018, 0.0605], [y + 0.026, 0.064]); }
  const pen = new THREE.Group(); pen.add(turn([[0, 0.0006], [0.05, 0.0042], [0.17, 0.0062]], steel), turn([[0.15, 0.011], [0.16, 0.0145], [0.2, 0.0165], [0.34, 0.036], [0.42, 0.05], [0.47, 0.0585], [0.49, 0.064], ...grip, [1.0, 0.066], [1.4, 0.07], [3.4, 0.07], [3.42, 0.001]], metal), turn([[1.02, 0.0675], [1.022, 0.0695], [1.036, 0.0695], [1.038, 0.0675]], steel));
  const hold = new THREE.Group(); pen.rotation.z = THREE.MathUtils.degToRad(-41); pen.rotation.x = 0; hold.rotation.x = 0.34; hold.add(pen); return { group: hold, materials: [metal, steel] };
}

export function createBrowScene(box, { reducedMotion }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.toneMapping = THREE.NeutralToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.setClearColor(0x000000, 0);
  box.appendChild(renderer.domElement); renderer.domElement.setAttribute("aria-hidden", "true");
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(new RoomEnvironment(), 0.03).texture; scene.environment = env; scene.environmentIntensity = 0.75;
  const camera = new THREE.PerspectiveCamera(20, 1, 0.1, 100), key = new THREE.DirectionalLight(0xffffff, 2.1), rim = new THREE.DirectionalLight(0xffffff, 1.3);
  key.position.set(-2.2, 3.2, 5.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.bias = -0.0004; Object.assign(key.shadow.camera, { left: -2, right: 2.4, top: 1.5, bottom: -1.5, near: 1, far: 14 }); rim.position.set(3, 2.5, -3);
  scene.add(key, rim, new THREE.HemisphereLight(0xffffff, 0xd9dcdf, 0.55));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.13 })); ground.position.z = -0.24; ground.receiveShadow = true; scene.add(ground);

  const H = hairs(), G = grains(GRAINS), sets = [[H, hairMesh(H)], [G, grainMesh(G)]].map(([list, m]) => ({ list, m, now: new Float32Array(list.length), from: new Float32Array(list.length) })), pen = createPen(), rig = new THREE.Group();
  rig.add(sets[0].m.mesh, sets[1].m.mesh, pen.group); scene.add(rig);

  let raf = 0, running = true, dead = false;
  const draw = () => { raf = 0; if (running && !dead) renderer.render(scene, camera); }, wake = () => { if (!raf && running && !dead) raf = requestAnimationFrame(draw); };
  function resize() {
    const w = box.clientWidth, h = box.clientHeight, up = box.offsetTop; if (!w || !h) return;      // 펜과 그림자가 잘려 보이지 않게 화면 맨 위까지 넓혀 그린다
    renderer.setSize(w, h + up, false); renderer.domElement.style.top = `${-up}px`; renderer.domElement.style.height = `${h + up}px`; camera.aspect = w / h; camera.setViewOffset(w, h, 0, -up, w, h + up);
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2), d = Math.max(FRAME.h / 2 / t, FRAME.w / 2 / (t * camera.aspect)); camera.position.set(FRAME.cx, FRAME.cy, d); camera.lookAt(FRAME.cx, FRAME.cy, 0); camera.updateProjectionMatrix(); wake();
  }
  const ro = new ResizeObserver(resize); ro.observe(box); resize();

  // 기울기: 고를 때 한 번 천천히 기울어 결의 높낮이가 보이고, 손으로 끌면 그대로 따라온다
  const pose = { x: -0.1, y: 0.08, dx: 0, dy: 0 }, D = THREE.MathUtils.degToRad, tilt = () => { rig.rotation.set(pose.x + pose.dx, pose.y + pose.dy, 0); wake(); }; tilt();
  let show = null, run = null; const run0 = { t: 1 }, tip = REST.clone(), start = REST.clone();
  const path = (t) => { const u = Math.min(1, t / SWEEP), p = place(u, 0.5 + 0.34 * Math.sin(t * 58)); return new THREE.Vector3(p.x, p.y, 0.075 + 0.02 * Math.cos(t * 58)); };
  function step(kind, t) {
    for (const s of sets) { s.list.forEach((e, i) => { const q = smooth(0, 1, (t - e.u * SWEEP - e.d * 0.06) / SPAN); s.now[i] = s.from[i] + (e[kind] - s.from[i]) * q; }); s.m.set(s.now); }
    const on = smooth(0, 0.1, t) * (1 - smooth(SWEEP, SWEEP + 0.16, t)); tip.lerpVectors(t < 0.3 ? start : REST, path(t), on); tip.z += Math.sin(on * Math.PI) * 0.12; pen.group.position.copy(tip); wake();
  }
  function to(kind, { enter = false } = {}) {
    run?.kill(); show?.kill(); for (const s of sets) s.from.set(s.now); start.copy(enter ? new THREE.Vector3(2.7, 1.5, 0.3) : tip);
    if (reducedMotion) { step(kind, 1.5); return; }
    run0.t = 0; run = gsap.to(run0, { t: 1, duration: enter ? 2.3 : 1.9, delay: enter ? 0.15 : 0, ease: "none", onUpdate: () => step(kind, run0.t) }); step(kind, 0);
    gsap.killTweensOf(pose); show = gsap.timeline({ delay: enter ? 1.5 : 1.1, onUpdate: tilt }).to(pose, { dy: D(10), dx: D(-7), duration: 0.9, ease: "sine.inOut" }).to(pose, { dy: D(-6), dx: D(4), duration: 1.1, ease: "sine.inOut" }).to(pose, { dy: 0, dx: 0, duration: 0.95, ease: "power2.out" });
  }
  return {
    to, canvas: renderer.domElement,
    drag(x, y) { show?.kill(); gsap.killTweensOf(pose); const c = (v) => Math.max(-1, Math.min(1, v)); pose.dy = c(x) * D(16); pose.dx = c(y) * D(16); tilt(); },
    release() { gsap.to(pose, { dx: 0, dy: 0, duration: reducedMotion ? 0 : 1.1, ease: "elastic.out(1, 0.55)", onUpdate: tilt }); },
    running(v) { running = v; if (v) wake(); },
    dispose() {
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); run?.kill(); show?.kill(); gsap.killTweensOf(pose);
      scene.traverse((o) => { o.geometry?.dispose(); o.customDepthMaterial?.dispose(); if (o.isInstancedMesh) o.dispose(); o.material?.dispose(); }); env.dispose(); pm.dispose(); key.shadow.map?.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    },
  };
}
