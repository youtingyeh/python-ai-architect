# 多 AI 平行協作默契規範（MULTI-AI-PROTOCOL.md）

本專案（`youtingyeh/python-ai-architect`）常由 **Antigravity、Claude、ChatGPT** 同時或輪流協作。
使用者只需輸入以下 **3 個簡短口令**，所有 AI 皆按本規範自動執行，無需重複交代細節。

---

## 一、三個標準默契口令

### 1. 口令：`平行開工：<任務主題>`
收到此口令，AI 自動執行：
1. **拉最新 `origin/main` 並切獨立分支**（禁止直接改或推 `main`）：
   - 分支命名：`feat/<ai名稱>-<主題>`（例如 `feat/claude-...`、`feat/chatgpt-...`、`feat/agy-...`）。
   - 若共用本機電腦，優先使用 `git worktree add ../repo-<ai>-<主題> -b feat/<ai>-<主題> origin/main`。
2. **只新增獨立檔案、不動共用彙總檔（零衝突原則）**：
   - 新課正文：只新增 `rewrite/<專屬前綴><編號>.txt`（先檢查遠端分支與 `rewrite/`，確保 ID 不撞名）。
   - 新課 metadata：只新增 `scripts/lessons-<ai>-<主題>.json`（陣列，每筆含 `id, title, track, stage, source, refs, sections: [], example, walkthrough, solution, quiz`）。
   - 獨立驗證測試：只新增 `tests/<ai>-<主題>.test.cjs`。
   - **嚴禁在平行分支修改以下共用檔**：`scripts/study-data.orig.js`、`study-data.js`、`glossary.js`、`figs.js`、`study.html`、`route.css`、`study.js`、`tests/study.test.cjs`、`README.md`、`HANDOFF.md`（除非使用者明確指定此分支專門修改 UI/介面）。
3. **自檢品質門檻**：每課 $\ge 5$ 個 `@section`、無未渲染 LaTeX／裸 `$`／`{,}`／未閉合程式碼區塊、`@term` 不與既有 `glossary.js` 重複、選擇題答案位置 `0~3` 平衡且最長選項比例 $< 55\%$、Python 範例只用標準函式庫且實測通過。

### 2. 口令：`交卷`
收到此口令（或平行任務完成時），AI 自動執行：
1. 跑自己的獨立測試確認全過。
2. `git push -u origin <自己的分支>`（**絕不推 `main`**）。
3. 只回報精簡 4 行：分支名、新增檔案清單、新增課程 ID、測試通過狀態。

### 3. 口令：`收尾合併`
收到此口令，該 AI 自動擔任**唯一合併者（Integrator）**，依序完成：
1. `git fetch origin`，列出所有尚未合併進 `main` 的 `feat/*` 分支並切回最新 `main`。
2. 依序 `git merge origin/<feat-branch>` 合併進 `main`。
3. 掃描所有尚未註冊的 `scripts/lessons-*.json`（與 `scripts/google-certs-lessons.json`），將不重複的新課依序註冊進 `scripts/study-data.orig.js`。
4. 執行 `python scripts/build_rewrite.py` 與 `python scripts/build_figs.py` 重建 `study-data.js`、`glossary.js`、`figs.js`。
5. 同步更新 `study.html` 總課數與來源說明、`tests/study.test.cjs` 的總課數／總題數／分頁切片斷言、`README.md` 與 `HANDOFF.md`。
6. 執行完整 `npm test` 確認 100% 通過（含公式、詞彙表、選擇題分布、Python 範例執行）。
7. 提交並 `git push origin main`，回報合併了哪些分支、總課數與測試結果。

---

## 二、已保留的課程 ID 前綴（避免撞名）
- `ext-*`、`ms-lesson-*`、`w1~w42`、`q1~q24`、`lean1~lean14`、`phys1~phys10`、`setup1`、`adv1~adv5`、`cc1~cc2`、`data1`、`obs1`、`cloud1`、`law1`、`loc1~loc3`、`res1`：既有主線課程
- `gda1~gda3`、`gsec1~gsec2`、`gpm1~gpm2`、`gai1~gai2`：Antigravity（`feat/google-certs`，Google 證照精華 9 課）
- 其他新分支請自選未佔用的 2～4 碼英文前綴（如 `cl*`、`cg*`、`ux*` 等）。
