// Original cross-disciplinary curriculum; examples are synthetic and contain no private user data.
window.STUDY.push(...[
  {
    "id": "gap-discovery",
    "track": "decision",
    "stage": "知識缺口與證據工程",
    "title": "未知的未知：用文獻地圖、證據血緣與反例擴大問題空間",
    "refs": [
      [
        "Marchionini (2006) · Exploratory Search",
        "https://doi.org/10.1145/1121949.1121979"
      ],
      [
        "W3C PROV Model Primer",
        "https://www.w3.org/TR/prov-primer/"
      ]
    ],
    "sections": [
      [
        "為什麼問得精準仍可能錯過答案",
        "第 27A 課處理提問與模型的不確定性；這一課處理更上游的問題：你甚至不知道某個領域有自己的術語、期刊、測量方式或替代方案。精準關鍵字會改善 precision，卻可能降低對陌生領域的 recall。探索式搜尋（Exploratory Search）不是只找一個答案，而是先建立可修訂的知識地圖。先以目標、可觀測量、物理限制、現有解法及失敗條件描述問題，避免把預設技術直接當成研究目標。要求 AI 提出不同學科的術語只是起點；未經文獻核對的術語不一定真是研究社群慣用語。"
      ],
      [
        "搜尋矩陣：從一個問題長出多條路徑",
        "假設目標是改善微弱電磁訊號的觀測能力。按目標搜尋「sensitivity」「parameter estimation」；按機制搜尋「low-noise amplifier」「quantum transduction」「photon detection」；按限制搜尋「noise temperature」「bandwidth」「insertion loss」「thermal occupation」；按比較基準搜尋「standard quantum limit」「heterodyne detection」。不要把列出的每個術語都視為適用：例如光學單光子偵測方法不一定能直接搬到微波頻段。為每條搜尋路徑留下關鍵字、資料庫、日期、納入與排除理由。找到一篇代表論文後做 backward citation chasing（追參考文獻）及 forward citation chasing（追引用該文的後續研究）；同時查教科書目錄與綜述，避免只沿著單一研究群體的引用網絡前進。"
      ],
      [
        "從搜尋結果改成可追溯的主張",
        "一份報告有十個參考連結，不代表每個句子都有證據。建立 claim-evidence matrix：主張 C01、適用條件、來源 S01、頁碼或圖號、證據型態、反證、查證狀態。W3C PROV 把來源關係抽象成 entity（資料或文件）、activity（產生或轉換的行為）、agent（負責的實體）。例如一篇文章、一張由其數據重製的圖、生成圖的程式、核對者，應可互相追溯。衍生摘要不能自動視為獨立證據；三個媒體若都引用同一個新聞稿，本質上可能只有一份證據。當資料沒有公開或未讀到全文，不要替作者補出實驗條件。"
      ],
      [
        "用反例讓搜尋不受初始問題綁定",
        "把「怎樣用技術 A 解決問題」改為三條平行查詢：不使用 A 的既有最佳方案、A 在什麼條件下失效、目前有哪些量測方式能區分 A 和其他機制。先找替代假說與負結果，再比較支持證據。若找到一篇宣稱改善 10 倍的論文，先確認改善的量究竟是偵測率、估計方差、單次測量時間、頻寬還是系統噪音。相同數字可能代表不同的分母。跨領域資料應明示類比限制，避免將相似詞彙視為同一物理量。"
      ],
      [
        "何時停止擴張搜尋",
        "知識地圖的目的不是窮盡世界。先定義決策關卡：例如至少讀一份成熟綜述、確認兩種可比較替代架構、查到關鍵物理限制、辨識缺少的實驗資料。當新增來源只重複既有主張且不改變決策，可暫停該路線；若關鍵變數未被任何來源覆蓋，標記未知而不是宣稱完整。資訊價值課提供更正式的停止判準。對高風險或前沿主張仍需要領域專家、實驗或獨立資料。"
      ],
      [
        "引導案例｜約 12 分鐘，先判斷再看解析",
        "假想你要製作公開科普導覽，想說「作品 X 受畫家 Y 影響」。先讀三份假資料：館藏頁只列作品日期與媒材；展評文章推測構圖相似；畫家書信記錄曾參觀 Y 的展覽。哪一份支持接觸史？哪一份支持形式相似？哪一份證明特定作品受影響？先區分主張，再核對：書信支持曾接觸，不自動證明這幅作品受影響；展評支持某人的詮釋，不等於創作意圖；館藏頁可支持年代媒材。再設計反查：是否有草圖、同時期書信、同一主題其他來源？如果沒有，正確表述為「構圖可比較，直接影響尚未證實」。把同樣流程遷移到科研：觀察相似不等於機制相同，引用關係不等於獨立驗證。最後檢查自己能否說出另一個研究方向的搜尋詞與可推翻主張的資料。"
      ]
    ],
    "example": "claims = {'C1': ['S1', 'S2'], 'C2': ['S3']}\n# S1 和 S2 都源於同一原始資料；S3 是不同來源\norigin = {'S1':'P1','S2':'P1','S3':'P2'}\nfor claim, refs in claims.items():\n    print(claim, len(refs), len({origin[r] for r in refs}))",
    "walkthrough": [
      "建立主張到引用的對應，而不是只計算整篇文章的引用量。",
      "C1 有兩個引用，但同一原始來源；C2 有一個不同來源。",
      "預期 C1 2 1、C2 1 1。來源獨立仍不保證證據品質。",
      "實際專案可加入版本、時間、頁碼、資料存取權及查證狀態；不要把私人原始檔放進公開網站。"
    ],
    "source": "Marchionini (2006) · Exploratory Search",
    "practiceMinutes": 12,
    "quiz": [
      {
        "id": "gap-discovery-q1",
        "prompt": "三個網站轉載同一篇新聞稿，能當成三份獨立證據嗎？",
        "options": [
          "能",
          "不能，需追原始來源",
          "看網站人氣",
          "只要標題不同"
        ],
        "answer": 1,
        "explanation": "來源重複不能提供三次獨立驗證。"
      },
      {
        "id": "gap-discovery-q2",
        "prompt": "不知道相關術語時，最佳起始點是？",
        "options": [
          "只搜自己想使用的技術",
          "要求 AI 保證找出所有知識",
          "從目標、機制、觀測量與限制建立搜尋矩陣",
          "先刪掉所有反例"
        ],
        "answer": 2,
        "explanation": "擴大搜尋路徑，並查證術語及適用性。"
      },
      {
        "id": "gap-discovery-q3",
        "prompt": "構圖相似且有接觸紀錄，能證明某作品直接受影響嗎？",
        "options": [
          "一定能",
          "只要同年代",
          "不必核對作品",
          "未必，應區分接觸、相似與因果證據"
        ],
        "answer": 3,
        "explanation": "證據支持範圍不同；需要額外材料支持具體影響。"
      }
    ],
    "quizVersion": "gap-v1-20261214"
  },
  {
    "id": "gap-metrology",
    "track": "decision",
    "stage": "科學測量與研究設計",
    "title": "量測不確定度與校正：精密儀器的數字究竟可信到哪裡？",
    "refs": [
      [
        "BIPM/JCGM · GUM 指南",
        "https://www.bipm.org/en/committees/jc/jcgm/publications/"
      ],
      [
        "NIST · Guidelines for Evaluating and Expressing Uncertainty (TN 1297)",
        "https://www.nist.gov/pml/nist-technical-note-1297"
      ]
    ],
    "sections": [
      [
        "儀器多顯示一位數，不代表多一位有效資訊",
        "解析度、重複性、校正偏差與量測不確定度是不同概念。解析度是讀值最小刻度；重複性是同條件重複測量的離散程度；偏差指向參考值的系統差異；不確定度則描述可合理歸因於被測量的值的分散程度。先明確定義 measurand（被測量）：例如某固定頻率、指定溫度和校正平面下的插入損耗，而不是含糊的「晶片損耗」。儀器若長期穩定地偏高 2%，單純增加重複次數不會消除偏差。校正可以估計並修正偏差，但修正量本身仍有不確定度。"
      ],
      [
        "建立 uncertainty budget（不確定度預算）",
        "GUM 框架區分 Type A（以統計方法評估）與 Type B（以其他資訊評估），兩類不是隨機誤差與系統誤差的同義詞。例如重複量測平均的標準誤可為 A；校正證書、解析度、歷史穩定性、環境條件可提供 B 的資訊。若讀值量化誤差在 ±a 內採均勻分布，標準不確定度為 a/√3，而不是 a。從量測模型 y=f(x) 出發，線性近似且相關性已知時，合成標準不確定度可寫成 $u_y^2=\\sum_i\\sum_j c_i c_j Cov(x_i,x_j)$，其中 c_i 是靈敏度係數。獨立時才簡化為平方和。"
      ],
      [
        "完整算例：微波增益差值",
        "兩路增益以 dB 表示，G=A−B；A=20.4 dB、B=10.1 dB，標準不確定度各為 0.20、0.15 dB。假設獨立，G=10.3 dB，u=√(0.20²+0.15²)=0.25 dB。若兩者有共用校正源且相關係數為 0.8，差值的不確定度變為 √(0.04+0.0225−2×0.8×0.20×0.15)≈0.1204 dB。共同偏差在差值中可能部分抵銷，但對總和則可能放大。切勿一律視作獨立或一律抵銷。擴展不確定度 U=k u；在分布和自由度合理的條件下，k≈2 常用作約 95% 覆蓋的近似，並非任何情況都保證 95%。"
      ],
      [
        "時間漂移不是單次誤差條就能處理",
        "量子元件 T1、振盪器頻率與接收機增益常隨時間改變。先畫時間序列，記錄冷卻批次、校正版本、操作條件；分離短期波動與長期漂移。Allan deviation（Allan 偏差）可用於研究不同平均時間尺度的穩定性，適合特定時間序列模型，不是對所有不穩定過程的萬用指標。若資料具有自相關，平均值不確定度未必按獨立樣本的 1/√n 下降。若改變校正方式的同時也改變樣品或環境，便很難分辨改善來源。"
      ],
      [
        "規格判定與 guard band",
        "假設某規格要求增益至少 10 dB，量測值為 10.3±0.5 dB（擴展不確定度）。不能只因 10.3 大於 10 就斷言完全符合；應明定 conformity decision rule（符合性判定規則）與錯誤接受、錯誤拒絕的成本。例如採保守判準 y−U≥10，該結果未通過保守門檻，但也不等於確定不合格。要區分研究估計、規格驗收與風險決策。"
      ],
      [
        "引導案例｜約 12 分鐘，建立可重做的量測表",
        "案例：三次獨立重複讀值 100、102、98，平均 100，樣本標準差 2，平均標準誤 2/√3≈1.15；另有校正證書標準不確定度 1.5，解析度量化半寬 0.5。假設彼此獨立，先自己算合成標準不確定度，再核對 √(4/3+2.25+0.25/3)≈1.91；k=2 時 U≈3.83，但三次量測的自由度低，不能直接宣稱精確 95% 覆蓋。接著假設校正與量測同源，問是否仍能平方相加。答案是不一定，需要共變異估計。再假設每次測量間相隔數小時且溫度改變：此時重複性模型也要重新檢查。完整紀錄至少包括被測量、模型、數值、單位、各分量的分布與來源、相關性、覆蓋因子、日期及儀器校正資訊。"
      ]
    ],
    "example": "from math import sqrt\nfor rho in (0,.8,-.8):\n    u=sqrt(.2**2+.15**2-2*rho*.2*.15)\n    print(rho, round(u,4), round(2*u,4))",
    "walkthrough": [
      "這裡使用增益差值，所以共變異項是負號。",
      "rho=0 時 u=0.25；rho=0.8 時約 0.1204；rho=-0.8 時約 0.3324。",
      "改成總和時共變異項符號反轉。",
      "不是越大的正相關就越好；必須對照實際量測模型與校正鏈。"
    ],
    "source": "BIPM/JCGM · GUM 指南",
    "practiceMinutes": 12,
    "quiz": [
      {
        "id": "gap-metrology-q1",
        "prompt": "Type A 與 Type B 的區別是？",
        "options": [
          "隨機與系統誤差完全等價",
          "評估不確定度所用的方法不同",
          "高精度與低精度",
          "量測設備品牌"
        ],
        "answer": 1,
        "explanation": "Type A 用統計方法；Type B 依其他資訊評估。"
      },
      {
        "id": "gap-metrology-q2",
        "prompt": "差值 A−B 的兩輸入正相關時，與獨立假設相比可能如何？",
        "options": [
          "不確定度變小",
          "必然變大",
          "必然為零",
          "完全不變"
        ],
        "answer": 0,
        "explanation": "共變異項為負，但是否抵銷取決於量測模型。"
      },
      {
        "id": "gap-metrology-q3",
        "prompt": "顯示值 10.3±0.5 而規格至少 10，能保證通過嗎？",
        "options": [
          "能，10.3 大於 10",
          "能，只看有效位數",
          "不能直接保證，需判定規則",
          "必然不合格"
        ],
        "answer": 2,
        "explanation": "是否接受須先定義風險與 guard band。"
      }
    ],
    "quizVersion": "gap-v1-20261214"
  },
  {
    "id": "gap-replication",
    "track": "decision",
    "stage": "科學測量與研究設計",
    "title": "階層資料、偽重複與批次效應：量一千次不等於有一千個樣本",
    "refs": [
      [
        "Lazic et al. (2018) · What exactly is N?",
        "https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.2005282"
      ],
      [
        "NIST · Experimental Design",
        "https://itl.nist.gov/div898/handbook/pri/section3/pri3.htm"
      ]
    ],
    "sections": [
      [
        "先問處置在哪個層級被分派",
        "一片晶圓有 50 顆元件，每顆元件測 20 次，共 1000 筆資料。但若 A 製程只用在這片晶圓、B 製程只用在另一片晶圓，對製程比較而言真正獨立分派的實驗單位只有兩片晶圓（每組一片）。同片元件可能共享材料、設備及製程漂移，不能當成 50 次獨立製程複製。Pseudoreplication（偽重複）是把相關的觀測誤當獨立實驗單位，造成證據被誇大。觀測單位、實驗單位、推論目標必須分開；元件層級與批次層級的問題可能有不同的樣本數。"
      ],
      [
        "教育與 AI 評估也有相同結構",
        "一班學生作答 20 題不等於有 20 倍獨立學生。如果教材在班級層級分派，則班級才是隨機分派的群集；學生、題目及重複測驗存在依賴。若對同一測試集向三個 AI 各問 100 次，不代表有 300 個獨立題目，也不能把三個模型當成從所有可能模型隨機抽樣。應區分題目間變異、回答生成變異、模型版本變異與評審變異。估計的目標可能是固定題庫表現，也可能是部署任務分布中的泛化表現。"
      ],
      [
        "階層模型：資料不是一張平坦表格",
        "以簡化模型表示某元件讀值 y_ij=μ+βx_j+b_j+ε_ij，其中 j 為批次、i 為元件，x_j 表示批次處置，b_j 是批次隨機效果，ε_ij 是元件內剩餘變異。如果又有同元件重複量測，可再加元件層級與時間結構。混合效應模型（mixed effects model）可估計各層級變異；部分池化（partial pooling）讓樣本少的群組估計向整體收縮，但模型假設需要檢查。若所有 A 都在第一批、所有 B 都在第二批，處置與批次完全混淆，不能指望任何統計模型從無資訊中分離兩者。"
      ],
      [
        "有效樣本數算例",
        "若有 10 個獨立群集，每個 20 筆觀測，群內相關係數 ICC=0.2，等大小群集且使用簡化等相關模型時，design effect=1+(20−1)×0.2=4.8。對某些平均值估計，有效樣本量近似為 200/4.8≈41.7，並非 200。這不是通用自由度，也不能取代針對分派層級的推論。若經費固定，增加獨立群集往往比在既有群集內繼續重複更有價值，實際仍需考慮成本及變異分解。"
      ],
      [
        "怎樣避免一開始就不可回答",
        "規劃實驗時先列 wafer、die、device、run、time、operator 等層級，標記哪些變數可隨機分派，哪些是區組（block）。若研究材料 A 與 B，可在多個獨立製程批次中配置對照；若物理限制使製程只能以整片晶圓分派，增加晶圓數並在批次或日期中平衡。配對設計可降低共同環境變異，但要保留配對關係。分析時依設計考慮群集層級聚合、混合模型、群集穩健標準誤或適當重抽樣；群集很少時，常規漸近推論可能不可靠。"
      ],
      [
        "引導案例｜約 12 分鐘，找出錯誤的 N",
        "有四片晶圓，A1/A2 用 A、B1/B2 用 B，每片 10 顆元件。A 的晶圓平均 T1 分別為 80、120，B 為 90、130（µs）。表面上 B 平均比 A 高 10，但晶圓間波動明顯。先問：若每顆量 50 次，是否能可靠推廣到未來製程？答案：重複可以估計元件讀值或時間波動，不能增加獨立晶圓數。若 A1、B1 同日在同批設備、A2、B2 另一天，應保留區組配對，觀察每個區組的差值；但只有兩區組仍須謹慎。不應將 2000 個時間讀值直接帶入獨立兩樣本 t 檢定。再比較教育案例：只有一班用 A、一班用 B 時，班級與教材效果混淆。最後寫下正確的研究結論：在此四片晶圓中觀察到差異，對跨批次普遍效果的證據仍有限。"
      ]
    ],
    "example": "for rho in (0,.05,.2,.5):\n    clusters,m=10,20\n    deff=1+(m-1)*rho\n    print(rho, round(clusters*m/deff,2))",
    "walkthrough": [
      "只在等大小、等相關群集的簡化設定下使用。",
      "ICC=0 時有效量 200；0.2 時約 41.67；0.5 時約 19.05。",
      "若要估計處置效果，還要檢查分派層級和獨立群集數。",
      "資料表增加 wafer_id、device_id、run_id 可避免後續遺失階層結構。"
    ],
    "source": "Lazic et al. (2018) · What exactly is N?",
    "practiceMinutes": 12,
    "quiz": [
      {
        "id": "gap-replication-q1",
        "prompt": "A/B 分別只在一片晶圓實施，每片量 1000 次，主要問題？",
        "options": [
          "算力不足",
          "實驗單位不足且處置與晶圓混淆",
          "不必考慮批次",
          "樣本已足夠"
        ],
        "answer": 1,
        "explanation": "多筆觀測不能替代獨立製程複製。"
      },
      {
        "id": "gap-replication-q2",
        "prompt": "ICC 增大，固定群集數及大小時，簡化有效樣本數如何？",
        "options": [
          "通常減少",
          "增加",
          "固定為觀測數",
          "固定為 1"
        ],
        "answer": 0,
        "explanation": "群內資訊較冗餘。"
      },
      {
        "id": "gap-replication-q3",
        "prompt": "混合模型能否自動分開完全混淆的批次與處置？",
        "options": [
          "只要用 Bayesian 就能",
          "只要量更多次",
          "不能從沒有辨識資訊的設計中保證分離",
          "一定能"
        ],
        "answer": 2,
        "explanation": "優先改善研究設計。"
      }
    ],
    "quizVersion": "gap-v1-20261214"
  },
  {
    "id": "gap-adaptive-design",
    "track": "decision",
    "stage": "科學測量與研究設計",
    "title": "序貫實驗與主動學習：下一筆量測應該做在哪裡？",
    "refs": [
      [
        "Chaloner & Verdinelli (1995) · Bayesian Experimental Design",
        "https://doi.org/10.1214/ss/1177009939"
      ],
      [
        "NIST · Design of Experiments",
        "https://itl.nist.gov/div898/handbook/pri/section3/pri3.htm"
      ]
    ],
    "sections": [
      [
        "實驗不必一開始就排滿所有參數",
        "DOE 課處理固定實驗設計與交互作用。若每次低溫循環、材料製作或人工標註都很昂貴，可在一輪觀測後更新信念，再選下一輪最有價值的實驗。Sequential Design（序貫設計）是一類依歷次結果調整實驗的方法，Active Learning 常著重選取能改善模型的資料，Bayesian Optimization 則常著重以少量昂貴評估找到高效用的設定。三者相互關聯，但並非同一目標。先問是找最佳參數、學完整響應曲面、辨別物理假說，還是降低某個決策的錯誤率。"
      ],
      [
        "Expected Information Gain（期望資訊增益）",
        "假設目前對機制 θ 有先驗 p(θ)，候選實驗 x 將產生觀測 y。取得 y 後更新 p(θ|y,x)。EIG 可表示為觀測結果平均下，後驗對先驗的 KL divergence，即預期熵減（離散情況）。它衡量資訊，不直接等於經濟效益或科學重要性。若只關心某個參數或決策，應對該目標設計 utility。可識別性仍是前提：若兩機制對所有可行 x 的預測完全相同，EIG 不能憑空辨識它們。"
      ],
      [
        "二元假說的可計算例子",
        "先驗 H1、H2 各 0.5。實驗 A 對 H1 有 90% 機率呈陽性，H2 僅 10%；實驗 B 則分別為 60%、40%。兩者的總陽性機率皆 0.5。A 陽性後 P(H1|+)=0.9，陰性後為 0.1；B 分別為 0.6、0.4。以 bit 為單位，先驗熵 1；A 的預期熵約 0.469，EIG≈0.531；B 的預期熵約 0.971，EIG≈0.029。如果 A 的成本很高、B 可快速重複，則不能單靠 EIG 排序，應考慮成本、測試相關性、時間、風險與未來決策。"
      ],
      [
        "探索與利用的平衡",
        "在連續變數中，可用 Gaussian Process（高斯過程）建立未知響應函數的分布，再用 acquisition function 選下一點。Upper Confidence Bound 用預測平均與不確定度的組合平衡 exploitation 與 exploration；Expected Improvement 評估相對既有最佳值的期望改善。這些方法依賴代理模型、噪音及先驗設定，並非保證找到全域最優。若設備操作有安全邊界，先將不可行區域排除，不能因模型認為資訊量高就操作設備超出核准範圍。"
      ],
      [
        "自適應研究中的統計陷阱",
        "看到顯著結果就停止、沒顯著就繼續取樣，再套用固定樣本設計的 p 值，通常不能保有原來的第一類錯誤控制。可以事前設定群序貫檢定、alpha-spending 或與研究問題匹配的貝氏決策規則；無論何種框架都需檢查操作特性、假設和報告完整性。留一部分確認性實驗給未參與選擇參數的資料，避免把選出的最佳點誤當成可重現的效果。明確記錄每輪候選、選擇規則、實際觀測及失敗。"
      ],
      [
        "引導案例｜約 12 分鐘，設計下一輪",
        "假設兩種噪音機制在常溫下給出相近預測，但在低溫下預測分離。候選量測 A 是同溫再量一次，B 是變溫，C 是更高解析度但同溫。先判斷：若目的為辨別機制，B 可能更有資訊；若目的為估計當前噪音值，A/C 可能更合適。再加入 B 需要耗時 5 小時，C 只需 5 分鐘、但仍無法分辨機制。這時把成本與決策效益放進 VOI，而非硬將資訊除以時間就視為最佳序貫策略。假設最終兩個機制都能被資料排除，應加入第三個假說或檢討模型，不能硬選 H1 或 H2。最後用以下程式重算兩個 EIG；改先驗至 0.9 後，手動以 Bayes 更新每個可能結果，檢查資訊增益排序是否改變。"
      ]
    ],
    "example": "from math import log2\ndef entropy(p):\n    return -sum(v*log2(v) for v in (p,1-p) if v>0)\nfor a,b in [(.9,.1),(.6,.4)]:\n    p=.5\n    q=p*a+(1-p)*b\n    post_plus=p*a/q\n    post_minus=p*(1-a)/(1-q)\n    eig=entropy(p)-q*entropy(post_plus)-(1-q)*entropy(post_minus)\n    print(round(eig,4))",
    "walkthrough": [
      "a、b 分別為兩假說下的陽性機率，不能把它們當後驗。",
      "先算觀測機率，再算各結果的後驗，最後平均。",
      "預期約 0.5310、0.0290 bit。",
      "此例只計單次資訊，實際選擇須考量成本與決策效益。"
    ],
    "source": "Chaloner & Verdinelli (1995) · Bayesian Experimental Design",
    "practiceMinutes": 12,
    "quiz": [
      {
        "id": "gap-adaptive-design-q1",
        "prompt": "EIG 最大的實驗是否一定應先做？",
        "options": [
          "是",
          "不一定，還需成本、風險與目標",
          "只有越貴越好",
          "只看模型大小"
        ],
        "answer": 1,
        "explanation": "資訊量與效用不同。"
      },
      {
        "id": "gap-adaptive-design-q2",
        "prompt": "Bayesian Optimization 通常著重？",
        "options": [
          "最大化樣本數",
          "直接證明因果",
          "找到高效用設定",
          "消除一切不確定性"
        ],
        "answer": 2,
        "explanation": "而辨識機制可能採不同 utility。"
      },
      {
        "id": "gap-adaptive-design-q3",
        "prompt": "反覆看 p 值直到顯著才停，仍套用固定樣本門檻？",
        "options": [
          "必然有效",
          "只需增加樣本",
          "只要 AI 輔助就好",
          "通常破壞原本錯誤率控制，應預設序貫規則"
        ],
        "answer": 3,
        "explanation": "停止規則本身影響推論。"
      }
    ],
    "quizVersion": "gap-v1-20261214"
  },
  {
    "id": "gap-vvuq",
    "track": "quantum",
    "stage": "研究工程與可信模擬",
    "title": "V&V、數值條件與模型誤差：模擬成功不等於物理成立",
    "refs": [
      [
        "NIST · Methods of Uncertainty Quantification in Computational Modeling and Simulation",
        "https://www.nist.gov/publications/methods-uncertainty-quantification-computational-modeling-and-simulation-harmonizing"
      ]
    ],
    "sections": [
      [
        "三個問題必須分開",
        "Verification：程式是否正確求解我們所寫的數學模型？Validation：模型在指定用途下是否與實際系統足夠一致？Uncertainty Quantification（UQ）：輸入、模型與數值不確定性如何影響結果？對微波結構或量子元件進行模擬，solver 收斂不表示材料參數正確，亦不表示邊界條件與實際封裝一致。相反地，模型碰巧符合實驗，也不保證數值求解正確，可能發生誤差抵銷。先定義 Quantity of Interest（關注量）與預期用途，再決定驗證成本。"
      ],
      [
        "網格與時間步長收斂",
        "對一階 Euler 方法求解 dx/dt=−x、x(0)=1，解析解 x(1)=e⁻¹。使用 h=0.1 會得到 (0.9)^10≈0.34868，h=0.05 得 (0.95)^20≈0.35849，h=0.025 得 (0.975)^40≈0.36323。誤差依序約 0.01920、0.00939、0.00465，步長減半誤差約減半，符合一階收斂的預期。真正的場模擬沒有解析解時，可用多個網格尺度估計收斂、用 manufactured solution 檢查程式、與獨立求解器比較。不應只用兩個網格結果相近就斷言收斂。"
      ],
      [
        "Ill-conditioning：演算法沒錯，問題本身也可能放大誤差",
        "線性系統 Ax=b 的條件數 κ(A) 可反映解對資料擾動的敏感性；對可逆矩陣，採 2-norm 時 κ₂=σ_max/σ_min。令 A=[[1,1],[1,1.000001]]，兩欄幾乎平行。若 b=(2,2.000001)，解為 (1,1)；只將 b 第二項提高 0.000001，解變成 (0,2)。觀測的微小擾動可產生很大的參數改變。這與可識別性課的近似簡併相關。增加浮點精度可減少舍入誤差，卻不能消除輸入量測噪音。正則化可穩定估計，但會引入假設與偏差。"
      ],
      [
        "校正、驗證與外插",
        "用某些實測點調整介電常數或損耗角，再用同一批點宣稱模型有效，不能視為獨立 validation。保留不同幾何、頻率或溫度的驗證點，根據實際使用範圍定義允許誤差。即使某頻段吻合，也不保證另一頻段可外插。對量子元件，材料損耗、未建模耦合、幾何公差及漂移可能造成 model discrepancy。不要只調一個參數去吸收所有差異。將模型偏差與參數不確定性分別記錄。"
      ],
      [
        "從模型輸出走到工程決策",
        "例如模擬預測設計 A 的某項損耗比 B 低 3%，但網格誤差、材料公差及實驗不確定度可能同量級。這時「A 最佳」可能不穩健。先進行 sensitivity analysis，找出影響排序的輸入；使用適當的抽樣或局部近似傳播不確定度。若模型使用經驗近似，說清楚在哪些條件失效。對使用 Lean 的讀者：形式化證明可在明定公理及模型內驗證命題，不會自動證實物理模型與真實世界的對應。"
      ],
      [
        "引導案例｜約 12 分鐘，拆解三類證據",
        "假想一款封裝模擬輸出寄生共振 7.10 GHz，改細網格得到 7.05、7.04 GHz，實測為 6.85 GHz。先算最後兩次數值差 0.01 GHz，與實測差 0.19 GHz 比較。若兩者可比且同一物理量，網格誤差可能不足以解釋差異；但還須確認收斂階數、量測校正、材料參數、環境條件與模式配對。不可因此確定是介電常數錯。再考慮以 6.85 GHz 校正參數後模型完全吻合：這是 calibration 證據，不是獨立驗證。最有價值的下一步可能是測不同幾何的樣品、量材料性質或做模態辨識。最後使用程式核對 Euler 數值收斂，將同樣邏輯轉移至有限元素模擬。"
      ]
    ],
    "example": "from math import exp\nfor n in (10,20,40,80):\n    y=1.0\n    for _ in range(n):\n        y-=y/n\n    print(n, round(y,7), round(abs(y-exp(-1)),7))",
    "walkthrough": [
      "以解析解提供獨立 oracle。",
      "n 加倍，相當於時間步長減半，觀察誤差比例。",
      "預期誤差約 0.01920、0.00939、0.00465、0.00231。",
      "收斂只針對這個模型、方法及關注量，仍需實測資料確認物理適用性。"
    ],
    "source": "NIST · Methods of Uncertainty Quantification in Computational Modeling and Simulation",
    "practiceMinutes": 12,
    "quiz": [
      {
        "id": "gap-vvuq-q1",
        "prompt": "模擬已數值收斂，是否代表物理模型正確？",
        "options": [
          "一定",
          "不一定，需 validation",
          "只看網格數",
          "只要 Lean 通過"
        ],
        "answer": 1,
        "explanation": "數值 verification 與實際物理適用性不同。"
      },
      {
        "id": "gap-vvuq-q2",
        "prompt": "A 的兩欄接近線性相依，可能發生？",
        "options": [
          "誤差完全消失",
          "不需校正",
          "微小資料誤差造成大解誤差",
          "總是唯一且穩健"
        ],
        "answer": 2,
        "explanation": "高條件數提示敏感性。"
      },
      {
        "id": "gap-vvuq-q3",
        "prompt": "用同一組資料校正並聲稱獨立驗證，問題在哪？",
        "options": [
          "同資料並非獨立 validation",
          "不夠多小數",
          "沒有使用 GPU",
          "沒有多做網格"
        ],
        "answer": 0,
        "explanation": "校正與驗證資料應合理分離。"
      }
    ],
    "quizVersion": "gap-v1-20261214"
  },
  {
    "id": "gap-release",
    "track": "programming",
    "stage": "進階可靠性與交付",
    "title": "發布產物與端到端驗收：為什麼原始碼測試通過，使用者仍看到錯誤？",
    "refs": [
      [
        "Google SRE · Testing for Reliability",
        "https://sre.google/sre-book/testing-reliability/"
      ],
      [
        "Google SRE · Canarying Releases",
        "https://sre.google/workbook/canarying-releases/"
      ],
      [
        "Playwright · Best Practices",
        "https://playwright.dev/docs/best-practices"
      ]
    ],
    "sections": [
      [
        "測試對象不是同一件事",
        "程式庫存在某個 JS 檔案，不等於發布產物包含它；部署成功，不等於實際網址能載入；HTTP 200，也不代表 JavaScript 成功執行或畫面正確。將交付拆成 source→build artifact→deployed origin→browser→user outcome。每一層都能有不同的失敗模式：路徑大小寫、基礎路徑、快取混版、外部資源失效、權限、手機排版、瀏覽器相容性、甚至畫面文字與實際互動不一致。若只測第一層，就可能一直在修使用者看不到的新版本。"
      ],
      [
        "建置產物的 manifest 與版本識別",
        "每次建置建立 manifest（檔案路徑、雜湊與版本資訊），檢查 HTML 引用的本地 CSS/JS、圖片與資料檔均存在；特別測試網站部署在子目錄而非網域根目錄的情況。前端應可查到部署版本，例如公開的 build SHA，不放機密資料。版本化資源可減少舊 HTML 與新 JS 不相容，但需設計快取策略與相容更新。發布後向實際網址取得版本與重要資源，核對內容類型、回應狀態及必要的內容，不只是測 GitHub 原始碼。"
      ],
      [
        "瀏覽器測試：驗證畫面與操作",
        "以 Playwright 類工具在桌機與手機 viewport 測試真實操作。先確認關鍵課程可由固定 hash 開啟，資料腳本載入、課程選單、圖片及測驗可操作；監測 pageerror、資源 404、非預期 HTTP 回應。接著用可觀測結果作為斷言，例如切換選單後目標標題可見、選擇正確答案後出現對應解析、手機頁面不超過 viewport 寬度。對構圖要求保留頭部及泳池的圖像，僅檢查 naturalWidth>0 不夠：需核對裁切或視覺基準。視覺回歸截圖也不能自動判斷藝術史內容是否正確。"
      ],
      [
        "故障注入：正常網路通過並不夠",
        "測試資源請求超時、404、資料格式不符及網路斷線。對外部圖源可設計合理的 fallback 並同步來源說明，但不可偷偷替換為不同作品。若私有內容不能公開，測試非授權者直接呼叫 API 是否失敗，而非只檢查按鈕隱藏。對互動圖，測試數值真的改變計算或畫面，而非只改標籤。對語音，測試播放、暫停、重新載入與文字一致性；音質自然度仍需要人類聆聽。把每個曾發生的錯誤變成回歸案例。"
      ],
      [
        "發布關卡與回復",
        "推薦最小發布流程：原始碼與資料結構檢查→建置產物驗證→隔離環境端到端測試→發布→實際網址 smoke test→必要時回復。大型服務可採 canary（部分流量、限時觀察）與 SLO 門檻，靜態網站未必有同樣機制，可先部署預覽或保留前版、發布後檢查核心流程。區分部署事件成功與功能驗收成功。如果有相容性遷移，回滾程式不一定能回滾資料，應事先備份及演練。"
      ],
      [
        "引導案例｜約 12 分鐘，診斷一個假部署",
        "原始碼已新增 lesson-data.js，測試也通過。使用者卻看見課程數沒有增加；實際網址回傳舊 study.html，且 lesson-data.js 是 404。先判斷：可能是未部署、建置遺漏或路徑問題，不應先修改 UI 渲染器。核對部署 SHA、HTML 引用、產物清單與瀏覽器網路面板。若 URL 回傳 HTML 錯誤頁且狀態 200，也可能因伺服器 fallback 造成 JS parse error。接著在手機與桌機打開固定章節，測驗一個問題、重新整理檢查進度，再打開另一課確認沒有回歸。最後建立四個明確狀態：已提交、已部署、已通過靜態驗證、已通過瀏覽器操作；不能將任一項自動替代其他項。"
      ]
    ],
    "example": "# Playwright Python 示意；需安裝 playwright 並準備測試 URL\nfrom playwright.sync_api import sync_playwright\nwith sync_playwright() as p:\n    browser=p.chromium.launch()\n    page=browser.new_page(viewport={'width':390,'height':844})\n    errors=[]\n    page.on('pageerror', lambda err: errors.append(str(err)))\n    page.goto('https://example.test/study.html#sample')\n    page.locator('#lesson h1, #lesson h2').first.wait_for()\n    assert not errors, errors\n    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')\n    browser.close()",
    "walkthrough": [
      "example.test 是保留的示意網域，不是可執行測試站；使用時必須替換。",
      "等待內容可見，不只檢查 HTTP 200；真實測試應確認具體標題和操作結果。",
      "監聽 pageerror 並另檢查 requestfailed、重要資源 HTTP 回應。",
      "無水平溢出不代表視覺效果符合需求；需加截圖或人工視覺驗收。"
    ],
    "source": "Google SRE · Testing for Reliability",
    "practiceMinutes": 12,
    "quiz": [
      {
        "id": "gap-release-q1",
        "prompt": "Commit 成功是否代表公開網站已正常更新？",
        "options": [
          "是",
          "只有 commit 很大時",
          "否，還需部署與實際網址驗收",
          "只看 README"
        ],
        "answer": 2,
        "explanation": "不同交付層需要不同證據。"
      },
      {
        "id": "gap-release-q2",
        "prompt": "只測頁面 HTTP 200，能否排除前端 JS 執行失敗？",
        "options": [
          "能",
          "不能",
          "只要 Chrome 就能",
          "只要網址有 hash 就能"
        ],
        "answer": 1,
        "explanation": "瀏覽器可能載入後發生例外。"
      },
      {
        "id": "gap-release-q3",
        "prompt": "圖片能載入但被裁掉重點，應如何驗收？",
        "options": [
          "只看狀態碼",
          "只看檔案大小",
          "重新壓縮就好",
          "加入視覺與構圖驗收，測不同 viewport"
        ],
        "answer": 3,
        "explanation": "可載入與正確呈現是不同需求。"
      }
    ],
    "quizVersion": "gap-v1-20261214"
  },
  {
    "id": "gap-states",
    "track": "programming",
    "stage": "進階可靠性與交付",
    "title": "狀態機、契約與模型檢查：防止 AI 寫出局部正確、整體矛盾的系統",
    "refs": [
      [
        "AWS Builders’ Library · Making retries safe with idempotent APIs",
        "https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/"
      ],
      [
        "Leslie Lamport · TLA+",
        "https://lamport.azurewebsites.net/tla/tla.html"
      ]
    ],
    "sections": [
      [
        "功能清單不足以定義系統行為",
        "一個審核平台有未申請、待審核、核准、拒絕、撤銷等狀態。單獨看「提交」「核准」「刪除」按鈕可能都能運作，但若沒有明確規定狀態遷移，可能發生已撤銷仍可登入專區、同一申請被兩個管理員同時核准、重試重複寄信。有限狀態機（FSM）以 states、events、transition、guard 和 action 描述行為。畫出狀態圖，對每一條邊定義合法條件、授權者、資料變更、錯誤行為與外部副作用。對 AI Agent，還要考慮暫停、待批准、執行中、逾時、取消、失敗和補償。"
      ],
      [
        "Safety、Liveness 與可執行契約",
        "Safety 是壞事永遠不應發生，例如未核准教師不能讀取其他學生資料；Liveness 是在適當環境與公平性等假設下，好事最終發生，例如已提交且持續有可用審核者的申請最終得到處理。前者適合用 invariant（不變量）描述，後者需要時間或進展條件。Schema 只檢查欄位型別，不一定能排除不合法狀態遷移。契約測試要求前端、後端及資料庫對相同狀態、授權及錯誤碼的解讀一致；業務不變量應由可信的後端或資料庫強制。"
      ],
      [
        "競爭條件與冪等性",
        "假設兩個 worker 同時讀到 pending，均準備核准。若採讀取再寫入而沒有原子條件，兩個都可能認為自己成功。可使用帶版本號的條件更新（optimistic concurrency control），或依資料庫交易隔離與鎖策略進行原子轉移。例如更新條件包括 id、status=pending 及 version=7，只允許一個成功，再檢查受影響列數。對重試操作，用 idempotency key 將相同請求識別為同一意圖，且須確認相同 key 不被不同 payload 任意重用。寄信等外部副作用仍需去重或 transactional outbox；資料庫交易不能自動保證外部郵件只發一次。"
      ],
      [
        "模型檢查是另一種驗證方法",
        "TLA+ 等形式規格語言可將系統表示為初始狀態、轉移關係與性質，model checker 能探索有限模型中的不同事件排序並找出反例。它特別適合並行、重試與異常時序，而非只測一條理想路徑。與 Lean 的定理證明不同，有限模型檢查通常在指定界限及抽象模型內搜索；通過不代表真實程式完全正確。應將反例轉換成實際整合測試，並檢查模型與實作的一致性。"
      ],
      [
        "把 ADR 改成可驗證的架構決策",
        "例如 ADR 選擇「申請以資料庫為單一真實來源、UI 不自行授權、審核事件須有版本」。就應配對可執行驗收：pending 不能讀教師資料；兩個並發 approve 僅一次狀態更新成功；同一 key 重試無重複通知；撤銷後直接 API 請求被拒；網路逾時後能恢復到可觀測狀態。這比只有架構圖與文字描述更容易防止 AI 下次修改時違反規格。"
      ],
      [
        "引導案例｜約 12 分鐘，手動列出反例",
        "假設狀態 PENDING→APPROVED，兩個管理員同時發出 approve，第一個完成資料庫更新卻在發通知之前失敗。第二個收到逾時後重試。請先推演哪些事可重複、哪些不能。參考解法：狀態更新與 outbox 事件在同一資料庫交易提交；worker 可至少一次傳送，事件 ID 用於可行範圍內的下游去重；審核 API 回覆與真實狀態一致。若通知服務本身不支援去重且發送成功但回覆遺失，就不能保證 exactly-once delivery。再以程式枚舉順序，找出非法遷移；實際系統還要測並行、取消、權限與資料庫交易。"
      ]
    ],
    "example": "from itertools import product\nrules={('none','apply'):'pending',('pending','approve'):'approved',('pending','reject'):'rejected',('approved','revoke'):'revoked'}\nfor seq in product(['apply','approve','reject','revoke'],repeat=4):\n    state='none'\n    grants=0\n    for ev in seq:\n        nxt=rules.get((state,ev),state)\n        if state!='approved' and nxt=='approved': grants+=1\n        state=nxt\n    assert grants<=1\nprint('bounded model: no duplicate grant')",
    "walkthrough": [
      "枚舉長度 4 的事件序列；非法事件在這個抽象模型中不變更狀態。",
      "此案例刻意沒有重申請流程；若允許重申請需以申請 ID 定義不變量。",
      "模型不包含真實並行讀寫與通知，因此不可宣稱已驗證實際系統。",
      "下一步是將模型反例變成資料庫、API 及瀏覽器測試。"
    ],
    "source": "AWS Builders’ Library · Making retries safe with idempotent APIs",
    "practiceMinutes": 12,
    "quiz": [
      {
        "id": "gap-states-q1",
        "prompt": "前端不顯示教師按鈕是否足以保證 safety？",
        "options": [
          "足夠",
          "不足，後端也必須強制授權",
          "只要 CSS 正確",
          "只要登入"
        ],
        "answer": 1,
        "explanation": "不可信客戶端不能當權限控制。"
      },
      {
        "id": "gap-states-q2",
        "prompt": "兩個 worker 同讀 pending，如何避免重複批准？",
        "options": [
          "增加等待時間",
          "只靠前端",
          "使用原子條件更新或合適交易",
          "隨機選一個"
        ],
        "answer": 2,
        "explanation": "需要並發控制及明確成功判斷。"
      },
      {
        "id": "gap-states-q3",
        "prompt": "有限模型通過所有枚舉，能直接證明部署程式正確嗎？",
        "options": [
          "不能，還須模型與實作對照",
          "能",
          "只要有 100 個狀態",
          "只要用了 TLA+"
        ],
        "answer": 0,
        "explanation": "抽象界限及實作差異仍存在。"
      }
    ],
    "quizVersion": "gap-v1-20261214"
  },
  {
    "id": "gap-human-factors",
    "track": "decision",
    "stage": "知識缺口與證據工程",
    "title": "人因工程與任務分析：讓產品真的可用，而不是只有功能存在",
    "refs": [
      [
        "Nielsen Norman Group · Usability Inspection Methods",
        "https://www.nngroup.com/articles/summary-of-usability-inspection-methods/"
      ],
      [
        "W3C · Understanding WCAG 2.2",
        "https://www.w3.org/WAI/WCAG22/Understanding/intro.html"
      ]
    ],
    "sections": [
      [
        "功能驗收、可用性與學習成效是不同問題",
        "一個導覽有索引、關係圖、互動動畫、語音及返回按鈕，功能存在並不表示第一次使用的人能找到它們。Human Factors Engineering（人因工程）研究人與系統互動的能力、限制及情境。可用性是特定使用者在特定情境能否有效、有效率並滿意地達成目標；不是單純美觀。手機觀展可能單手操作、網路不穩、需要快速定位作品；電腦研究則需跨作品比較、追證據與大量資訊並列。相同內容可以有不同的資訊架構。"
      ],
      [
        "任務分析：從使用者想完成什麼出發",
        "把「讓頁面好看」轉成真實任務：找到某畫家、查看作品原圖、理解構圖技法、跳到同類作品、返回原先位置。Hierarchical Task Analysis 將目標拆成子目標及操作計畫；Cognitive Walkthrough 逐步檢查新手是否知道要做什麼、看得見正確控制、能把控制與目標連結、操作後看得懂回饋。不要把工程師知道的路徑當成所有使用者都知道。若使用者迷失在外部連結，應先修導航與狀態回復，而不一定再新增更多內容。"
      ],
      [
        "辨別資訊視覺化與資料正確性",
        "關係圖可能有老師、好友、同展、影響、年代重疊等不同邊，線條擁擠會妨礙追蹤關係。先定義圖的語義和任務：若要查某人的關係，聚焦 ego network；若要理解流派時間軸，階層與時間布局可能較合適；若要看社群結構，可用力導向圖作探索，但空間距離不自動等於實際友誼。用標籤碰撞、邊交叉、可辨識性、完成任務的錯誤率評估，而非只看節點有沒有畫出來。手機優先顯示局部與可返回的摘要，桌機可展示更完整結構。"
      ],
      [
        "互動與無障礙的具體檢查",
        "以 WCAG 2.2 為參考，檢查對比、鍵盤操作、焦點可見性、重排、可理解標籤與替代文字；自動掃描不能涵蓋全部問題。若一個示意動畫只改標籤但沒有改變圖像所對應的物理量，使用者可能學到錯誤概念。對點描圖示，應區分觀看距離、角解析度、實際點密度與圖像縮放，而不能以任意模糊濾鏡當作等效物理模型。先要求內容專業驗證，再確認 UI 確實呈現該模型。"
      ],
      [
        "用小規模任務測試找問題，而不是證明整體效果",
        "準備未參與設計的使用者，給中性的情境任務而非指導按鈕位置；記錄完成率、時間、錯誤、求助次數、主觀負擔與路徑。小型探索性測試可發現可用性問題，不代表能精確估計母體完成率。若要比較兩版本，可安排適當分派、順序平衡及事先定義主要指標。注意測試資料的同意及隱私，不公開個人行為紀錄。若評估學習效果，需加未見題、延遲測驗或其他有效性證據，避免只測使用時長與點擊率。"
      ],
      [
        "引導案例｜約 12 分鐘，找出有影響的改善",
        "假資料：手機舊版 5 位使用者中 4 位找到作品，只有 2 位能返回原位置；新版 5 位皆找到作品，4 位能返回。先判斷：是否可說新版已證明比舊版好？不能，樣本小、可能有順序或人員差異；但足以指出值得追查的任務瓶頸。下一步將「返回原位置」設為明確驗收，加入固定 URL、手機視窗和瀏覽器返回鍵的端到端測試，觀察不經提示的使用者是否能完成。若又加入 20 個頁面卻破壞導航，功能數增加不代表價值提高。對教育網站同理：測學生能否在沒有助教提示下完成指定流程並理解關鍵概念。"
      ]
    ],
    "example": "old={'find':4,'return':2,'n':5}\nnew={'find':5,'return':4,'n':5}\nfor label,data in [('old',old),('new',new)]:\n    print(label, data['find']/data['n'],data['return']/data['n'])",
    "walkthrough": [
      "兩個任務應分別計算；合併成總點擊量會掩蓋返回問題。",
      "預期 old 0.8 0.4；new 1.0 0.8。",
      "這是虛構的小樣本診斷，不能當作母體因果效果的證明。",
      "完成率之外應核對錯誤類型、時間、裝置及順序。"
    ],
    "source": "Nielsen Norman Group · Usability Inspection Methods",
    "practiceMinutes": 12,
    "quiz": [
      {
        "id": "gap-human-factors-q1",
        "prompt": "導覽功能很多但使用者找不到返回位置，優先改善？",
        "options": [
          "新增更多藝術家",
          "任務導航、回饋與回復狀態",
          "增加動畫數",
          "只改顏色"
        ],
        "answer": 1,
        "explanation": "以使用者任務而非功能數衡量。"
      },
      {
        "id": "gap-human-factors-q2",
        "prompt": "力導向圖的節點距離能否直接解釋友誼深淺？",
        "options": [
          "一定能",
          "只要節點多",
          "不能，須核對布局與邊語義",
          "越近一定越熟"
        ],
        "answer": 2,
        "explanation": "視覺布局的幾何關係未必是資料語義。"
      },
      {
        "id": "gap-human-factors-q3",
        "prompt": "五位使用者測試發現問題，可如何解釋？",
        "options": [
          "有助定位問題，但不可直接精確推估母體效果",
          "代表所有使用者",
          "不需再測",
          "等同隨機試驗"
        ],
        "answer": 0,
        "explanation": "探索性可用性測試與確認性研究不同。"
      }
    ],
    "quizVersion": "gap-v1-20261214"
  }
]);
