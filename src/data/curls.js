// 단일 데이터 소스. 명칭·설명은 작업지시서의 확정 문구를 그대로 사용한다.
// 일본어·영어·중국어(간체)는 한국어 확정 문구의 번역 초안(원어민 검수 전).
// 사진 매핑은 원본 파일명(내추럴 컬 / 둥근 컬 / 바짝 컬 + "옆")을 근거로 했다.
const img = (f) => `${import.meta.env.BASE_URL}assets/images/${f}`;
const sq = (f) => `${import.meta.env.BASE_URL}assets/images/square/${f}`;  // 컬 룩북용 정사각(눈 중심) 크롭

export const curls = [
  {
    id: "natural",
    order: 1,
    nameEn: "NATURAL CURL",
    nameKo: "내추럴 컬",
    short: "NATURAL",
    description: [
      "속눈썹을 완만한 곡선으로 자연스럽게 올려주는 컬.",
      "은은한 컬감으로 부담 없이 부드럽고 깔끔한 눈매를 연출해 줍니다.",
    ],
    images: {
      front: { src: img("natural-front.webp"), w: 1024, h: 632 },
      side: { src: img("natural-side.webp"), w: 1400, h: 960 },
    },
    imageAlt: "내추럴 컬 시술 눈매",
    curvePreset: "natural",
    square: { front: sq("natural-front.webp"), side: sq("natural-side.webp") },
    i18n: {
      ja: { name: "ナチュラルカール", description: ["まつ毛をゆるやかなカーブで自然に持ち上げるカール。", "ほどよいカール感で、さりげなく柔らかで洗練された目元に仕上げます。"], imageAlt: "ナチュラルカール施術後の目元" },
      en: { name: "", description: ["A curl that lifts lashes naturally along a gentle curve.", "Its subtle curl creates soft, clean-looking eyes without feeling overdone."], imageAlt: "Eyes after a Natural Curl treatment" },
      zh: { name: "自然卷翘", description: ["以平缓的弧度自然提升睫毛的卷翘。", "柔和的卷翘感，轻松打造温柔、干净的双眸。"], imageAlt: "自然卷翘施术后的眼部" },
    },
  },
  {
    id: "round",
    order: 2,
    nameEn: "ROUND CURL",
    nameKo: "둥근 컬",
    short: "ROUND",
    description: [
      "속눈썹을 둥글고 부드럽게 말아 올리는 컬.",
      "끝까지 예쁜 곡선을 살려 더욱 동그랗고 또렷한 눈매를 연출해 줍니다.",
    ],
    images: {
      front: { src: img("round-front.webp"), w: 1020, h: 1024 },
      side: { src: img("round-side.webp"), w: 1050, h: 1400 },
    },
    imageAlt: "둥근 컬 시술 눈매",
    curvePreset: "round",
    square: { front: sq("round-front.webp"), side: sq("round-side.webp") },
    i18n: {
      ja: { name: "ラウンドカール", description: ["まつ毛を丸く柔らかに巻き上げるカール。", "毛先まで美しいカーブを活かし、より丸くはっきりとした目元に仕上げます。"], imageAlt: "ラウンドカール施術後の目元" },
      en: { name: "", description: ["A curl that rolls lashes up in a soft, rounded shape.", "Keeping a beautiful curve all the way to the tips, it creates rounder, more defined eyes."], imageAlt: "Eyes after a Round Curl treatment" },
      zh: { name: "圆弧卷翘", description: ["将睫毛柔和地卷成圆润弧度的卷翘。", "从根部到末梢保持优美弧线，打造更圆润、更明亮有神的双眸。"], imageAlt: "圆弧卷翘施术后的眼部" },
    },
  },
  {
    id: "lift",
    order: 3,
    nameEn: "LIFT CURL",
    nameKo: "바짝 컬",
    short: "LIFT",
    description: [
      "속눈썹 뿌리부터 일자로 바짝 올려주는 컬.",
      "속눈썹 길이를 살려 더욱 길고 시원한 눈매를 연출해 줍니다.",
    ],
    images: {
      front: { src: img("lift-front.webp"), w: 1177, h: 693 },
      side: { src: img("lift-side.webp"), w: 1337, h: 1400 },
    },
    imageAlt: "바짝 컬 시술 눈매",
    curvePreset: "lift",
    square: { front: sq("lift-front.webp"), side: sq("lift-side.webp") },
    i18n: {
      ja: { name: "リフトカール", description: ["まつ毛を根元からまっすぐしっかり立ち上げるカール。", "まつ毛の長さを活かし、より長く、ぱっちりと開いた目元に仕上げます。"], imageAlt: "リフトカール施術後の目元" },
      en: { name: "", description: ["A curl that lifts lashes straight up, right from the root.", "It makes the most of lash length for longer, wide-open eyes."], imageAlt: "Eyes after a Lift Curl treatment" },
      zh: { name: "上扬卷翘", description: ["从睫毛根部笔直有力地向上提升的卷翘。", "充分展现睫毛长度，打造更修长、更有神的双眸。"], imageAlt: "上扬卷翘施术后的眼部" },
    },
  },
];

// 현재 언어의 표시용 필드. ko는 원문, 그 외는 i18n 번역(영어는 부제 없음).
export function loc(c, lang) {
  if (lang === "ko" || !c.i18n?.[lang]) return { name: c.nameKo, description: c.description, imageAlt: c.imageAlt };
  return c.i18n[lang];
}
