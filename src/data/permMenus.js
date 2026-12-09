// 속눈썹펌 메뉴 4종 — 화면의 메뉴 페이지는 모두 이 파일에서 생성된다(단일 소스).
// nameKo·description: 사용자 제공 원문. 문장 그대로 유지(화면 줄바꿈만 허용). 수정 시 이 파일만 바꾸면 된다.
// nameEn: 에디토리얼 보조 라벨(디자인 제안, 공식 영문 시술명 아님 — 확정 시 교체).
// i18n(ja/en/zh): 번역 초안 — 원어민 검수 전. en.name이 비어 있으면 영문 라벨을 메뉴명으로 사용.
// 컬 데이터(curls.js)와는 의도적으로 분리 — 펌과 컬 사이의 매핑은 만들지 않는다(조합은 시술자 상담으로 안내).

export const permMenus = [
  {
    id: "basic", order: 1,
    nameKo: "기본펌", nameEn: "BASIC PERM",
    description: [
      "속눈썹 본연의 길이와 결을 살려 깔끔하고 선명한 컬을 완성. 눈매와 속눈썹에 맞춘 디자인으로 자연스럽고 아름다운 눈매를 연출.",
    ],
    i18n: {
      ja: { name: "ベーシックパーマ", description: ["まつ毛本来の長さと流れを活かし、すっきりと鮮明なカールに仕上げます。目元とまつ毛に合わせたデザインで、自然で美しい目元を演出します。"] },
      en: { name: "", description: ["Brings out the natural length and texture of your lashes for a clean, defined curl. Designed around your eyes and lashes for a natural, beautiful look."] },
      zh: { name: "基础烫", description: ["保留睫毛原本的长度与纹理，打造干净清晰的卷翘。根据眼型与睫毛量身设计，呈现自然美丽的双眸。"] },
    },
  },
  {
    id: "mascara", order: 2,
    nameKo: "마스카라펌", nameEn: "MASCARA PERM",
    description: [
      "속눈썹에 선명한 블랙 컬러를 더해 마스카라를 한 듯 또렷하고 깊이 있는 눈매를 연출.",
      "평소 속눈썹 색이 연하거나 메이크업 없이도 또렷한 눈매를 원하시는 분께 추천.",
    ],
    i18n: {
      ja: { name: "マスカラパーマ", description: ["まつ毛に鮮やかなブラックカラーをプラスし、マスカラをつけたようにくっきりと深みのある目元を演出します。", "普段まつ毛の色が薄い方や、メイクをしなくてもはっきりとした目元をご希望の方におすすめです。"] },
      en: { name: "", description: ["Adds a rich black color to your lashes for a defined, deep look, as if you were wearing mascara.", "Recommended if your lashes are naturally light or you want defined eyes without makeup."] },
      zh: { name: "睫毛膏烫", description: ["为睫毛添加鲜明的黑色，打造如同刷过睫毛膏般清晰而深邃的眼部。", "推荐给睫毛颜色偏浅，或希望素颜也能拥有清晰眼神的顾客。"] },
    },
  },
  {
    id: "keratin", order: 3,
    nameKo: "케라틴펌", nameEn: "KERATIN PERM",
    description: [
      "케라틴 영양과 수분 케어를 함께 진행하여 속눈썹에 촉촉함과 윤기를 더해줌. 건조하고 푸석한 속눈썹을 부드럽고 탄력 있게 관리.",
    ],
    i18n: {
      ja: { name: "ケラチンパーマ", description: ["ケラチンの栄養と保湿ケアを同時に行い、まつ毛にうるおいとツヤをプラスします。乾燥してパサついたまつ毛を、やわらかくハリのある状態にケアします。"] },
      en: { name: "", description: ["Combines keratin nourishment with moisture care to add hydration and shine to your lashes. Dry, brittle lashes are cared for to feel soft and resilient."] },
      zh: { name: "角蛋白烫", description: ["同时进行角蛋白营养与保湿护理，为睫毛增添滋润与光泽。将干燥毛糙的睫毛护理得柔软而有弹性。"] },
    },
  },
  {
    id: "mix", order: 4,
    nameKo: "마스카라+케라틴 믹스펌", nameEn: "MASCARA + KERATIN MIX",
    // 긴 메뉴명의 의미 단위 줄바꿈 위치(표시용). 원문 명칭은 nameKo 그대로.
    nameKoLines: ["마스카라+케라틴", "믹스펌"],
    description: [
      "블랙틴팅의 선명한 컬러감과 케라틴 영양 케어를 동시에 더한 프리미엄 펌입니다. 속눈썹 한 올 한 올 깊고 진한 색감을 입히고, 영양과 수분을 더해 윤기 있고 탄력 있는 속눈썹으로 관리합니다. 또렷한 눈매와 건강한 속눈썹을 함께 완성해 드립니다.",
    ],
    i18n: {
      ja: { name: "マスカラ+ケラチン ミックスパーマ", nameLines: ["マスカラ+ケラチン", "ミックスパーマ"], description: ["ブラックティンティングの鮮やかな発色とケラチンの栄養ケアを同時にプラスしたプレミアムパーマです。まつ毛一本一本に深く濃い色をのせ、栄養とうるおいを与えてツヤとハリのあるまつ毛にケアします。くっきりとした目元と健康的なまつ毛を同時に叶えます。"] },
      en: { name: "", description: ["A premium perm that combines the vivid color of black tinting with keratin nourishing care. Each lash is given a deep, rich color, then nourished and hydrated for glossy, resilient lashes. Defined eyes and healthy lashes, completed together."] },
      zh: { name: "睫毛膏+角蛋白混合烫", nameLines: ["睫毛膏+角蛋白", "混合烫"], description: ["同时结合黑色染睫的鲜明色泽与角蛋白营养护理的高级烫。为每一根睫毛染上深邃浓郁的色彩，并补充营养与水分，护理出有光泽、有弹性的睫毛。同时打造清晰的眼神与健康的睫毛。"] },
    },
  },
];

// 현재 언어의 표시용 텍스트. ko는 원문 그대로.
export function locPerm(m, lang) {
  if (lang === "ko") return { name: m.nameKo, nameLines: m.nameKoLines || [m.nameKo], description: m.description };
  const L = m.i18n?.[lang];
  if (!L) return { name: m.nameKo, nameLines: m.nameKoLines || [m.nameKo], description: m.description };
  return { name: L.name, nameLines: L.nameLines || (L.name ? [L.name] : []), description: L.description };
}
