// 얼굴 사진 한 장 위에서 카메라가 시술 부위로 옮겨 간다. 사진을 바꾸지 않고 위치와 크기만 움직인다.
// before를 주면 시술 전 사진을 밑에 깔고 mix(0~1)로 시술 후 사진이 겹쳐 온다. frame(0~1)은 얼굴 전체에서 부위로 다가간다.
// 부위에는 점과 가는 선으로 이름표를 붙인다. 이름표 내용은 tag(id)가 만든다.
import { FACE, PARTS } from "./config.js";
import { T } from "../text.js";
const WIDE = [430, 560, 1040];                  // 얼굴 전체를 보는 자리
export function camera(el, id, tag, src = FACE.src, before = "") {
  el.classList.add("cam"); el.innerHTML = `<div class="cam-in">${before ? `<img src="${before}" width="${FACE.w}" height="${FACE.h}" alt="" decoding="async">` : ""}<img src="${src}" width="${FACE.w}" height="${FACE.h}" alt="${src === FACE.src ? T(FACE.alt) : ""}" decoding="async"></div><svg class="cam-line" aria-hidden="true"><line pathLength="1"/><circle r="4"/></svg><div class="cam-tag"></div>`;
  const [img, svg, box] = el.children, [line, dot] = svg.children, lim = (v, b, size) => Math.min(0, Math.max(b - size, v)); const over = img.lastElementChild; let at = id, timer = 0, near = 1;
  function place(move) {
    const { at: goal, spot } = PARTS[at], [cx, cy, w] = goal.map((v, i) => WIDE[i] + (v - WIDE[i]) * near), bw = el.clientWidth, bh = el.clientHeight; if (!bw || !bh) return;
    const s = Math.max(bw / w, bh / (w * 1.12), bw / FACE.w, bh / FACE.h), x = lim(bw / 2 - cx * s, bw, FACE.w * s), y = lim(bh / 2 - cy * s, bh, FACE.h * s);
    img.style.transition = move ? "" : "none"; img.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(4)})`;
    clearTimeout(timer); if (!tag || !spot) return;
    const mark = () => {
      if (move || box.dataset.at !== at) { box.innerHTML = tag(at); box.dataset.at = at; }
      const px = x + spot[0] * s, py = y + spot[1] * s, tw = box.offsetWidth, th = box.offsetHeight, keep = (v, a, b) => Math.max(a, Math.min(b, v));
      const lx = keep(px + spot[2] * bw - tw / 2, 16, bw * (+getComputedStyle(el).getPropertyValue("--tag-end") || 1) - tw - 16), ly = keep(py + spot[3] * bh - th / 2, el.dataset.top ? +el.dataset.top : 16, bh - th - 52), down = ly > py;
      box.style.transform = `translate(${lx.toFixed(1)}px,${ly.toFixed(1)}px)`; dot.setAttribute("cx", px); dot.setAttribute("cy", py);
      line.setAttribute("x1", px); line.setAttribute("y1", py + (down ? 4 : -4)); line.setAttribute("x2", keep(px, lx + 18, lx + tw - 18)); line.setAttribute("y2", down ? ly : ly + th); el.classList.add("is-tagged");
    };
    if (move) { el.classList.remove("is-tagged"); timer = setTimeout(mark, 900); } else mark();
  }
  const ro = new ResizeObserver(() => place(false)); ro.observe(el); place(false);
  return { mix(v) { over.style.opacity = v.toFixed(3); }, frame(v) { if (Math.abs(v - near) < 0.0005) return; near = v; place(false); }, to(next) { if (next === at || !PARTS[next]) return; at = next; el.dataset.at = at; place(true); }, destroy() { clearTimeout(timer); ro.disconnect(); } };
}
