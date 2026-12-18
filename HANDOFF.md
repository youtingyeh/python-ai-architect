# 專案交接紀錄（HANDOFF.md）— 任何 AI 接手請先讀這份

> 這份檔案放在 GitHub 儲存庫根目錄，是**最權威的接手說明**。每個 AI 完成階段性工作後，都要更新這份檔案並推送；雲端硬碟 `Antigravity/python-ai-architect` 資料夾是備份。

## 進行中的工作（最新狀態寫在這裡）
- **2026-12-18 AI 工程技能地圖**。study.html#ai-levels/map/1 到 /4，依 Andrew Ng 的 The Batch 與 AI Dev NYC 2026 官網整理四個面向。ai-levels.js 的 engineering 陣列含 20 項技能、40 個課程 ID、四個自編機械手臂情境。study.js 用 showEngineering 顯示並從對應課程連回，入口也在目錄、AI 能力分階、手機更多選單。題目不計分，既有分階、217 課與 654 題不變。測試見 tests/ai-levels.test.cjs。
- **2026-12-18 機器人連動實驗**。第 35 課相機校正、第 37 課 VLA 與動作序列、第 81 課手臂搬運與 ROS 2、決策第 205 課兩步滾動規劃。三個實驗的網址見 README，demos.js 的分頁連結以 /位移/偏差（mm）傳值，規劃實驗使用無偏量測。第 81 課未指定實驗的舊網址仍指向 jepa-plan。無實機連線或模型推論。課文來源為 rewrite/、scripts/study-data.orig.js 及 study-decision.js。217 課的 ID、654 題與 quizVersion 維持不變。npm test 通過 75 項，Chromium 檢查 320、390、768、1024、1366 px。
- **2026-12-18 JEPA 教材與互動實驗**。第 35 課 ext-vision、37 課 ext-multimodal 在原文後追加，第 81 課 ai-physical1 擴寫原本評讀研究的小節。三個實驗由 demos.js 與 route.css 提供，從 study.html#lab-ext-vision/jepa-probe 可切換，皆為自編計算與不計分選擇題。原題庫和閱讀小節順序保留。參考文獻維護於 scripts/study-data.orig.js，課文維護於 rewrite，依序執行 python scripts/build_rewrite.py、python scripts/build_figs.py 與 npm test，提交生成的索引、搜尋、詞彙與三份按需載入課文。
- **2026-12-17 目錄分組與 AI 入口。**目錄依單元分組並可收合（`catalogGroups()`）：AI 依 L0～L7（就是各課的 stage），程式設計、量子、Lean 依連續的單元（同名單元再出現時標「（續）」），單元太零碎的板塊（決策，超過 12 段）改成每 10 課一組；預設只展開目前這課所在的組，讀者手動開關會記住（重繪目錄不會跑掉），搜尋或篩選時自動展開符合的組。所有課程連結仍在 DOM 裡（收合只是不顯示），所以 `#units a` 的數量不變。首頁 AI 卡片改連到 `#ai-levels`，該頁最上面新增「L0～L7 怎麼區分」：每級一張卡，寫課號範圍、課數、時間、你負責什麼、AI 負責什麼，並可直接跳到該級第一課；AI 目錄最上面也有「先看 L0～L7 怎麼區分」按鈕。測試：tests/catalog-groups.test.cjs。
- **2026-12-17 閱讀紀錄改成全自動（取代每節末的「記錄讀到這裡」按鈕）。**study.js 的「自動閱讀紀錄」區塊：閱讀線在畫面 30% 高度，停在同一節 2 秒或離開本課時記下 `bookmark`（節）與 `pos`（節內 0～1 位置），課首不記；一節要看到結尾且在畫面中停留約每秒 20 字（10～90 秒）才算讀過，存在 `read`；另記 `seen`（最後閱讀時間）與 `secs`（累計秒數）。`state.last` 只在真的讀了才更新（光打開一課不會改「續讀」）。課首按鈕會跳回精確位置；目錄顯示「讀 N%／已讀完」；「學習進度」視窗列出最近讀過的課。舊資料（只有 bookmark/marked）照常沿用。測試：tests/reading-record.test.cjs；tests/reading-helper.cjs 的 `readTo()` 用來在 linkedom 裡模擬捲到某節。
- **2026-12-16（深夜）網站改成按需載入課文，第一次打開快很多。**study.html 不再載入 4.5 MB 的 study-data.js，改載 `study-index.js`（約 107 KB gzip，含標題、小節名稱、答案鍵與預先算好的閱讀量），打開某課才載入 `lessons/<id>.js`，第一次搜尋才載入 `study-search.js`。這三者都由 `scripts/build_split.py` 產生（build_rewrite.py 結尾自動呼叫），**不要手改**；study-data.js 仍是完整資料，測試與工具照舊讀它。新增或改課後照常跑 build_rewrite、build_figs、npm test，並把 study-index.js、study-search.js、lessons/ 一起提交（CI 會檢查）。tests/lazy-load.test.cjs 比對「按需載入」和「一次載入全部」的畫面必須完全相同。另加載入防呆：study.html 的每個 defer 腳本都有 `onerror="__studyFail(...)"`，頁首內嵌小程式在檔案下載失敗、程式出錯或 8 秒還沒完成時顯示黃色提示與「重新整理」按鈕；study.js 跑完最後一行才設 `window.__studyBooted=true`。靜態 HTML 的課數改成「…／載入中…」，不再顯示過期的 203／612。**新增 defer 腳本時記得也加 onerror**（測試會檢查）。
- **2026-12-16（深夜）AI 板塊 82 課（含 22A）正文全部補到 30 分鐘以上（課號不變）。**build 指標 text 全部 ≥ 9,000。新增小節一律加在課末（有「Lx 檢查點」或「AI 板塊總結」就插在它前面），以實作、常見誤解、和 AI 一起做、模擬案例、本課在能力分階中的位置為主；新增的程式碼都實際執行過，輸出貼在課文裡，模擬數字都有標明。同日另修 12 題答案鍵錯置（已加測試）、外部連結檢查（新 workflow：.github/workflows/link-check.yml）、跨板塊「第 N 課」自動加超連結。詳見下方「2026-12-16（深夜）」紀錄。**程式設計（第 82～119 課）、量子、Lean 板塊仍有多課低於 9,000，未在本次範圍內。**
- **2026-12-16（夜）AI 板塊勘誤與銜接補強（課號不變）**。L0、L7 不再標成「本站自訂／可先跳過／選讀」，L0～L7 是同一條路線、同一組色階。勘誤：恢復被重排工具誤改的 Microsoft 課程編號（第 28、29、30、44、61 課等的「Generative AI for Beginners 第 N 課」要等於該課 id 的數字）、修正錯誤的課號引用與跨板塊「學過」說法、修好第 10 課 micrograd 進階解法的執行錯誤、清掉 7 題詳解的「。，」、更新過時模型名稱。補強：每一級最後一課加「Lx 檢查點」小節、第 57 課加交接契約實作、新增 5 個名詞解釋。**之後用 /tmp/ro/reorder.py 這類工具重排時，要排除外部課程編號（「Beginners》第 N 課」）。**
- **2026-12-16（晚）AI 板塊依 L0～L7 重新排序（課號已改！）**。AI 81 課＋補充課現在依能力等級排列：L0 基礎原理 1–20、L1 21–25（補充課 `ai-boundaries` 改為 **22A**）、L2 26–40、L3 41–53、L4 54–59、L5 60–71、L6 72–79、L7 前沿視野 80–81。程式設計、量子、Lean、決策板塊課號不變。**順序的唯一依據是 `ai-levels.js` 的細階**（每課只放在一個細階的 core／support），`tests/ai-levels.test.cjs` 會檢查 AI 板塊順序依細階遞增、每課 `bridges[id].prev` 等於實際上一課。新增或移動 AI 課時，要同時改 `scripts/study-data.orig.js` 的位置、`ai-levels.js` 的細階與前後兩課的 bridges。
- **2026-12-16 AI 能力分階（L1～L6 細階）**。新頁 study.html#ai-levels（上方選單、手機「更多」、首頁說明區都有入口）。資料在 `ai-levels.js`：六級 × 三細階＝18 個細階，每階有能做到、週報例子、證據、自我檢查、核心課、補強課與決策板塊補強；另有「原理層」（第 3–5、8、11–16 課）與「前沿視野」（第 80、81 課）兩組。以課程 id 對照，課號自動計算。**新增 AI 課必須放進某個細階或分組，否則 tests/ai-levels.test.cjs 會失敗。** 課程頁標題下方顯示細階，目錄顯示代號，搜尋可用代號。部署清單 pages.yml 已加入 ai-levels.js。
- **2026-12-15 全站指數與科學記號校對**。實際課程需合併 study-data.js、study-decision.js、study-gaps.js，共 217 課、654 題。40 課調整顯示或算例。純數字採用 10⁹、10⁻⁹，複雜次方請用行內公式並以大括號包住完整指數。可執行的 Python、Lean、正規表示式保留原生運算語法。第 1 個決策單元 decision-first-principles 分步計算 7B 權重容量及讀取下限。q5 的平衡函數例題在獨立均勻有放回取樣下，查詢 11 次才降至 1/1024。原 8 課舊題版號以 quizCompatibility 精確對應，正解索引不變。請用 python scripts/build_rewrite.py、python scripts/build_figs.py 重建後跑 npm test，包含 tests/notation.test.cjs。
- **2026-12-14 加入 Dent 影片 NJ-tnablU7U**。依影片公開說明、章節與 Felix Rieseberg 原文延伸，第 27 課補專家方法，第 28 課用兩店月報比較決策目標，第 44 課練習當機驗收。兩個自編案例可由 study.html#lab-ms-lesson-05/decision-desk 及 study.html#lab-ext-harness/crash-check 互連，不計分。共 172 課、519 題。來源在 scripts/study-data.orig.js，課文在 rewrite/ms-lesson-04.txt、ms-lesson-05.txt 與 ext-harness.txt。依序執行 python scripts/build_rewrite.py、python scripts/build_figs.py 和 npm test。
- **2026-12-13 新增第 27A 課，AI 的知識邊界與不確定性**。全站 172 課、519 題，AI 板塊 82 課。第 27、37、71、79 課提供延伸入口。原 171 課順序與資料保留。補充課以 supplement 標示，顯示課號請用 study.js 的 lessonLabel，勿直接將陣列索引視為課號。課文在 rewrite/ai-boundaries.txt，六題測驗、來源與 Python 範例在 scripts/ai-boundaries.json，build_rewrite.py 載入後插入 ms-lesson-04 與 ms-lesson-05 之間。維護時勿再把這課加入 study-data.orig.js。
- 互動在 demos.js，深連結為 study.html#lab-ai-boundaries/question-check、#lab-ai-boundaries/meaning-spread、#lab-ai-boundaries/answer-gate。第一項只用本頁選項生成提問，不保存原文。第二項按人工分組計算經驗熵，第三項使用十筆假資料，調整數字請同步修改 Python 與測試。依序執行 python scripts/build_rewrite.py、python scripts/build_figs.py、npm test。已檢查 Chromium 320、390、768、1024、1366 px 的三項互動、書籤、六題計分與重載。
- **2026-12-13 第 164–166 課物理教材與實驗**。沿用 phys4、phys5、phys6 的原小節順序，在後方增補變分與辛積分、相對論與接收站時間戳、真空電磁波與取樣反例。三課依 study.js 的字元估算分別約 31、31、32 分鐘，包含程式碼。互動見 demos.js 的 orbit、spacetime、maxwell。第 164、166 課修訂部分題幹與解析，答案位置不變。study.js 僅對 quizCompatibility 列出的新舊版號配對沿用舊答案及成績。其餘 168 課資料與 df7b933 相同。
- 維護時修改 rewrite/phys4.txt 至 phys6.txt 和 scripts/study-data.orig.js，依序執行 python scripts/build_rewrite.py、python scripts/build_figs.py、npm test 與 python scripts/check_lean.py /path/to/lean。新增的 Lean 4.36.0 驗證限於有理數代數推論。物理章的 Python 程式改由 tests/physics.test.cjs 執行，第 165 課另有一段 Mathlib 示意未編譯。三個實驗以 Chromium 模擬 320、390、768、1024、1366 px。
- 全站仍有 133 課在目前介面顯示的估計閱讀時間低於 30 分鐘。若按未四捨五入的 9,000 字元門檻則為 141 課。可從篇幅最短的 phys8、phys3、phys7、phys9 開始，保留既有小節索引。估時不能取代實讀測試。
- **2026-12-13 介面與教材更新**。正式入口仍是 study.html。960px 以下使用底部導覽與原生 dialog 目錄，較寬的畫面使用雙欄及可收合側欄。相同 DOM 在兩者間移動。按課號可跨領域搜尋，右上「學習進度」可回到已存小節及匯出、還原。沿用 python-ai-reading-v1，以 marked 區分新存的第一節書籤和預設位置。舊版 bookmark > 0 自動視為有標記，0 無法還原使用者當時的意圖。來源統計依 refs 產生。
- 保留 171 課、513 題、章節原順序與 quizVersion。第 49、50 課接在原有小節後，補上服務目標和佇列容量實驗及參考資料。互動見 demos.js，網址為 study.html#lab-obs1、study.html#lab-cloud1。第 1 課、27 課兩個單選練習及第 116 課提示快取算例沿用既有版本。兩個新增實驗只示範明列的假設。
- 驗證包括重建、36 項 Node 測試、Chromium 在 320、390、1366px 逐課檢查閱讀和測驗的水平溢出，以及 320、390、768、1024、1366px 的目錄、書籤、作答、匯入匯出及實驗操作。尚未以實體 iOS 或 Android 裝置測試。
- **2026-12-13：新增 6 課並重排課號，全站 171 課／513 題。**AI 1–81（新增 77–81：`ai-sci1`、`ai-sci2`、`ai-sci3`、`ai-frontier1`、`ai-physical1`）、程式設計 82–119、量子 120–146（新增 146：`q-ai1`）、Lean 147–171（lean1–14 = 147–160、phys1–10 = 161–170、setup1 = 171）。課程 id、網址、書籤不變；「第 N 課」已依 id 重新對應。同日另修正圖解被術語底線破壞的錯誤（study.js 的 termify 略過 SVG），並更新過時內容（推理模型的思維鏈、Responses API、舊模型名稱、passlib、NISQ／量子霸權用語）。詳見檔尾 2026-12-13 條目。
- 2026-12-11：第 1 課加入 Angel 的 Claude 工作用法案例與即時回饋選擇題；第 111 課補充 API 提示快取的計費算例。既有課號及章末測驗不變。
- **2026-12-10（最新）：合併 `feat/google-certs` 並整合 9 堂 Google 專業證照原創課，全站 165 課／495 題／1,273 筆術語。**AI 1–76（新增 71–76：`gai1`、`gda1`、`gda2`、`gda3`、`gsec2`、`gai2`）、程式設計 77–114（新增 112–114：`gsec1`、`gpm1`、`gpm2`）、量子 115–140、Lean 141–165（lean1–14 = 141–154、phys1–10 = 155–164、setup1 = 165）。既有課程 id、網址、書籤與 quizVersion 全數保留不變。另於根目錄新增 `MULTI-AI-PROTOCOL.md` 建立多 AI 平行協作三口令（`平行開工`、`交卷`、`收尾合併`）。
- 2026-12-10：新增 6 課並第二次重排課號，全站 156 課／468 題。AI 1–70、程式設計 71–105、量子 106–131、Lean 132–156（lean1–14 = 132–145、phys1–10 = 146–155、setup1 = 156）。課程 id、網址、書籤、成績不變；本檔更早條目的「第 N 課」多為當時舊課號，以 id 為準。詳見檔尾「2026-12-10：回頭檢查教材來源，補六課並重寫來源表」。
- 2026-12-09：第 27 課會議紀錄小節補上 Osmani 寫作審稿案例與 summary-review 三選一練習。章末 refs 收錄原文，練習即時回饋、不寫入成績；原章節索引與測驗不變。
- 2026-12-09：在 Claude 的文字、圖解與四個互動示範（0fe860e）之上，加入 Lean 13 的 Z/X/Y 量測實驗與 Lean 14 的 CNOT／獨立副本比較。可直接開 study.html#lab-lean13、#lab-lean14。課數與題庫版本不變。互動介面在 study.js、route.css；章末證明與來源在 scripts/study-data.orig.js。noSharedCloner 驗證重疊量平方在守恆與乘積規則下的推論，不含一般量子通道的形式化。修改時先拉取最新 main，再重建資料、跑 npm test 與 scripts/check_lean.py；勿用舊版 study-data.js 覆蓋精簡稿。
- 2026-12-08：新增 Lean 5–14（第 136～145 課），現為 AI 51、程式設計 33、量子電腦 26、Lean 14，共 124 課 372 題。原 114 課資料和 quizVersion 逐項相同。新章在 rewrite/lean5.txt 至 lean14.txt，標題、來源、navName、推演和試題在 scripts/study-data.orig.js。正文含 Lean 4.36.0 的步驟前狀態，章末互動顯示指令後狀態；更新證明時一併對照。重建用 python scripts/build_rewrite.py；執行 python scripts/check_lean.py /path/to/lean 以及 npm test。測過 390 與 1366 px 的導覽、推演、書籤、選擇題與計分。量子章只以核心庫檢查文內明列的簡化模型，不宣稱完整形式化一般量子通道。
- 2026-12-07：現有 114 課，依 track 分為 ai（1–47、81–84）、programming（48–80）、quantum（85–110）、lean（111–114）。課號和舊題版號保留，前後課與測驗依板塊排序。第 132～135 課對應《How LEAN Works?》第 1–4、5–7、8–10、11–14 集，正文原稿在 rewrite/lean1.txt 至 lean4.txt。proofSteps 的指令、狀態與 walkthrough 同序，為站內分步示範。重建後可用 python scripts/check_lean.py /path/to/lean 檢查 51 段正文及 8 段章末程式（Lean 4.36.0）；外部大型專案為文件導讀。24 項測試通過，另以 390、768、1366px 驗證分區、步驟、答題及續讀。以下為歷史紀錄。
- 2026-12-06：網站共 110 課，另有[錯題導讀跨課案例](https://youtingyeh.github.io/python-ai-architect/study.html#case-ext-project-choice)。依 Addy Osmani、Greg Isenberg 的兩篇選文，把選題、任務交代、分工、記憶、評測、去留決策分別接在第 2、27、43、42、44、63 課的最後。六段共約 9,200 字，課內與連讀共用正文，數據均為教學假設；六題獨立練習不改原測驗版本、成績或續讀位置。建置時 `rewrite/<id>.txt` 的 `@case` 同時是一般課文小節，需搭配 `scripts/study-data.orig.js` 的 `caseQuiz`，網址為 `study.html#case-<id>`。本機 22 項測試通過，已在 390、1024、1366px 檢查案例版面及答題換頁。
- 2026-11-27 23:45：使用者要求把課程擴充到至少 100 課，新增「量子計算專題」（第 108 課起，id 用 `q1`、`q2`…），內容參考 IBM「Quantum Machine Learning with Qiskit」、openHPI「Quantum Machine Learning」、GitHub「Learn-Quantum-Machine-Learning」，以及 2024～2026 的權威論文與綜述。可與 AI 無關。
- 課程規劃（stage「量子計算專題」，track 用 `eng`，課號 87 起）：q1 數學語言｜q2 單一量子位元與布洛赫球｜q3 多量子位元與糾纏｜q4 測量、隱形傳態、混合態｜q5 Deutsch–Jozsa／Bernstein–Vazirani｜q6 Grover｜q7 QFT 與相位估計｜q8 Shor 與資源估計（Gidney 2025：<100 萬雜訊量子位元、約一週）｜q9 雜訊與 NISQ、錯誤緩解｜q10 錯誤更正（Willow 2024 低於門檻、d=7 每輪 0.143%）｜q11 硬體平台（含 Harvard/MIT 3000 原子連續運作，Nature 2025）｜q12 VQE／QAOA｜q13 QML I（編碼、變分分類器、data re-uploading、參數平移）｜q14 QML II（核方法、QGAN、貧瘠高原、去量子化）｜q15 量子優勢現況（Quantum Echoes 2025 可驗證優勢）｜q16 量子密碼學（BB84 QKD、量子隨機數、QKD vs PQC；使用者 23:46 追加要求）｜q17（第 124 課）各大量子電腦陣營：領導者、進展、優勢與比較（使用者 23:52 追加；資料查到 2026-11，含 IBM Nighthawk/Loon 與 2026-07 量子優勢示範、Google Willow+中性原子團隊 2026-03、Quantinuum Helios 98 位元 99.921%、IonQ 99.99%、QuEra/Harvard、Atom Computing、Infleqtion、PsiQuantum、Xanadu、Microsoft Majorana 2（2026-06，公司宣稱）、AWS Ocelot、D-Wave、祖沖之 3.0、Diraq/imec）
- 進度（2026-11-28）：q1–q17 已全部註冊於 study-data.orig.js，網站共 103 課；測試已同步（21 項全過）。每課已補「常見疑問」「延伸練習」，q6／q7／q12 另加「觀念串連」，UI 閱讀時間約 24～33 分鐘。若要再加長，可在 `@section 動動腦` 前插入新段落（工具：/home/claude/tools/insert.py 的做法即是如此）。
- 2026-11-28 中午：使用者要求「各陣營要有論文依據，依量子電腦種類每章介紹一種，找最經典論文並加上最新成果」。已新增 q18–q24（第 125～131 課）：q18 超導、q19 離子阱、q20 中性原子、q21 光子、q22 半導體自旋、q23 拓撲與玻色子、q24 量子退火。每課結構：開場→經典論文（附期刊卷期）→原理→里程碑→2025～2026 最新成果（標明同行評審／預印本／公司公告）→優勢與挑戰→和 AI 一起做→常見疑問→延伸論文閱讀路線與練習→動動腦→重點整理。程式在 /home/claude/tools/q_code.py、測驗在 q_meta.py（工具不在 repo 內；如需重建，請直接編輯 scripts/study-data.orig.js 中對應 id 的 example/solution/quiz）。網站共 110 課，21 項測試全過。

- **最後更新時間**：2026-11-28 中午 (UTC+8)，第 108～131 課完成並部署
- **GitHub 儲存庫**：`https://github.com/youtingyeh/python-ai-architect`（`main` 最新 Commit：`4dd1d502dfed3c979a6647f43cea51e2f4fd0481`）
- **GitHub Pages 線上網站**：`https://youtingyeh.github.io/python-ai-architect/study.html`
- **Google Drive 雲端資料夾**：`Antigravity/python-ai-architect`（Folder ID: `1RRsAeWhZ3v4wfF4m-MlzQqdIM2I2wwfc`）
- **本次同步的雲端檔案**：本交接檔、`study-data.js`（86 課建置產物）、`python-ai-architect-progress-bundle-86.zip`（與 GitHub `4dd1d50` 一致的完整專案，121 個檔案）

---

## 1. 目前專案狀態：86 課

| 範圍 | 課號 | 原始檔 |
|---|---|---|
| AI 主線 | 第 1～12、14～18、20～33、35～37、39～45、48、51、54、61～63 課 | `ext-*`、`ms-lesson-*`、`w34`～`w36`（詳見 Antigravity 前一版交接） |
| 後續工程延伸 | 第 71～103 課 | `w1`～`w33` |
| **【新增】AI 資安與量子前沿** | **第 55～58、106～107 課** | **`w37`～`w42`**（stage：`後續延伸：AI 資安與量子前沿`，track：`eng`） |

### 新增的 6 課
- 第 55 課 `w37`：AI 應用資安：OWASP LLM 十大風險（2025 版，提醒讀者查看 2026 新版）
- 第 56 課 `w38`：提示注入與 Agent 權限防護（致命三件套、最小權限、人工確認、隔離模式、紅隊回歸測試）
- 第 57 課 `w39`：MITRE ATLAS 與 AI 紅隊測試（規避／投毒／竊取／濫用四大類）
- 第 58 課 `w40`：用 AI 做資安防守（SOC、告警疲勞、異常偵測 ＋ LLM 摘要、學習資源）
- 第 106 課 `w41`：量子計算白話入門與後量子密碼（干涉、邏輯量子位元、Shor、NIST IR 8547：2030 不建議／2035 不允許）
- 第 107 課 `w42`：量子與 AI（AlphaQubit／AlphaQubit 2、AlphaTensor-Quantum、Quantinuum×Hiverge Hive、量子機器學習現況、Qiskit／PennyLane 學習資源）

每課都有：課文（rewrite/w3x.txt）、可執行的 Python 範例與參考實作、5 步逐步拆解、3 題測驗（答案位置已平衡）。UI 預估閱讀時間 27～30 分鐘。

### 「和 AI 一起做」段落（使用者要求：實務課要教如何與 AI 互動合作，而非單純技術）
- 第 55～58、71～103、106～107 課（`w1`～`w33`、`w37`～`w42`）**每課都新增一節** `@section 和 AI 一起做：……`，放在「動動腦」之前。
- 內容固定包含：適合交給 AI 的事、一段範例提示（code block）、怎麼檢查 AI 的產出、哪些判斷不能交給 AI。
- 交叉引用使用目前的課號（AI 主線 1～47、工程 48～80、新課 81～86）。

### 其他本輪修改
- `study.html`：課程安排說明、計數器與篩選按鈕改為 86／39。
- `tests/study.test.cjs`：改為驗證 86 課，並檢查第 55～58、106～107 課為 `w37`～`w42`。
- `tests/review-regressions.test.cjs`：新課的範例與參考實作加入 Python 實際執行測試。
- `README.md`：加入第 55～58、106～107 課與「和 AI 一起做」說明。
- `npm test`：21 項全部通過。

---

## 2. 維護與建置流程（接手 AI 必讀）

- 課文單一來源：`rewrite/<lesson_id>.txt`（`@section 標題`、`@term 名詞`；Markdown 表格不會渲染，請用清單）
- 程式範例／逐步拆解／測驗單一來源：`scripts/study-data.orig.js`（新增課程要在這裡加一筆，`sections` 留空由建置填入）
- 建置：`python scripts/build_rewrite.py` → 產生 `study-data.js`、`glossary.js`（CI 會檢查兩者與原始檔一致）
- 測試：`npm ci && npm test`
- 測驗規則：答案位置要平衡（目前各位置 64～65 題），正解不要總是最長的選項（測試門檻 < 55%）

---

## 3. 後續可選方向（尚未執行）

1. 把第 55～58、106～107 課中閱讀時間 27 分鐘的幾課（w38、w39、w40）再補到 30 分鐘。
2. 第 1～12、14～18、20～33、35～37、39～45、48、51、54、61～63 課（AI 主線）目前**沒有**加「和 AI 一起做」段落（使用者這次只要求實務工程課與新課）；若使用者需要，可比照加入。
3. Antigravity 前一版交接列出的選項仍有效：首屏效能（study-data.js 已約 2.1 MB，可改按需載入）、清理舊版轉址資產。
4. 量子與資安領域變化快：OWASP 2026 版清單、NIST 後續簽章演算法、量子硬體里程碑，建議每季複查課文中的數字與時程。

---

## 4. 給下一位 AI 的指令與算力保護規則

1. 接手開場：「請用 gdrive 讀取我 Google 雲端硬碟 `Antigravity/python-ai-architect` 資料夾內最新的交接檔（本檔），或直接抓 GitHub `youtingyeh/python-ai-architect` 最新 `main`，接續專案。」
2. **使用者不會讓兩個 AI 同時運作**：輪到你時，代表前一個 AI 的額度已用完，直接從 GitHub 最新版接著做；發現前一位的錯誤，確認後直接修正。
3. **算力保護**：完成階段性修改、或察覺額度快用完前，**優先**把最新交接檔、`study-data.js` 與專案壓縮包同步到 Google Drive `Antigravity/python-ai-architect`。
- 2026-12-01 全站檢查：21 項測試通過、CI 正常；逐一核對 1,037 處「第 N 課」交叉引用，修正 5 處（w28、w30、q3 的自我引用，w10 把「重試」誤指第 72 課改為第 30 課，ms-lesson-00 的「第 00 課」改為「對應課程的第 00 課」）；抽查新課 DOI（Willow、Aurora、Ocelot、6100 原子）皆正確。GitHub 寄來的 886dd03 失敗通知是 11/27 的中途草稿版本，已被後續成功部署取代，無需處理。
- 2026-12-08 圖解與精簡（Claude 接手，避開 Lean 檔案）：
  - 新增圖解機制：課文中單獨一行 `[[fig:名稱]]` 會由 `study.js` 的 `fmt()` 換成 `figs.js` 裡的 SVG 圖（含說明文字與 aria-label）。`figs.js` 由 `python3 scripts/build_figs.py` 產生（CI 會檢查產出一致）；要新增圖，在 `scripts/build_figs.py` 加 `reg(...)`，再把標記插進對應 `rewrite/<id>.txt`。`tests/figs.test.cjs` 檢查：標記都有對應圖、每張圖只用一次、SVG 格式、課頁真的會畫出圖。
  - 已加 25 張圖：ext-tensor（維度、廣播）、ext-autograd（計算圖）、ext-split、ext-classification（混淆矩陣）、ext-training（五步驟）、ext-overfit（兩條曲線）、ext-attention（因果遮罩）、ms-lesson-15（RAG 流程）、ms-lesson-17（Agent 迴圈）、ext-inference（Prefill/Decode）、w5（Git 區域）、w6（HTTP 旅程）、w10（ER）、w22（CI）、w24（C4）、w28（Cache-Aside）、w29（佇列）、w30（負載平衡）、w38（致命三件套）、q2（布洛赫球）、q3（貝爾電路）、q6（Grover 旋轉）、q8（Shor 分工）、q10（表面碼）。
  - 文稿精簡：移除約 80 處開場的「這一課會依序學…」目錄式段落與「學完這一課你會…」勵志式結尾（頁面本來就有章節目錄）；課程對應來源仍在每課的來源欄。正文與「常見疑問／延伸練習」未大幅刪減（內容是實質講解）。各課閱讀時間因此略降。
  - 沒動 `rewrite/lean*.txt`（ChatGPT 的 Lean 課程）。
- 2026-12-08 全站勘誤（非 Lean 課）：機械掃描（雙標點、成對括號／粗體、簡體字、反引號、課文內 Python 區塊語法）無問題；用程式核對課文中的算式（KV 快取、量化記憶體、延遲、期望損失等）皆正確；交叉引用的概念再抽查一輪。修正：ext-context 把「交叉編碼器」誤指第 33 課 → 第 32 課重排模型；ext-inference KV 快取小結的格式；q8 的 NIST IR 8547 由「草案」改為 2026-10-27 正式版（兩個年份不變）；ext-mcp 補上 2025-12 MCP 捐給 Linux Foundation 旗下 AAIF；w37 補上 OWASP LLM Top 10 2026 版（2026-08 發布）的排序變化，並註明本課沿用 2025 年版編號。已驗證無誤：OWASP 2025 十項名稱、FIPS 203/204/205、MITRE ATLAS 描述、Mixtral 46.7B／12.9B。尚未能逐一查證：李宏毅／Karpathy 課程日期、公司產品版本、量子專題內公司公告數字（已標示為公司公告）。

## 2026-12-08 互動小工具
- 新機制：課文中一行 `[[demo:name]]` → `study.js` 的 `fmt()` 換成 `<div class="demo" data-demo="name">`，lesson 渲染後呼叫 `window.initDemos`（`demos.js`，手寫、非生成）。
- 已有 4 個：threshold（ext-classification，門檻→混淆矩陣/精確率/召回率）、softmax（ext-attention，縮放→權重）、bloch（q2，θ/φ→測量機率）、grover（q6，n 與 k→成功機率曲線）。靜態圖仍保留在其前。
- 測試：`tests/figs.test.cjs` 新增 demo 存在與初始化檢查（共 28 項）。CI 會複製 `demos.js` 到 `_site`。Lean 課未動。
- 未在真實瀏覽器驗證（沙箱連不到 github.io），請在網站上實際拖拉確認。

## 2026-12-09 外部文章整理
- 使用者給 4 個連結：X 貼文（rwayne，網站禁爬，沒讀到）、claude-world Skills 指南、Anthropic agent 電子書頁（需填表，只有目錄頁）、idataagent Claude Code 進階指南。
- 以原始來源驗證後加入：ms-lesson-17「固定流程的五種常見組合」（Anthropic Building effective agents）；ext-context 的 Agent Skills 格式與三層載入（agentskills.io 規格）；ext-harness 的 Claude Code Hooks 例子（官方 hooks 文件，exit 2 阻擋）。對應 refs 已加入 scripts/study-data.orig.js。
- 刻意沒加：Claude Code 指令/功能清單（/loop、--worktree、/effort 等，變動快、非概念）、第三方文章的實務者名單與事件案例（未驗證）。
- 補充（同日）：使用者貼了 X 全文（rwayne 對 Anthropic〈How Anthropic's engineers turn ideas into AI agents〉的評論加中譯）。已對照原文（claude.com/blog/how-anthropics-engineers-turn-ideas-into-ai-agents，2026-12-07，Abby Sticha）後，在 ms-lesson-17 新增「從原型到上線」一節（5 階段 13 步精華、驗收標準事先書面確定、評測集規則、hill climbing、shadow mode、維運）並加 ref。評論者個人意見（混合模型、專業領域小模型）未寫入教材，因為屬個人觀點、非原文內容。

## 2026-12-09 新增進階課 cc1／cc2（第 104、105 課）
- 使用者要求把 Claude Code 的指令與功能清單放進進階課。新增 `rewrite/cc1.txt`（請求 vs 強制、驗證檢查、CLAUDE.md、權限與沙盒、hooks、掌控對話）與 `rewrite/cc2.txt`（技能、子代理、MCP、無人值守五問、排程、worktree 平行、成本與 effort）。資料在 `scripts/study-data.orig.js` 結尾，id `cc1`、`cc2`，track `programming`，stage「AI 輔助開發（進階）」，排在陣列最後，所以既有課號（含 Lean 111–124）不變。
- 內容依 code.claude.com 官方文件（best-practices、hooks、skills、sub-agents、scheduled-tasks）2026-12 版核對；產品指令常變，課文已標明以官方為準。**更新時要重新對照官方文件。** 沒有收錄第三方文章（idataagent）的未驗證項目。
- 連動修改：tests/study.test.cjs（126 課、378 題、程式設計 35、Lean 切片 110–124）、study.html（進度 126、來源說明）、README。程式設計板塊現為 35 課（48–80 與 125–126）。
- 同日參考內容排查：掃過全站 259 個不重複參考連結（論文／課程多半已是對應課的主體；X 貼文被網站禁爬）。把原先只掛連結、內容沒進教材的三篇 Anthropic 工程文章補進正文：ext-harness（第 44 課）新增「替代理建評測」（Demystifying evals：任務／試驗／評分器、三種評分器、pass@k 與 pass^k、能力 vs 回歸評測、20–50 題起步與陷阱）與「任務太長…怎麼交接」（Effective harnesses for long-running agents：初始化代理、JSON 功能清單、進度檔＋git）；ext-mcp（第 45 課）新增「設計給代理用的工具」（Writing effective tools for agents）。尚未讀、可再補的候選：Anthropic「Securely deploying AI agents」「Scaling Managed Agents」「Define success criteria and build evaluations」。


## 2026-12-09 本機 AI 與 Anthropic 文章補充
- 新增課 127–129（track ai，stage「本機 AI 與系統架構」）：loc1 Apple Silicon 規格與記憶體預算、loc2 MLX 軟體棧/量化/服務化/微調/混合路由、loc3 AI 系統技能地圖。
- 新增段落：w38「部署代理：隔離層級與憑證代理」、ext-harness「Brain/Hands/Session」、ext-project-choice「好的成功標準」；refs 已加入 study-data.orig.js。
- 全站 129 課 / 387 題；npm test 29 pass。
- 未驗證：Apple MLX 文章僅讀轉貼；〈Building Effective AI Agents〉電子書需登入，只讀到登陸頁（內容已由工程文章涵蓋）；新 demo 與課未在真實瀏覽器測過。
- loc3 偏短，可再擴充。

### 2026-12-09 晚：第 59 課改寫
- 使用者指出重點應是「512GB M5 Ultra 能跑哪些模型、怎麼取捨」。loc1 改為：三個數字、預算算法、五層模型地圖（Qwen4-35B-A3B、Qwen3.8 27B、gpt-oss、DeepSeek V4.1 Flash、MiMo-V2.6-Flash、GLM-5.3-Flash、GLM-5.3、Muse Spark Open、放不下者）、取捨（精度/稠密vsMoE/上下文/授權）、常駐多模型組合、驗證流程。
- 每個數字標來源（Apple 實測／社群實測／估算）。模型名單是 2026-12 快照，來源：Apple MLX 文章、Qwen4 模型卡、LLMCheck、llamabuilds、wavect 等；參數量/上下文各來源不一致處已在課文標明請看模型卡。
- 未驗證：各模型卡原文（多數只讀整理網站）；Kimi/DeepSeek-Pro 放不下的大小為自行位元組粗算。

### 2026-12-09 晚：補缺口（課 130–134）
- 使用者要求「能補的補上、補不上的找網路資源」。新增 5 課（track ai，stage「AI 系統營運與治理」，附加在最後，不改既有課號）：
  - 130 data1 資料工程；131 obs1 可觀測性與營運（OTel GenAI 慣例，標明仍在發展中）；132 cloud1 雲端基礎設施與 Kubernetes 概念；133 law1 法規與合規（EU AI Act 數位綜合方案 2026/1744 日期、台灣人工智慧基本法 2026-01-14 施行、NIST AI RMF；非法律意見）；134 res1 補不上的缺口的資源地圖（CS336、GPU MODE、Ultra-Scale Playbook、Data Engineering Zoomcamp、K8s 官方教學）。
- 全站 134 課 / 402 題；ai 軌 59。tests：study.test.cjs 計數更新；review-regressions 的答案位置上限由固定 100 改為 total/4+3（題數成長後固定值不可行）。
- 未驗證：資源課程內容只確認存在，沒有上過；EU 透明度義務（Art. 50）日期各來源有出入，課文已提醒查官方；K8s 官方頁與 NIST 官方頁以搜尋結果確認，WebFetch 被擋；個資法一般原則為通識，未逐條查。

- 2026-12-09 17:00：使用者只想看 CS336 講座、不做作業。res1 新增「只看 CS336 講座：19 堂對照本站」一節（依 cs336.stanford.edu 2026 春季課表；對照與優先順序為我的判斷）。

### 2026-12-09 晚：全站課程重排（課號已改！）
- 使用者要求重新調整整個課程順序。做法：整站依分頁分組（AI 1–59、程式設計 60–94、量子 95–120、Lean 121–134），AI 分頁依學習路徑重排為十個階段：起點 → 模型基礎 → 模型內部與語言模型 → 選模型與開放權重 → 應用開發（提示/API/RAG/工具） → Agent 與上下文 → 評估營運與治理 → AI 資安 → 本機 AI → 整合專題與結業。程式設計、量子、Lean 的內部順序不變。
- **課號改了，課程代號 id、網址、書籤、成績不變。**所有「第 N 課」交叉引用（約 1,300 處）已用腳本依新課號改寫，並逐筆驗證指向的課 id 不變（0 個錯誤）。Lean 的 rewrite/lean*.txt 與 lean 條目內容未動（只改在陣列中的位置：現為索引 120–133）。
- **本檔更早的條目（含前面 2026-12-09 的記錄）使用的是當時的舊課號；上面幾筆已一併改寫為新課號，更早日期的條目請以課程 id 為準。**
- 測試更新：study.test.cjs 改為依分頁分組檢查順序（ai 前 59、programming 59–93、quantum 94–119、lean 120–133），Lean 切片 `slice(120,134)`，AI 分頁的 w36→loc3 換頁檢查。
- 新 AI 順序（課號:id）：1:ext-orientation、2:ext-project-choice、3:ext-tensor、4:ext-autograd、5:ext-regression、6:ext-split、7:ext-classification、8:ext-training、9:ext-overfit、10:ext-experiment、11:ext-micrograd、12:ext-makemore、13:ext-tokenizer、14:ext-attention、15:ext-tiny-gpt、16:ms-lesson-01、17:ext-inference、18:ext-post-training、19:ext-self-improving、20:ms-lesson-02、21:ms-lesson-16、22:ms-lesson-20、23:ms-lesson-21、24:ms-lesson-19、25:ms-lesson-04、26:ms-lesson-05、27:ms-lesson-00、28:ms-lesson-06、29:ms-lesson-07、30:ms-lesson-08、31:ms-lesson-15、32:data1、33:ms-lesson-18、34:ms-lesson-11、35:ms-lesson-12、36:ext-multimodal、37:ms-lesson-09、38:ms-lesson-10、39:ext-context、40:ms-lesson-17、41:ext-harness、42:ext-mcp、43:ms-lesson-14、44:obs1、45:cloud1、46:ms-lesson-03、47:law1、48:ms-lesson-13、49:w37、50:w38、51:w39、52:w40、53:loc1、54:loc2、55:w34、56:w35、57:w36、58:loc3、59:res1

### 2026-12-09 夜：物理定律形式化（課 135–144，Lean 分頁延伸）
- 使用者要求教程涵蓋「物理定律形式化」並各領域加範例。新增 10 課（id phys1–phys10，track lean，stage「物理定律形式化」，附加在 lean14 之後，課號 135–144）：phys1 方法與信任邊界與資源地圖、phys2 單位與量綱分析、phys3 古典力學、phys4 拉格朗日與哈密頓、phys5 狹義相對論、phys6 電磁學、phys7 熱力學與統計力學、phys8 量子力學（含諧振子截斷）、phys9 Wick 定理與 0 維場論、phys10 波／光／流體／天體／化學與總結地圖。
- **未動 rewrite/lean*.txt。** Lean 分頁現為 25 課（含 setup1）（lean1–14 為 proofSteps 證明教學、phys1–10 為一般閱讀課）。study.js 的 Lean 章節導覽改為只列有 proofSteps 的課（`track.rows.filter(c=>c.proofSteps)`），否則導覽會多出 10 個項目。
- 每課的 example / solution 是**純標準函式庫的 Python**，我在本站環境實際執行過，輸出與課文一致（精確有理數、多項式字典、或浮點加容許誤差；課文逐項標明哪些是精確、哪些只是取樣）。範例原始檔曾放在 /tmp/ph（不在 repo），內容已嵌入 study-data.orig.js。
- **Lean 片段（phys3 的 ring、phys5 的 linear_combination）未在本站編譯**——沙盒沒有 Lean/Mathlib，自動模式分類器也拒絕了解壓 Lean 工具鏈的指令，所以沒有再嘗試。課文已明說。
- 資源（2026-12-09 查證存在）：physlib.io（前身 PhysLean，leanprover-community/physlib，Apache 2.0）、Lean4PHYS（ICLR 2026，arXiv 2510.26094）、量綱分析 arXiv 2509.13142、Wick 定理 arXiv 2505.07939、AI 輔助物理與形式化 arXiv 2610.14059、Chojecki 綜述。physics-in-lean 這類 2026-11 才上線的個人專案只確認存在、未審查，課文已標明。
- 測試：study.test.cjs 改為 144 課、432 題、lean 軌 24（lean1–14 切片 120–134、phys1–10 切片 134–144）、章節導覽與證明推演測試只針對 id 以 lean 開頭者；review-regressions 的答案位置門檻不變（物理題答案位置已打散）。npm test 29 pass。
- study.html：進度 144、Lean 卡片文字與一段物理課說明；README：144 課／432 題、Lean 區 24 課（121–144）。
- **已知不足：** 這 10 課文字偏短（每課約 2000 字，約 7–12 分鐘閱讀量，build 腳本標 SHORT），不像其他課 30 分鐘；範例是重點。可再擴充。沒有廣義相對論、凝聚態、標準模型、納維–斯托克斯的專課。
- 給 ChatGPT（Lean 軌）：新增的 phys 課在 Lean 分頁尾端，不屬於 lean1–14 的證明教學；若新增 Lean 課請接在 lean14 之後、phys 之前或自行調整測試切片。

- 2026-12-09 夜：新增第 156 課 setup1「Lean 環境設定」（track lean，附在 phys10 之後）：VS Code＋Lean 4 擴充套件＋Elan、lake new math、lake exe cache get、疑難排解、更新 Mathlib。指令取自 Lean 官方安裝頁與 leanprover-community 專案頁（2026-12-09 讀取），**未在本站執行**。聊天中口頭給過的建立指令寫法與官方頁略有不同，課文已更正為官方版本。全站 145 課／435 題，lean 軌 25；tests 同步更新。

### 2026-12-10：對照 ai.sat.cool 分級補 L4–L6（現為第 66～70 課；原記為 146–150，見下方「重排」）
- 使用者希望讀完 AI 教程達到 ai.sat.cool/assessment 的 L6。頁面定義 Starter 與 L1–L6（L1 基石、L2 造物、L3 分身、L4 流程、L5 產品、L6 進化），看的是「你與 AI 協作／交辦的方式」，不是模型知識；等級不等於證書，上課不等於取得等級；L6＝你設目標／分工／品質判準／自主邊界，AI 發現問題、修正、重驗，重複問題改進後**驗證才採用**，超出權限／資料不足／上限交給人。
- 缺口分析：L1–L3 本站已涵蓋；L4 缺流程設計專課；L5 缺版本回復／改版關卡／回饋收件；L6 缺判準校準、自主邊界與驗證後才採用。仍無法由教材補的：跨部門協作、領域知識、真實運作經驗、方法庫（只在 adv2 一節帶過）。
- 新增 5 課（track ai，stage「進階：自主系統與持續進化（L5–L6）」，id adv1–adv5，最初附加在全站最後（146–150），**同日已依使用者要求移到 AI 課程之後，現為第 66～70 課**；AI 分頁為 64 課，連續 1–64）：adv1 工作流程設計；adv2 產品維運；adv3 判準校準（LLM 評審偏誤、一致率、kappa）；adv4 自主邊界與自我改進；adv5 L1–L6 對照與證據清單。
- Python 範例（假模型／模擬資料，標準函式庫）已實際執行，輸出與課文一致。引用來源：Anthropic〈Building effective agents〉、〈Demystifying evals for AI agents〉、Zheng 等 LLM-as-a-Judge（arXiv 2306.05685，GPT-4 與人類一致率超過 80%，並記錄位置／冗長／自我偏好偏誤）、Huang 等〈LLMs Cannot Self-Correct Reasoning Yet〉、Kamoi 等〈When Can LLMs Actually Correct…〉。
- 測試：150 課、450 題、ai 軌 64。README、study.html（進度 150＋說明段）已更新。
- 已知不足：範例是模擬；我讀的是頁面整理，非官方完整評分細則。（文字長度已在下方「重排」一節補到 30 分鐘。）

### 2026-12-10：L4–L6 五課移到 AI 課程之後並擴寫到 30 分鐘（**課號再次改變**）
- 使用者要求：這五課要接在 AI 課程後面、不是附在全站最後；每課補到 30 分鐘；編目有問題就重排。
- 新順序（課號）：**AI 1–64**（1–59 不變，adv1–adv5 = 60–64）→ **程式設計 65–99** → **量子 100–125** → **Lean lean1–14 = 126–139** → **物理 phys1–10 = 140–149** → **setup1 = 150**。總數仍為 150 課／450 題。
- **課程 id、網址、書籤、成績不變。**「第 N 課」交叉引用已用腳本依 id 重新對應並驗證（0 個錯誤）；本檔更早條目用的是當時的舊課號，以課程 id 為準。
- 測試：study.test.cjs 的分頁切片與順序斷言已更新（ai 64、programming 35、quantum 26、lean 25）；study.js 的 Lean 章節導覽只列有 proofSteps 的課。README 與 study.html（進度、各分頁課號範圍、AI 進階段落）已同步。
- 擴寫：adv1–adv5 每課 build 字數 ≥9000（約 30 分鐘，指標＝sections 含標題＋walkthrough；`python3 -I scripts/build_rewrite.py | grep adv`）。新增內容：判準文件化與失敗模式、自主系統檢查清單、證據檔案範例結構、學習路徑建議、引用資料與可信度說明。
- 仍短於 30 分鐘的課：phys1–phys10、setup1（Lean 軌，約 2–3.7k 字，build 腳本標 SHORT，屬已知）。

### 2026-12-10：回頭檢查教材來源，補六課並重寫來源表（**課號第二次改變**）
- 使用者要求：「教材來源」表不只那幾篇，要擴寫；並根據表上列的來源，重新檢視當時遺漏、現在其實需要的資料，放進課程。
- **新增 6 課（track ai，皆 build 字數 ≥9000，約 30 分鐘，各附標準函式庫範例並已實際執行、3 題測驗）：**
  - 第 13 課 `ext-mlp-lm`：從 Bigram 到神經網路語言模型（Karpathy makemore 第 2～3 集：嵌入查表、初始化、BatchNorm／LayerNorm／RMSNorm、訓練診斷；來源 Bengio 2003、He 2015、Ioffe & Szegedy、Ba、Zhang & Sennrich、D2L 數值穩定性）。
  - 第 19 課 `ext-longctx`：長輸入怎麼處理（李宏毅 2026 長輸入、Lost in the Middle 2307.03172、RULER 2404.06654、Chroma Context Rot、StreamingLLM、Mistral 7B、YaRN、Position Interpolation、Mamba、Jelassi 2402.01032）。
  - 第 38 課 `ext-vision`：影像模型基礎（D2L 卷積／ResNet／資料增廣／遷移學習；ResNet 1512.03385、ViT 2010.11929、CLIP 2103.00020）。
  - 第 46 課 `ext-agent-patterns`：Agent 設計模式（Ng Agentic AI、Microsoft AI Agents for Beginners、Anthropic 多代理研究系統、A2A v1.0、NLWeb、OWASP Agentic Top 10 ASI01–ASI10）。
  - 第 47 課 `ext-agent-memory`：Agent 的記憶與電腦操作（CoALA、Generative Agents、MemGPT、Anthropic memory／computer use 文件、OSWorld、記憶汙染 arXiv 2606.04329）。
  - 第 53 課 `org1`（接在 law1 之後）：AI 在組織與社會中的位置（Ng《AI For Everyone》第 3、4 週與 AI Transformation Playbook 五步驟；團隊角色；偏見＝Gender Shades；對抗式攻擊＝Goodfellow 2015；不當使用與 C2PA 內容憑證；WEF Future of Jobs 2025、IMF SDN 2024/001、ILO 2025 更新、Anthropic Economic Index 2026-01／03；發展中經濟體）。
- **課號對應（舊→新）：**舊 1–12 不變；舊 13–17 → 14–18；舊 18–35 → 20–37；舊 36–42 → 39–45；舊 43–47 → 48–52；舊 48–150 → 54–156。「第 N 課」交叉引用已依 id 重新對應；adv1 的舊數字文字另已手動更正。
- **教材來源表（study.html 的 details.source-details）已整份重寫：**一、五門公開課骨架（含本次補強課號）；二、其他主要參考來源（Anthropic、Claude Code、OWASP／MITRE、NIST／歐盟／台灣／C2PA、WEF／IMF／ILO、營運與架構、論文、本機 AI、程式／量子／Lean 官方文件、ai.sat.cool）。**表裡的課號範圍是寫死的，之後若再重排課號，要同步改。**移除了重複的 `<div class="table-wrap">`。進度顯示改為 156。每課實際引用連結仍以各課 refs 為準（全站 482 筆、364 個不同網址、99 個網域）。
- **檢查後決定不另開課：**D2L 的 RNN／GAN／推薦系統、Karpathy 的 backprop ninja 與 WaveNet（只在第 13 課提及）。
- **同日追加的小節（已完成）：**第 29 課（ms-lesson-00）新增「GitHub Models 退役與換供應商的準備」（GitHub 2026-07-30 完全退役，來源為 GitHub 更新日誌）；第 40 課（ms-lesson-09）新增「流匹配與整流」（Lipman 2210.02747、Liu 2209.03003、Esser 2403.03206）；第 56 課（w38）新增「OWASP Agentic Top 10 ASI01–ASI10」對照；第 17 課的 Azure AI Foundry 改寫為「Microsoft Foundry（原名 Azure AI Foundry）」。
- **仍未做：**Foundry Local 的說明（沒有查證到可靠來源，未寫）；第 25 課 orig 檔的舊 sections 欄位仍含 Azure AI Foundry 字樣，但建置會以 rewrite/ms-lesson-21.txt 覆蓋，不影響網站。
- 測試：study.test.cjs 改為 156 課、468 題、ai 70（adv 切片 65–70）、programming 70–105、quantum 105–131、lean 131–145、phys 145–155、setup1 index 155；npm test 30 pass。README 同步。
- **誠實說明：**範例使用假資料／模擬，輸出與課文一致但不是真實實驗；數字（WEF、IMF、ILO、Anthropic、C2PA、Gender Shades）取自上述來源頁面摘要，我沒有逐頁讀完整份報告；Ng 課程只讀到課程頁與公開摘要，沒有看完影片；Myth 543 播放清單連結沿用舊檔，未重新驗證。ext-* 舊課中仍有數課 build 字數 8.3k–8.9k（略短於 9000，腳本標 SHORT），phys1–10 與 setup1 仍明顯偏短。
- 給接手者：`rewrite/lean*.txt` 不要動（Lean 軌由 ChatGPT 負責）；新課入口 `scripts/study-data.orig.js`（以 id 為鍵）、正文 `rewrite/<id>.txt`；重建 `python3 -I scripts/build_rewrite.py` 與 `python3 scripts/build_figs.py`，CI 會檢查 `git diff --exit-code -- study-data.js glossary.js figs.js`。

### 2026-12-10（下午）：讀 @RahulTechX〈How to Build Your Own LLM: The 5-Step Pipeline〉後補兩處
- 使用者貼的 X 文章（無法用 WebFetch，robots 禁止；改用內建瀏覽器的 read_page 取得內文）：入門級的五階段總覽（資料、預訓練、SFT、獎勵模型、RLHF，文末提 RLAIF／Constitutional AI）。內容本站大多已涵蓋（第 14、16、20、21 課），文章本身沒有新事實；底下有留言說內容取自 Karpathy《Deep Dive into LLMs like ChatGPT》（未驗證）；文中夾有「rewritten version」的改寫殘句，屬轉述性質的貼文。
- 因此只補兩個確實的缺口：第 16 課（ext-tiny-gpt）新增「先看更前面一步：訓練資料從哪裡來，怎麼變乾淨」（Common Crawl、FineWeb 15T／96 快照、WARC 抽文字→基本過濾→MinHash 去重→C4 過濾→自訂過濾、FineWeb-Edu 1.3T；並附「五階段→本站課號」對照）；第 20 課（ext-post-training）新增「偏好資料不一定要靠人：RLAIF 與 Constitutional AI」（Bai 2212.08073、Lee 2309.00267，含限制）。兩課 build 字數 9667／9833（OK）。
- 新增 refs：FineWeb 論文、Karpathy Deep Dive 影片（YouTube 7xTGNNLPyMI，約 3.5 小時；我只依章節目錄與他人整理理解，沒有逐分鐘看完）、Constitutional AI、RLAIF。教材來源表的 Karpathy 列與論文列同步。課號未變。

### 2026-12-11：修正 Google 證照合併後的課號引用，並整合 Katelyn Lesse 的多代理工程文章
- **課號引用修正（commit d6d1481）：**Google 證照九課合併（ede4ef8）後全站 165 課，但正文的「第 N 課」沒有重新對應。已依課程 id 重新對應：原 71～105 → 77～111、原 106～156 → 115～165（AI 1～70 不變），涵蓋 rewrite 正文、study-data.orig.js、study.html 來源表；Lean 正文與 study.html 的 Google 證照列不動。Google 九課本身沿用更早的課號（例如 SDD 寫成第 55 課），已逐條依主題改為現行課號。README 改為 165 課、495 題與現行各板塊課號。**之後的 Integrator 合併新課時，若插在中間，記得重新對應「第 N 課」**（id 對照法見本檔 2026-12-10 條目）。
- **文章整合：**使用者貼的 X 文章 Katelyn Lesse（Anthropic 平台負責人）〈The new set of problems for engineers to solve〉（2026-10-26；WebFetch 被 X 擋，用內建瀏覽器讀全文）。觀點文、無數據；四類問題：基礎設施、身分與存取、安全與隔離、監控與停止。補成四個小節（課號不變）：
  - 第 46 課（ext-agent-patterns）「從幾個 Agent 到幾千個：平台工程要解的四類問題」：地圖與對應課號。
  - 第 50 課（cloud1）「Agent 不是一般的服務」：Deployment／StatefulSet 對比、閒置成本粗估（附可執行程式，假設數字）、Google Agent Sandbox（2026-05）／Agent Substrate（暫停＋記憶體與檔案快照、gVisor；GKE 2026-09；捐 CNCF 2026-11-05；十倍密度為廠商宣稱）。
  - 第 56 課（w38）「Agent 的身分與授權」：SPIFFE 短效身分、RFC 8693 委派與冒用（act）、IETF AI Agent 代理授權草案（非標準）、長時間系統的同意、權限逐層縮小的委派鏈程式、多代理注入的爆炸半徑。
  - 第 49 課（obs1）「多代理系統的追蹤與緊急停止」：OTel GenAI 代理範圍（Development）、追蹤脈絡傳遞、紀錄放沙盒外＋雜湊鏈示範程式、機群級緊急開關（撤銷憑證、關對外連線、凍結佇列、演練）、堅持與惡意的分級反應。
- 文中兩段程式（委派鏈、雜湊鏈）與閒置成本粗估都已在本機實際執行過，輸出與課文一致。
- 第 49、50 課原本就偏短（4.4k／4.3k），補完後 6.4k／5.9k，仍標 SHORT，可再擴寫。


### 2026-12-13：圖解錯誤、過時內容盤點、AI 科學研究方法與前沿研究六課
- **圖解錯誤（commit 4a0bb4f）：**第 3 課張量維度圖只剩一個方塊、標籤擠成一行。原因是術語自動標註（study.js 的 termify）把 `<span class="term">` 插進 SVG 的 `<text>`，瀏覽器解析時跳出 SVG。termify 現在略過 svg、button、script、style、textarea；tests/figs.test.cjs 新增逐張圖解的回歸測試。
- **過時內容（commit 467c2b9）：**第 28 課（ms-lesson-05）推理模型不再建議「一步一步思考」；第 29、30、31 課改用 Responses API 寫法並註明 Assistants API 已於 2026-08-26 停用；第 22、48、102（w21）課與範例的 GPT-4o 等舊名稱改為示意快照名稱；第 97 課（w16）passlib 改建議 pwdlib／argon2-cffi；q9 補 2026 年早期容錯現況、q14「量子霸權」改稱量子優勢。盤點時也確認 q8 的 RSA 資源估計（Gidney 2025）、w16 的 Argon2id、w27 的 JWT 取捨等已是新觀念，不需修改。
- **新增六課：**第 77 課 `ai-sci1`（AI 突破前沿科學的案例與證據分級）、第 78 課 `ai-sci2`（可驗證搜尋：評分器、演化式程式搜尋、樹狀搜尋、形式驗證）、第 79 課 `ai-sci3`（七階段研究流程與誠信：捏造引用、事先登記、多重比較、自主實驗室安全）、第 80 課 `ai-frontier1`（2026 前沿研究地圖）、第 81 課 `ai-physical1`（物理 AI、世界模型、Walrus 等物理基礎模型、長期推演的物理一致性）、第 146 課 `q-ai1`（量子 × AI 雙向加速）。新 stage「前沿研究與 AI 科學方法」。範例皆為標準函式庫並已實際執行。六課皆已擴寫到 build 字數 ≥9000（約 30 分鐘）。第 146 課另收錄 2026-11 Google DeepMind 用 Gemini 代理團隊找出更省資源、並經 Lean 證明的量子演算法（arXiv 2611.09822；反正弦約 290 倍、核融合模擬 11.8 倍），第 78 課引用其「凍結規格＋外部檢查器」防作弊做法。
- **重排課號：**舊 77–114 → 82–119，舊 115–140 → 120–145，舊 141–165 → 147–171；用 /tmp/reorder5.py（id 對照法）重新對應 rewrite 正文、study-data.orig.js、study.html、README 中的「第 N 課」；Lean 正文不動。
- **誠實說明：**案例依公告、論文摘要與報導整理，未逐一重做；Erdős 盤點比例依二手整理報導；範例為教學模擬（解碼器的雜訊模型刻意設計、校準只有一個參數）。

### 2026-12-15：讀 Mori〈Harness, Loop and Graph〉後補第 44、66 課（課號不變）
- 使用者貼的 X 文章（@0xjmori，2026-12-12；WebFetch 被 X 擋，用內建瀏覽器讀全文）：把 Agent 模型以外的部分分成 Harness（空間）、Loop（時間）、Graph（路線）三層，附診斷表、證據強弱、迴圈階梯、Harness 衰退檢查、圖的匯合規則與副作用處理。
- 判斷：多數概念本站已有（第 43 課步數上限與鬼打牆、第 44 課外部驗證與停止準則、第 66 課交接契約與關卡、第 115 課請求與強制），不新增課；只補兩處真正缺的整合與做法：
  - 第 44 課（ext-harness）新增三節：「三層診斷：Harness、Loop、Graph 各管什麼」（症狀對應層、教訓歸檔到負責的層、規則寫兩次）、「證據有強弱：Loop 該相信什麼」（確定性檢查＞可觀察紀錄＞獨立審查＞自我回報、先寫會失敗的測試、成功／預算／停滯三出口、迴圈階梯）、「Harness 會老化」（換模型時的衰退檢查；OpenAI 2026-02 Harness engineering：三人五個月約 1,500 個 PR、無手寫程式碼、文件整理代理）。
  - 第 66 課（adv1）新增「流程圖的四個進階規則」：刪假相依、分岔的匯合規則、副作用放在暫停之後（或冪等）、通過關卡就凍結，以及依撤銷難度放人工核准。
- 文章本身是觀點整理，嵌入的推文（Karpathy、Hashimoto、Boris Cherny 等）在未登入狀態下看不到，未引用。

### 2026-12-16：依 ai.sat.cool 的 L1～L6 做 AI 板塊細部能力分階（課號不變）
- 使用者要求：根據 https://ai.sat.cool/ 的 L1～L6，替 AI 板塊做細部能力分階，讓學習者知道讀到哪一課大概需要哪一級能力。
- 來源：2026-12-16 讀 https://ai.sat.cool/assessment，頁面只公開六級的定義、你負責／AI 做到、與下一級的差別（都用週報當例子）、判定方式（約 10～15 分鐘文字訪談，Claude 與 GPT 各自評級，少數人工確認）；沒有細項評分表。所以 18 個細階、證據欄與課程對照都是本站自行整理，頁面與課文都有標明。
- 新檔：`ai-levels.js`（資料）、`tests/ai-levels.test.cjs`（4 項：每門 AI 課恰好有一個歸屬且 id 都存在、分階頁渲染 18 細階與 82 個方塊、課程頁與搜尋顯示代號、缺檔時降級且部署清單有列入）。
- 改動：study.js（`showAiLevels()`、課程頁 `.lv-chip`／`.lv-note`、目錄 `.lv-tag`、搜尋字串加入代號、`#ai-levels/<細階>` 捲動、選單高亮與頁面標題）、study.html（腳本、選單、更多選單、首頁入口、來源表、說明段落、圖示 i-level；腳本版本改為 20261216-levels1）、route.css（等級色階：L1→L6 同色相由淺到深，原理層灰色加框，前沿紫色）、pages.yml 的 cp 清單、第 70 課（adv5）對照表改成與細階一致並指向新頁、README。
- 測試注意：linkedom 的 window 找不到屬性時會落到 Node 全域，`window.AI_LEVELS` 會漏到下一次 boot；測試在 boot 前 `delete globalThis.AI_LEVELS`。斷言 DOM 節點時避免 `assert.equal(node,null)`，失敗時印出整個文件會卡住。
- 已驗證：build_rewrite（adv5 9,267 字）、build_figs、npm test 49 項全過；Chrome 1400px 與 390px 截圖檢查分階頁與課程頁標頭。

### 2026-12-16（晚）：AI 板塊依 L0～L7 重新排序，並加上每課的承接說明（**課號第三次改變**）
- 使用者要求：把原理課與前沿課分別寫成「L0 基礎原理」與「L7 前沿視野」放在最前與最後，AI 板塊依等級重新排序，並研究怎麼讓重排後的課彼此接續順暢。
- **研究方法：**抽出 AI 課之間約 1,800 處「第 N 課」引用（882 組課對課關係），比對新順序下哪些「學過／提過／上一課」會變成指向後面的課。據此調整：第 6、7、9、10 課（資料切分、分類指標、過擬合、可重現）與 17–21 課（生成、推論、長上下文、後訓練、自我改進）也放進 L0，否則 L0 內部的原理鏈會斷；`ext-orientation` 留在第 1 課當 L0 起點（第 4、6 課把它當已學過的內容）；`ext-context` 移到 L3-1 末尾，保留原本「上下文工程 → Agent 迴圈」的相鄰；`ext-mcp` 放在 Harness 之後（它把第 46 課的 Agent 當已學過）；資安課拆成 L3-3（注入、OWASP、Agent 權限、Code Review）與 L5-2（ATLAS 紅隊、SOC、事故應變）；`obs1` 放在 `cloud1` 前（cloud1 沿用 obs1 的服務做容量實驗）；`loc3`、`res1` 移到 L6 尾端當結業盤點；跨課案例六段（選目標→交代任務→留下經驗→安排分工→驗證→決定去留）的順序維持不變。
- **工具：**`/tmp/ro/reorder.py`（id 對照法，支援「第 27A 課」這類補充課號、範圍與列舉，不動 `第 01 課` 這類外部課程編號；驗證每個引用前後指向同一組課），重新對應 rewrite（不含 lean*）、study-data.orig.js、ai-boundaries.json、study.html、README、study-decision.js、demos.js。AI 課的 stage 改為「L0 基礎原理：…」到「L7 前沿視野：…」。
- **文字修正：**約 30 處「上一課／下一課／第 N 課提過」改寫成符合新順序的說法（例如第 1、21、41 課的開場與結尾、第 22、31、34、37、45、49、50、58、68 課等）；第 54 課（adv1）與第 79 課（adv5）的 L1～L6 對照改成新的課號範圍。
- **承接說明：**`ai-levels.js` 的 `bridges` 為 82 課各寫一段承接（{prev} 會換成上一課連結），顯示在課程標題下方；課末再預告下一課（同一段文字，{prev} 換成「本課」）。
- **成績相容：**課號變動只改到兩課的題目文字（adv1 第 3 題詳解、ai-sci1），已加 quizCompatibility，舊成績保留。補充課搜尋改為通用的「第 N A 課」。
- 舊課號 → 新課號（依細階）：
  - L0-1：ext-orientation 1→1、ext-tensor 3→2、ext-autograd 4→3、ext-regression 5→4、ext-split 6→5、ext-classification 7→6、ext-training 8→7、ext-overfit 9→8、ext-experiment 10→9
  - L0-2：ext-micrograd 11→10、ext-makemore 12→11、ext-mlp-lm 13→12、ext-tokenizer 14→13、ext-attention 15→14、ext-tiny-gpt 16→15
  - L0-3：ms-lesson-01 17→16、ext-inference 18→17、ext-longctx 19→18、ext-post-training 20→19、ext-self-improving 21→20
  - L1-1：ext-project-choice 2→21、ms-lesson-04 27→22、ai-boundaries 27A→22A
  - L1-2：gai1 71→23
  - L1-3：ms-lesson-03 51→24、gda1 72→25
  - L2-1：ms-lesson-05 28→26
  - L2-2：ms-lesson-02 22→27、ms-lesson-16 23→28、ms-lesson-20 24→29、ms-lesson-21 25→30、ms-lesson-19 26→31、ms-lesson-08 32→32、ms-lesson-15 33→33、ms-lesson-18 35→34、ext-vision 38→35、ms-lesson-09 40→36、ext-multimodal 39→37、gda3 74→38
  - L2-3：gai2 76→39、w34 61→40
  - L3-1：ms-lesson-00 29→41、ms-lesson-06 30→42、ms-lesson-07 31→43、ms-lesson-11 36→44、ext-context 42→45
  - L3-2：ms-lesson-17 43→46、ext-harness 44→47、ext-mcp 45→48、ext-agent-memory 47→49
  - L3-3：ms-lesson-13 54→50、w37 55→51、w38 56→52、w35 62→53
  - L4-1：adv1 66→54、ms-lesson-10 41→55、org1 53→56
  - L4-2：data1 34→57
  - L4-3：ext-agent-patterns 46→58、w36 63→59
  - L5-1：ms-lesson-14 48→60、ms-lesson-12 37→61、obs1 49→62、cloud1 50→63、loc1 59→64、loc2 60→65
  - L5-2：w39 57→66、w40 58→67、gsec2 75→68
  - L5-3：gda2 73→69、adv2 67→70、law1 52→71
  - L6-1：adv3 68→72
  - L6-2：adv4 69→73
  - L6-3：ai-sci1 77→74、ai-sci2 78→75、ai-sci3 79→76、loc3 64→77、res1 65→78、adv5 70→79
  - L7-1：ai-frontier1 80→80
  - L7-2：ai-physical1 81→81
- 驗證：build_rewrite、build_figs、npm test 50 項全過；Chrome 1400px、390px 截圖檢查分階頁、第 1 課與第 46 課。

### 2026-12-16（夜）：AI 板塊整體勘誤，並補強課與課之間的銜接（課號不變）
- 使用者要求：拿掉「本站自訂，可先跳過」這類設計；整體排查 AI 課程並勘誤；需要補上讓銜接更順的就直接插入。
- **L0／L7 定位：**`ai-levels.js` 移除 `extra` 旗標與「本站自訂、選讀、可先跳過」文字；分階頁、課程頁、承接說明（第 1、21、80 課）、第 1、21、79 課正文、study.html、README 同步。L0～L7 改成同一色相由淺到深的八階色。來源說明（摺疊區）仍誠實寫明知識衛星只公開 L1～L6。
- **勘誤（自動檢查＋人工確認）：**
  - 執行全部 AI 課的範例與進階解法（安裝 CPU 版 torch、fastapi）：除第 10 課外都能執行（進階解法是接在範例後的延續程式）。第 10 課 `FullValue` 繼承後，父類別的 +、*、tanh 回傳一般 `Value`，導致減法失敗，已修正並驗證梯度檢驗通過。
  - 跨課引用語意比對（引用旁的名詞是否出現在目標課）：修正第 22 課「一次只改一個變因」應指第 8 課、第 47 課「小數不精確」應指第 20 課、第 62 課「可觀測性」開場應指第 42 課。
  - **重排工具誤改外部編號：**Microsoft《Generative AI for Beginners》的課號被當成本站課號重新對應，已恢復為 ms-lesson-NN 的 NN（11、12、14、15、16、20、21）。
  - 跨板塊預設已讀：第 51、52、66、68 課原本寫「第 112／98／113／117 課學了」，改為「程式設計板塊的第 N 課有完整介紹」，並補一句定義。
  - 第 71 課粗體標記不成對、7 題詳解（adv2、adv4、adv5）的「。，這是課文反覆強調的做法」、第 27 課範例與第 41 課逐步說明的舊模型名稱（GPT-4o 系列與 2024 年快照），已修正。
  - 時效查核：M5 Ultra 規格、Qwen4-35B-A3B、DeepSeek V4.1 Flash、歐盟 AI 法案數位綜合方案（2026/1744）日期、OWASP LLM Top 10 2026 版，課文與公開資料一致。
- **銜接補強：**第 20、25、40、53、59、71、79 課末加「L0～L6 檢查點」，第 81 課加「AI 板塊總結」；第 57 課加「延伸實作：把第 54 課的交接契約接到資料管線」；新增名詞解釋：保留集、Agent Harness、模型評審、kappa、最小權限原則。
- **成績相容：**study.js 的 quizCompatibility 改成可接受陣列並依序追溯（{from,to} 鏈）；題目文字有改的 ms-lesson-02、adv2、adv4、adv5 已加對應版本，舊成績保留；新增測試。
- **尚未處理：**AI 板塊仍有 44 課正文低於 9,000 字（約 30 分鐘），最短為第 77 課（約 13 分鐘）、第 57 課（約 17 分鐘）、第 71 課（約 18 分鐘）、第 65 課（約 18 分鐘）；本次只補了第 57 課的關鍵缺口。題目正確性與外部連結是否失效未逐一人工檢查。
- 驗證：build_rewrite、build_figs、npm test 51 項全過；Chrome 截圖檢查分階頁、第 25 課檢查點與下一課預告。

### 2026-12-16（深夜）：AI 課補到 30 分鐘、答案鍵修正、連結檢查與課號自動連結（課號不變）
- 使用者要求：把 AI 板塊沒處理完的一起處理（44 課低於 30 分鐘、題目正確性、外部連結）；「程式設計板塊第 N 課有完整介紹」改成直接加超連結；token 用完就排程在額度重置後接續。
- **自動連結：**study.js 新增 `linkLessons(html)`，把課文、案例、逐步說明、進階解法說明與題目詳解中的「第 N 課」（含 22A）自動變成課程連結；略過 pre、code、a、標題等元素，以及前面是「》」「課程」「原課程」「集」的外部課號（例如 Microsoft 課程的「第 N 課」）。跨板塊引用改寫成「詳見第 112 課〈OWASP 與常見 Web 攻擊〉」這種格式。
- **答案鍵修正：**第 74、75、76、80、81 課與第 146 課共 12 題的正確答案位置錯一格（我前一輪寫的），已修正並重新平衡答案位置；tests/ai-levels.test.cjs 新增每題正確選項必須含特定關鍵詞的回歸測試。答案鍵改變的題目**刻意不加** quizCompatibility，舊成績會重置。
- **外部連結：**scripts/check_links.py 與手動 workflow `link-check.yml`（`gh api -X POST repos/youtingyeh/python-ai-architect/actions/workflows/link-check.yml/dispatches -f ref=main -f 'inputs[track]=ai'`）。AI 板塊 250 個不重複網址只有 3 個有問題：org1 IMF 網址結尾多一個句點（已修）、w39 一份 ATLAS PDF 404（已移除）、asq.org 擋機器人回 403（實際可開，保留）。
- **補課（82 課全部 ≥ 9,000）：**分十多批完成，每批 build、build_figs、npm test 後推送。字數最大的補充：第 77 課（七層自我評量、補課順序程式、結業專案驗收標準與六週節奏）、第 57 課（二十行資料品質檢查器、模擬事故、上線檢查清單）、第 71 課（AI 系統清冊初篩程式、一頁風險評估、供應商條款案例、透明標示與紀錄保留）、第 65 課（量化評測決策程式、本機服務健康檢查、混合架構模擬案例）、第 69 課（成對 McNemar 檢定實作）、第 68 課（桌上演練、AI 系統特有事故劇本）、第 78 課（試讀外部課程、判斷資源是否過時、AI 排學習計畫要逐一查證）。
- **寫作經驗：**build 的 text 指標是各小節標題加內文再加逐步說明的字元數；中文一段三四行約 150 字，比直覺少一半。新增內容避免 `$` 與反斜線（程式碼裡也不要用 `\n`）。
- 驗證：build_rewrite（AI 82 課最少 9,000）、build_figs、npm test 53 項全過。

### 2026-12-16（深夜）：網站讀取加速——課文改成按需載入
- 使用者回報每次進網站都讀很久。量測：study-data.js 原始 4.5 MB、gzip 後 1.8 MB，佔首次載入九成；GitHub Pages 的快取只有 10 分鐘，而且每次推送都會換內容，所以幾乎每次都要重新下載。
- 做法：`scripts/build_split.py` 把 study-data.js 拆成 `study-index.js`（每課的標題、出處、小節名稱、案例段落、答案鍵、選項數、參考連結與預先算好的閱讀量 `m`，以及內容雜湊 `lazy`）、`lessons/<id>.js`（該課全文、程式、逐步說明與完整題目，用 `window.__studyBody` 回填）與 `study-search.js`（全文搜尋用的小節文字）。決策與補充板塊（study-decision.js、study-gaps.js）維持一次載入。
- study.js：`show()`、`showQuiz()` 遇到尚未載入的課先顯示標題與「課文載入中…」，載完再完整繪製並捲到書籤或指定位置；下載失敗有「重新載入」按鈕。`readingStats()`、`lessonCharCount()` 優先用預先算好的 `m`，和用全文算的結果逐課相同（測試會比對）。搜尋時先比對標題與小節名稱，同時載入全文，載完自動更新結果。滑鼠移到或手指碰到課程連結時、以及讀完一課後的下一課，會預先載入。
- 部署：pages.yml 打包 study-index.js、study-search.js 與 lessons/，生成檔一致性檢查也涵蓋它們，打包驗證會確認每課的全文檔都在。study-data.js 仍一起部署，舊網址不會壞。
- 效果（本機模擬 8 Mbps、CPU 降速四倍、gzip）：首頁從 3.2 秒降到 1.1 秒，直接開某一課從 3.2 秒降到 1.6 秒；傳輸量從約 2 MB 降到約 380 KB。之後每換一課只多下載那課約 12 KB（gzip）。
- 驗證：npm test 59 項全過（新增 tests/lazy-load.test.cjs 6 項）；Chrome 實測開課、換課、測驗頁、分階頁、全文搜尋都正常，沒有主控台錯誤。

