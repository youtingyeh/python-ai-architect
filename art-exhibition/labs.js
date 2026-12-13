// Return to a particular passage in the work after using the model.
const EXERCISE_OVERRIDE = {
  2089: "看林下人物衣裙、樹蔭與附近草地。調整光影反差，觀察環境色同時改變人物與背景，回看原畫跨越邊界的短筆觸。",
  2091: "看女子白衣、桌布及草地陰影。改變冷暖光源，比較白衣與桌布如何一起偏色。",
  2097: "看白色餐桌、衣服及庭園中的亮部和陰影。比較兩種白色材質如何共享環境光。",
  2108: "看道路兩側與草地的交界。增加交界過渡，觀察中間色如何連接兩區。是否使用濕畫仍須結合館方技術資料。",
  2115: "看街道、人物輪廓及相鄰色面。減少明暗、加強自主色彩，觀察形體如何由邊界維持。",
  2117: "看中央海天交界及上下相近的灰藍色帶。降低明度差，水平線變得難辨。回看原畫如何讓氣氛取代鮮明物件。",
  2119: "看威尼斯水面、天空與建築上的矩形彩色筆觸。改變色筆相對視角，理解離散色筆到整體色感的轉換。非精確視覺模型。",
  2124: "看塔形、城市與人物間交錯的暖冷平面。交換中央與背景色彩，觀察色面前後感。亦受明度、面積與鄰色影響。",
  2128: "看麥田中黃色短筆的傾斜方向，以及藍綠色筆如何與田野相接。示意圖只比較筆觸方向的組織。原畫中方向、長短、顏料與色彩一起作用，形成田野的節奏及動勢。",
  2130: "看睡蓮葉片、周圍藍綠水域及反光色筆。降低岸邊辨識度，水面成為主要視覺場域。模型岸邊是比較用，原畫並無明顯地平線。",
  2132: "看舞者身體輪廓與室內紋樣、背景色面相接處。由局部明暗轉向平面色彩。本展為成熟期作品，不是1905年野獸派原型。",
  2135: "比較原畫道路、樹幹與兩側植被。不同部位的筆觸方向是否一致？模型展示如何依景物組織筆觸。塞尚的相鄰色面與筆觸也協助建立形體及空間，不只是製造動勢。",
  2138: "看黑帽、眼鼻與頭部相接的角形色面。提高重組程度，追蹤輪廓和五官如何改變。回看原畫哪些線索仍讓你辨認肖像。",
  2151: "看近處陌生形體及其底部陰影，再看遠方形體。改變尺度後比較深度。原畫缺少熟悉參照，不能推知物體真實大小。",
  2152: "看有機形體下方投影及空曠遠景。比較尺寸與陰影如何使陌生景物具有可信空間感。",
  2154: "看不規則色域外緣、顏色交界及未上色區。提高擴散程度，觀察色邊擴展。真實滲染取決於纖維、顏料和溶劑。",
  2156: "看斜線、大色面與殘留細線。改變覆蓋程度，觀察底層痕跡。不代表原作真正的創作順序。",
  2157: "看深色帷幕中較透明色帶與重疊部分。調整透明度，比較疊色。數位混色不等同 Magna 顏料。",
  2161: "看鮮明矩形與周圍自由色筆。交換冷暖配置，體會推拉，但暖色不一定總是前進。",
  2164: "看粗黑輪廓與其間黃橙、綠紫的有機形。提高色面自主性，觀察形式如何主導，題名仍保留收割聯想。",
  2166: "看帆船三角形、海面水平線及半透明垂直色面。降低水平基準後觀察幾何面如何接手空間組織。",
  2168: "看白瓶、矮罐、盒子的遮擋與間隙。改變物件間距，觀察空白形狀與視覺重心。",
  2170: "看靜物中的麵包、桌布及玻璃附近的筆觸和高光。上方是顏料隆起的俯視圖，下方是同一條隆起的剖面。光源換向後亮邊與暗邊互換，這與畫家描繪物件本身的明暗不同。正面照片不能重建實際表面高度或側光。",
  2172: "看水壺口橢圓與魚盤俯視形狀。重組視角，觀察正面壺身和俯視盤口的並置。不是單一相機投影。",
  2174: "看粉紅、淺藍、橄欖黃色塊的大小與分布。降低色差，局部輪廓變難辨。本展仍是1951年彩色畫。低對比是後期方向比較，並非本作原貌。",
  2184: "看米灰橫紋底層、黑色網格及青綠、藍、粉紅交錯色面。分別比較表面肌理、光線反射與視覺透明。本作是油畫，不能由透明效果推斷玻璃或實際厚度。",
  2191: "看交錯線條及幾何色面重疊處。辨認重疊區色彩與前後感。螢幕混色不等同玻璃透射量測。",
  2192: "看嵌套方形的近白、灰白區域與周邊色。模型中央兩塊色值固定為 #b7b7ae，只改背景。不主張原作方形色值相同。",
  2222: "看左側女子粉褐衣裙、右側孩子的帽子、相鄰藍綠草地。提高光影反差，衣裙與草地同時出現暖亮色與冷陰影。回看裙襬綠灰、粉紫筆觸如何和草地連接。",
  2225: "看工人軀幹、手臂、工具與巨石接觸的位置。調整身體傾斜，觀察動作方向如何集中。這裡只比較構圖方向。",
  2227: "看女子白衣、皮膚及右側綠花盆的反光。冷暖光改變白衣亮暗色。",
  2231: "看農婦頭頂的袋子、直立身體與田野交界。地平線降低（在畫面中向下移）時，更多身體以天空為背景，回看原畫如何突出人物，再比較米勒斜向的勞動姿態。",
  henri: "看中央步道到右下的黃亮斑，對照深灰樹幹。回看地面日光與樹蔭的明暗差。",
  bolotowsky:
    "看深紅背景中黑色曲線與白色大形之間的距離。調整曲線位置，觀察空白及視覺重量，再與蒙德里安的非對稱平衡比較。",
  synchromy: "看藍綠主調中穿插的暖色帶。比較色域張力與節奏，不將顏色與音符建立固定對應。",
  bonnard: "看大片藍海、橙黃岩岸及粉紫遠山。交換冷暖，觀察注意力移動。原畫空間亦來自尺度、遮擋與筆觸。",
  sheeler: "看紅橙及酒紅幾何平面的接點。減少明暗後觀察建築線索是否仍成立。",
  crawford: "看文字樣符號、斜向色塊及空白。移動符號，觀察重心變化。示意不表示原作使用拼貼媒材。",
  mondrian: "看黑線端點、小型原色色塊與大片中性色。改變黃色塊面積，觀察不對稱重心。",
  greene: "看木浮雕紅色側緣及陰影。改變視角，觀察側面顏色顯露和投影。真實陰影還取決於展場光源。",
};

// The percentage is the position within a comparison, not a material measurement.
function study(title, control, start, end, note, low, mid, high, initial = 50) {
  return { title, control, start, end, note, responses: [low, mid, high], initial };
}
const LABS = {
  農婦構圖: study(
    "讓人物立在天際",
    "地平線位置",
    "高地平線",
    "低地平線",
    "固定農婦和頭頂的袋子，只移動田野與天空的交界。",
    "田野襯著大半個身體。",
    "交界穿過身體中段，留意腰部兩側。",
    "天空延伸到裙襬，深色剪影更完整。",
  ),
  施力構圖: study(
    "動作在哪裡交會？",
    "前傾幅度",
    "直立",
    "俯身",
    "追蹤前方工人的肩、手與石面接點。觀察身體軸線怎麼轉向。",
    "上身接近直立，手臂斜向下伸。",
    "肩部前移，視線沿手臂轉向石面。",
    "上身斜向巨石，雙腳和石面接點都沒移動。",
    60,
  ),
  斑駁光: study(
    "樹蔭裡的碎光",
    "光斑反差",
    "柔和",
    "強烈",
    "比較相鄰區域如何共享同一片光。",
    "局部色差很小，底色較連續。",
    "暖光與冷影交替，留意亮斑的走向。",
    "明暗切分了原本連續的色面。",
  ),
  光色: study(
    "白色裡的環境光",
    "光色傾向",
    "偏冷",
    "偏暖",
    "留意白色物體的受光面與背光面。",
    "亮面泛藍，陰影偏藍紫。",
    "亮面接近米白，暗部仍帶冷色。",
    "亮面偏金黃，陰影保留較冷的色調。",
  ),
  濕畫: study(
    "道路如何融進草地？",
    "交界寬度",
    "硬邊",
    "柔邊",
    "放寬路旁中間色帶，模擬濕畫可能留下的柔邊。",
    "赭黃與綠色直接相接。",
    "短筆之間出現窄窄的過渡帶。",
    "兩邊的顏色互相靠近，路緣變得鬆散。",
  ),
  海景色調: study(
    "海天之間還有線嗎？",
    "海天明暗差",
    "相近",
    "分明",
    "固定遠舟與波紋，拉開海面和天空的明度。",
    "兩片灰藍相接，遠舟幫你定位海面。",
    "海天交界逐漸能被追蹤。",
    "水平線把上下兩片色域清楚分開。",
    32,
  ),
  水面反射: study(
    "從岸景讀到倒影",
    "岸景可見度",
    "只看池面",
    "對照岸景",
    "沿同一棵樹上下比對。岸景是定位倒影的輔助，原畫沒有清晰的地平線。",
    "岸景不明顯，葉片幫助判斷水面方向。",
    "樹影被水波切開，仍可從色帶認出方向。",
    "樹冠與倒影隔著岸線上下相對。",
    25,
  ),
  肖像分面: study(
    "臉的朝向如何改變？",
    "分面程度",
    "正面",
    "重組",
    "以黑帽定位，追蹤雙眼、鼻樑和下顎的相對位置。",
    "兩眼高度接近，鼻子居中。",
    "兩眼錯開，鼻樑沿色面邊界轉向。",
    "輪廓折向一側，五官仍提供辨識線索。",
  ),
  未知空間: study(
    "沒有尺度的遠方",
    "前景尺度",
    "小",
    "大",
    "遠方保持不動，放大近處形體及其投影。",
    "前後形體的尺寸差較小。",
    "形體變大，與地面相接的位置固定。",
    "前景占據視野，真實尺寸仍無法判斷。",
  ),
  厚塗: study(
    "光掠過顏料的稜脊",
    "光源方向",
    "左側",
    "右側",
    "上方俯看顏料，下方看剖面。移動照明，對照同一個凸起的兩個斜面。",
    "左坡較亮，右坡背光。",
    "光接近正上方，兩坡的反差縮小。",
    "亮邊換到右坡，顏料形狀沒變。",
    18,
  ),
  彩色矩形: study(
    "色塊何時浮現？",
    "矩形色差",
    "接近底色",
    "色彩分明",
    "固定每一筆的長短和位置，觀察粉紅、淺藍與橄欖黃如何分群。",
    "先看見相近色的底。",
    "短筆漸漸連成不規則的行列。",
    "對照不同長度的色塊如何打斷行列。",
    80,
  ),
  低對比: study(
    "近黑色中的微差",
    "深色明度差",
    "融入底色",
    "顯出結構",
    "延伸比較後期深色構成。回看本展的彩色作品，找出兩者共有的間隔。",
    "深色塊幾乎融在一起。",
    "沿中央交界慢慢找出窄縫。",
    "深淺差讓分隔的矩形更容易辨認。",
  ),
  透明幾何: study(
    "看穿交疊的色面",
    "前層遮蓋程度",
    "透明",
    "不透明",
    "沿一條穿過前層的線，看它在交界內外的變化。",
    "前層只留下邊框，底線連續。",
    "重疊區變色，後方線條仍看得見。",
    "前層蓋住底線，邊界造成前後感。",
  ),
  有機平衡: study(
    "曲線與留白的拉鋸",
    "曲線位置",
    "靠左",
    "靠右",
    "把整條黑色曲線平移，觀察它與白色大形之間的紅色空隙。",
    "曲線靠近左緣，右側紅地較寬。",
    "兩側留白重新分配。",
    "黑與白接近，留意最窄的紅色縫隙。",
  ),
  分色: study(
    "退後看，色筆如何聚合？",
    "相對觀看距離",
    "近看 1×",
    "遠看 4×",
    "左邊固定。右邊在相同視野內縮小色筆、增加數量，不加模糊。",
    "逐筆比較兩欄的顏色。",
    "間距縮小，視野內的色筆數隨距離平方增加。",
    "試著稍微退後，看離散色筆是否開始融合。",
  ),
  筆觸: study(
    "筆觸帶著眼睛走",
    "沿形體排列程度",
    "分散",
    "順著形體",
    "左邊固定。右邊只轉動筆觸，保留位置、長短與顏色。",
    "兩側短筆的方向都較分散。",
    "相鄰的短筆開始形成局部走向。",
    "從右側最連續的筆觸群追蹤形體。",
    78,
  ),
  空間: study(
    "帆與海的交叉",
    "海平線強度",
    "隱去",
    "清楚",
    "固定三角帆與透明直立面，逐漸找回海平線。",
    "視線沿帆與直立色面移動。",
    "水平帶開始把分散的斜線連起來。",
    "海平線成為讀取帆船位置的基準。",
  ),
  冷暖: study(
    "交換冷暖，空間會翻轉嗎？",
    "主色位置",
    "主體偏冷",
    "主體偏暖",
    "比較主體與周圍色域如何互相牽引。",
    "冷色集中在主體，四周較暖。",
    "兩色接近，改由面積和邊緣引導視線。",
    "暖色轉到主體，哪一區看起來靠前？",
    75,
  ),
  視角: study(
    "同時看見正面與上方",
    "壺口與盤面俯視程度",
    "平視",
    "俯看",
    "壺身維持正面，只展開壺口與魚盤，組合不同觀看角度。",
    "壺口和盤面都壓成窄橢圓。",
    "盤內的魚形逐漸展開。",
    "看得到盤面全貌，壺身卻仍然直立。",
  ),
  色面: study(
    "從明暗塑形到色面",
    "平面化程度",
    "明暗塑形",
    "平塗",
    "逐步收起陰影，觀察相鄰色面能否維持形體。",
    "一個形體內可以看到明暗起伏。",
    "陰影變淡，鄰色的交界更突出。",
    "輪廓與色面交接承擔了分區作用。",
    70,
  ),
  滲染: study(
    "讓顏色進入纖維",
    "擴散範圍",
    "集中",
    "散開",
    "追蹤不規則邊緣和畫布留白。這裡只模擬色域擴展。",
    "色域集中，周圍留白較多。",
    "邊緣向外滲開，顏色變淡。",
    "兩片薄色相遇，留白收窄。",
  ),
  疊色: study(
    "帷幕裡有幾層色？",
    "色帶濃度",
    "輕薄",
    "濃重",
    "對照單層、交疊與底布。螢幕疊色無法還原實際顏料。",
    "底布透出，沿下緣分辨各條色帶。",
    "交叉處出現單一色帶沒有的顏色。",
    "上層顏色更突出，底層較難分辨。",
  ),
  迭代: study(
    "覆畫留下的舊邊界",
    "新色面覆蓋程度",
    "露出底稿",
    "覆蓋底稿",
    "跟著左下方兩道斜線，看新邊界如何取代舊線。這是覆畫假設。",
    "兩道斜線穿過底色。",
    "新舊邊緣並存，仍能追蹤原來的斜線。",
    "舊線只在新色面外側露出。",
  ),
  拼貼: study(
    "把符號當成形狀",
    "符號位置",
    "左下",
    "右上",
    "移動字母狀片段，觀察斜切色塊間的空白。這是繪畫中的拼貼感。",
    "符號聚在左下，右上較空。",
    "符號穿過兩種底色，輪廓被重新分段。",
    "符號靠近右上邊緣，重心隨之移動。",
  ),
  間距: study(
    "瓶罐之間的空氣",
    "矮罐位置",
    "遮疊",
    "分開",
    "保持白瓶和方盒不動，只移動前方矮罐。",
    "矮罐遮住瓶身的一部分。",
    "沿瓶身右緣，尋找剛露出的空隙。",
    "桌面和牆色穿過器物之間。",
  ),
  同時對比: study(
    "兩塊灰，真的一樣嗎？",
    "背景反差",
    "相同背景",
    "一暗一亮",
    "中央兩塊灰固定為 #b7b7ae。切換背景，再接通灰帶核對。",
    "兩邊背景接近，中央灰容易比較。",
    "左邊底色變暗，右邊變亮。",
    "兩個中心都保持同一色值，只有周圍的明暗改變。",
    90,
  ),
  平衡: study(
    "一小塊黃能改變什麼？",
    "黃色面積",
    "小",
    "大",
    "以右下角為支點擴張黃色，紅、藍和黑線保持不動。",
    "右下只留一小塊黃。",
    "黃與左上紅塊開始相互牽引。",
    "黃色占據右下，試看視線先落在哪一邊。",
  ),
  浮雕: study(
    "從正面走向側面",
    "觀看角度",
    "正面",
    "側看",
    "斜看突出的木片，分辨紅色側緣與投在底板上的陰影。",
    "正看時，主要看見正面與投影。",
    "側緣逐漸露出，面板看起來變窄。",
    "厚度更容易辨認，光源相對木板固定。",
  ),
  肌理: study(
    "底布與黑色網格",
    "底紋反差",
    "平滑",
    "紋理清晰",
    "沿黃色線條橫看，比較米色底紋和黑色網格表面的差別。",
    "底面平滑，留意幾組黑格的方向。",
    "橫紋從格子空隙間透出。",
    "底層紋理清晰，實黑線仍然平整。",
  ),
  光學: study(
    "光遇到不同的表面",
    "入射角",
    "10°",
    "55°",
    "金色入射，青色反射，虛線為局部法線。角度以左圖法線為準，右圖放大表面起伏。",
    "光接近垂直入射，對照右側三個斜面。",
    "平面讓平行光維持平行，起伏面讓光分散。",
    "對每個接點，入射角與反射角仍相等。",
  ),
};
function rect(x, y, w, h, c, o = 1) {
  return (
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" fill="' +
    c +
    '" opacity="' +
    o +
    '"/>'
  );
}
function path(d, c, o = 1) {
  return '<path d="' + d + '" fill="' + c + '" opacity="' + o + '"/>';
}
function line(x1, y1, x2, y2, c, w = 2, o = 1) {
  return (
    '<line x1="' +
    x1 +
    '" y1="' +
    y1 +
    '" x2="' +
    x2 +
    '" y2="' +
    y2 +
    '" stroke="' +
    c +
    '" stroke-width="' +
    w +
    '" opacity="' +
    o +
    '"/>'
  );
}
function ellipse(x, y, rx, ry, c) {
  return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + c + '"/>';
}
function circle(x, y, r, c, o = 1) {
  return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '" opacity="' + o + '"/>';
}
function rgb(r, g, b) {
  return "rgb(" + [r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x)))).join(",") + ")";
}
function labSVG(type, v, uid = "lab", artId = "") {
  artId = String(artId);
  let p = v / 100,
    s = "",
    defs = "";
  const yellow = "#e0bd55";
  s = rect(0, 0, 320, 190, "#e3dfd3");
  const paper = rect(0, 0, 320, 190, "#f3efe4"),
    dark = "#273440",
    ivory = "#fff1cf",
    tau = 2 * Math.PI;
  const text = (x, y, t) =>
    '<text x="' + x + '" y="' + y + '" font-size="13" text-anchor="middle" fill="#364643">' + t + "</text>";
  const group = (content, transform = "", o = 1) =>
    '<g opacity="' + o + '" transform="' + transform + '">' + content + "</g>";
  const at = (x, y, z = 1) => "translate(" + x + " " + y + ") scale(" + z + ")";
  const stroke = (d, c, w = 2, o = 1) =>
    '<path d="' +
    d +
    '" fill="none" stroke="' +
    c +
    '" stroke-width="' +
    w +
    '" opacity="' +
    o +
    '" stroke-linecap="round" stroke-linejoin="round"/>';
  const repeat = (n, f) => Array.from({ length: n }, (_, j) => f(j)).join("");
  const mix = (a, b, q = p) =>
    rgb(
      ...[1, 3, 5].map(
        (j) => parseInt(a.slice(j, j + 2), 16) * (1 - q) + parseInt(b.slice(j, j + 2), 16) * q,
      ),
    );
  function grad(key, colors, horizontal = false) {
    const id = uid + "-" + key;
    defs +=
      '<defs><linearGradient id="' +
      id +
      '" x2="' +
      +horizontal +
      '" y2="' +
      +!horizontal +
      '">' +
      colors
        .map((c, i) => '<stop offset="' + i / (colors.length - 1) + '" stop-color="' + c + '"/>')
        .join("") +
      "</linearGradient></defs>";
    return "url(#" + id + ")";
  }
  const sky = (...colors) => {
    const c = grad("sky", colors);
    s += rect(0, 0, 320, 190, c);
  };
  const leaf = (x, y, r, c, a = 0) =>
    group(ellipse(0, 0, r, r * 0.36, c), "translate(" + x + " " + y + ") rotate(" + a + ")");
  const grove = (color) =>
    repeat(11, (j) => ellipse(6 + j * 31, 22 + 14 * Math.cos(j * 3.7), 35, 26 + (j % 3) * 8, color));
  switch (type) {
    case "農婦構圖": {
      const y = 55 + 104 * p;
      sky("#626482", "#e69982", "#ffcf91", "#f5bd82");
      s += circle(233, 29, 2, ivory) + path("M0 " + y + "l66 -4 57 5 97 -2 100 -4V190H0Z", "#76634a");
      s += repeat(14, (j) => line(154, y + 3, j * 43 - 125, 190, j % 2 ? "#473e39" : "#9e7243", 3, 0.5));
      s += ellipse(176, 180, 45, 4, "#483e39") + path("M144 158l-2 22h13l2 -24M166 156l3 25h14l-7 -27", dark);
      s += path("M152 49L140 55L146 98L129 164Q150 172 189 165L174 96L181 56L165 48Z", dark);
      s += path("M148 96L142 159L171 164L168 99Z", "#48505b") + line(146, 96, 174, 97, "#a57854", 4);
      s += stroke("M147 59L127 43L137 26M173 59L192 42L181 23", dark, 10);
      s +=
        ellipse(159, 40, 10, 14, "#4e3736") +
        path("M130 32Q124 7 155 10Q195 4 190 31Q157 35 130 32", "#583e38") +
        stroke("M133 20Q149 6 180 14", "#986654", 3);
      break;
    }
    case "施力構圖": {
      sky("#92a8a5", "#e0c998", "#a2835c");
      s +=
        path("M0 85L44 57L130 99L250 54L320 74V190H0", "#907657") +
        path("M0 120L145 101L320 120V190H0", "#ceb17b");
      const worker = (x, y, z, q) => {
        const a = 1.06 * q,
          X = 38 * Math.sin(a),
          Y = -38 * Math.cos(a);
        const body =
          stroke("M-28 60L-14 28L0 0L24 23L33 60", dark, 13) +
          stroke("M-36 64h11M30 64h13", "#533b30", 8) +
          group(
            path("M-10 3L-16 -40Q0 -53 13 -40L11 2Z", "#eee0bc") +
              circle(2, -54, 10, "#935938") +
              ellipse(0, -61, 17, 5, dark),
            "rotate(" + (a * 360) / tau + ")",
          ) +
          line(83, 31, 37, -4, "#534035", 5) +
          stroke(
            "M" + (X - 6) + " " + Y + "L8 -8L40 -2M" + (X + 5) + " " + Y + "L37 -16L55 9",
            "#a66743",
            7,
          ) +
          stroke("M" + (X - 6) + " " + Y + "L" + (X - 5) + " " + (Y + 12), "#ded0a8", 12);
        return group(body, at(x, y, z));
      };
      s +=
        worker(205, 76, 0.58, 0.65) +
        path("M236 106L253 94L320 88V151H231", "#665f51") +
        worker(77, 106, 1, p);
      s +=
        path("M124 190L158 136L222 111L297 149L320 190", "#585852") +
        path("M158 136L222 111L297 149L199 155Z", "#b3a482") +
        path("M124 190L158 136L199 155L182 190", "#867e68");
      break;
    }
    case "斑駁光":
    case "光色": {
      const forest = artId === "henri",
        garden = artId === "2222",
        pot = artId === "2227",
        meal = artId === "2097",
        light = type === "光色";
      const lit = mix("#ceeaff", "#ffe3ad"),
        shade = mix("#758eae", "#b0a29d");
      sky("#a1b99f", "#a5aa68", "#656f48");
      s += grove("#496853") + group(grove("#304e44"), "translate(-15 -22)");
      if (forest) {
        s += path("M142 53Q100 103 155 119L67 190H311Q186 133 177 97L164 53", "#9d8953");
        s += repeat(14, (j) => {
          const x = j < 7 ? j * 20 : 183 + (j - 7) * 22,
            h = 150 - Math.min(j, 13 - j) * 14;
          return (
            path(
              "M" + x + " " + h + "l6 -16 -9 -160h" + (20 - (j % 4) * 3) + "l2 160 6 16Z",
              j % 3 ? "#3a4640" : "#263835",
            ) + line(x + 10, 0, x + 15, h - 10, "#76816a", 3)
          );
        });
      } else {
        s += path("M0 141Q73 97 172 125T320 98V190H0", "#899857");
        const figure = (x, y, z, color, shadow, hat) =>
          group(
            path("M-17 44Q-12 20 -24 6Q-8 -12 12 0L20 38L54 80Q7 98 -49 84Z", color) +
              path("M-18 2L-3 38L-24 82L-46 84L-16 41ZM8 48L36 82L14 87Z", shadow) +
              ellipse(-4, -14, 12, 16, "#d39570") +
              path("M-18 -6Q-29 -37 1 -30L10 -22L-7 -19L-11 -9", "#47372f") +
              leaf(-6, -27, 28, hat, -7) +
              stroke("M7 8L14 30L38 41", "#dca079", 8),
            at(x, y, z),
          );
        s += figure(
          garden ? 96 : meal ? 192 : 126,
          69,
          1.15,
          light ? lit : garden ? "#cf9181" : "#b5836a",
          light ? shade : "#804d52",
          ivory,
        );
        if (!light || meal)
          s += figure(
            garden ? 221 : meal ? 69 : 196,
            garden ? 97 : 86,
            garden ? 0.73 : 0.86,
            light ? lit : garden ? "#e8dbb3" : "#7888a3",
            light ? shade : "#606879",
            "#ebc780",
          );
        if (light && !pot)
          s +=
            path("M148 101H296L330 137H113Z", lit) +
            path("M113 137H320V190H119Z", shade) +
            path("M148 137L161 190H137ZM256 137L302 190H243Z", lit, 0.64) +
            ellipse(209, 115, 23, 6, shade) +
            rect(248, 86, 12, 26, "#587474");
        if (pot)
          s +=
            path("M206 79H280L266 147H220Z", "#215c50") +
            rect(202, 77, 82, 11, "#38816b") +
            leaf(228, 113, 17, lit, 79) +
            repeat(9, (j) =>
              leaf(245 + 24 * Math.cos(j * 2), 59 + (j % 3) * 6, 18, j % 2 ? "#284c38" : "#80a05e", j * 37),
            );
      }
      if (!light)
        s += group(
          repeat(108, (j) => {
            const y = 49 + ((j * 59 + Math.sin(j * 13) * 17 + 23) % 141),
              x = forest
                ? 150 + ((((j * 41) % 141) - 65) * y) / 145 + (y - 60) * 0.36
                : (j * 71.17 + Math.cos(j * 7) * 39 + 45) % 320;
            return leaf(
              x,
              y,
              4 + (j % 11),
              j % 4 === 0 ? "#393d65" : j % 3 ? "#ffe48b" : "#fff1c0",
              ((j * 67) % 38) - 20,
            );
          }),
          "",
          0.03 + 0.84 * p,
        );
      break;
    }
    case "濕畫": {
      sky("#91adba", "#d1cfaa", "#719357");
      s += grove("#738766") + rect(0, 59, 320, 131, "#899850");
      const road = "M144 57C260 92 63 107 17 190H300C155 128 293 88 154 57";
      s += path(road, "#dcaf76");
      s += repeat(9, (j) => stroke(road, "#bea668", p * (36 - j * 3), 0.13));
      s += repeat(70, (j) => {
        const t = ((j * 37) % 71) / 71,
          side = j % 2;
        const x = side
          ? 300 * t ** 3 + 3 * 155 * t * t * (1 - t) + 3 * 293 * t * (1 - t) ** 2 + 154 * (1 - t) ** 3
          : 17 * t ** 3 + 3 * 63 * t * t * (1 - t) + 3 * 260 * t * (1 - t) ** 2 + 144 * (1 - t) ** 3;
        const y =
          190 * t ** 3 +
          3 * (side ? 128 : 107) * t * t * (1 - t) +
          3 * (side ? 88 : 92) * t * (1 - t) ** 2 +
          57 * (1 - t) ** 3;
        return group(
          leaf(
            x + Math.sin(j) * p * 18,
            y,
            (2 + t * 10) * p,
            j % 3 ? "#afaa64" : "#eac889",
            j % 2 ? 18 : -20,
          ),
          "",
          p * 0.8,
        );
      });
      s += repeat(30, (j) =>
        leaf(j % 2 ? j * 1.4 : 276 + j, 74 + ((j * 31) % 113), 9, j % 3 ? "#758648" : "#b9b855", -33),
      );
      break;
    }
    case "海景色調": {
      const top = mix("#98a6b1", "#f1ddba"),
        bottom = mix("#98a6b1", "#3e6074");
      s +=
        rect(0, 0, 320, 89, grad("air", ["#8297af", top])) +
        rect(0, 89, 320, 101, grad("sea", [bottom, "#677f91"]));
      s += repeat(57, (j) =>
        line(
          (j * 67) % 313,
          96 + ((j * 37) % 95),
          ((j * 67) % 313) + 6 + (j % 31),
          96 + ((j * 37) % 95),
          j % 2 ? ivory : dark,
          1 + (j % 2),
          0.16,
        ),
      );
      s +=
        path("M207 95h29l-7 4h-17Z", "#485566") +
        line(219, 71, 219, 96, "#596478", 1) +
        path("M217 74L208 91H217Z", ivory, 0.52);
      break;
    }
    case "水面反射": {
      sky("#a7b6be", "#dac1ae", "#557e89");
      const trees =
        repeat(10, (j) => {
          const h = 14 + 37 * Math.sin(j * 2.1 + 0.5) ** 2,
            x = j * 36;
          const canopy = j % 2 ? "#3d665c" : "#435961";
          return (
            line(x, 65, x - 4, 65 - h, "#473d4b", 3) +
            repeat(6, (t) =>
              leaf(
                x + Math.cos(t * 2) * 11,
                59 - h + t * h * 0.14,
                15 + t,
                t % 3 ? canopy : "#627a61",
                Math.sin(j * t + 1) * 32,
              ),
            ) +
            stroke("M" + x + " 63l-2 -11 9 -9", "#3e4855", 2, 0.7)
          );
        }) + rect(0, 60, 320, 5, "#435443");
      const id = uid + "-bank";
      s += '<defs><g id="' + id + '">' + trees + "</g></defs>";
      const use = '<use href="#' + id + '"/>';
      s += group(rect(0, 0, 320, 65, "#f2cfad") + use, at(0, 65 * (p - 1)), p);
      // At zero the reflected strip fills the upper field, without a horizon.
      const y = 65 * p;
      s += rect(0, y, 320, 190 - y, grad("pool", ["#bdac9a", "#879fba", "#465e80"]));
      s += repeat(22, (j) => {
        const h = (170 - 105 * p) / 22,
          dy = y + j * h,
          dx = (1 - p) * 8 * Math.sin(j * 4);
        return (
          '<svg x="0" y="' +
          dy +
          '" width="320" height="' +
          (h + 0.4) +
          '" overflow="hidden">' +
          group(
            use,
            "translate(" + dx + " " + (y + 22 * h - dy) + ") scale(1 " + (-22 * h) / 65 + ")",
            0.77,
          ) +
          "</svg>"
        );
      });
      s += repeat(89, (j) =>
        line(
          (j * 47) % 320,
          y + 3 + (((j * 31) % 187) * (187 - y)) / 187,
          ((j * 47) % 320) + 5 + (j % 18),
          y + 3 + (((j * 31) % 187) * (187 - y)) / 187,
          j % 2 ? "#dbd5b1" : "#9097c4",
          1 + (j % 3),
          0.42,
        ),
      );
      for (const [x, y, r] of [
        [58, 98, 10],
        [251, 106, 8],
        [110, 157, 14],
        [286, 167, 12],
      ]) {
        s += repeat(7, (j) => {
          const X = x + Math.cos(j * 2.4) * r * 2.7,
            Y = y + Math.sin(j * 2.4) * r;
          return (
            leaf(X, Y + 2, r, "#36485a", -6) +
            leaf(X, Y, r, ["#8e9b69", "#b0bb8e", "#627c6e"][j % 3], -6) +
            leaf(X - 2, Y - 1, r * 0.55, "#b5b989", -4)
          );
        });
        s +=
          leaf(x, y - 3, r * 0.82, "#b46175", 9) +
          leaf(x - 3, y - 6, r * 0.62, "#f9bbba", 22) +
          leaf(x + 2, y - 7, r * 0.6, ivory, -35) +
          circle(x, y - 6, 1.8, "#edbb61");
      }
      break;
    }
    case "肖像分面": {
      s += rect(0, 0, 320, 190, "#829996") + path("M61 190L93 149L160 135L235 150L267 190", "#343141");
      const n = 161 + 30 * p,
        l = 106 + 17 * p,
        r = 212 - 8 * p;
      s +=
        path("M92 141L104 43L211 36L226 155Z", "#3f3334") +
        path("M103 43L219 45L" + r + " 119L" + (157 - p * 24) + " 155L" + l + " 115Z", "#dfaa72");
      s +=
        path("M149 48L" + n + " 108L" + (158 - p * 24) + " 154L" + l + " 115Z", "#bd6150", 0.25 + 0.75 * p) +
        path("M149 48L218 46L" + r + " 119L" + n + " 108Z", "#f1cb8d");
      s += path("M101 37L129 10L194 13L213 37L248 49L66 42Z", "#242636");
      for (const dir of [-1, 1])
        s += group(
          ellipse(0, 0, 14, 6, ivory) + circle(4 * p, 0, 5, dark) + line(-14, -11, 13, -9, dark, 3),
          at(161 + dir * 27 + 12 * p, 76 + dir * p * 11) + " rotate(" + dir * 25 * p + ")",
        );
      s += stroke("M157 68L" + n + " 108L154 108", dark, 3) + leaf(157 - 11 * p, 124, 16, "#8b3031", -20 * p);
      break;
    }
    case "未知空間": {
      sky("#526878", "#adc7bc", "#f5dba0", "#b38158");
      s +=
        ellipse(244, 107, 31, 2, "#98845e") +
        ellipse(229, 99, 6, 10, "#646355") +
        circle(259, 103, 5, "#cab884");
      const stone = grad("stone", ["#f5e6b9", "#c6ac82", "#66594c", "#463e42"], true);
      const form =
        artId === "2151"
          ? "M-12 0Q-43 -8 -19 -42C-3 -56 -40 -93 -16 -100Q15 -104 3 -61Q52 -91 29 -44L10 0Z"
          : "M-45 0Q-66 -40 -14 -58Q18 -83 40 -44Q14 -49 12 -30Q55 -38 47 0Z";
      s += group(
        path("M-31 0L85 -9L116 -4L22 3Z", "#715544", 0.65) +
          ellipse(0, 0, 23, 4, "#614e40") +
          path(form, stone) +
          ellipse(3, -35, 6, 11, "#564537"),
        at(112, 161, 0.36 + p * 1.03),
      );
      break;
    }
    case "分色": {
      const d = 1 + 3 * p,
        fmt = (x) => Number(x.toFixed(2)).toString(),
        palette = ["#d6b276", "#b67d8a", "#7798ae", "#537b9b", "#e8cc8c", "#73998b", "#c3949e", "#a6b8b0"];
      const panel = (x, distance, side) => {
        const step = 12 / distance,
          tile = 4 * step,
          id = uid + "-division-" + side;
        let marks = "";
        for (let row = 0; row < 4; row++)
          for (let col = 0; col < 4; col++) {
            const i = row * 4 + col,
              xx = col * step + step * 0.08,
              yy = row * step + step * 0.12;
            marks +=
              '<rect x="' +
              xx +
              '" y="' +
              yy +
              '" width="' +
              step * 0.84 +
              '" height="' +
              step * 0.76 +
              '" rx="' +
              step * 0.055 +
              '" fill="' +
              palette[(i * 5 + row) % palette.length] +
              '"/>';
          }
        return (
          '<defs><pattern id="' +
          id +
          '" patternUnits="userSpaceOnUse" x="' +
          x +
          '" y="32" width="' +
          tile +
          '" height="' +
          tile +
          '">' +
          marks +
          '</pattern></defs><g data-division-panel="' +
          side +
          '" data-relative-distance="' +
          fmt(distance) +
          '" data-angular-pitch="' +
          step +
          '" data-relative-density="' +
          fmt(distance * distance) +
          '"><rect x="' +
          x +
          '" y="32" width="144" height="120" fill="#b3a58f"/><rect x="' +
          x +
          '" y="32" width="144" height="120" fill="url(#' +
          id +
          ')"/></g>'
        );
      };
      s =
        paper +
        panel(8, 1, "near") +
        panel(168, d, "adjustable") +
        text(80, 21, "近距離 1×") +
        text(240, 21, "距離 " + fmt(d) + "×") +
        text(80, 175, "密度 1×") +
        text(240, 175, "密度 " + fmt(d * d) + "×");
      break;
    }

    case "筆觸": {
      const road = artId === "2135",
        label = road ? "沿樹幹與道路排列" : "沿麥田的起伏排列";
      // Both panels use identical underlying forms, stroke positions and pigments.
      // Only the local orientation field changes; this is not a reproduction.
      const panel = (x, q, side) => {
        const W = 150,
          H = 138,
          clip = uid + "-brush-" + side;
        let z =
          '<g transform="translate(' +
          x +
          ' 24)"><defs><clipPath id="' +
          clip +
          '"><rect width="150" height="138" rx="3"/></clipPath></defs><g clip-path="url(#' +
          clip +
          ')">';
        z +=
          rect(0, 0, W, H, road ? "#b9c3aa" : "#9cb2bf") +
          path("M0 49 Q32 34 68 47 T150 42 V138 H0Z", road ? "#81966c" : "#c4a64c");
        if (road) {
          z +=
            path("M71 47 L82 47 L127 138 H12Z", "#c6ad80") +
            path("M17 0 L30 0 L35 108 L22 109Z", "#75634d") +
            path("M113 0 L126 0 L119 93 L108 94Z", "#625948");
        } else {
          z +=
            path("M0 83 Q42 64 81 82 T150 75 V138 H0Z", "#d5b758") +
            path("M0 105 Q44 87 82 104 T150 98 V138 H0Z", "#c9a346");
        }
        for (let j = 0; j < 12; j++)
          for (let k = 0; k < 13; k++) {
            const i = j * 13 + k,
              xx = 5 + k * 11.7 + 1.8 * Math.sin(i * 2.1),
              yy = 6 + j * 11.4 + 1.4 * Math.cos(i * 1.7),
              sky = yy < 44 && !(road && ((xx > 18 && xx < 35) || (xx > 108 && xx < 126)));
            let target, palette;
            if (sky) {
              target = -0.15 + 0.38 * Math.sin(xx / 35);
              palette = ["#668d9e", "#d0d3c4", "#a5bac5", "#7c9dad"];
            } else if (road) {
              const trunk = (xx > 18 && xx < 35 && yy < 109) || (xx > 108 && xx < 126 && yy < 95),
                half = (yy - 47) * 0.56 + 5,
                onRoad = Math.abs(xx - 76) < half;
              target = trunk
                ? Math.PI / 2
                : onRoad
                  ? Math.atan2(yy - 47, xx - 76)
                  : -0.38 + 0.6 * Math.sin(xx / 27);
              palette = trunk
                ? ["#594d3e", "#968264", "#b3a37f"]
                : onRoad
                  ? ["#b59b74", "#dfcba2", "#9d8b70"]
                  : ["#587354", "#a5aa6c", "#677e70", "#b1b78a"];
            } else {
              target = -0.42 + 0.7 * Math.cos(xx / 28 + yy / 34);
              palette = ["#b98b35", "#e9cd72", "#9b853d", "#d9c263", "#7b855b"];
            }
            const random = ((Math.sin(i * 192.73) * 13257.1) % 1) * Math.PI - Math.PI / 2;
            let delta = target - random;
            while (delta > Math.PI / 2) delta -= Math.PI;
            while (delta < -Math.PI / 2) delta += Math.PI;
            const angle = random + q * delta,
              len = sky ? 9 : 9 + (i % 3) * 2;
            const dx = (len * Math.cos(angle)) / 2,
              dy = (len * Math.sin(angle)) / 2;
            z +=
              '<line x1="' +
              (xx - dx) +
              '" y1="' +
              (yy - dy) +
              '" x2="' +
              (xx + dx) +
              '" y2="' +
              (yy + dy) +
              '" stroke="' +
              palette[(i * 13 + j * 7) % palette.length] +
              '" stroke-width="' +
              (sky ? 2.4 : 3.2) +
              '" stroke-linecap="round" opacity=".88"/>';
          }
        return z + "</g></g>";
      };
      s =
        paper +
        panel(5, 0, "reference") +
        panel(165, p, "active") +
        text(80, 17, "固定對照") +
        text(240, 17, "調整方向") +
        text(160, 180, label);
      break;
    }

    case "厚塗": {
      const a = mix("#ffecaa", "#774326"),
        b = mix("#774326", "#ffecaa");
      s = paper + rect(10, 9, 300, 86, "#b9894c") + rect(120, 9, 40, 86, a) + rect(160, 9, 40, 86, b);
      s += repeat(31, (j) => line(12 + j * 9.5, 12, 14 + j * 9.5, 92, j % 2 ? ivory : dark, 1, 0.12));
      s +=
        rect(10, 171, 300, 10, "#986037") +
        path("M120 171L160 131V171Z", a) +
        path("M160 131L200 171H160Z", b);
      const x = 49 + 222 * p;
      s +=
        circle(x, 108, 6, "#b26031") +
        line(x, 108, 160, 131, dark, 1.6) +
        group(
          path("M0 0L-9 -4L-9 4Z", dark),
          at(160, 127) + " rotate(" + (Math.atan2(19, 160 - x) * 360) / tau + ")",
        );
      s += text(42, 156, "剖面");
      break;
    }
    case "彩色矩形": {
      const bg = "#c4ae89";
      s = rect(0, 0, 320, 190, bg);
      for (let j = 0; j < 10; j++) {
        for (let x = 6; x < 310;) {
          const w = 14 + Math.abs(Math.sin(x + j * 7)) * 35;
          s += rect(
            x,
            6 + j * 18 + 2 * Math.cos(x),
            Math.min(315 - x, w),
            13 + (j % 3),
            mix(
              bg,
              ["#f7b3ab", "#7196ac", "#8e863b", "#e3c65a", "#d27d78"][Math.floor(x * 13 + j * 7) % 5],
              0.09 + 0.91 * p,
            ),
          );
          x += w + 4;
        }
      }
      break;
    }
    case "低對比": {
      s = rect(0, 0, 320, 190, "#19191b");
      for (const x of [20, 163])
        for (const y of [12, 98])
          s += rect(x, y, 137, 80, mix("#19191b", x === 20 ? "#47444b" : "#383b41", 0.08 + 0.92 * p));
      break;
    }
    case "透明幾何": {
      const pink = artId === "2184";
      s =
        paper +
        rect(55, 21, 119, 123, pink ? "#2b9f98" : "#c08635") +
        path("M39 98L231 34L257 103L75 167Z", pink ? "#437596" : "#6d856b");
      s +=
        repeat(5, (j) => line(24, 55 + j * 25, 292, 12 + j * 25, dark, 2)) +
        repeat(pink ? 4 : 1, (j) => line(145 + j * 26, 16, 162 + j * 26, 179, dark, 3));
      const plane = pink ? "M102 53L267 32L251 147L126 168Z" : "M114 24L272 72L215 176L91 126Z";
      s += path(plane, pink ? "#ea9689" : "#5889ad", p) + stroke(plane, pink ? "#ae5351" : "#30506a", 1.5);
      break;
    }
    case "有機平衡": {
      s =
        rect(0, 0, 320, 190, "#973331") +
        path("M218 157L201 78Q241 63 217 22L294 47L271 144Z", ivory) +
        rect(67, 129, 36, 38, yellow);
      s += group(
        path("M0 74C-7 10 78 1 57 42Q25 66 57 101C97 154 48 183 30 153Q58 123 13 103Z", "#211e25"),
        at(13 + 112 * p, 3),
      );
      break;
    }
    case "空間": {
      sky("#8aabba", "#e8d5af", "#a8bbc4");
      s += rect(0, 103, 320, 87, "#346785", p) + line(0, 103, 320, 103, dark, 2, p);
      s +=
        path("M5 189L105 1L129 190ZM210 0L296 190H192Z", "#45708d", 0.44) +
        path("M55 0L246 190H97Z", ivory, 0.51);
      s +=
        path("M158 20L75 125L158 108ZM164 45V121L218 128Z", ivory, 0.84) +
        line(160, 18, 160, 140, dark) +
        path("M70 133L226 133L207 146H97Z", dark);
      s += path("M140 0L231 190H138Z", "#2f6379", 0.29);
      break;
    }
    case "冷暖": {
      const A = mix("#256699", "#e87839"),
        B = mix("#f49955", "#477eb2");
      s = rect(0, 0, 320, 190, B);
      if (artId === "bonnard") {
        s +=
          path("M0 65Q66 24 129 52Q227 -9 320 36V68Z", "#986d8c") +
          rect(0, 67, 320, 123, A) +
          path("M0 76L78 108L49 117L192 165L264 190H0ZM320 84L225 102L320 128Z", B);
        s += repeat(22, (j) =>
          leaf(88 + ((j * 39) % 216), 76 + ((j * 43) % 82), 7, j % 2 ? "#f4d58d" : "#c1c5ac", -5),
        );
        s += path("M0 112L83 153L42 155L123 190H0Z", "#80444b", 0.58);
      } else if (artId === "synchromy") {
        s += repeat(7, (j) =>
          group(
            path("M0 0L-93 -103A139 139 0 0 1 30 -135Z", j % 2 ? A : "#e0af51") +
              path("M0 0L-60 -65A89 89 0 0 1 20 -89Z", j % 2 ? B : A),
            at(158, 94) + " rotate(" + (j * 360) / 7 + ")",
          ),
        );
        s += circle(158, 94, 53, A) + path("M158 94L230 23L271 76Z", B) + circle(158, 94, 16, ivory);
      } else if (artId === "2161") {
        s +=
          stroke("M-4 91Q68 -21 122 94T327 44", "#5b3944", 29) +
          stroke("M91 195L183 13L298 73L203 178", "#dbb43e", 16) +
          rect(41, 16, 96, 84, ivory) +
          rect(84, 47, 133, 116, A) +
          rect(219, 20, 62, 69, "#627260");
      } else {
        s += repeat(9, (j) => path("M150 93L" + j * 40 + " 0l51 190Z", j % 2 ? "#fff0af" : "#594676", 0.32));
        s +=
          path("M155 7L174 7L194 109L254 185L207 185Q163 90 117 185H70L132 109Z", A) +
          path("M125 101H202L208 113H119ZM139 63H187L189 71H137Z", dark, 0.65) +
          path("M0 140L57 113L81 190H0ZM243 123L320 90V190H281Z", "#f3d287", 0.79);
      }
      break;
    }
    case "視角": {
      s =
        rect(0, 0, 320, 190, "#b4966d") +
        path("M0 0L204 14L54 190H0ZM320 33L181 190H320Z", "#736853") +
        path("M0 180L275 67L320 175Z", "#d4bc91");
      s +=
        stroke("M123 58Q177 51 129 114", dark, 9) +
        path("M55 45L118 45L139 147Q95 170 43 145L67 73L41 57Z", "#d2aa60");
      s +=
        path("M90 45L118 45L139 147L83 155Z", "#704738") +
        ellipse(86, 45, 33, 4 + 18 * p, dark) +
        ellipse(86, 45, 26, 2 + 15 * p, "#ead3a4");
      s += group(
        ellipse(0, 0, 79, 52, dark) +
          ellipse(0, 0, 75, 47, ivory) +
          ellipse(-7, 0, 43, 16, "#657d74") +
          path("M22 0L52 -21V21Z", "#657d74") +
          circle(-37, -4, 3, dark),
        "translate(222 119) scale(1 " + (0.14 + 0.86 * p) + ")",
      );
      break;
    }
    case "色面": {
      const shade = (c, k) =>
        grad(k, [mix("#fff2c5", c, 0.54 + 0.46 * p), c, mix("#403342", c, 0.23 + 0.77 * p)], true);
      const A = shade(artId === "2115" ? "#e99a49" : "#cc4f39", "a"),
        B = shade(artId === "sheeler" ? "#963536" : "#447761", "b"),
        C = shade("#efbd48", "c");
      if (artId === "2115") {
        s +=
          rect(0, 0, 320, 190, "#899757") +
          path("M151 52H177L296 190H22Z", A) +
          path("M0 55L26 17H108L131 55Z", C) +
          rect(12, 55, 101, 21, "#914837");
        for (const x of [58, 249]) s += rect(x - 9, 36, 18, 106, "#562f33") + ellipse(x, 34, 52, 44, B);
        for (const x of [124, 171])
          s += path("M" + x + " 103l-15 49h32l-8 -49Z", x === 124 ? C : B) + circle(x + 4, 94, 9, "#573836");
      } else if (artId === "2132") {
        s +=
          rect(0, 0, 320, 190, A) +
          repeat(35, (j) => leaf(12 + ((j * 47) % 309), 8 + ((j * 63) % 179), 17, "#f5b279", 53)) +
          rect(52, 134, 219, 56, B);
        s +=
          stroke("M136 61Q103 78 125 118M185 58L224 84L175 107", "#eda67a", 14) +
          ellipse(158, 40, 24, 27, dark) +
          ellipse(164, 44, 17, 21, "#eba379") +
          path("M135 56L180 59L185 116Q246 117 235 165L84 163Q70 135 140 111Z", C) +
          path("M131 102L189 103L205 126L161 112L119 146Z", B);
      } else if (artId === "sheeler") {
        s +=
          rect(0, 0, 320, 190, B) +
          path("M0 94L162 17V190H0Z", A) +
          path("M162 17L290 74V190H162Z", B) +
          path("M65 116L247 36L320 80L153 165Z", A) +
          rect(180, 0, 27, 125, B) +
          path("M0 190L320 82V111L69 190Z", "#f09a63");
      } else {
        s += rect(0, 0, 320, 190, "#88618c");
        for (const [d, c] of [
          ["M0 93Q109 145 54 -6L183 -7Q212 74 113 182L0 197Z", C],
          ["M308 -7Q210 13 218 92T106 200H320Z", B],
          ["M31 62Q116 -30 149 91T286 40Q201 196 74 126Z", A],
        ])
          s += path(d, c) + stroke(d, "#292429", 9);
      }
      break;
    }
    case "滲染": {
      s = paper;
      for (const [x, y, c, k] of [
        [99, 72, "#266e92", 3],
        [217, 112, "#d04a3f", 1],
      ]) {
        const d =
          "M" +
          repeat(100, (j) => {
            const t = (tau * j) / 100,
              r = 1 + 0.11 * Math.cos(5 * t + k) + 0.17 * Math.sin(3 * t) + 0.05 * Math.sin(41 * t);
            return (r * Math.cos(t)).toFixed(3) + " " + (r * Math.sin(t)).toFixed(3) + " ";
          }) +
          "Z";
        s += repeat(13, (j) =>
          group(
            path(d, c, 0.105 - p * 0.05),
            "translate(" +
              x +
              " " +
              y +
              ") scale(" +
              (35 + 37 * p + j * p * 2) +
              " " +
              (28 + 16 * p + j * p * 1.4) +
              ")",
          ),
        );
      }
      break;
    }
    case "疊色": {
      s = paper;
      for (const [d, c] of [
        ["M17 0Q84 312 217 0", "#1d6579"],
        ["M304 0Q186 348 72 0", "#8d2a42"],
        ["M32 0Q195 260 235 0", "#e8a329"],
        ["M282 0Q173 270 67 0", "#28344c"],
      ])
        s += path(d, c, 0.12 + 0.69 * p);
      break;
    }
    case "迭代": {
      s =
        paper +
        rect(0, 0, 320, 99, "#8cb9c5") +
        path("M0 34L216 146L0 190Z", "#cf815d") +
        line(0, 173, 272, 13, dark, 3) +
        line(22, 190, 297, 10, "#954641", 2);
      s += group(
        path("M50 0H226L262 190H50Z", "#e6c569") +
          path("M50 135L240 27L262 190H50Z", "#728d79") +
          line(51, 134, 240, 26, ivory, 4),
        "",
        p,
      );
      break;
    }
    case "拼貼": {
      s =
        paper +
        path("M0 0L185 0L52 190H0ZM320 190H124L320 34Z", "#486d81") +
        path("M0 84L320 12V43L0 168Z", "#b9523d") +
        path("M24 190L285 0L180 190Z", "#deac45");
      s += group(
        stroke("M0 38V0L20 23L40 0V38M58 0V24Q58 48 88 34V0", dark, 9) + rect(106, 0, 10, 39, ivory),
        at(24 + 149 * p, 138 - 98 * p) + " rotate(-12)",
      );
      break;
    }
    case "間距": {
      s =
        rect(0, 0, 320, 190, "#b7ab9a") +
        rect(0, 115, 320, 75, "#998371") +
        ellipse(109, 151, 92, 8, "#7c695c");
      const bottle = grad("porcelain", ["#b6aa94", "#f4ead6", "#e5ddca", "#aaa092"], true),
        jar = grad("jar", ["#746356", "#bb9474", "#927855"], true);
      s +=
        rect(45, 84, 66, 58, "#b08d62") +
        path("M45 84L57 78H118L111 84Z", "#dfc092") +
        path("M110 21H132V61Q151 70 151 82V149Q121 156 92 149V82Q92 70 110 61Z", bottle) +
        ellipse(121, 21, 11, 3, "#81786c");
      s += group(
        ellipse(-12, 162, 47, 5, "#76624f") +
          rect(-31, 99, 62, 61, jar) +
          ellipse(0, 99, 31, 6, "#d8bd98") +
          ellipse(0, 98, 26, 4, "#806654") +
          ellipse(0, 160, 31, 4, jar),
        at(130 + 115 * p, 0),
      );
      break;
    }
    case "同時對比": {
      s = rect(0, 0, 160, 190, mix("#888880", "#393638")) + rect(160, 0, 160, 190, mix("#888880", "#faf7df"));
      s +=
        '<g data-gray-pair="">' +
        rect(43, 58, 74, 74, "#b7b7ae") +
        rect(203, 58, 74, 74, "#b7b7ae") +
        '</g><rect data-bridge="" x="115" y="86" width="90" height="18" fill="#b7b7ae"/>';
      break;
    }
    case "平衡": {
      const w = 17 + 94 * p;
      s =
        paper +
        rect(0, 0, 84, 71, "#b4392e") +
        rect(0, 152, 57, 38, "#31518e") +
        rect(206, 0, 114, 71, "#c4c2b8") +
        rect(320 - w, 190 - w * 0.64, w, w * 0.64, "#edbe2c");
      s +=
        line(84, 0, 84, 190, dark, 6) +
        line(0, 71, 320, 71, dark, 6) +
        line(204, 0, 204, 190, dark, 4) +
        line(0, 151, 84, 151, dark, 4) +
        line(57, 151, 57, 190, dark, 4);
      break;
    }
    case "浮雕": {
      const a = p * 0.94,
        c = Math.cos(a),
        dx = 26 * Math.sin(a);
      s = rect(0, 0, 320, 190, "#e3d9c6") + rect(160 - 137 * c, 6, 274 * c, 178, "#f9f4e7");
      for (const [x, y, w, h, col] of [
        [-106, 25, 49, 126, "#302f32"],
        [-41, 25, 136, 40, "#b4ad9b"],
        [-38, 82, 68, 73, "#485a63"],
        [49, 80, 46, 75, "#d6cebc"],
      ]) {
        const l = 160 + x * c;
        s +=
          rect(l + 10 * c, y + 9, w * c, h, "#c0b5a4") +
          rect(l - dx, y, w * c + dx, h, "#aa4338") +
          rect(l - dx, y, w * c, h, col);
      }
      break;
    }
    case "肌理": {
      s =
        rect(0, 0, 320, 190, "#ccc1a8") +
        repeat(74, (j) => line(0, 2.6 * j, 320, 2.6 * j, j % 2 ? ivory : "#645847", 1, p * 0.64));
      for (const [x, y, a] of [
        [21, 25, 2],
        [107, 65, -5],
        [210, 19, 6],
      ])
        s += group(
          repeat(5, (j) => rect(j * 20, 0, 5, 108, "#252827") + rect(0, j * 26, 85, 4, "#252827")),
          at(x, y) + " rotate(" + a + ")",
        );
      s += line(17, 142, 304, 113, "#f2c637", 4) + line(65, 10, 65, 182, "#f2c637", 3);
      break;
    }
    case "光學": {
      s = paper + line(160, 12, 160, 178, "#dad1bf") + text(80, 174, "平滑表面") + text(240, 174, "起伏表面");
      const angle = ((10 + 45 * p) * tau) / 360;
      function ray(x, y, a, incident) {
        const len = 48,
          X = len * Math.sin(a),
          Y = -len * Math.cos(a);
        return (
          line(x, y, x + X, y + Y, incident ? "#b36720" : "#176961", 2.1) +
          group(
            path("M0 -6L-4 4H4Z", incident ? "#b36720" : "#176961"),
            at(x + 0.72 * X, y + 0.72 * Y) + " rotate(" + ((a * 360) / tau + (incident ? 180 : 0)) + ")",
          )
        );
      }
      for (const rough of [false, true]) {
        let y = 128;
        for (let j = -1; j <= 1; j++) {
          const x = (rough ? 240 : 80) + 29 * j,
            beta = rough ? (j * 8 * tau) / 360 : 0,
            dy = 14.5 * Math.tan(beta),
            cy = y + dy;
          s += path("M" + (x - 14.5) + " " + y + "l29 " + 2 * dy + "V146H" + (x - 14.5) + "Z", "#928470");
          s +=
            '<g data-ray=""><g stroke-dasharray="3 3">' +
            line(x, cy, x + 66 * Math.sin(beta), cy - 66 * Math.cos(beta), "#6e7475", 1.1) +
            "</g>";
          // Reflect the direction to the source about the facet normal.
          s +=
            ray(x, cy, -angle, true) +
            ray(x, cy, angle + 2 * beta, false) +
            circle(x, cy, 2.6, dark) +
            "</g>";
          y += 2 * dy;
        }
      }
      s += text(80, 33, "平行反射") + text(240, 33, "分散反射");
      break;
    }
  }
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 190" role="img" aria-label="' +
    esc(LABS[type].title + "，" + labResponse(type, v, artId)) +
    '">' +
    defs +
    s +
    "</svg>"
  );
}

const labFocus = {
  2089: "從衣裙看到草地，找出跨過人物輪廓的亮斑。",
  2222: "沿左側衣裙、孩子的帽子和草地，比較相鄰的光影。",
  henri: "從林間小徑看到右下方，對照亮斑和兩側深色樹幹。",
  2091: "比較庭院中白衣和桌布的亮面與背光面。",
  2097: "比較用餐者的衣服與桌布，觀察不同白色如何一起偏色。",
  2227: "對照白衣和綠色花盆上的反光，留意白衣亮暗兩面。",
  2115: "路面變平之後，遠近還能靠道路寬窄和人物大小辨認嗎？",
  2132: "看舞者服飾的明暗如何讓位給外輪廓和室內紋樣。",
  2164: "收起明暗，追蹤黑色曲線如何穿過黃、橙、綠與紫。",
  sheeler: "消去漸層，留意紅色斜面如何暗示建築轉角。",
  2124: "交換塔身與城市底色，追蹤塔的斜邊。",
  2161: "交換中央矩形和背景的冷暖，看看哪一塊更靠前。",
  synchromy: "追蹤中央圓面與外圈色帶如何交替。",
  bonnard: "交換大片海面與近岸的冷暖，留意遠山不動。",
};
function labResponse(k, v, id) {
  if (k === "筆觸" && v >= 70)
    return id === "2135"
      ? "右側樹幹的直筆和沿路延伸的斜筆，各有方向。"
      : "順著右側黃褐短筆，追蹤麥田的起伏。";

  if (k === "間距")
    return v < 46 ? "矮罐遮住瓶身的一部分。" : v < 65 ? "沿瓶身右緣找出窄縫。" : "桌面和牆色穿過器物之間。";
  if (k === "透明幾何")
    return v === 0
      ? "前層只留下邊框，底線連續。"
      : v === 100
        ? "前層蓋住底線，邊界造成前後感。"
        : "交疊區改變顏色，試著找出後方線條。";
  return LABS[k].responses[v < 30 ? 0 : v < 70 ? 1 : 2];
}
function labValue(k, v) {
  if (k === "分色") return +(1 + v * 0.03).toFixed(2) + "×";
  if (k === "光學") return +(10 + v * 0.45).toFixed(2) + "°";
  return v + "%";
}
let labSerial = 0;
const timers = new Map();
function inlineLabs(a) {
  const keys = STUDY_LABS[a.id] || [];
  return (
    '<div class="embedded-labs">' +
    keys
      .map((k, i) => {
        const d = LABS[k],
          uid = "inline" + ++labSerial,
          v = d.initial,
          n = keys.length > 1 ? " · " + (i + 1) + " / " + keys.length : "";
        return `<section class="lab embedded-lab" data-inline-lab="${k}" data-uid="${uid}" data-art-id="${esc(a.id)}" aria-labelledby="${uid}-title">
    <div class="lab-eyebrow">${k}${n} <span>技法示意 · 非原畫</span></div>
    <h4 id="${uid}-title">${d.title}</h4>
    <p class="lab-model-explanation">${labFocus[a.id] || d.note}</p>
    <div class="inline-svg">${labSVG(k, v, uid, a.id)}</div>
    <div class="lab-dial"><label for="${uid}-range">${d.control}</label><span class="lab-value">${labValue(k, v)}</span></div>
    <input type="range" min="0" max="100" value="${v}" id="${uid}-range" data-inline-range aria-valuetext="${labValue(k, v)}" aria-describedby="${uid}-note" style="--value:${v}%">
    <div class="lab-range-ends"><button data-bound="0">${d.start}</button><button data-bound="100">${d.end}</button></div>
    <p class="lab-readout" id="${uid}-note">${labResponse(k, v, String(a.id))}</p>
    ${k === "同時對比" ? '<button data-join aria-pressed="false">接通灰帶</button>' : ""}
    <div class="actions"><button data-inline-play aria-pressed="false">播放變化</button><button data-inline-reset>重設</button></div>
   </section>`;
      })
      .join("") +
    "</div>"
  );
}
function stopInline(el) {
  if (!timers.has(el)) return;
  cancelAnimationFrame(timers.get(el));
  timers.delete(el);
  const b = el.querySelector("[data-inline-play]");
  b.textContent = "播放變化";
  b.setAttribute("aria-pressed", "false");
}
function clearDetachedLabs() {
  for (const el of timers.keys()) if (!el.isConnected) stopInline(el);
}
function changeInline(el, v) {
  const { inlineLab: k, uid, artId } = el.dataset,
    input = el.querySelector("[data-inline-range]");
  el.querySelector(".inline-svg").innerHTML = labSVG(k, v, uid, artId);
  input.value = v;
  input.style.setProperty("--value", v + "%");
  input.setAttribute("aria-valuetext", labValue(k, v));
  el.querySelector(".lab-value").textContent = labValue(k, v);
  const note = el.querySelector(".lab-readout"),
    value = labResponse(k, v, artId);
  if (note.textContent !== value) note.textContent = value;
}
function playInline(el) {
  for (const other of timers.keys()) stopInline(other);
  const btn = el.querySelector("[data-inline-play]"),
    input = el.querySelector("[data-inline-range]");
  btn.textContent = "暫停";
  btn.setAttribute("aria-pressed", "true");
  const phase = (el.dataset.reverse === "true" ? -1 : 1) * Math.acos(1 - input.value / 50),
    start = performance.now();
  let last = 0;
  function frame(now) {
    if (!el.isConnected || document.hidden || !el.getClientRects().length) {
      stopInline(el);
      return;
    }
    if (now - last >= 32) {
      const angle = phase + ((now - start) * Math.PI) / 4300;
      el.dataset.reverse = String(Math.sin(angle) < 0);
      const v = Math.round(50 - 50 * Math.cos(angle));
      if (v !== +input.value) changeInline(el, v);
      last = now;
    }
    timers.set(el, requestAnimationFrame(frame));
  }
  timers.set(el, requestAnimationFrame(frame));
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) for (const el of timers.keys()) stopInline(el);
});
document.addEventListener(
  "scroll",
  () => {
    for (const el of timers.keys()) {
      const r = el.getBoundingClientRect();
      if (r.bottom <= 0 || r.top >= innerHeight) stopInline(el);
    }
  },
  { passive: true },
);
document.addEventListener("pointerdown", (e) => {
  if (e.target.matches("[data-inline-range]")) stopInline(e.target.closest("[data-inline-lab]"));
});
document.addEventListener("input", (e) => {
  if (!e.target.matches("[data-inline-range]")) return;
  const el = e.target.closest("[data-inline-lab]");
  stopInline(el);
  delete el.dataset.reverse;
  changeInline(el, +e.target.value);
});
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-bound],[data-inline-reset],[data-inline-play],[data-join]");
  if (!b) return;
  const el = b.closest("[data-inline-lab]");
  if (!el) return;
  const wasPlaying = timers.has(el);
  stopInline(el);
  if (b.hasAttribute("data-inline-play")) {
    if (!wasPlaying) playInline(el);
    return;
  }
  const join = el.querySelector("[data-join]");
  if (join && (join === b || b.hasAttribute("data-inline-reset"))) {
    const on = b === join && join.getAttribute("aria-pressed") !== "true";
    join.setAttribute("aria-pressed", String(on));
    join.textContent = on ? "分開灰帶" : "接通灰帶";
    el.classList.toggle("joined", on);
    if (b === join) return;
  }
  delete el.dataset.reverse;
  changeInline(el, b.hasAttribute("data-bound") ? +b.dataset.bound : LABS[el.dataset.inlineLab].initial);
});
