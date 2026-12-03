// 단일 WebGL 렌더러 + 필요할 때만 렌더링. 핀셋과 속눈썹은 같은 rig 그룹 안에 있어 항상 함께 움직인다.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { gsap } from "gsap";
import { createTweezers } from "./createTweezers.js";
import { createLash } from "./createLash.js";
import { headingArray, SAMPLES } from "./curvePresets.js";

const GRIP_INDEX = 2;               // 핀셋 팁이 집는 속눈썹 샘플 (뿌리 바로 위)
const BODY_ANGLE = 30;              // 핀셋 몸체의 화면상 기울기(도) — 우측 상단에서 중앙으로
const TWEEZER_Z = 0.09;             // 핀셋을 속눈썹보다 카메라 쪽에 둬서 항상 핀셋이 앞 레이어로 보이게 함
// 컬별 rig 미세 조정(카메라·스케일은 동일, 회전만 아주 조금)
const POSE = {
  natural: { rx: -0.06, ry: 0.10 },
  round:   { rx: -0.03, ry: 0.16 },
  lift:    { rx: -0.08, ry: 0.06 },
};
// 모든 컬을 같은 카메라로 담기 위한 공통 프레이밍 영역(월드 좌표)
const FRAME = { cx: -0.05, cy: 0.12, w: 3.25, h: 2.15 };

export function createScene(container, { initialPreset, reducedMotion }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);
  renderer.domElement.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.75;

  const camera = new THREE.PerspectiveCamera(20, 1, 0.1, 100);

  // 조명: 부드러운 Key / Fill / Rim
  const key = new THREE.DirectionalLight(0xffffff, 2.1);
  key.position.set(-2.2, 3.2, 5.5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 7;
  key.shadow.blurSamples = 16;
  key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 14 });
  const fill = new THREE.HemisphereLight(0xffffff, 0xd9dcdf, 0.55);
  const rim = new THREE.DirectionalLight(0xffffff, 1.3);
  rim.position.set(3, 2.5, -3);
  scene.add(key, fill, rim);

  // 배경면(그림자만 받는 투명 평면) — CSS 배경색이 그대로 보인다
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.11 }));
  ground.position.z = -0.55;
  ground.receiveShadow = true;
  scene.add(ground);

  // rig: 속눈썹 + 핀셋 (공통 anchor)
  const rig = new THREE.Group();
  const lash = createLash(initialPreset);
  const tweezers = createTweezers();
  tweezers.rotation.order = "ZYX";           // 긴 축으로 먼저 굴린 뒤(두 암이 보이도록) 화면상 기울기 적용
  tweezers.rotation.x = -0.42;
  tweezers.rotation.z = THREE.MathUtils.degToRad(BODY_ANGLE);
  rig.add(lash.mesh, tweezers);
  scene.add(rig);
  // 컬 묶음이 화면 중앙에 오도록 rig를 오프셋
  const home = new THREE.Vector3(0.4, -0.6, 0);
  rig.position.copy(home);

  function attachTweezers() {
    const p = lash.pointAt(GRIP_INDEX);
    tweezers.position.set(p[0], p[1], TWEEZER_Z);
  }
  attachTweezers();

  // 렌더 온디맨드
  let raf = 0, running = true;
  function render() { raf = 0; if (running) renderer.render(scene, camera); }
  function requestRender() { if (!raf && running) raf = requestAnimationFrame(render); }

  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // 영역 전체가 보이도록 거리 계산 (가로/세로 중 빡빡한 쪽 기준)
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const distH = FRAME.h / 2 / Math.tan(vFov / 2);
    const distW = FRAME.w / 2 / (Math.tan(vFov / 2) * camera.aspect);
    const d = Math.max(distH, distW);
    camera.position.set(FRAME.cx, FRAME.cy, d);
    camera.lookAt(FRAME.cx, FRAME.cy, 0);
    camera.updateProjectionMatrix();
    requestRender();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  // ---- 모션 ----
  const pose = { rx: POSE[initialPreset].rx, ry: POSE[initialPreset].ry, dx: 0, dy: 0, drx: 0, dry: 0 };
  function applyPose() {
    rig.rotation.set(pose.rx + pose.drx, pose.ry + pose.dry, 0);
    rig.position.set(home.x + pose.dx, home.y + pose.dy, 0);
    requestRender();
  }
  applyPose();

  // 쇼케이스: 컬을 고르면 rig가 좌우로 한 번 천천히 기울었다 돌아오며 금속 핀셋의 하이라이트가 흘러가 보이게 한다
  // (손으로 끌 때와 같은 drx/dry 채널을 사용하므로, 사용자가 잡으면 즉시 멈추고 손 조작이 우선)
  let showTl = null;
  const D = THREE.MathUtils.degToRad;
  function showcase(delay = 0) {
    showTl?.kill();
    if (reducedMotion) return;
    gsap.killTweensOf(pose, "drx,dry");   // 놓은 직후 복귀 중이던 트윈과 겹치지 않게
    showTl = gsap.timeline({ delay, onUpdate: applyPose });
    showTl.to(pose, { dry: D(11), drx: D(-4), duration: 0.85, ease: "sine.inOut" })
      .to(pose, { dry: D(-7), drx: D(3.5), duration: 1.05, ease: "sine.inOut" })
      .to(pose, { dry: 0, drx: 0, duration: 0.95, ease: "power2.out" });
  }

  let morphTl = null;
  const morphState = { t: 0 };
  function morphTo(preset, { duration = 0.78 } = {}) {
    morphTl?.kill();
    const from = Float32Array.from(lash.headings);       // 현재 화면에 보이는 형태에서 출발 → 중간 재지정에도 튀지 않음
    const to = headingArray(preset);
    const target = POSE[preset];
    const apply = (t) => {
      for (let i = 0; i < SAMPLES; i++) lash.headings[i] = from[i] + (to[i] - from[i]) * t;
      lash.update(); attachTweezers(); requestRender();
    };
    if (reducedMotion || duration === 0) {
      apply(1); Object.assign(pose, { rx: target.rx, ry: target.ry, dx: 0, dy: 0 }); applyPose();
      return Promise.resolve();
    }
    morphState.t = 0;
    morphTl = gsap.timeline();
    // 1) rig가 대각선(핀셋 몸체 방향)으로 살짝 물러나며 각도를 바꿈
    morphTl.to(pose, { dx: 0.07, dy: 0.05, duration: duration * 0.4, ease: "power2.out", onUpdate: applyPose }, 0);
    morphTl.to(pose, { rx: target.rx, ry: target.ry, duration, ease: "power2.inOut", onUpdate: applyPose }, 0);
    // 2) 속눈썹 morph
    morphTl.to(morphState, { t: 1, duration: duration * 0.85, ease: "power2.inOut", onUpdate: () => apply(morphState.t) }, duration * 0.1);
    // 3) 제자리로 돌아와 정지
    morphTl.to(pose, { dx: 0, dy: 0, duration: duration * 0.55, ease: "power3.out", onUpdate: applyPose }, duration * 0.45);
    // 4) 형태가 거의 잡힌 시점부터 빛을 따라 한 번 자연스럽게 기울기
    showcase(duration * 0.55);
    return morphTl.then ? morphTl.then() : Promise.resolve();
  }

  function intro() {
    if (reducedMotion) { applyPose(); return; }
    // 우측 상단에서 대각선으로 등장, 자연스럽게 감속
    pose.dx = 2.4; pose.dy = 1.5;
    applyPose();
    gsap.to(pose, { dx: 0, dy: 0, duration: 0.82, delay: 0.18, ease: "expo.out", onUpdate: applyPose });
    showcase(0.75);
  }

  // 3D 관찰 드래그(±12°), 놓으면 기본 각도로 복귀
  function setDrag(nx, ny) {
    showTl?.kill(); showTl = null;
    gsap.killTweensOf(pose, "drx,dry");
    pose.dry = THREE.MathUtils.clamp(nx, -1, 1) * THREE.MathUtils.degToRad(12);
    pose.drx = THREE.MathUtils.clamp(ny, -1, 1) * THREE.MathUtils.degToRad(10);
    applyPose();
  }
  function releaseDrag() {
    gsap.to(pose, { drx: 0, dry: 0, duration: reducedMotion ? 0 : 1.1, ease: "elastic.out(1, 0.55)", onUpdate: applyPose });  // 놓으면 탄성 있게 복귀
  }

  function setRunning(v) { running = v; if (v) requestRender(); }

  function dispose() {
    ro.disconnect(); morphTl?.kill(); showTl?.kill(); gsap.killTweensOf(pose);
    lash.dispose(); tweezers.userData.dispose();
    tweezers.userData.materials.forEach((m) => m.dispose());
    ground.geometry.dispose(); ground.material.dispose();
    envTex.dispose(); pmrem.dispose(); renderer.dispose();
    renderer.domElement.remove();
  }

  return { renderer, morphTo, intro, showcase, setDrag, releaseDrag, setRunning, requestRender, dispose, _debug: { lash, tweezers, rig, camera } };
}

export function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch { return false; }
}
