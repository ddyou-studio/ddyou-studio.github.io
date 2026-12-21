// 화면 문구의 번역. 왼쪽 한국어가 원문이고 [일본어, 영어, 중국어 간체] 순서다. 번역은 초안(원어민 검수 전).
// 속눈썹 앱의 문구는 src/i18n.js, data/permMenus.js, data/curls.js에 따로 있다.
import { getLang } from "../i18n.js";
const D = {
  // 시술 설명(data/services.js)
  "눈썹 본래의 결을 따라 한 올 한 올 섬세하게 더해, 그린 듯한 느낌 없이 자연스러운 눈썹을 완성.": ["眉本来の毛流れに沿って一本一本ていねいに描き足し、描いた感じのない自然な眉に仕上げます。", "Fine strokes follow the natural direction of your brow hair for a brow that looks like your own, not drawn on.", "顺着眉毛原本的走向，一根一根细致补足，呈现毫无描画感的自然眉形。"],
  "눈썹 사이 빈 곳이 신경 쓰이거나 꾸미지 않은 듯한 눈썹을 원하시는 분께 추천.": ["眉のすき間が気になる方や、作り込まない自然な眉をご希望の方におすすめです。", "Recommended if you notice gaps in your brows or want an effortless look.", "推荐给在意眉间空隙，或喜欢不刻意修饰感的顾客。"],
  "파우더로 채운 듯 부드러운 음영으로 또렷하고 정돈된 인상을 연출.": ["パウダーをのせたようなやわらかな陰影で、くっきりと整った印象を演出します。", "Soft, powder-like shading gives a defined, well-groomed impression.", "以如粉末轻扫般的柔和阴影，打造清晰而整洁的印象。"],
  "눈썹 숱이 적거나 매일 눈썹을 그리시는 분께 추천.": ["眉の毛量が少ない方や、毎日眉を描いている方におすすめです。", "Recommended if your brows are sparse or you fill them in every day.", "推荐给眉毛稀疏，或每天都需要画眉的顾客。"],
  "결의 자연스러움에 음영의 또렷함을 더해 입체감 있는 눈썹을 연출.": ["毛流れの自然さに陰影のくっきり感を加え、立体感のある眉を演出します。", "Combines natural strokes with defined shading for brows with dimension.", "在自然的毛流感上叠加清晰的阴影，打造富有立体感的眉形。"],
  "자연스러움과 또렷함을 함께 원하시는 분께 추천.": ["自然さとくっきり感の両方をご希望の方におすすめです。", "Recommended if you want both a natural look and clear definition.", "推荐给希望兼顾自然与清晰的顾客。"],
  "입술 본연의 색에 맑은 생기를 더해, 맨얼굴에도 혈색이 도는 입술을 연출.": ["唇本来の色に澄んだ血色感を加え、素顔でもいきいきと見える唇を演出します。", "Adds a clear, fresh tint to your natural lip color, so your lips look lively even without makeup.", "在双唇原本的色泽上增添通透的好气色，素颜时也显得红润。"],
  "입술 색이 옅거나 어두워 립 메이크업이 늘 필요하셨던 분께 추천.": ["唇の色が薄い、またはくすみが気になり、いつもリップメイクが欠かせなかった方におすすめです。", "Recommended if pale or dark lips mean you always reach for lip color.", "推荐给唇色偏淡或偏暗、总是离不开唇妆的顾客。"],
  "입술 라인을 자연스럽게 다듬고 채워 도톰해 보이는 입술을 연출.": ["唇のラインを自然に整えて色をのせ、ふっくらと見える唇を演出します。", "Refines and fills the lip line naturally for lips that look fuller.", "自然修饰并填补唇线，打造看起来更饱满的双唇。"],
  "입술이 얇아 보이거나 좌우 라인이 고르지 않아 고민이신 분께 추천.": ["唇が薄く見える方や、左右のラインのバランスが気になる方におすすめです。", "Recommended if your lips look thin or the line is uneven from side to side.", "推荐给双唇显薄，或左右唇线不均匀的顾客。"],
  "이마 라인의 빈 곳을 모발 사이로 촘촘하게 채워 얼굴 윤곽을 자연스럽게 정돈.": ["額のラインのすき間を髪の間に細かく埋め、フェイスラインを自然に整えます。", "Fills gaps along the forehead line finely between the hairs to frame the face naturally.", "在发丝之间细密填补额际空隙，自然修饰脸部轮廓。"],
  "이마가 넓어 보이거나 헤어라인이 비어 보여 고민이신 분께 추천.": ["額が広く見える方や、ヘアラインのすき間が気になる方におすすめです。", "Recommended if your forehead looks wide or your hairline looks sparse.", "推荐给额头显宽，或发际线显得稀疏的顾客。"],
  "자세히 보기": ["詳しく見る", "View details", "查看详情"], "시술 전후 비교": ["施術前後の比較", "Compare before and after", "对比施术前后"], "소개": ["紹介", "Intro", "介绍"],
  // 아이라인 THE ART OF LINE(문구 원문은 catalog). 번역은 검수 전 초안이고, 영문 브랜드 이름은 번역하지 않는다
  "눈매의 작은 디테일이 만드는 섬세한 차이.": ["目元の小さなディテールが生む、繊細な違い。", "Small details around the eyes make a delicate difference.", "眼部的微小细节，成就细腻的差别。"],
  "본연의 눈매와 원하는 인상에 맞춰 디디유만의 아이라인 디자인을 완성합니다.": ["本来の目元とご希望の印象に合わせて、DDYOUならではのアイラインデザインに仕上げます。", "We design your eyeliner the DDYOU way, to suit your natural eyes and the look you want.", "根据您原本的眼型与期望的印象，完成DDYOU独有的眼线设计。"],
  "점막 아이라인": ["粘膜アイライン", "Lash Line Eyeliner", "内眼线"], "꼬리 아이라인": ["目尻アイライン", "Outer Corner Eyeliner", "眼尾眼线"], "디자인 아이라인": ["デザインアイライン", "Design Eyeliner", "设计眼线"], "점막+꼬리": ["粘膜＋目尻", "Lash line and outer corner", "内眼线＋眼尾"],
  "속눈썹 사이의 점막을 섬세하게 채워 본연의 눈매를 자연스럽고 또렷하게 연출합니다. 아이라인을 그린 듯한 인위적인 느낌 없이 한층 선명한 눈매를 원하는 분께 추천합니다.": ["まつ毛の間の粘膜を繊細に埋め、本来の目元を自然にくっきりと演出します。アイラインを引いたような人工的な印象なしに、よりはっきりした目元をご希望の方におすすめです。", "Finely fills the lash line between your lashes to define your eyes naturally. Recommended if you want clearer eyes without the look of drawn-on eyeliner.", "细致填补睫毛间的内眼睑，自然清晰地呈现原本的眼型。推荐给不想要刻意描画的眼线感，又希望眼神更加清晰的顾客。"],
  "눈꼬리의 방향과 길이를 눈매에 맞춰 섬세하게 디자인합니다. 본연의 눈매는 유지하면서 눈꼬리에 포인트를 더해 세련되고 정돈된 인상을 연출합니다.": ["目尻の方向と長さを目元に合わせて繊細にデザインします。本来の目元はそのままに、目尻にポイントを加えて洗練された整った印象を演出します。", "The direction and length of the outer corner are finely designed to suit your eyes. Your natural eye shape stays, with an accent at the corner for a refined, polished impression.", "根据眼型细致设计眼尾的方向与长度。保留原本的眼型，在眼尾增添亮点，打造精致利落的印象。"],
  "점막부터 눈꼬리까지 이어지는 라인을 눈매의 형태와 전체적인 균형에 맞춰 디자인합니다. 선명한 눈매와 정교한 라인을 함께 완성하여 더욱 깊이 있고 완성도 높은 인상을 연출합니다.": ["粘膜から目尻まで続くラインを、目の形と全体のバランスに合わせてデザインします。くっきりした目元と精巧なラインをともに仕上げ、より深みのある完成度の高い印象を演出します。", "A line running from the lash line to the outer corner is designed to suit your eye shape and overall balance. Clear eyes and a precise line come together for a deeper, more finished impression.", "根据眼型与整体平衡，设计从内眼睑延伸至眼尾的线条。清晰的眼神与精致的线条相结合，打造更有深度、更完整的印象。"],
  "자연스러운 눈매": ["自然な目元", "Natural eyes", "自然眼型"], "은은한 선명함": ["さりげないくっきり感", "Soft definition", "柔和的清晰感"], "눈꼬리 포인트": ["目尻のポイント", "Outer corner accent", "眼尾亮点"], "섬세한 라인": ["繊細なライン", "Fine line", "细腻线条"], "맞춤형 디자인": ["オーダーメイドデザイン", "Tailored design", "量身设计"], "또렷한 눈매": ["くっきりした目元", "Defined eyes", "清晰眼神"],
  "부드럽고 은은한 컬러감으로 한층 자연스럽고 따뜻한 눈매를 연출합니다.": ["やわらかく淡い色合いで、より自然であたたかみのある目元を演出します。", "A soft, subtle color for a more natural, warmer look around the eyes.", "以柔和淡雅的色感，打造更自然温暖的眼神。"], "깊고 선명한 컬러감으로 더욱 또렷하고 정돈된 눈매를 연출합니다.": ["深く鮮明な色合いで、よりくっきりと整った目元を演出します。", "A deep, vivid color for a clearer, more polished look around the eyes.", "以深邃鲜明的色感，打造更清晰利落的眼神。"],
  "꼬리 아이라인과 디자인 아이라인은 브라운과 블랙 중에서 고를 수 있어요.": ["目尻アイラインとデザインアイラインは、ブラウンとブラックから選べます。", "For outer corner and design eyeliner you can choose brown or black.", "眼尾眼线和设计眼线可选择棕色或黑色。"],
  "{s} 전체 보기": ["{s}をすべて見る", "View all {s}", "查看全部{s}"], "다른 {s} 디자인": ["ほかの{s}デザイン", "Other {s} designs", "其他{s}设计"], "시술 안내를 준비하고 있어요.": ["施術のご案内を準備中です。", "Treatment details are being prepared.", "施术介绍准备中。"],
  "두피": ["頭皮", "Scalp", "头皮"], "두피문신": ["頭皮タトゥー", "Scalp Pigmentation", "头皮纹饰"], "포인트 도트": ["ポイントドット", "Point Dot", "Point Dot"],
  // 이름
  "눈썹": ["眉", "Brows", "眉毛"], "립": ["リップ", "Lips", "唇部"], "입술": ["唇", "Lips", "唇部"], "아이라인": ["アイライン", "Eyeliner", "眼线"], "헤어라인": ["ヘアライン", "Hairline", "发际线"], "속눈썹펌": ["まつ毛パーマ", "Lash Perm", "睫毛烫"],
  "톤업": ["トーンアップ", "Tone-Up", "提亮唇色"], "오버립": ["オーバーリップ", "Over-Lip", "丰唇轮廓"], "자연눈썹": ["ナチュラル眉", "Natural Brows", "自然眉"], "셰도우 눈썹": ["シャドウ眉", "Shadow Brows", "雾眉"], "콤보눈썹": ["コンボ眉", "Combo Brows", "混合眉"], "남자 눈썹": ["メンズ眉", "Men's Brows", "男士眉"], "자연 + 셰도우": ["ナチュラル + シャドウ", "Natural + shadow", "自然眉 + 雾眉"],
  "선 없이 미세한 입자로 음영을 표현": ["線を描かず、微細な粒子で陰影を表現", "Shading built from fine particles, without drawn lines", "不画线条，以细微颗粒呈现阴影"], "컬러 표현 및 진하기 조절이 가능": ["カラー表現と濃さの調整が可能", "Color and intensity can be adjusted", "颜色与浓淡均可调整"],
  "컬러": ["カラー", "Color", "颜色"], "브라운": ["ブラウン", "Brown", "棕色"], "블랙": ["ブラック", "Black", "黑色"], "선택 컬러: {v}": ["選べるカラー: {v}", "Color options: {v}", "可选颜色：{v}"],
  // 안내
  "시술 결과는 개인에 따라 다릅니다.": ["施術結果には個人差があります。", "Results vary from person to person.", "施术效果因人而异。"],
  "정면을 바라보는 여성 모델의 얼굴": ["正面を見つめる女性モデルの顔", "Face of a female model looking at the camera", "注视镜头的女性模特面部"],
  // 머리글, 메뉴
  "언어 선택": ["言語を選択", "Choose language", "选择语言"], "주요 메뉴": ["メインメニュー", "Main menu", "主菜单"], "하단 메뉴": ["フッターメニュー", "Footer menu", "底部菜单"], "DDYOU 홈": ["DDYOU ホーム", "DDYOU home", "DDYOU 首页"], "메뉴 열기": ["メニューを開く", "Open menu", "打开菜单"], "메뉴 닫기": ["メニューを閉じる", "Close menu", "关闭菜单"], "전체 메뉴": ["全メニュー", "Full menu", "全部菜单"],
  "룩북": ["ルックブック", "Lookbook", "图鉴"], "전체 사례": ["すべての施術例", "All cases", "全部案例"], "매장 상담 모드 (개발 중)": ["店内カウンセリング（開発中）", "Consultation (in development)", "店内咨询模式（开发中）"], "매장 상담 모드는 개발 중이에요": ["店内カウンセリングモードは開発中です", "In-studio consultation is in development", "店内咨询模式正在开发中"],
  "위로 밀어 보세요": ["上へスワイプしてください", "Swipe up", "向上滑动"], "매장 상담 모드": ["店内カウンセリングモード", "In-studio consultation", "店内咨询模式"],
  // 메인
  "DDYOU 시술 소개": ["DDYOU 施術紹介", "DDYOU treatments", "DDYOU 施术介绍"], "햇빛이 얼굴을 왼쪽에서 오른쪽으로 스치는 영상": ["日差しが顔を左から右へなでる映像", "Sunlight moving across a face from left to right", "阳光从左至右掠过面部的影像"], "첫 화면 장면": ["トップ画面のシーン", "Opening scenes", "首屏场景"], "브랜드 소개": ["ブランド紹介", "Brand introduction", "品牌介绍"],
  "실제 사례 {n}개 보기": ["実際の施術例を見る({n}件)", "View {n} real results", "查看 {n} 个真实案例"], "사례 {n}": ["施術例 {n}", "{n} cases", "案例 {n}"], "컬 3D 보기": ["カールを3Dで見る", "View curls in 3D", "3D查看卷翘"], "사례 준비 중": ["施術例準備中", "Cases coming soon", "案例准备中"],
  "스크롤하면 시술 전에서 후로 이어집니다.": ["スクロールすると施術前から施術後へ変わります。", "Scroll to move from before to after.", "向下滚动，从施术前过渡到施术后。"], "실제 시술 사례 {n}개.": ["実際の施術施術例 {n}件。", "{n} real treatment cases.", "{n} 个真实施术案例。"], "{s} 사례 크게 보기": ["{s}の施術例を拡大", "Enlarge {s} case", "放大查看{s}案例"], "전체 사례 {n}개 보기": ["全施術例を見る({n}件)", "View all {n} cases", "查看全部 {n} 个案例"],
  "세 가지 컬을 3D와 사진으로 비교해 보세요.": ["3種類のカールを3Dと写真で比べてみてください。", "Compare three curls in 3D and photos.", "通过3D和照片比较三种卷翘。"], "속눈썹펌 메뉴 보기": ["まつ毛パーマのメニューを見る", "View lash perm menu", "查看睫毛烫菜单"], "룩북 보기": ["ルックブックを見る", "View lookbook", "查看图鉴"],
  // 시술 단계
  "디자인": ["デザイン", "Design", "设计"], "눈썹 종류를 보여 주는 3D 도식. 손가락으로 끌면 조금 돌려 볼 수 있습니다.": ["眉の種類を示す3Dの図。指でドラッグすると少し回して見られます。", "A 3D illustration of the brow types. Drag to turn it slightly.", "展示眉型种类的3D示意图，可用手指拖动稍微旋转查看。"],
  "안내 페이지": ["ご案内ページ", "Guide pages", "指南页面"], "메뉴": ["メニュー", "Menu", "菜单"], "전후": ["前後", "Before & after", "前后"], "사례": ["施術例", "Results", "案例"], "전": ["前", "Before", "前"], "후": ["後", "After", "后"], "시술 전": ["施術前", "Before treatment", "施术前"], "시술 후": ["施術後", "After treatment", "施术后"],
  "{s} 시술 메뉴": ["{s} 施術メニュー", "{s} treatment menu", "{s}施术菜单"], "사례 보기": ["施術例を見る", "View cases", "查看案例"], "전후 보기": ["前後を見る", "See before & after", "查看前后对比"], "사례 {n}개 보기": ["施術例を見る({n}件)", "View cases ({n})", "查看 {n} 个案例"], "이미지 연출": ["イメージ", "Staged image", "示意图片"], "실제 사례": ["実際の施術例", "Real result", "真实案例"], "장면 선택": ["シーンを選択", "Choose a scene", "选择场景"],
  "명칭 확인 중": ["名称確認中", "Name to be confirmed", "名称确认中"], "설명 원고 대기": ["説明文準備中", "Description pending", "说明待补充"], "다음 시술": ["次の施術", "Next treatment", "下一项施术"], "{s} {n}개": ["{s} {n}件", "{s}: {n}", "{s} {n}个"],
  // 사례 목록
  "전체": ["すべて", "All", "全部"], "{s} 전체": ["{s} すべて", "All {s}", "全部{s}"], "모든 시술": ["すべての施術", "All treatments", "全部施术"], "부위": ["部位", "Area", "部位"], "시술": ["施術", "Treatment", "施术"], "시술 선택": ["施術を選択", "Choose a treatment", "选择施术"], "보기 방식": ["表示方法", "View", "查看方式"], "전후 한 장": ["前後比較", "Before & after", "前后对比"], "시술 컷": ["施術写真", "Single shots", "施术照片"], "영상": ["動画", "Video", "视频"], "{s} 사례": ["{s}の施術例", "{s} case", "{s}案例"], "사례 {n}개 더 보기": ["さらに{n}件見る", "Show {n} more", "再看 {n} 个案例"], "이 컬러로 분류된 사례가 아직 없어요.": ["このカラーの施術例はまだありません。", "No cases in this color yet.", "暂无该颜色的案例。"], "이 시술의 사례를 준비하고 있어요.": ["この施術の施術例を準備中です。", "Cases for this treatment are being prepared.", "该施术的案例准备中。"], "필터 지우기": ["絞り込みを解除", "Clear filters", "清除筛选"],
  // 크게 보기, 비교
  "사례 크게 보기": ["施術例を拡大表示", "Case viewer", "放大查看案例"], "닫기": ["閉じる", "Close", "关闭"], "이전 사례": ["前の施術例", "Previous case", "上一个案例"], "다음 사례": ["次の施術例", "Next case", "下一个案例"], "이 시술 사례 모두 보기": ["この施術の施術例をすべて見る", "All cases of this treatment", "查看该施术全部案例"], "{n}번째 사례": ["{n}番目の施術例", "Case {n}", "第 {n} 个案例"],
  "비교함": ["比較リスト", "Compare list", "对比栏"], "비교함에 담기": ["比較に追加", "Add to compare", "加入对比"], "비교함에서 빼기": ["比較から外す", "Remove from compare", "移出对比"], "{s} 빼기": ["{s}を外す", "Remove {s}", "移除{s}"], "3장까지 담을 수 있어요. 하나를 빼 주세요.": ["追加できるのは3枚までです。1枚外してください。", "You can add up to 3. Please remove one.", "最多可加入3张，请先移除一张。"], "한 장 더 담으면 비교할 수 있어요": ["もう1枚追加すると比較できます", "Add one more to compare", "再加入一张即可对比"], "{n}장 담음": ["{n}枚追加済み", "{n} added", "已加入 {n} 张"], "나란히 비교": ["並べて比較", "Compare side by side", "并排对比"], "사례 비교": ["施術例比較", "Compare cases", "案例对比"], "확대": ["拡大", "Zoom", "放大"], "비교 닫기": ["比較を閉じる", "Close comparison", "关闭对比"], "서로 다른 고객의 사례일 수 있으며, 결과는 개인에 따라 다릅니다.": ["異なるお客様の施術例の場合があり、結果には個人差があります。", "Cases may be from different clients, and results vary from person to person.", "案例可能来自不同顾客，效果因人而异。"],
  // Q&A
  "자주 묻는 질문": ["よくある質問", "Frequently asked questions", "常见问题"], "질문 주제": ["質問のテーマ", "Question topics", "问题主题"], "공통": ["共通", "General", "通用"], "{s}{is} 어떤 시술인가요?": ["{s}はどんな施術ですか?", "What is {s}?", "{s}是什么施术？"], "컬은 어떤 종류가 있나요?": ["カールにはどんな種類がありますか?", "What types of curl are there?", "卷翘有哪些种类？"],
  "사진 속 사례는 실제 시술인가요?": ["写真の施術例は実際の施術ですか?", "Are the cases in the photos real treatments?", "照片中的案例是真实施术吗？"], "디디유에서 직접 시술한 사진입니다.": ["DDYOUで実際に施術した写真です。", "They are photos of treatments done at DDYOU.", "均为DDYOU亲自施术的照片。"], "사진과 똑같은 결과가 나오나요?": ["写真とまったく同じ仕上がりになりますか?", "Will my result look exactly like the photos?", "效果会和照片完全一样吗？"], "첫 화면의 얼굴도 시술 사례인가요?": ["トップ画面の顔も施術施術例ですか?", "Is the face on the first screen also a case?", "首屏的面孔也是施术案例吗？"], "시술 효과를 설명하기 위한 연출입니다.": ["施術効果を説明するための演出です。", "It is staged to illustrate the treatment effect.", "那是为说明施术效果而制作的示意画面。"], "실제 사례는 룩북에서 볼 수 있어요.": ["実際の施術例はルックブックでご覧いただけます。", "You can see real cases in the lookbook.", "真实案例可在图鉴中查看。"],
  "아이라인 색을 고를 수 있나요?": ["アイラインの色は選べますか?", "Can I choose the eyeliner color?", "可以选择眼线颜色吗？"], "점막 아이라인은 색을 고를 수 없어요.": ["粘膜アイラインは色を選べません。", "Lash line eyeliner has no color choice.", "内眼线不可选择颜色。"],
  // 매장 상담, 오류
  "상담 정리": ["相談まとめ", "Summary", "咨询汇总"], "작게 보기": ["縮小表示", "Exit full view", "退出全屏"], "계속 보기": ["続けて見る", "Keep viewing", "继续浏览"],
  "{n}초 뒤 처음 화면으로 돌아가요": ["{n}秒後に最初の画面に戻ります", "Returning to the start in {n}s", "{n}秒后返回首页"],
  "사진의 ‘비교함에 담기’를 누르면 여기에 모여요.": ["写真の「比較に追加」を押すと、ここに集まります。", "Photos you add to compare will gather here.", "点击照片上的“加入对比”，照片会汇集到这里。"],
  "이 화면은 저장되지 않고, 새 상담을 누르면 지워져요.": ["この画面は保存されず、新規相談を押すと消えます。", "Nothing here is saved, and it clears when you start a new session.", "此页面不会保存，点击“新咨询”后即清除。"],
  "크게 보기": ["全画面表示", "Full view", "全屏查看"],
  "처음 화면": ["トップ", "Home", "首页"], "실제 사례": ["実際の施術例", "Real case", "真实案例"],
  "새 상담": ["新規相談", "New session", "新咨询"], "나가기": ["終了", "Exit", "退出"], "컬 디자인에서 사진과 3D로 비교해 보세요.": ["カールデザインで写真と3Dを比べてみてください。", "Compare photos and 3D in Curl Design.", "可在卷翘设计中通过照片和3D比较。"], "사례를 준비하고 있어요.": ["施術例を準備中です。", "Cases are being prepared.", "案例准备中。"], "컬 디자인 보기": ["カールデザインを見る", "View curl designs", "查看卷翘设计"], "위에서 시술을 고르면 해당 사례만 남아요.": ["上で施術を選ぶと、その施術例だけが表示されます。", "Choose a treatment above to see only its cases.", "在上方选择施术后，仅显示对应案例。"],
  "찾는 화면이 없어요": ["お探しの画面が見つかりません", "This page does not exist", "找不到该页面"], "홈으로 가기": ["ホームへ", "Go to home", "返回首页"],
};
const AT = { ja: 0, en: 1, zh: 2 };
export function T(ko, v) {
  const out = D[ko]?.[AT[getLang()]] ?? ko;
  return v ? out.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m) : out;
}
export const hasText = (ko) => ko in D;                 // 점검용: 번역이 빠진 문구 찾기
// 한 번만 그리는 부분(머리글, 메뉴, 대화상자): data-t는 글자, data-ta는 읽어 주는 이름
export function applyText(root = document) {
  root.querySelectorAll("[data-t]").forEach((e) => { e.textContent = T(e.dataset.t); });
  root.querySelectorAll("[data-ta]").forEach((e) => e.setAttribute("aria-label", T(e.dataset.ta)));
}
