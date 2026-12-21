# DDYOU — LASH PERM MENU + CURL DESIGN (iPad 세로형 상담 안내판)

매장 상담 중 iPad로 보는 두 화면짜리 인터랙티브 안내판입니다.

- **01. LASH PERM MENU** (첫 화면): 4가지 속눈썹펌 메뉴(기본펌 / 마스카라펌 / 케라틴펌 / 마스카라+케라틴 믹스펌)와 설명 원문
- **02. CURL DESIGN**: 3가지 컬(NATURAL / ROUND / LIFT)을 3D 핀셋·사진으로 비교

두 화면은 서로 다른 선택 기준입니다. 펌과 컬을 자동으로 연결하지 않으며, 실제 조합은 시술자가 상담으로 안내합니다.
HTML + CSS + ES Modules + Three.js(0.187) + GSAP(3.15) + Vite(8). 외부 CDN 없이 모든 런타임·폰트를 번들합니다.

## 실행

```powershell
npm ci            # package-lock.json 기준 재현 설치 (처음이면 npm install)
npm run dev       # 개발 서버  http://localhost:5180
npm run build     # 배포용 정적 파일 → dist/
npm run preview   # dist 미리보기 http://localhost:4180
npm run images    # (사진 교체 시) 원본 → public/assets/images WebP 복사본 재생성
```

## iPad에서 보기

- **같은 와이파이에서 테스트:** PC에서 `npm run preview` 실행 후 iPad Safari에서 `http://<PC의 IP>:4180` 접속
  (PC의 IP는 `ipconfig`의 IPv4 주소). 이 방식은 HTTP라서 **오프라인 캐시(서비스워커)는 동작하지 않습니다.**
- **매장 운영(오프라인 포함):** `dist/` 폴더를 HTTPS 정적 호스팅(예: Netlify, Vercel, GitHub Pages 등)에 올린 뒤
  iPad Safari로 한 번 접속 → 공유 버튼 → **홈 화면에 추가**. 첫 접속에서 모든 파일이 캐시되면 이후 인터넷이 끊겨도 열립니다.
  (아직 배포한 주소는 없습니다.)
- `index.html`만 iPad로 보내 `file://`로 여는 방식은 모듈·캐시 보안 제한 때문에 지원하지 않습니다.
- 자동 잠금 방지는 웹페이지가 바꿀 수 없습니다. iPad **설정 → 디스플레이 및 밝기 → 자동 잠금 → 안 함**,
  화면 고정이 필요하면 **설정 → 손쉬운 사용 → 사용법 유도**를 사용하세요.

## 사진 교체

1. `속눈썹 안내판/` 폴더의 원본을 같은 이름으로 바꾸거나, `scripts/prepare-images.mjs`의 `MAP`을 수정
2. `npm run images` → 출력된 width/height를 `src/data/curls.js`의 `images.front / images.side`에 반영
3. 사진이 없으면 `images.front: null`로 두면 해당 칸에 "시술 이미지 준비 중"이 표시됩니다.

## 컬러·로고 변경

- 색: `src/styles/tokens.css` (`--color-accent`가 DDYOU 블루. 현재 디자인 시스템 blue400 `#99CDEC`)
- 로고: 현재 텍스트 워드마크(임시). 공식 파일이 오면 `public/assets/brand/logo.svg`에 넣고 `index.html`의 `.logo`를 `<img>`로 교체
- 앱 아이콘: `public/assets/brand/icon-*.png` (임시, `scripts/make-icons.mjs`로 생성)

## 구조

```
src/data/permMenus.js             펌 메뉴 4종 원문 (메뉴 화면의 단일 데이터 소스)
src/views/permMenuView.js         메뉴 화면 렌더링 + 첫 진입 reveal
src/interaction/pageController.js 상위 페이지 상태(01/02), 화면 전환, 뒤로 가기
src/styles/perm-menu.css          메뉴 화면 레이아웃(에디토리얼 인덱스)
src/data/curls.js                 컬 문구·사진 (단일 데이터 소스)
src/scene/curvePresets.js         3가지 곡선 데이터 (3D·탭 아이콘·대체 SVG 공용)
src/scene/createLash.js           가변 반경 튜브 속눈썹 (같은 샘플 수 → morph)
src/scene/createTweezers.js       프로시저럴 블랙 핀셋 (레퍼런스 기반 시각 구현, 실물 스캔 아님)
src/scene/createScene.js          렌더러 1개, 조명, 카메라, 등장·전환 모션, 드래그 관찰
src/brow/browShape.js             눈썹 3종(자연·쉐도우·콤보) 결·입자 데이터 (3D·탭 아이콘·대체 SVG 공용)
src/brow/createBrowScene.js       눈썹 3D: 펜이 지나가면 결이 자라고 입자가 내려앉음
src/app/views/brow.js             눈썹 디자인 화면 #/treatments/brow/design (보여 줄 사례는 SHOW에서 지정)
src/interaction/curlController.js 선택 상태 → 탭·텍스트·사진·3D 동기화
src/interaction/gestures.js       정보/사진 영역 스와이프, 3D 영역 드래그
src/fallback/renderCurlSilhouette.js  SVG 실루엣 (WebGL 실패 시, 하단 아이콘)
vite.config.js                    빌드 + 서비스워커(sw.js) 자동 생성
```

## 디버그

- `?fallback` — WebGL 대신 SVG 대체 화면 강제 (예: `http://localhost:4180/?fallback`)
- 콘솔 `window.__ddyou.controller.select('round')`, `window.__ddyou.pages.show('curl')`

## 업데이트 (2026-12-03)
- 핀셋 레이어: 핀셋을 속눈썹보다 카메라 쪽(Z +0.09)에 배치해 앞쪽 암이 항상 속눈썹 위에 보이도록 수정 (`src/scene/createScene.js`의 `TWEEZER_Z`).
- 한눈에 보기: 상단 "The Art of Curl." 클릭 시 3가지 컬(명칭·설명·곡선·정면/측면 사진)을 한 페이지에 정리한 화면이 열림. 항목을 누르면 해당 컬로 이동, ✕ 또는 Esc로 닫힘 (`src/overview.js`, `src/styles/overview.css`).
- 로고 워드마크 폰트: Noto Serif KR 500 (`@fontsource/noto-serif-kr`, 라틴 서브셋만 로컬 포함).

## 업데이트 2 (2026-12-03)
- 포인트 컬러: 로고·번호·선택 표시·버튼 테두리에 디자인 시스템 blue600(#608FAD), 배경 상·하단의 은은한 그라데이션에 blue400(#99CDEC)을 사용 (`src/styles/tokens.css`). 로고 크기 30–40px로 확대.
- 다국어: 로고 줄 오른쪽 `한 · 日 · EN · 中` 전환. 기본은 한국어이며 새로 열 때마다 한국어로 시작. 문구는 `src/i18n.js`(UI)와 `src/data/curls.js`의 `i18n`(컬 명칭·설명).
  **일본어·영어·중국어(간체)는 번역 초안이므로 원어민 검수가 필요합니다.** 영어는 영문 명칭과 부제가 겹쳐서 부제를 숨김.
- "한눈에 보기" → "컬 룩북"(日: カール ルックブック / EN: Curl Lookbook / 中: 卷翘图鉴).
- 룩북 사진: 눈을 중심으로 자른 정사각 크롭본 `public/assets/images/square/*.webp` (640×640, `npm run images:square`로 재생성. 크롭 위치는 `scripts/make-squares.mjs`의 표에서 조정). 메인 화면 사진은 기존처럼 크롭 없음.

## 업데이트 3 (2026-12-03)
- 배경: 그라데이션 제거, 원래 단색(#F3F4F5)으로 복귀.
- 로고: 로고 전용 비비드 블루 `--color-logo: #259EE4` (blue400과 같은 색상에서 채도·명도 조정). 다른 포인트(번호, 선택 표시)는 blue600 유지.
- 타이틀: `THE ART OF CURL.` 대문자, Inter 600, 넓은 자간, 양옆 가는 선.
- 인터랙션
  - 언어 스위치: 선택 배경이 미끄러지는 세그먼트 컨트롤. 메인과 컬 룩북 양쪽에 있고 서로 동기화. 언어 변경 시 글자가 흐려졌다 선명해지는 전환.
  - 컬 전환: 텍스트가 줄 단위로 흐림이 걷히며 등장, 사진이 뒤따라 등장. 하단 선택 막대는 늘어났다 줄어드는 탄성 모션, 아이콘은 살짝 튀어오름.
  - 스와이프: 정보·사진 영역이 손가락을 따라 움직이고, 처음/마지막 컬에서는 고무줄처럼 저항. 거리 또는 빠르기로 넘김 판단.
  - 사진 크게 보기(`src/viewer.js`): 사진을 탭하면 썸네일에서 확대되어 열림. 정면/측면 전환(버튼·좌우 스와이프), 핀치 확대(최대 4배), 더블탭 확대/복귀, 확대 중 드래그 이동, 아래로 밀어 닫기, ✕/Esc. 룩북 사진에서도 열림.
  - 컬 룩북: 제목 버튼 위치에서 원형으로 퍼지며 열리고 같은 자리로 모이며 닫힘.
  - 3D: 끌었다 놓으면 탄성 있게 원위치.
  - 모든 버튼에 누름 피드백. 움직임 줄이기 설정 시 애니메이션 생략.

## 업데이트 4 (2026-12-03)
- 사진 크게 보기 표시 아이콘 축소(메인 28→20px, 룩북 24→18px, 더 투명하게).
- 배경: 상단 blue400 그라데이션 복원(하단 그라데이션은 없음). 로고 색은 블랙(#141414).
- 언어 전환: 미끄러지는 선택 배경·흐림 전환을 제거하고 단순 버튼으로 복귀(메인 헤더에만). 선택 색은 블랙 배경/흰 글자, 테두리는 옅은 회색.
- 타이틀: 양옆 선과 마침표 제거(`THE ART OF CURL`). "컬 룩북" 버튼 글자 굵기 700.

## 업데이트 5 (2026-12-03)
- 컬 룩북: 사진 확대 아이콘·사진 탭 확대 제거(카드 어디를 눌러도 해당 컬로 이동). 내추럴 측면 사진은 룩북 크롭본에서만 좌우반전(`scripts/make-squares.mjs`의 flip). 메인 화면 사진은 원본 방향 그대로.
- 3D 쇼케이스: 첫 진입과 컬 선택 때마다 rig가 좌우로 한 번 천천히 기울었다 돌아오며(약 +11° → −7° → 0°, 2.9초) 핀셋의 빛 반사가 흐르듯 보임. 손으로 잡으면 즉시 멈추고 손 조작 우선. 움직임 줄이기 설정 시 생략.

## 배포 (GitHub Pages)
- 주소: https://ddyou-studio.github.io/
- 저장소: https://github.com/ddyou-studio/ddyou-studio.github.io (조직 ddyou-studio, 공개)
- `main`에 push하면 `.github/workflows/pages.yml`이 자동으로 빌드·배포 (Pages 소스: GitHub Actions).
- 빌드는 상대 경로(`base: "./"`)라 루트·하위 경로 어디서나 동작. 오프라인 캐시는 HTTPS인 이 주소에서 활성화됨.

## 업데이트 6 (2026-12-03)
- 정면·측면 사진: 높이를 맞추고 폭을 원본 비율대로 나누도록 변경. 가로 모드 등 공간이 좁아도 두 사진이 겹치지 않고 함께 줄어듦(간격 유지).
- 가로 모드 3D: 칸 경계에서 핀셋이 뚝 잘리지 않도록 오른쪽·위쪽 가장자리를 부드럽게 흐림.

## 업데이트 7 (2026-12-03)
- 휴대폰 등 폭 700px 이하: 언어 전환을 로고 위 한 줄(오른쪽 정렬)로 옮겨 로고와 겹치지 않게 함. 360·390·430·593px 폭에서 확인.

## 업데이트 8 (2026-12-09) — 펌 메뉴 화면 추가

추가 지시서(`DDYOU_iPad_Lash_Menu_Page_Addendum.md`)를 기존 프로젝트에 통합했습니다.

**화면 흐름**
- 처음 열거나 새로고침하면 항상 **01 펌 메뉴** 화면이 뜹니다(별도 시작 화면 없음).
- 하단 `02 CURL DESIGN →`을 누르면 컬 화면으로 갑니다(메뉴 화면 안의 별도 이동 버튼은 2026-12-09 미세조정에서 제거). 펌을 먼저 고를 필요는 없습니다.
- 컬 화면에 처음 들어가면 NATURAL CURL과 핀셋 등장 모션이 나옵니다. 메뉴로 돌아갔다 다시 오면 마지막으로 보던 컬이 유지됩니다(새로고침하면 초기화).
- 하단 `01 PERM MENU / 02 CURL DESIGN`은 두 화면 공통 내비게이션입니다(활성 페이지에 얇은 블루 언더라인, `aria-current="page"`). 컬 선택 탭은 그 위에 그대로 있습니다.
- 브라우저 뒤로 가기: 컬 화면에서 뒤로 가면 메뉴로 돌아옵니다. 컬 탭 변경은 히스토리에 쌓이지 않습니다.
- 메뉴 화면에서는 3D(WebGL)를 그리지 않습니다. 3D 모듈은 메뉴를 보는 동안 여유 시간에 받아 두고, 장면은 컬 화면 첫 진입 때 1번만 만듭니다.

**메뉴 문구 수정 방법**
- `src/data/permMenus.js` 한 파일만 고치면 됩니다. `nameKo`·`description`이 원문, `nameEn`은 영문 보조 라벨(디자인 제안, 공식명 아님), `i18n`은 일·영·중 번역 초안입니다.
- 04처럼 긴 메뉴명의 줄바꿈 위치는 `nameKoLines`로 지정합니다(표시용, 원문 명칭은 그대로).

**레이아웃**: 834px 기준 번호 열 / 제목 열(약 28%) / 본문 열의 3열 에디토리얼 인덱스. 4개 행이 남는 세로 공간을 고르게 나눠 가져 화면이 길수록 여백이 넉넉해지고, 첫 진입 때 구분선이 차례로 그어집니다. 폭 620px 이하에서는 제목 아래에 설명을 쌓는 구조로 바뀝니다. 메뉴 사진은 제공된 것이 없어 타이포그래피만으로 구성했습니다(컬 사진을 펌 결과처럼 쓰지 않음).

**서비스워커**: 페이지(HTML)는 이제 네트워크 우선이라, 배포 직후 예전 화면이 남는 문제가 줄어듭니다(오프라인이면 캐시 사용).

**변경 파일**: `index.html`, `src/main.js`, `src/i18n.js`, `src/interaction/curlController.js`(settle 추가), `src/styles/layout.css`, `vite.config.js`, 신규 `src/data/permMenus.js`, `src/views/permMenuView.js`, `src/interaction/pageController.js`, `src/styles/perm-menu.css`.
스크린샷: `docs/screenshots/2026-12-09/`.

**미세조정 (2026-12-09, 최종 점검)**
- 줄 간격: 설명 행간 1.68, 마스카라펌처럼 문단이 2개여도 문단 사이를 줄 간격과 같은 리듬으로 맞춤. 긴 메뉴명(04) 2줄 행간 1.3.
- 섹션 하이라이트: 마우스를 메뉴 위에 올리면 그 행에 블루 그라데이션이 번지고(커서를 따라 빛이 움직임), 왼쪽에 얇은 블루 선, 번호가 블루로 바뀌며 나머지 행은 살짝 흐려집니다.
  iPad 등 터치 기기에서는 행을 탭하면 같은 강조가 켜지고, 다시 탭하거나 바깥을 탭하면 꺼집니다. 상담 중 "지금 보는 메뉴" 표시일 뿐 선택·예약 기능이 아닙니다. 화면을 이동하면 초기화됩니다.
- (2026-12-10) iPad 터치 강조 수정: 탭 판정을 click 대신 pointerdown→pointerup(이동 12px 미만, 0.6초 이내)으로 직접 처리. iPad Safari가 탭의 click을 "mouse"로 보고하면 강조가 켜지지 않던 경우를 막고, 스크롤 중에는 켜지지 않습니다.

## 업데이트 9 (2026-12-11) — 모바일 룩북 겹침 수정
- 원인: 컬 룩북 목록이 화면 높이를 3등분해 각 항목 높이를 고정(`min-height: 0`)했기 때문에, 휴대폰처럼 좁아서 내용이 길어지는 화면에서 항목끼리 겹쳤습니다.
- 수정: 각 항목은 내용 높이보다 작아지지 않고(`minmax(min-content, 1fr)`), 남는 높이가 있을 때만 고르게 나눕니다. 화면보다 길면 룩북이 스크롤됩니다. 휴대폰에서는 정면·측면 사진이 화면 폭을 꽉 채웁니다.
- 전체 점검: 메뉴·컬·룩북·사진 뷰어 4개 화면을 15개 뷰포트(320×568 ~ 1600×1000)에서 겹침·잘림·가로 스크롤 자동 검사 → 모두 통과.

## 업데이트 10 (2026-12-20) — 새 메인, 시술 룩북, 상담 모드 (미배포)
- 첫 화면이 새 메인(`src/app/`)으로 바뀌었고, 기존 속눈썹 앱(`src/lash/main.js`)은 `#/treatments/lash`에서 그대로 열린다. 컬 화면으로 바로 가기: `#/treatments/lash/curl`
- 주소: `#/`, `#/treatments/{부위}?service=…`, `#/lookbook?category=…`, `#/consultation/{부위}`
- 손으로 쓰는 기기에서는 한 번 밀면 한 장면씩 넘어간다(`src/app/film/swipe.js`). 첫 화면과 전후 화면에만 쓰고, PC의 휠 스크롤은 그대로다.
- 매장 상담 모드는 개발 중이라 닫혀 있다. 열 때는 `index.html`의 `DDYOU_CONFIG`에 `consult: true`를 넣는다.
- 부위 순서는 립 → 속눈썹펌 → 아이라인 → 두피 → 포인트 도트 → 눈썹. 화면은 `src/app/film/config.js`의 `PARTS`, 자료는 `DDYOU_REVIEW/catalog`의 `sortOrder`를 따른다.
- 아이라인의 이름(PURE / EDGE / SIGNATURE LINE), 설명, 키워드, 컬러 안내, THE ART OF LINE 문구는 `DDYOU_REVIEW/catalog`에만 있다. 고친 뒤 `npm run content:build`.
- `copyStatus: "draft"`인 항목은 담당자 확인 전 문구다. `content:build`가 목록을 알려 주며, 확인을 받기 전에는 배포하지 않는다.
- 3D 조형물 6종은 `scripts/icons3d/scene.js`에서 만들고 `npm run icons3d`로 다시 굽는다. 화면에서는 이미지로만 돈다.

### 사례 사진 등록과 승인
검수 자료는 저장소 밖 `DDYOU_REVIEW`에만 있다.
1. 사진을 `룩북 관련 이미지모음`의 시술 폴더에 넣는다. 폴더와 시술의 연결은 `scripts/content/folder-map.json`.
2. `npm run content:sync` → `cases.csv`에 행이 추가된다. 이미 적은 내용은 유지된다.
3. `npm run dev` 후 이 PC에서 `http://localhost:5180/__review/`를 열어 사진별 동의·보정·승인과 시술 설명을 저장한다. 같은 내용을 `cases.csv`에서 직접 고쳐도 된다.
   - `service`: 시술 ID / `color`: 디자인·꼬리 아이라인만 `brown`, `black`
   - `consent`: `unknown`, `public`(웹 공개), `store-only`, `no`
   - `retouch`: `unknown`, `none`, `crop-only`, `edited`
   - `status`: `review`, `approved`, `hidden` / `featured`: `y`는 맨 앞, `last`는 맨 뒤에 표시
4. `npm run dev` 후 이 PC에서 `http://localhost:5180`을 열면 승인 전 사진까지 미리 볼 수 있다. 다른 기기에는 공개 데이터만 보인다.
5. `npm run content:build` → 시술이 승인됐고, 공개 동의를 받은 사진만(`edited` 제외) `public/assets/cases`로 나간다. 규칙을 어긴 행이 있으면 중단된다. 영상은 아직 내보내지 않는다.
