// 임시 앱 아이콘(텍스트 워드마크). 공식 로고가 오면 교체.
import sharp from "sharp";
const svg = (s) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 100 100">
<rect width="100" height="100" fill="#F3F4F5"/><text x="50" y="55" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="15" letter-spacing="3" fill="#141414">DDYOU</text>
<rect x="44" y="64" width="12" height="1.2" fill="#99CDEC"/></svg>`);
for (const s of [180, 192, 512]) await sharp(svg(s)).png().toFile(`public/assets/brand/icon-${s}.png`);
console.log("icons ok");
