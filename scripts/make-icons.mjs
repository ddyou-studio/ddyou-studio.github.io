// 임시 앱 아이콘·파비콘(세리프 워드마크, 블랙). 공식 로고 파일이 오면 교체.
// 화면 로고(Noto Serif KR)와 비슷한 세리프로 렌더링한다(시스템 세리프 사용).
import sharp from "sharp";
const SERIF = "Georgia, 'Times New Roman', serif";
// 앱 아이콘: 연회색 바탕 + DDYOU
const app = (s) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 100 100">
<rect width="100" height="100" fill="#F3F4F5"/>
<text x="51.5" y="55.5" text-anchor="middle" font-family="${SERIF}" font-size="16" letter-spacing="3.2" fill="#141414">DDYOU</text></svg>`);
// 파비콘: 작은 크기에서도 읽히도록 블랙 바탕 + 세리프 D
const fav = (s) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 64 64">
<rect width="64" height="64" rx="14" fill="#141414"/>
<text x="32" y="46" text-anchor="middle" font-family="${SERIF}" font-size="42" fill="#FFFFFF">D</text></svg>`);
for (const s of [180, 192, 512]) await sharp(app(s)).png().toFile(`public/assets/brand/icon-${s}.png`);
await sharp(fav(64)).png().toFile("public/assets/brand/favicon-64.png");
await sharp(fav(32)).png().toFile("public/favicon.ico");   // PNG 데이터(대부분 브라우저가 /favicon.ico로 인식)
console.log("icons ok");
