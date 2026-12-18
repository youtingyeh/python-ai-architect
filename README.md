# 自學講堂｜AI、程式設計、量子電腦、Lean 與決策

[開啟自學網站](https://youtingyeh.github.io/python-ai-architect/study.html) · 217 課、654 題情境選擇題。五個板塊可獨立開始，各自顯示進度和測驗。2026-12-16 起 AI 板塊依 L0～L7 能力分階重新排序（課號改變，網址、書籤與成績沿用）；補充課第 22A 課接在第 22 課之後。

| 板塊 | 課數 | 課號 |
| --- | ---: | --- |
| [AI](https://youtingyeh.github.io/python-ai-architect/study.html#ext-orientation) | 82 | 1–81，含 22A |
| [程式設計](https://youtingyeh.github.io/python-ai-architect/study.html#w1) | 38 | 82–119 |
| [量子電腦](https://youtingyeh.github.io/python-ai-architect/study.html#w41) | 27 | 120–146 |
| [Lean（含物理定律形式化）](https://youtingyeh.github.io/python-ai-architect/study.html#lean1) | 25 | 147–171 |
| [決策與系統思維](https://youtingyeh.github.io/python-ai-architect/study.html#decision-first-principles) | 45 | 172–216 |

## AI 工程技能地圖

[開啟技能地圖](https://youtingyeh.github.io/python-ai-architect/study.html#ai-levels/map)。同一座機械手臂工作站串連 AI 評估、軟體工程、程式代理與產品決策。依 [Andrew Ng 的文章](https://www.deeplearning.ai/the-batch/the-ai-engineering-skills-map/) 和 [DeepLearning.AI 的分類](https://ai-dev.deeplearning.ai/) 整理成 20 項技能，對應 40 課。四個情境的數據與解析為本站自編，不影響成績。

## 機器人連動實驗

從[相機校正](https://youtingyeh.github.io/python-ai-architect/study.html#lab-ext-vision/robot-cal)開始，將同一組位移與校正偏差帶入[手臂搬運](https://youtingyeh.github.io/python-ai-architect/study.html#lab-ai-physical1/robot-loop)。先比較三種處理影像的方式，再把位移與偏差都調成 +12 mm，觀察兩個錯誤如何抵消。到[兩步規劃](https://youtingyeh.github.io/python-ai-architect/study.html#lab-decision-optimal-control/robot-mpc)改變杯子的第二次位移，檢查重新規劃的效果。本節規劃假設已校正。三個實驗皆為平面教學模擬，未接實機或執行 AI 模型，練習不計分。

## JEPA 互動選讀

[第 35 課的影像特徵](https://youtingyeh.github.io/python-ai-architect/study.html#lab-ext-vision/jepa-probe)、[第 37 課的文字解碼](https://youtingyeh.github.io/python-ai-architect/study.html#lab-ext-multimodal/jepa-language)、[第 81 課的機械手臂規劃](https://youtingyeh.github.io/python-ai-architect/study.html#lab-ai-physical1/jepa-plan)為三個可切換的自編數值實驗。按「讀本節原理」回看推導，論文及公開實作列於各課末。情境題只提供即時解析。

## 影片練習｜怎麼把工作交給 AI？

[第 22 課](https://youtingyeh.github.io/python-ai-architect/study.html#ms-lesson-04)先練習把專家角色換成可檢查的方法。[第 26 課的影片與月報實驗](https://youtingyeh.github.io/python-ai-architect/study.html#lab-ms-lesson-05/decision-desk)可切換目標，看兩家店的優先順序如何改變。接著到[第 47 課的當機驗收](https://youtingyeh.github.io/python-ai-architect/study.html#lab-ext-harness/crash-check)判讀三份修正報告。兩個自編練習都提供即時回饋，不計入測驗成績。

## [第 22A 課｜AI 的知識邊界與不確定性](https://youtingyeh.github.io/python-ai-architect/study.html#ai-boundaries)

從申請時間、重複寄信及望遠鏡研究練習找出關鍵問題。可直接開啟[提問檢查表](https://youtingyeh.github.io/python-ai-architect/study.html#lab-ai-boundaries/question-check)、[語意熵](https://youtingyeh.github.io/python-ai-architect/study.html#lab-ai-boundaries/meaning-spread)、[回答門檻](https://youtingyeh.github.io/python-ai-architect/study.html#lab-ai-boundaries/answer-gate)或[六題測驗](https://youtingyeh.github.io/python-ai-architect/study.html#quiz-ai-boundaries)。檢查表依讀者選項組合文字，自填問題不傳出也不寫入學習進度。

## [AI 能力分階：讀到哪一課，需要哪一級能力？](https://youtingyeh.github.io/python-ai-architect/study.html#ai-levels)

AI 板塊依等級排列：L0 基礎原理（第 1～20 課）→ L1 基石（第 21～25 課，含 22A）→ L2 造物（第 26～40 課）→ L3 分身（第 41～53 課）→ L4 流程（第 54～59 課）→ L5 產品（第 60～71 課）→ L6 進化（第 72～79 課）→ L7 前沿視野（第 80～81 課）。L1～L6 以知識衛星公開的 [分級定義](https://ai.sat.cool/assessment)為骨架，每級再拆成二到三個細階，寫出要能做到什麼、週報例子、拿得出的證據與自我檢查。每課開頭有「承接」說明它和上一課的關係，結尾預告下一課，每一級的最後一課附「本級檢查點」。細階與對照是本站自行整理，不是官方評分表；讀完課程不等於達到該級。資料在 `ai-levels.js`，排序在 `scripts/study-data.orig.js`，測試 `tests/ai-levels.test.cjs` 會檢查每門 AI 課都有歸屬、順序依細階排列、每課的承接說明對得上上一課。

## 選課與進度

電腦版可收合左側目錄。手機與窄視窗請從底部「目錄」選課。輸入課號即可跨領域搜尋。閱讀位置與已讀小節會在捲動時自動記錄，從右上「學習進度」查看閱讀紀錄或備份。進度存在本機瀏覽器，換裝置可匯出再還原。

[第 62 課的服務目標實驗](https://youtingyeh.github.io/python-ai-architect/study.html#lab-obs1) 可調整晚間未達標次數，核對分時和全日達標率。[第 63 課的容量實驗](https://youtingyeh.github.io/python-ai-architect/study.html#lab-cloud1) 可改變副本數和暖機時間，觀察未完成量。兩個實驗使用假設數據，不計入章末成績。

## Lean 4：十四章數學證明與應用

依 [Myth 543《How LEAN Works?》](https://www.youtube.com/playlist?list=PLE79RW4azp80) 各集主題與說明，搭配 Lean 官方書、Mathematics in Lean 與 Mathlib 重新編排。第 1–4 集對應型別與證明，第 5–7 集為邏輯與量詞，第 8–10 集為相等、歸納與核心，第 11–14 集為 Mathlib 與名題查核。站內有逐步推演，章末來源選讀。

[第 5–9 章](https://youtingyeh.github.io/python-ai-architect/study.html#lean5) 從反證法、引理搜尋走到集合、關係與數論；[第 10–11 章](https://youtingyeh.github.io/python-ai-architect/study.html#lean10) 為線性代數與分析；[第 12 章](https://youtingyeh.github.io/python-ai-architect/study.html#lean12) 比較 AI 尋證方法；[第 13–14 章](https://youtingyeh.github.io/python-ai-architect/study.html#lean13) 對照量子態、內積與不可複製定理。每章有六節正文、分步證明與三題附解析的選擇題。Lean 區塊按課內次序共用本章定義；分析與量子章另標示紙筆推導與可執行範例各自的範圍。

站內量子小實驗：[比較 Z、X、Y 三種量測基底](https://youtingyeh.github.io/python-ai-architect/study.html#lab-lean13)、[比較 CNOT 與獨立副本](https://youtingyeh.github.io/python-ai-architect/study.html#lab-lean14)。滑桿會更新理論機率，不計入測驗成績。

第 164–166 課有三個可操作的物理實驗。可在[彈簧相圖](https://youtingyeh.github.io/python-ai-architect/study.html#lab-phys4)固定模擬時間比較步長，在[時空圖](https://youtingyeh.github.io/python-ai-architect/study.html#lab-phys5)改變觀察者速度，或在[真空平面波](https://youtingyeh.github.io/python-ai-architect/study.html#lab-phys6)分開檢查兩條旋度方程。每課都附 Python 算例與一段 Lean 有理數證明。

修改 `rewrite/` 的正文及 `scripts/study-data.orig.js` 後，以 `python scripts/build_rewrite.py` 及 `python scripts/build_figs.py` 重建，再執行 `npm test`。用 `python scripts/check_lean.py /path/to/lean` 檢查標為 lean 的程式區塊與 Lean 1–14 的章末示範和參考解法（Lean 4.36.0）。此指令略過 Mathlib 示意稿與外部數學專案。

## 課程設計原則

1. **AI 學習主線優先（第 1～81 課，依 L0～L7 排序）**：第 74～76 課（L6）為 AI 科學研究方法：突破前沿科學的案例、可驗證搜尋、研究流程與誠信；第 80～81 課（L7）為 2026 年前沿研究地圖、物理 AI 與世界模型。
   先集中學習 AI 專案判斷、機器學習與深度學習訓練基礎、語言模型與 GPT 底層原理、生成式 AI 應用開發（Prompt、RAG、Function Calling、AI UX、Prompt Injection 防護、LLMOps、開源模型、LoRA 微調、SLM、AI Agent），以及 2025～2026 進階主題（Context Engineering、Agent Harness、KV Cache 與 Flash Attention、後訓練對齊與推理模型、多模態 VLM 與語音模型、MCP 協議、Self-Improving 與現代訓練工程）。
2. **Python、網站開發與系統架構暫置於後（第 82～119 課）**：
   原有的 Python 工程基礎（`w1`～`w6`）、網站與資料庫工程（`w7`～`w22`）、系統架構與可靠性（`w23`～`w33`）完整保留於第 82～114 課作為後續工程延伸（第 115～116 課為 Claude Code 進階，第 117～119 課為 Google 證照的網路防禦與專案管理），可在首頁或清單選擇「程式設計」。
   每一課都附「**和 AI 一起做**」段落：這個主題適合交給 AI 的事、範例提示、怎麼檢查 AI 的產出、哪些判斷不能交給 AI。
3. **AI 資安（第 51～52、66～67 課，`w37`～`w40`）與量子入門（第 120～121 課，`w41`～`w42`）**：
   OWASP LLM 十大風險、提示注入與 Agent 權限防護（致命三件套）、MITRE ATLAS 與 AI 紅隊、用 AI 做資安防守（SOC）、量子計算白話入門與後量子密碼（NIST IR 8547 時程）、量子與 AI（AlphaQubit、LLM 設計量子演算法、量子機器學習現況與學習資源）。
4. **量子計算專題（第 122～146 課，`q1`～`q24` 與 `q-ai1`）**：第 146 課談量子與 AI 的雙向加速。
   從數學語言、量子位元、糾纏、測量，到 Deutsch–Jozsa、Grover、QFT／相位估計、Shor 與資源估計、雜訊與錯誤緩解、量子錯誤更正（Willow）、硬體路線、VQE／QAOA、量子機器學習（編碼、資料再上傳、量子核、貧瘠高原、去量子化）、量子優勢現況（2025–2026）、量子密碼（BB84、E91、QKD 與 PQC），以及各大量子電腦陣營的進展比較；第 139～145 課每課深入一種硬體路線（超導、離子阱、中性原子、光子、半導體自旋、拓撲與玻色子、量子退火），先導讀奠基的經典論文，再整理 2025～2026 年同行評審與公司公告的最新突破。每課都有純 Python 範例、常見疑問、延伸練習與「和 AI 一起做」。
5. **每章 30 分鐘深度閱讀內容（拒絕只有幾行字就直接測驗）**：
   正文通常約 6,000～9,300 字元（含小標題及標記），各章依實際內容估算時間；每次可閱讀約30分鐘，閱讀位置自動記錄。站內講義，包含：
   - **多個教學小節**：問題背景與痛點、底層原理與數學／機制直覺、架構流程與取捨對照、帶數字真實案例推演、常見工程誤區與除錯指南、30 分鐘重點檢核清單。
   - **完整程式碼／量化推演範例與逐步拆解**：各課附具體範例與 5～6 步逐行拆解。
   - **進階參考實作與驗證範本**：可展開對照教學用參考實作或實驗對照腳本；範例限制另行標示（無須繳交作業）。
   - **3 題情境與除錯選擇題驗收**：立即判分並提供解題說明，全部答對即記錄該課通過。

## 跨課案例：AI 解釋得對，學生就學會了嗎？

[開始閱讀錯題導讀案例](https://youtingyeh.github.io/python-ai-architect/study.html#case-ext-project-choice)｜正文約 31 分鐘，每段一題選擇練習，立即顯示解析。練習不計入原課成績，也不會改寫上次閱讀的位置。

案例取材自 [Addy Osmani 的目標與驗收方法](https://x.com/addyosmani/status/2128026328871952420)與 [Greg Isenberg 的 Agent 工作方法](https://x.com/gregisenberg/status/2128546860163879229)，以假想的教材團隊示範如何選目標（第 21 課）、交代任務（第 22 課）、分工與排程（第 46 課）、留下可重用的經驗（第 45 課）、驗證穩定性（第 47 課），以及決定功能去留（第 59 課）。網站也可搜尋作者姓名，找到對應章節。

## 五大 AI 教學來源與本站章節對照

| 教學來源 | 官方網址 | 本站對應章節與核心內容 |
| --- | --- | --- |
| **吳恩達 Andrew Ng — AI For Everyone** | [Coursera 課程](https://www.coursera.org/learn/ai-for-everyone) | **第 1、21 課（AI 判斷與定義成功）、第 56 課（組織與社會）、第 58 課（Agentic AI）**：AI 能做什麼、預測／分類／生成與規則系統的決策邊界、技術與商業盡職調查、Baseline 基準線、專案選擇與驗收標準 |
| **李宏毅 — 機器學習與生成式 AI** | [生成式 AI 與機器學習導論](https://speech.ee.ntu.edu.tw/~hylee/GenAI-ML/2025-fall.php)、[機器學習 2026](https://speech.ee.ntu.edu.tw/~hylee/ml/2026-spring.php) | **第 4～6、8、17～20、37、45、47 課**：機器學習三步驟觀念、資料切分與洩漏、分類評估指標、過擬合診斷、Context Engineering、Agent Harness、KV Cache 與 Flash Attention、後訓練對齊與推理模型、多模態 VLM 與語音模型、Self-Improving 自我成長 |
| **李沐等作者 —《動手學深度學習》** | [中文互動教材 D2L](https://zh.d2l.ai/) | **第 2～9、12、14、35 課（模型基礎、訓練與影像）**：張量形狀與廣播機制、計算圖與自動微分（Autograd）、線性回歸與損失函數、Softmax 分類、多層感知機（MLP）與 PyTorch 訓練迴圈、正則化與早停、實驗可重現性、自注意力機制 |
| **Andrej Karpathy — Neural Networks: Zero to Hero** | [官方課程網站](https://karpathy.ai/zero-to-hero.html)、[官方程式庫](https://github.com/karpathy/nn-zero-to-hero) | **第 10～15、19～20 課（模型內部、語言模型與訓練工程）**：micrograd 純量反向傳播與鏈式法則、makemore Bigram 語言模型與 NLL 損失、UTF-8 與 BPE Tokenizer 演算法、Q/K/V 自注意力與因果遮罩、小型 GPT 訓練與自回歸生成、BF16／Warmup＋Cosine／RMSNorm／Scaling Laws |
| **Microsoft — Generative AI for Beginners** | [繁體中文教材](https://github.com/microsoft/generative-ai-for-beginners/blob/main/translations/zh-TW/README.md)、[英文原始教材](https://github.com/microsoft/generative-ai-for-beginners)、[AI Agents 延伸教材](https://github.com/microsoft/ai-agents-for-beginners) | **第 16、22、24、26～34、36、41～44、46、48、50、55、60～61 課（生成式 AI 應用 22 單元＋MCP）、第 49、58 課（AI Agents for Beginners）**：設定與金鑰安全、LLM 文字生成與幻覺、模型選型矩陣、負責任 AI、Prompt 結構、Few-Shot 與任務拆解、文字生成 API、多輪聊天上下文、向量搜尋、RAG 兩段式診斷、Function Calling、AI UX、Prompt Injection 防護、LLMOps 回歸評估、Model Card 與公開權重、微調 vs RAG 決策、SLM 量化部署、AI Agent 行動迴圈、影像生成驗收、Low-Code 取捨、Mistral 與 Meta 模型選型、MCP 工具協議與安全閘道 |

## 進度與備份

- 閱讀與選擇題進度儲存於瀏覽器 `localStorage`（鍵值：`python-ai-reading-v1`），可隨時匯出與匯入 JSON 備份。
- 舊版 `python-ai-architect-progress-v1`、`python-ai-architect-interactive-v2`、`python-ai-genai-supplement-v1` 與 `python-ai-30min-v1` 的本機資料均保留不覆蓋。

## 本機開啟與測試驗證

本機開啟靜態伺服器：

```bash
python -m http.server 8000
```

開啟 `http://localhost:8000/study.html`。

執行自動化測試驗證（Node 22+ 與 Python 3.12+）：

```bash
npm ci
npm test
```


## 2026-11-27 審查修正

- 正文、選讀程式、測驗分開計時；續讀依自動記錄的最後閱讀位置。
- 題目使用穩定ID及內容版本，答案位置重新平衡。舊版未帶題目版本的成績保留在 `python-ai-reading-v1-before-20261127-fix`，修訂題需重新驗收。
- 安全、RAG及後端範例明確標示教學限制，不能直接視為可部署的安全服務。
- 課文來源在 `rewrite/*.txt`；程式範例、解法、測驗來源在 `scripts/study-data.orig.js`。修改後執行 `python scripts/build_rewrite.py`，同步產生 `study-data.js` 與 `glossary.js`，並由 `scripts/build_split.py` 拆出網頁實際載入的 `study-index.js`、`lessons/<id>.js` 與 `study-search.js`（打開某課才下載那課全文）。CI會檢查生成檔一致性。
- 新增針對審查問題的範例執行、越權／偽造核准／巢狀遮罩／引用反例、公式語意、進度遷移與發布資源測試。
- 修正公式千分位逗點（`{,}` 顯示異常）、正文三反引號程式碼區塊與引用區塊（`> `）渲染、書籤續讀捲動覆蓋、TOC 跳轉、跨課編號誤指、第 16 課來源標示與名詞小辭典跨領域誤判／重複鍵。
- 增補 4 堂約 30 分鐘新手友善 AI 進階章節（第 17～18、44～45 課：後訓練對齊與推理模型、多模態 VLM 與語音模型、MCP 協議與安全閘道、Self-Improving 與現代訓練工程）並於第 16 課補齊 Flash Attention；同步優化選擇題選項長度平衡。

- 部分課程附有圖解（內嵌 SVG）：由 `scripts/build_figs.py` 產生 `figs.js`，課文用 `[[fig:名稱]]` 引用。
