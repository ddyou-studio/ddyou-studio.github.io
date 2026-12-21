// UI 문구. ko가 기본. ja/en/zh는 번역 초안(원어민 검수 전).
export const LANGS = [
  { id: "ko", label: "한", name: "한국어", html: "ko" },
  { id: "ja", label: "日", name: "日本語", html: "ja" },
  { id: "en", label: "EN", name: "English", html: "en" },
  { id: "zh", label: "中", name: "简体中文", html: "zh-Hans" },
];

export const UI = {
  ko: { permSub: "속눈썹펌 메뉴", permCta: "컬 디자인 보기", permList: "속눈썹펌 메뉴 4종", pageNav: "안내 페이지",
        viewerClose: "크게 보기 닫기", viewerHint: "두 손가락으로 확대 · 아래로 밀어 닫기", zoom: "크게 보기",
        front: "정면", side: "측면", empty: "시술 이미지 준비 중", lookbook: "컬 룩북", close: "컬 룩북 닫기",
        stage: "속눈썹 컬 형태 3D 도식. 손가락으로 끌면 조금 돌려 볼 수 있습니다.", tablist: "속눈썹 펌 컬 선택", nav: "컬 선택",
        lang: "언어 선택", detail: "자세히 보기" },
  ja: { permSub: "まつ毛パーマ メニュー", permCta: "カールデザインを見る", permList: "まつ毛パーマ メニュー 4種", pageNav: "ご案内ページ",
        viewerClose: "拡大表示を閉じる", viewerHint: "2本指で拡大 ・ 下にスワイプで閉じる", zoom: "拡大して見る",
        front: "正面", side: "横顔", empty: "画像準備中", lookbook: "カール ルックブック", close: "ルックブックを閉じる",
        stage: "まつ毛カールの3D図。指でドラッグすると少し回転できます。", tablist: "まつ毛パーマのカールを選択", nav: "カールを選択",
        lang: "言語を選択", detail: "詳しく見る" },
  en: { permSub: "", permCta: "View curl designs", permList: "Four lash perm menus", pageNav: "Guide pages",
        viewerClose: "Close photo", viewerHint: "Pinch to zoom · Swipe down to close", zoom: "View larger",
        front: "Front", side: "Side", empty: "Image coming soon", lookbook: "Curl Lookbook", close: "Close lookbook",
        stage: "3D diagram of the lash curl. Drag with your finger to rotate it slightly.", tablist: "Choose a lash lift curl", nav: "Choose a curl",
        lang: "Choose language", detail: "View details" },
  zh: { permSub: "睫毛烫菜单", permCta: "查看卷翘设计", permList: "四种睫毛烫项目", pageNav: "指南页面",
        viewerClose: "关闭大图", viewerHint: "双指放大 · 下滑关闭", zoom: "查看大图",
        front: "正面", side: "侧面", empty: "图片准备中", lookbook: "卷翘图鉴", close: "关闭卷翘图鉴",
        stage: "睫毛卷翘3D示意图。用手指拖动可稍微旋转。", tablist: "选择睫毛烫卷翘类型", nav: "选择卷翘",
        lang: "选择语言", detail: "查看详情" },
};

// 이 창을 닫을 때까지 고른 언어를 기억한다(새로 열면 한국어부터)
let saved = ""; try { saved = sessionStorage.getItem("ddyou-lang") || ""; } catch { /* 저장이 막힌 환경 */ }
let current = UI[saved] ? saved : "ko";
const listeners = new Set();
export const getLang = () => current;
export const t = (key) => UI[current][key] ?? UI.ko[key];
export function setLang(id) {
  if (!UI[id] || id === current) return;
  current = id; try { sessionStorage.setItem("ddyou-lang", id); } catch { /* 저장이 막힌 환경 */ }
  document.documentElement.lang = LANGS.find((l) => l.id === id).html;
  listeners.forEach((fn) => fn(id));
}
export const onLangChange = (fn) => listeners.add(fn);
