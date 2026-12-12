# 畫家與作品｜持續更新工作紀錄

更新：2026-12-12（台灣時間）｜版本：2026.12.12-r3
網站：https://youtingyeh.github.io/python-ai-architect/art-exhibition/
倉庫：youtingyeh/python-ai-architect，main 分支，art-exhibition/。不修改 AI 教材其他目錄。

## 交接摘要

本專案是富邦美術館《現代藝術百年：莫內到馬諦斯—托雷多美術館珍藏展 II》非官方學習導覽。以 53 位藝術家、57 件展品為核心，保留展牌、館藏、原有細讀與對應互動；不重新建站。原始對話因長度上限中斷，僅取回可檢索摘要與部分原始資料，不宣稱已讀完整舊對話或所有私人照片。原始照片匯入功能仍保留於瀏覽器本機。

## 版本與變更

- 基準：原 index.html blob a9b1807dde824a1e71840447c256e322d8729de8；原 data.js blob d00bccfbab8c4e448fc3e66b90dd2e523afdaac8。
- r2 研究：commit 53572b2f0d91413f5cb12645330500701f3262d2，research-expansion.js。保留既有擴充；新增 8 件 The Met 公開領域原圖及館藏紀錄、7 位藝術家補充論述（其中梵谷已有擴充）、6 篇主題文章的具體段落。
- r2 介面：commit 96c2be2024adac388ac4dda0c12208d3630a59bc，index.html。藝術家生平與創作歷程置前，展外作品按年代、圖說與來源同頁；原展品完整細讀、互動置後。相關比較集中在章末；移除重複館藏連結及本展自畫像重複顯示。修正圖像失敗時圖說被覆蓋問題。萊因哈特 1960–61 與 1963 同名作品分開識別；重複館藏圖於顯示時去重。手機 CSS 改為兩欄縮圖、可換行、觸控目標與閱讀行高。
- 最初查詢 research-expansion.js 曾回 404，後續重查已存在；採合併更新而非覆蓋舊研究。沒有刪除原 data.js、study、bio、career、comparison 檔。

## 原始資料與來源

- 官方展覽：https://www.fubonartmuseum.org/ExhibitionDetail?PKNO=X008CJZR （53 位、57 件、2026-12-12 至 2027-04-13）。
- 官方開幕講座：https://www.fubonartmuseum.org/EventDetail?PKNO=X008DQRB （Erin Corrales-Diaz，2026-12-10）。
- 使用者 Library 檔案《12-10藝術史的風起雲湧：從莫內到馬諦斯.pdf》：講座中英口譯逐字稿；不將私人逐字稿公開，僅使用史料摘要。原始展牌、照片及歷次對話若需重新核實，從專案或使用者提供的原始附件取得。
- 托雷多館藏：https://emuseum.toledomuseum.org/；逐件連結在 data.js。
- The Met 本輪直接檢視的公開領域圖像與館藏：436965 馬內莫內一家（1874）、435877 塞尚河谷（1882–85）、435878 塞尚聖維克多山（約1902–06）、437984 梵谷搖籃曲（1889）、438821 高更萬福瑪利亞（1891）、438009 莫莉索粉紅洋裝（約1870）、437430 雷諾瓦海邊（1883）、438817 竇加舞蹈課（1874）；另重查 437310 畢沙羅大道（1897）、436535 梵谷絲柏麥田（1889）。館藏 URL 為 https://www.metmuseum.org/art/collection/search/ 加物件編號；確切圖片 URL 與權利標示存於 research-expansion.js。
- MoMA 確認兩件不同的萊因哈特作品：https://www.moma.org/collection/works/79982 （1960–61）、https://www.moma.org/collection/works/78976 （1963）。兩者均標有權利人，後續需審查網站圖像使用許可；不可把館藏頁可看視為自由重製。

## 本輪驗證（實際結果）

從 GitHub 重新取得 index.html 與 11 個 JS 模組，在 JavaScript 執行環境逐一載入並以 DOM 替身呼叫實際 render、openArticle、labSVG。不是瀏覽器截圖測試。

- 57/57 展品研究、53/53 生平；53 個藝術家章節與 18 個比較文章均成功產生 HTML，未出現檢查中的例外、缺失作品 ID 或比較圖數不符。
- 29 種互動 SVG 分別以 0、50、100 參數產生；無例外。
- 49 筆合併展外資料（43 件以館藏 URL＋英文題名去重的作品）；21/53 位藝術家有展外作品資料（不計獨立肖像模組）。全部資料均有館藏 URL，合併後無重複 ID。
- 展品 2184 佩雷拉《突出的平面》無館方原圖；其餘有圖像 URL 不等於已成功下載。
- 10 張本輪 The Met 圖片在網頁檢索中實際開啟並查看；其餘歷史圖片尚未全部逐一確認網路載入。
- GitHub Pages 網址無法透過本輪網頁檢索開啟；容器亦無法解析 GitHub 網域。因此部署狀態、實際手機瀏覽器排版、所有圖片載入、完整點擊與本機儲存流程未驗證。不能標記為全部驗收完成。

## 待辦（依優先順序）

1. 補齊其餘 32 位藝術家的其他時期代表作品與連續論述，先米勒、布勒東、畢卡索、席涅克、莫蘭迪、迪本科恩等；不能用不相關作品或生成圖替代。已有 21 位展外資料不代表其創作史已完整。
2. 對 18 篇文章逐篇再編輯，減少重複內容；每篇必須有共同題材、形式比較、可辨識的圖像細節、史料關係與結論；區分形式類比與有證據的師承。避免未回答的問題；互動作為獨立教學而非論述替代。
3. 逐件核對舊展外資料（名稱、年代、收藏機構、物件頁、圖像與權利）。特別確認展品 2184、展牌暫譯與未確認區內順序；檢查所有外部連結、圖片備援與肖像來源。
4. 實際瀏覽器驗收：390×844、430×932、768×1024 與桌面；遍歷 53 個畫家、18 篇比較、圖像放大、搜尋、收藏、複習、互動、返回索引、深連結、照片匯入；記錄溢出、圖片失敗、console error、截圖。檢查真實 GitHub Pages 部署。
5. 圖像版權：新增優先使用館方明示 Public Domain/CC0；既有受限制作品只在確認權利後使用圖像，否則提供館藏連結與清楚標記。

## 接手方式

1. 先讀本檔、最新 main commit 及 index.html 的 script 清單；勿以舊對話摘要當最新狀態。
2. data.js 為展品與早期展外資料；artist-bio.js 為生平；study-1/2/3.js 為原逐幅研究；analysis-rewrite-1/2.js 為已修訂段落；career-works.js 為創作歷程；artist-portraits.js 為肖像；comparison-articles.js 為18篇原文；research-expansion.js 為增補（works、artists、comparisons）。新增作品須唯一 ID、館藏 URL、圖像 URL、來源與權利；不可用同名判定同件作品。
3. 更新 index.html 的資料版本參數與頁尾版本，保留本展 ID 及互動、收藏、複習、本機照片功能。內容只改 art-exhibition/（另有專用 QA workflow）；提交前檢查差異，提交後重讀並記錄 commit。
4. 每次工作完成追加本檔：新增/修改檔案、commit、已核對來源、實測方法與結果、未完成項目。未實測標為待驗，不得將資料存在當作圖片可用。


# 畫家與作品｜工作紀錄與交接

更新：2026-12-12（台灣時間）｜網頁版本 2026.12.12-r3  
正式站：https://youtingyeh.github.io/python-ai-architect/art-exhibition/  
儲存庫：youtingyeh/python-ai-architect，main，art-exhibition/  
本工作紀錄是持續交接入口，不是所有工作已完成的聲明。

## 1. 原始工作與保留原則

原始對話「富邦美術館展覽導覽」（2026-12-12）；新專案接續原站，不重建。已取回對話索引與部分歷次修改要求，未取回原始對話全文、私人展牌照片、錄音與逐字稿。原始私人資料不得公開。
展覽：現代藝術百年：從莫內到馬諦斯，富邦美術館 × 托雷多藝術博物館珍藏展 II。
以藝術家為章節；保留原有 57 件、53 位畫家、18 篇比較、作品個別研究、29 種互動、收藏與複習。
保留館藏資料、既有文字及原始 ID；不以推測替代館藏圖，不將形式相似等同師承。

## 2. 版本及程式結構

- index.html：藝術家索引、閱讀區、圖像載入及備援、互動、收藏、來源、比較文章渲染。
- data.js：展品及早期展外作品資料；career-works.js：其他時期作品與跨期文章。
- artist-bio.js、artist-portraits.js：生平與肖像；study-1.js、study-2.js、study-3.js：完整研究。
- analysis-rewrite-1.js、analysis-rewrite-2.js：原有作品研究增修。
- comparison-articles.js：18 篇主題文章原稿；research-expansion.js：新增館藏資料、跨時期分析及比較段落，保留原稿。
- 工作底本 index.html 原 blob 0bd12bab5a4c7313786c231655e0bb3c53f0b8c1。
- r1 介面修改 commit ebe2e8cce1c22a82bf53e0b5e49a7b31ba553b4b；比較深化 commit 7aab0548957407fc5c1bddb8589be98dc64a3542；新增作品研究 commit b1bb603007111aaa31a37c4b6f187105d47b8759；r3 介面 commit 3b8ec243bd0f519ac706e7a318aff2448f8f6e07。
- 讀取 main 時曾發現 r2 等交錯更新，已重讀最新 blob 再修改，保留其成果。接手者請重新 fetch main，勿假設上述 commit 仍是 HEAD。

## 3. 本次完成

- 統一網站名稱「畫家與作品」，索引以藝術家為單位，點選直接顯示全篇；藝術家跨展區作品維持完整章節。
- 同作者延伸作品合併；同一館藏物件與相同圖片 URL 去重；別名 ID 保留供比較文章引用。修復比較圖像失敗時可能覆蓋圖說的問題。
- 原本缺少的 image-cache.js 引用移除，改載入 research-expansion.js。
- 18 篇原主題文章皆增補跨作品的形式分析：構圖、色彩、光照、邊緣、筆觸、空間、觀看方式。
- 新增／深化畢沙羅、梵谷、卡耶博特、莫內、馬諦斯、塞尚、莫莉索、雷諾瓦、竇加、馬內等跨時期研究；main 同時保有其他增修。
- 手機 CSS 雙欄縮圖、按鈕最小高度、換行及段落間距修整；不宣稱實機驗收完成。
- 目前渲染層檢查：53 個藝術家、57 件展品完整研究無缺、18 篇比較無失效 ID、全體生平資料存在、49 筆展外 ID 經去重後 42 筆畫作／參照記錄；21 位藝術家章節含額外可產生的作品圖像標記（未等同圖片實際載入）。

## 4. 資料來源與查證紀錄

原展官方：https://www.fubonartmuseum.org/ExhibitionDetail?PKNO=X008CJZR
托雷多藝術博物館：https://emuseum.toledomuseum.org/
逐件館藏來源保存在 data.js、career-works.js、artist-portraits.js、research-expansion.js 的 url 與 photo 欄位。
本次直接核對館藏標題、年代、館方公開領域原圖並成功讀取圖像：
- 畢沙羅《冬日早晨的蒙馬特大道》1897，Met 437310：https://www.metmuseum.org/art/collection/search/437310
- 梵谷《有絲柏的麥田》1889，Met 436535：https://www.metmuseum.org/art/collection/search/436535
- 塞尚《蘋果與梨的靜物》約1891–92，Met 435883：https://www.metmuseum.org/art/collection/search/435883
- 莫莉索《粉紅洋裝》約1870，Met 438009：https://www.metmuseum.org/art/collection/search/438009
- 雷諾瓦《海濱》1883，Met 437430：https://www.metmuseum.org/art/collection/search/437430
- 竇加《舞蹈課》1874，Met 438817：https://www.metmuseum.org/art/collection/search/438817
- 馬內《西班牙歌手》1860，Met 436944：https://www.metmuseum.org/art/collection/search/436944
卡耶博特《巴黎街道：雨天》1877，芝加哥藝術博物館：https://archive.artic.edu/500ways/artwork/20684；館方作品頁已核，原圖連線未成功驗證。
莫內系列技術研究：https://publications.artic.edu/node/135598
馬諦斯河畔浴者技術研究：https://publications.artic.edu/matisse/reader/works/section/61
馬諦斯游泳池原作保存研究：https://www.moma.org/interactives/exhibitions/2014/matisse/the-swimming-pool.html
保留舊版來源但本次未逐一重新查證其館藏內容、權利或圖片 URL。

## 5. 驗收紀錄與阻礙

- [x] 讀取 main 的所有 11 個外部 JS 檔；語法與內嵌 JS 解析通過。
- [x] 使用 JavaScript DOM 模擬環境實際執行 render()，逐一渲染 53 位藝術家；57 件展品 ID 無遺漏或重複，57 件皆有 STUDY，53 位皆有 BIO。
- [x] 逐一執行 18 個 openArticle()；比較作品 ID 均有資料、文章標題均成功產生。
- [x] 七件新增 Met 圖像從館方頁面連結直接讀取並目視核對。
- [ ] 真實 GitHub Pages 瀏覽與手機 viewport 截圖：本次 web 無法開啟正式站、容器 DNS 無法解析，未完成；DOM 模擬不能替代瀏覽器驗收。
- [ ] 所有現存外部圖片 HTTP 載入、圖像與作品對應及圖像使用權；本次未完成全量驗證。
- [ ] 互動滑桿、播放、燈箱、收藏與 IndexedDB 匯入在真實瀏覽器的回歸測試。
- [ ] 缺原圖的 5 筆：突出的平面、麥堆夏末、麥堆雪景夕照、河畔浴者、游泳池；不得用別作替代。
- [ ] 所有 53 位畫家補足有圖跨期研究（目前 21 位有額外圖片標記；其餘優先逐一研究）；避免僅有傳記或展品文字。
- [ ] 歷次原始對話和私人照片／展牌、錄音的完整交接仍待持有人提供；展區與編號未核者保留標記。
- [ ] 後續比較文章需持續檢查是否有重複敘述、逐幅流水帳或未回答提問；本次以保留既有段落、增加橫向分析為主，未完成逐段整合重寫。

## 6. 接手規則

1. 讀取此檔及 main HEAD，核對最新差異與 GitHub Pages 部署。
2. 先處理缺圖及圖片錯配，建立逐作來源、年代、收藏、授權與 HTTP 結果清單。
3. 按藝術家分批補跨期作品（至少早、中、晚或有明確轉折的作品）；圖像放在對應論述旁，事實與形式詮釋分開。
4. 維持既有 ID 與收藏資料，新增時先核對館藏物件是否重複。
5. 瀏覽器逐一點選藝術家、比較文章，使用 320／390／430／768／1440px 檢查橫向溢出、圖片與文字、鍵盤及觸控；測試全部互動，記錄實際通過與失敗。
6. 每次修改後更新本檔：日期、commit、改動、來源、驗收、待辦；不得以對話摘要替代原檔與測試紀錄。

## r3 與真實瀏覽器測試追加紀錄（2026-12-12）

- 新增可重複執行的 Playwright QA：art-exhibition/qa-browser.mjs，commit 14408aafdb0a81a9c628d3d82bbddadac26c54a5；專用 GitHub Actions workflow .github/workflows/art-exhibition-qa.yml，commit 066ecf579c61730799d403dd17e0164f7b7c1cc5。原 AI 教材的內容未修改。
- 實際 Chromium 瀏覽器執行結果：https://github.com/youtingyeh/python-ai-architect/actions/runs/48968899361 。在 390×844、430×932、768×1024、1440×900 各遍歷 53 個藝術家章節及 18 篇比較文章（共 284 次頁面檢查）；無水平溢出、空白文章、pageerror。此為實際瀏覽器 DOM/尺寸檢查，非 iPhone Safari 真機或逐頁人工截圖驗收。
- 圖像 URL 檢查：108 個 URL，48 個回傳成功圖像，60 個未通過（59 個托雷多 HTTP 429、1 個芝加哥舊圖 HTTP 403）。因此整體 QA 標為 failure。429 表示測試環境遭限流，不等同作品不存在，也不能推定一般使用者全部無法載入。須後續確認部署快取、備援、實際自然瀏覽與權利。
- 403 修正：卡耶博特《巴黎街道：雨天》改用館方原圖的 CC0 Wikimedia Commons 版本，來源 https://commons.wikimedia.org/wiki/File:Gustave_Caillebotte_-_Paris_Street,_Rainy_Day_-_1964.336_-_Art_Institute_of_Chicago.jpg ，已直接開啟 960px 圖像；commit f9ce93d396714a732d50097ef456ac80436073bf。
- r3 介面：commit ae182ad29dd1c9843f29716489866e62c85e70ca，保留館方快取優先、館方 preview 後先嘗試已知備援／本機照片，再嘗試 full；比較圖延遲載入，減少對館方連續重複請求。inline JS 語法檢查通過；r3 完整瀏覽器回歸測試尚未取得結果。部署及 iOS 真機仍待核。
- 本輪尚未完成 32 位藝術家的展外作品研究、所有既有圖像的權利與實際載入確認。後續先處理限流／授權備援，再依上列待辦繼續補文。

## 快取機制與第二次 QA（2026-12-12）

- 更正：image-cache.js 原本並非部署缺檔，而是 cache_images.py 在 GitHub Pages 建置時生成。新增來源目錄空映射供本機開發（c73320d），並在 r5 恢復載入（80c1a4d）；部署生成檔將覆蓋空映射，保留既有快取優先策略。
- 第二次 Chromium QA https://github.com/youtingyeh/python-ai-architect/actions/runs/48969023756 ：四種寬度 390、430、768、1440 各 53 個藝術家與 18 篇文章均無溢出或缺少頁面；外部圖像 URL 有 64 筆 HTTP 429、1 筆 HTTP 403。整體未通過。此結果對應 commit 5c114e0，不代表 r5 已驗收。正式部署與 Safari 真機仍未確認。
- 目前已提交 r5 快取修正；若後續有並行提交，以 main HEAD 為準，勿以本文版本號覆蓋更新。


---

# 畫家與作品｜工作紀錄
## 2026-12-12：比較研究與藝術史脈絡整合
- 現行網站：https://youtingyeh.github.io/python-ai-architect/art-exhibition/
- 程式庫：youtingyeh/python-ai-architect；僅修改 art-exhibition/，不動原有 AI 教材。
- 本輪讀回網站版本標記：2026.12.12-r5（GitHub 原始碼已讀回；實際 Pages 部署尚未驗收）。
- 比較文章首次修改 commit：018db0f232385429a1539ef0b087b2fbdf70404c；圖文架構 commit：039ec5e88030315e219f494984998cba1be7ef9c；Ceres 與收藏史 commit：15b86e13cf73bb559383cfc8bfa6fa2f3dc9a626；新增兩張已開啟核對圖片 commit：bd74f4b57d69b51dc4cae97814ed2e618dbf3a9a。

### 已完成
- 保留既有藝術家索引、57 件展品研究、延伸館藏及原有互動功能；以最新 GitHub 內容為修改基底。
- 移除獨立故事脈絡導覽，將畫派影響、跨大西洋交流、藝術家與教育、收藏制度等脈絡納入比較論述。歷史時間軸保留在比較頁底部的輔助索引。
- 18 篇比較文章均有新增論述；米勒／布勒東主題重組成三段完整圖文，加入兩位畫家同題拾穗畫作與原始館藏資料；明確區分實際農民模特兒與古典化再現。
- 新增奧賽館藏米勒《拾穗》（1857，RF 592）與布勒東《召回拾穗者》（暫譯，1859，MI 289）；採用已開啟核對的 Wikimedia Commons 原畫重製縮圖及備用連結。
- 1888 年評論以羅馬穀物女神 Ceres 比喻布勒東的農婦；館藏記載她是真實農業勞動者。納入 1888 巴黎沙龍、1912 托雷多開館展及 1922 Secor 捐贈史實。
- 手機版比較圖改為兩欄、文章直接呈現，研究來源提供可點連結。
- 靜態資料核對：18 篇比較文章、91 個不同參照 ID 均能對應作品資料；4 個導覽錨點存在；獨立故事區與其 DOM 依賴已移除；兩個新圖檔已由外部工具開啟目視確認。

### 原始資料及研究來源
- 先前對話「富邦美術館展覽導覽」；可取得的前次對話摘要及現行程式碼為本輪接續基準。未能完整重讀原始對話、私人現場照片及全部講座資料，不宣稱已完成原始素材全數覆核。
- 富邦美術館：https://www.fubonartmuseum.org/ExhibitionDetail?PKNO=X008CJZR
- 托雷多：米勒 https://emuseum.toledomuseum.org/objects/55068/the-quarriers
- 托雷多：布勒東 https://emuseum.toledomuseum.org/objects/55124/the-shepherds-star
- 奧賽：米勒 https://www.musee-orsay.fr/en/artworks/des-glaneuses-342
- 奧賽：布勒東 https://www.musee-orsay.fr/en/artworks/le-rappel-des-glaneuses-888
- 模特兒研究：Susan Waller, Rustic Poseurs (2008), https://doi.org/10.1111/j.1467-8365.2008.00605.x
- 圖源：https://commons.wikimedia.org/wiki/File:Jean-François_Millet_-_Gleaners_-_Google_Art_Project_2.jpg
- 圖源：https://commons.wikimedia.org/wiki/File:Jules_Breton-Le_Rappel_des_glaneuses.jpg
- 那比派：https://www.metmuseum.org/essays/the-nabis-and-decorative-painting
- 馬諦斯：https://www.moma.org/collection/works/78389/
- 野獸派：https://www.moma.org/collection/terms/fauvism/the-wild-beasts-of-the-early-20th-century-art-world
- 蔡斯：https://www.metmuseum.org/essays/william-merritt-chase-1849-1916
- 亨利：https://americanart.si.edu/artist/robert-henri-2171

### 尚未完成
- 其餘 17 篇已擴寫，但仍需依米勒／布勒東標準逐篇深化：優先補充同題對照、藝術家自身不同年代作品、逐段配圖與原始文獻；避免追加式段落重複。
- 驗證所有 57 件作品及展外參照的年代、收藏、圖源、授權標記，逐張測試圖片載入與備用圖；舊資料有不確定項目則保留待核，不冒稱已確認。
- 逐一檢查所有藝術家文章、18 篇比較文章、互動示意、收藏、複習及照片匯入功能。以 375/390/430px 等手機寬度實際驗收導航、長文、圖像、放大及橫向溢出。
- 本輪容器 DNS 無法連線至 Pages，公開網頁工具也無法存取該網站，沒有實際瀏覽器渲染或 iPhone 驗收結果；不得將靜態檢查當成實機測試。
- 原始對話曾提到的展牌/錄音待核事項需以原始素材再確認。

### 接手方式
1. 從 GitHub default branch 重新取得最新 commit、讀取本檔，勿覆蓋其他同時修改。
2. index.html 是頁面結構、文章渲染及互動；comparison-articles.js 為18篇比較；research-expansion.js 為新增館藏、畫家及比較研究；data.js 為展品資料；career-works.js 為創作歷程延伸作品；artist-bio.js、artist-portraits.js 為生平及肖像；study-1/2/3.js 與 analysis-rewrite-1/2.js 為原有深度分析。先讀後改。
3. 新增比較作品須有穩定 ID、作者、原文名、中文暫譯標記、年代、館藏、來源 URL、可用原畫圖片 URL；有疑義不得以近似畫作替代。比較文章可使用 sections 陣列，每段含小標、對照 ID、正文陣列；sources 為名稱與 URL 配對。
4. 每次更新後重讀遠端檔案，檢查所有 ID、導覽及 JS，再驗收真實部署與手機版；更新本紀錄並標註未做的驗收。

## 2026-12-12 r6：手機閱讀與導覽修正
- 使用者指出展外作品及畫家肖像排在本展展品之前，文章結束後需長距離上滑，以及首頁三張概念卡片冗餘。
- 將藝術家頁面順序改為畫家基本資料 → 本展作品細讀 → 創作歷程與展外作品 → 肖像及跨畫家研究 → 閱讀導覽。保留原研究內容。
- 藝術家文章末尾新增上一位、返回藝術家索引、下一位，依當前排序及篩選結果切換；首末位禁用不存在的方向。選取畫家時隱藏長索引，返回時清除選取並顯示索引；頂端「畫家與作品」亦可返回。
- 比較文章底部新增返回比較主題及藝術家索引；原有上一／下一主題保留。
- 移除首頁「光、色與知覺」「結構與空間」「材料與技術」及其重複導讀；首頁直接進入藝術家索引，移除重複的導覽選單連結。單張展外作品改用整欄顯示。
- 原始碼修改 commit 36d105d33a652466f3e9e57d2ff139f3f926981c、c80f6c73db17d29df8c11d288643fb13d927b7b1。已讀回確認本展優先、導覽按鈕與返回事件存在、概念卡片已移除；未實際操作 iPhone 或完成 Pages 部署驗收。


## 2026-12-12 r7：去除跨作品比較重複、分離閱讀視圖
- 根因：studyMarkup 在每幅展品顯示 r.compare，而同主題又出現在 18 篇完整比較文章；全站原先在同一長頁預設展開首篇比較文。跨畫家比較因此重複出現。
- 逐幅研究移除重複比較段落，保留構圖、技法、歷史、現場觀察、互動及藝術史意義。原 study 檔未刪；無主題文章涵蓋的舊比較筆記仍在畫家頁末折疊保留。
- 每位畫家只在文末列一次相關主題連結，正文集中在作品比較。點擊直接打開完整圖文；提供返回原畫家文章、比較索引及前後主題。比較索引以分類列標題，不預載或預設展示第一篇文章。
- 畫家與作品、作品比較、來源改為互斥視圖；舊 #art-ID 與 #compare-ID 深連結保留；同一比較文章內圖片按作品鍵去重。
- 提交 48a68da0f4f26e008be82b87e3c1201b17247678；讀回核對上述結構、既有互動入口及網址定位邏輯。尚未完成真實瀏覽器及 iPhone 驗收；主題文章間仍有語義重疊，下一輪需逐篇編輯，不可聲稱已全站消除所有語義重複。


## 2026-12-12 r8/r9：藝術家生平、師承與作品脈絡；缺圖復原
- 統一 53 位藝術家頁面：標題及基本資料 → 本展作品 → 藝術家生平 → 師承、畫友與藝術關係 → 創作歷程與展外代表作 → 肖像及相關比較；同一畫家的多件展品共用生平，避免重複。頁首有跳至生平／代表作連結。
- 26 位藝術家已補獨立關係與創作演變資料（佩雷拉、莫內、雷諾瓦、馬諦斯、席涅克、塞尚、畢沙羅、高更、梵谷、馬內、竇加、莫莉索、畢卡索、布拉克、亞伯斯、勞森伯格、蔡斯、希勒、亨利、博納爾、維亞爾、德・基里科、克利、費寧格、莫霍利・納吉、米勒）。其餘 27 位仍保留原生平及待查證提示，不假稱完成。每筆新增研究附機構來源；直接師承、畫友、後世影響、教育及收藏關係區分。
- 新增 8 件展外作品，均開啟館方圖片核對：佩雷拉1932年鱈魚角船景、1946年Transfluent Lines、1954年Study for The Lapis；蔡斯Carmencita、亨利Dorothy Wagstaff肖像、維亞爾窗邊縫紉、唐吉Mama, Papa Is Wounded!、德・基里科The Song of Love。原作權利依館方標示；不將限制圖像稱為公領域。現有展外作品資料覆蓋28/53位畫家（依作者名稱匹配，尚非逐張瀏覽器驗收）。
- 展品57件資料靜態檢查：僅2184《突出的平面》無公開館方圖像連結；其他56件有至少一個公開圖像欄位，但非皆已測試可用。館方 https://emuseum.toledomuseum.org/objects/55820/projecting-planes 明列 Image Not Available。已從先前 Library 的 fubon-art-photos.json 取回44張照片包，核對2184實際原畫照片，1000×750。私人照片維持本機匯入，不發布至公共GitHub。缺圖框直接支援照片包或 JPEG/PNG/WebP 匯入；比較頁亦可匯入；本機圖像標示圖源；儲存失敗時仍可在本次瀏覽顯示。修正 Smithsonian 共享 deliveryService URL 的作品去重鍵。
- GitHub 提交：9b4f96b63b073d662e2ea9c77d3f3c49e6b3bb8d、2a04e7a8b62be6c926c7477bf0893ed21c35a916、01b44d6cb0a7f780992222d1e0b946a788f40434、1efa121cac079fb96372b482de6517306a8b3d1d、903f667da05df1bc046f4686c33730c99baf961a、1853b7a22bc3e8834d63cee35b79f83c94c6a3f2。最新讀回頁面標示 r9。
- 待完成：27 位藝術家獨立關係研究、25 位缺展外代表作、每位至少數個創作階段的實質論述，及全站圖像逐張載入測試、iPhone 操作驗收。此次僅確認新增八張館方圖片及佩雷拉私人原圖，未完成全部既有圖片及實機操作。先前照片包可在原對話或Library找回，勿公開私人展場照片。


## 2026-12-12 r9：藝術家生平與人際關係樹
- 新增 artist-relationships.js，46 筆本展畫家間的關係、34 筆展外人物或教育機構節點，皆有來源；涵蓋 53/53 位畫家的初步關係或教育機構。覆蓋不等於完整傳記。范戈德與蔡斯的師承依畫廊引用2001年研究，仍待原始校籍補核。
- 將藝術家生平及關係整理為手機適用的垂直樹；根節點為畫家，分支依生平、師生、好友、同儕、藝術影響、收藏及教育機構分類。原有生平、關係研究、創作歷程及代表作保留；先前關係文字收入可展開補充。
- 本展畫家節點使用 #art-ID 連結及 data-relation-jump，清除不相容的搜尋／篩選並載入畫家文章。每條有史料的關係附可點來源；展外人物不產生不存在的站內頁。
- 相關資料及程式提交：a5fea0007eddbdfefeedb5b5cea583e636d8f9c4、ce2bd531e01cc50055921f59e4218ab4c880ebec、2fad2d4a50d5312fb5f115b4d19629b074d3b44f、23f0fb2f85bed5a737d31359615ad2b55a72aa71。遠端讀回確認所有關係 ID 均存在，53位畫家均有資料；尚未進行實際 iPhone 點擊驗收。後續補足各畫家生平細節、作品、關係史料及圖片測試。


## 2026-12-12 r10：補足展外代表作及創作歷程
- 在 research-expansion.js 新增29件展外作品，補足25位原先缺少展外作品的畫家；逐一開啟圖像檢視，28件使用館方圖像、范戈德代頓版本使用 Wikimedia Commons 館藏照片，原作權利依來源。范戈德館藏作品直連未能在工具中開啟，已保留代頓館藝術家作品列表及圖像來源；東京杜布爾《花卉》館方未記創作年，不以1959年入藏年當作創作年。
- 27位缺少 development 的畫家各補兩段創作歷程及館藏來源，來源欄已統一為 [label,url]，現有53位均具獨立創作歷程。范戈德生年保留托雷多館1857、代頓館1861異說。
- 關係樹新增希區考克 → 亨利正式師生，依美國國家藝廊《福倫丹街景》館藏研究；現47筆本展畫家關係、34筆展外人物或機構節點。
- 讀回靜態驗證：57件展品、53/53畫家至少有一件展外作品、53/53畫家具有development；研究擴充檔內ID無重複，47筆關係ID皆可解析，生平來源欄格式與HTTPS檢查通過。index.html 版本及三個資料檔快取參數更新為r10。
- 提交：5736d2738364a6f4cb613736dbd4b60d2e3e18bd、ad407f2eec32c3080c31e0da1d22e1898797dca2、37dcf10c210ba98ab2c6f4e236e4e7e3d8d708c5、2b1fd8c0f2fc100883961b20df57cd57157d7097、cb4f2adc4ef961966a501813fa5513bc84ed4962、4e9e8457fc99ad328708745cb1d676249263a327、d3e1dc168c70c2486e5bd8207feab62b9d12b1ee、5468a86df3086d89bcd20326192c71214ac82407。
- 尚未完成：53位完整長篇傳記及全部師承/交友關係仍需擴展；每人展外作品數量及跨創作階段代表性尚不一致。既有全站圖片逐一測試及真實iPhone互動驗收仍未完成；本輪嘗試開啟Pages r10 網址但工具未能存取，不能確認部署狀態。佩雷拉未公開原圖仍使用既有私人照片本機匯入機制。後續可逐篇擴展至每人至少三個有證據的階段、補足代表作並避免重複比較論述。


## 2026-12-12 r11–r12：深化比較文章與固定分享網址
- 永久網站網址固定為 https://youtingyeh.github.io/python-ai-architect/art-exhibition/ 。不得再要求使用者分享帶版本查詢參數的網址；版本只在站內顯示、JS資產快取及本紀錄管理。原 #art-ID、#compare-ID 深連結保留。
- r11 新增13件大都會館藏對照作品，涵蓋畢沙羅、雷諾瓦、竇加、蔡斯、普倫德加斯特、高更、莫莉索、惠斯勒及米勒。新增作品附年代、媒材、館藏與圖像連結、權利標示及分析。此次並非完整圖片載入驗收。
- 藝術家創作歷程改成年代序列：展外畫作與分析相鄰、手機單欄呈現；本展作品只放回上方細讀的錨點，避免重複圖片。新增莫莉索依雷諾瓦肖像製作乾刻的作品再詮釋關係，以及收藏、贊助及藝術影響等關係節點。
- r12 將18篇比較文章全部改為3–4個分節，對應各節圖像；保留原文於資料檔（不重複顯示），補充具體構圖、明度、筆勢、物質與觀看機制，加入館方史料並自動生成每件對照作品的館藏連結。修正德・基里科作品ID，保留原有主題ID。現正文含結論約828–1510字元，總計17148字元；仍非完整學術專論，需持續增加原始文獻、具體作品證據與長篇論證，避免重複語義。
- 讀回驗證：18篇、55節，0個無法對應的配圖ID，49筆展內關係、38筆展外節點；版本r12，comparison-articles.js快取已刷新。原有資料及功能保留。
- 主要提交 db191b88c71ef799cf8a1e8ed034623b90de9566、691fd2637654ab6ec2f7fe79d1d120a8c8dcfd98、c3d43abb09aba72666e2ab158d8e28ab7942a098、e3a519524d47bf10693e3eaecdb7f86ad442d25f、87daa82b2722b7d8a8095ebd3907317cb6d6b7ef、aed594fc66628232344eeee1f9c0c10cf37011ce、d3dc5677e5d3f1cc1dedbde6520b215e2dd89c65、909d7f0b928de58d0ff55179abbee611c768c537。
- 限制：工具仍無法開啟正式Pages網址，未進行iPhone實機及全部圖片載入測試；不能宣稱部署或全圖已驗收。原始研究仍有部分舊段落僅保留在資料檔，後續需逐篇核對未整合的獨特史料；各畫家三至五件展外作品及完整生平仍待深化。
