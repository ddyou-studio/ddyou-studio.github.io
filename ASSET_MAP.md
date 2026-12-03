# ASSET_MAP

원본은 `속눈썹 안내판/` 폴더에 그대로 두고, 프로젝트에는 리사이즈한 WebP 복사본만 사용합니다
(크롭·보정·색 변경 없음, EXIF 회전만 적용 — `scripts/prepare-images.mjs`).

## 시술 사진 (실제 콘텐츠)

| 원본 파일 | 프로젝트 파일 | 크기(px) | 매핑 컬 | 근거 | 확정 |
|---|---|---|---|---|---|
| 내추럴 컬.jpg | public/assets/images/natural-front.webp | 1024×632 | NATURAL · 정면 | 파일명 | 파일명 기준 확정 |
| 내추럴 컬 옆.jpg | public/assets/images/natural-side.webp | 1400×960 | NATURAL · 측면 | 파일명 | 파일명 기준 확정 |
| 둥근 컬.jpg | public/assets/images/round-front.webp | 1020×1024 | ROUND · 정면 | 파일명 | 파일명 기준 확정 |
| 둥근 컬 옆.jpg | public/assets/images/round-side.webp | 1050×1400 | ROUND · 측면 | 파일명 | 파일명 기준 확정 |
| 바짝 컬.jpg | public/assets/images/lift-front.webp | 1177×693 | LIFT · 정면 | 파일명 | 파일명 기준 확정 |
| 바짝컬 옆.jpg | public/assets/images/lift-side.webp | 1337×1400 | LIFT · 측면 | 파일명 | 파일명 기준 확정 |

사진 외형으로 컬을 판정하지 않았습니다. "옆"이 붙은 파일을 측면으로 사용했습니다.
원본 사진들의 비율이 서로 달라 정면·측면 칸은 높이만 같게 맞추고 폭은 원본 비율을 따릅니다(object-fit: contain).

## 레퍼런스 (디자인 참고용, 자산으로 사용하지 않음)

| 파일 | 용도 |
|---|---|
| 작업지시서 첨부 GENTLE MONSTER 화면 캡처 | 여백·중심 오브제·하단 썸네일 탐색 구도 참고. 로고·카피·레이아웃 복제 없음 |
| 디디유 프로젝트/속눈썹 펌.png (타 브랜드 "M curl" 화면) | 컬 명칭 + 눈매 사진 흐름 참고. 화면·로고·사진 사용 안 함 |

## 브랜드 자산

| 항목 | 상태 | 값/파일 |
|---|---|---|
| DDYOU 블루 | 디자인 시스템 Draft 값(로고에서 추출) | `#99CDEC` (blue400), 포커스 링 `#608FAD` (blue600) |
| 뉴트럴 배경·텍스트 | **임시** (작업지시서 값) | `#F3F4F5`, `#141414`, `#565B61` 등 |
| 로고 | **임시** 텍스트 워드마크 "DDYOU" | 공식 로고 파일 미제공 |
| 앱 아이콘 | **임시** | public/assets/brand/icon-180/192/512.png |
| 폰트 | 오픈 라이선스 번들 | Pretendard Variable (SIL OFL 1.1, npm `pretendard`), Inter 400/500 latin (SIL OFL 1.1, `@fontsource/inter`) |
| 핀셋 3D 모델 | **프로시저럴(코드로 생성)** | 실물 제품 스캔·GLB 아님. 모델 파일이 오면 `public/assets/models/`에 두고 교체 |
| 3D 환경맵 | 코드 생성 (Three.js RoomEnvironment) | 외부 HDR 파일 없음 |

## 3가지 곡선

`src/scene/curvePresets.js`의 곡선은 상담용 개념 도식입니다. 실제 시술 각도·길이·효과를 수치로 나타내지 않으며 화면에 수치를 표시하지 않습니다.

## 룩북용 정사각 크롭 (2026-12-03 추가)
| 파일 | 원천(작업본) | 크롭 박스(left, top, size) |
|---|---|---|
| square/natural-front.webp | natural-front.webp | 220, 0, 600 |
| square/natural-side.webp | natural-side.webp | 360, 200, 640 (좌우반전) |
| square/round-front.webp | round-front.webp | 100, 160, 800 |
| square/round-side.webp | round-side.webp | 180, 280, 760 |
| square/lift-front.webp | lift-front.webp | 215, 15, 660 |
| square/lift-side.webp | lift-side.webp | 210, 280, 820 |
원본 사진은 변경하지 않았습니다.
