// 사이트 전체의 설정과 확정 문구. 주소, 속도, 장면 구간, 얼굴 사진의 초점은 여기서만 바꾼다.
import { asset } from "../../asset.js";
import { T } from "../text.js";
const user = globalThis.DDYOU_CONFIG || {};                                   // index.html 맨 위에서 덮어쓸 수 있는 값
export const CONFIG = {
  bookUrl: user.bookUrl ?? "",                                                // 비우면 예약 버튼이 모두 사라진다
  film: user.film || asset("assets/film/light.mp4"), poster: asset("assets/film/poster.jpg"),
  lerp: user.lerp || 0.09,
  consult: user.consult === true,                                             // 매장 상담 모드: index.html의 DDYOU_CONFIG에서 consult: true일 때만 열린다(2026-12-22 공개)
};
export const FACE = { src: asset("assets/film/face.webp"), before: asset("assets/film/face-before.webp"), blur: asset("assets/film/face-soft.webp"), w: 1121, h: 1403, alt: "정면을 바라보는 여성 모델의 얼굴" };
// 첫 화면, 메뉴, 시술 화면이 같은 번호와 이름을 쓴다. at: 얼굴 사진에서 카메라가 잡는 중심 x, y와 폭   spot: 점 위치 x, y와 이름표까지의 거리(화면 비율)   change: 모델의 전후 사진에서 달라지는 부위   cam: 첫 장면에서 다가가는 중심 x, y와 폭   dot: 첫 장면 얼굴 위의 점 x, y와 이름표까지의 거리 dx, dy(px)   tag: 점 옆 영문 이름표(디자인 고정, 번역하지 않음)
export const PARTS = {
  lip: { no: "02", en: "Lip PMU", ko: "립", label: "COLOR &amp; TEXTURE", sub: "Blush Lips — Sheer botanical tint revealing soft, healthy radiance.", at: [345, 785, 500], spot: [398, 762, 0.17, -0.2], cam: [345, 785, 350], dot: [412, 765, 76, 58], tag: "Elegant Lip Line", warm: true, change: true },
  lash: { no: "03", en: "Lash Perm", ko: "속눈썹펌", at: [190, 520, 400], spot: [140, 512, 0.14, 0.22], cam: [185, 515, 330], dot: [113, 509, 14, 132], tag: "Lash Lift" },
  eyeliner: { no: "04", en: "Eyeliner", ko: "아이라인", at: [378, 455, 400], spot: [424, 440, 0.06, 0.2], cam: [372, 450, 320], dot: [424, 440, 70, -64], tag: "Soft Eye Definition", change: true },
  scalp: { no: "05", en: "Scalp", ko: "두피", label: "BALANCE &amp; CONTOUR", sub: "Refined Hairline — Seamless density for a naturally balanced silhouette.", at: [330, 190, 760], spot: [330, 168, 0.14, -0.16], cam: [330, 200, 560] },
  point: { no: "06", en: "Point Dot", ko: "포인트 도트", at: [430, 560, 900], cam: [400, 560, 820] },
  brow: { no: "07", en: "Eyebrow PMU", ko: "눈썹", label: "SIGNATURE TREATMENT", sub: "Natural Brows — <span class='nb'>One-by-one</span> hair stroke design tailored to your bone structure.", at: [330, 395, 560], spot: [372, 352, -0.04, -0.24], cam: [320, 400, 420], dot: [98, 452, 56, -84], tag: "Balanced Brow", change: true },
};
export const ORDER = Object.keys(PARTS);
export const NOTE = { get real() { return T("시술 결과는 개인에 따라 다릅니다."); } };
export const en = (c) => PARTS[c.id]?.en || c.name, ko = (id) => T(PARTS[id].ko);
export const book = (text, cls = "btn") => (CONFIG.bookUrl ? `<a class="${cls}" href="${CONFIG.bookUrl}" target="_blank" rel="noopener" data-cur="BOOK" lang="en">${text}</a>` : "");
