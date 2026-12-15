"""Generate figs.js (inline SVG teaching diagrams) referenced from lessons via [[fig:name]]."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
B, BL, O, OL, G, GL, R, RL, GR, TX = '#185c91', '#ebf4fb', '#c2570c', '#fdf0e3', '#2a7a4b', '#e6f4ec', '#b3261e', '#fbeaea', '#6b7c88', '#1d2b36'
FIGS = {}


class S:
    def __init__(self, w, h):
        self.w, self.h, self.p = w, h, []

    def add(self, x):
        self.p.append(x)

    def text(self, x, y, t, size=15, color=TX, anchor='middle', weight='400', italic=False):
        for i, line in enumerate(str(t).split('\n')):
            st = ' font-style="italic"' if italic else ''
            self.add(f'<text x="{x}" y="{y + i * (size + 4)}" font-size="{size}" fill="{color}" text-anchor="{anchor}" font-weight="{weight}"{st}>{line}</text>')

    def box(self, x, y, w, h, t='', fill=BL, stroke=B, size=15, color=TX, weight='400', rx=8, dash=False):
        d = ' stroke-dasharray="6 4"' if dash else ''
        self.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="1.6"{d}/>')
        if t:
            n = len(str(t).split('\n'))
            self.text(x + w / 2, y + h / 2 - (n - 1) * (size + 4) / 2 + size * 0.35, t, size, color, weight=weight)

    def line(self, x1, y1, x2, y2, color=GR, w=1.8, dash=False, arrow=False, mid=None):
        d = ' stroke-dasharray="6 4"' if dash else ''
        m = f' marker-end="url(#a{mid or "g"})"' if arrow else ''
        self.add(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="{w}"{d}{m}/>')

    def arrow(self, x1, y1, x2, y2, color=GR, dash=False):
        k = {B: 'b', O: 'o', G: 'gr', R: 'r'}.get(color, 'g')
        self.line(x1, y1, x2, y2, color, 1.9, dash, True, k)

    def path(self, d, color=GR, w=1.9, arrow=False, dash=False, fill='none'):
        k = {B: 'b', O: 'o', G: 'gr', R: 'r'}.get(color, 'g')
        m = f' marker-end="url(#a{k})"' if arrow else ''
        da = ' stroke-dasharray="6 4"' if dash else ''
        self.add(f'<path d="{d}" fill="{fill}" stroke="{color}" stroke-width="{w}"{da}{m}/>')

    def circle(self, x, y, r, fill='none', stroke=B, w=1.8, op=1):
        self.add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" fill-opacity="{op}" stroke="{stroke}" stroke-width="{w}"/>')

    def svg(self):
        defs = ''.join(f'<marker id="a{k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="{c}"/></marker>' for k, c in [('g', GR), ('b', B), ('o', O), ('gr', G), ('r', R)])
        return f'<svg viewBox="0 0 {self.w} {self.h}" xmlns="http://www.w3.org/2000/svg" width="{self.w}"><defs>{defs}</defs>' + ''.join(self.p) + '</svg>'


def reg(name, s, alt, cap):
    FIGS[name] = {'svg': s.svg(), 'alt': alt, 'cap': cap}


# ---------- 1. tensor dimensions
s = S(640, 210)
items = [('純量', '形狀 ( )', 1, 1), ('向量', '形狀 (4)', 4, 1), ('矩陣', '形狀 (3, 4)', 4, 3), ('一疊矩陣', '形狀 (2, 3, 4)', 4, 3)]
x = 20
for name, shp, cols, rows in items:
    cs = 22
    w, h = cols * cs, rows * cs
    y0 = 70
    if name == '一疊矩陣':
        for k in (1, 0):
            s.box(x + k * 12, y0 - k * 12, w, h, '', BL if k else '#d3e6f5', B, rx=2)
        for r in range(rows):
            for c in range(cols):
                s.add(f'<rect x="{x + c * cs}" y="{y0 + r * cs}" width="{cs}" height="{cs}" fill="none" stroke="{B}" stroke-width=".8"/>')
        w += 12
    else:
        for r in range(rows):
            for c in range(cols):
                s.add(f'<rect x="{x + c * cs}" y="{y0 + r * cs}" width="{cs}" height="{cs}" fill="{BL}" stroke="{B}" stroke-width="1.2"/>')
    s.text(x + w / 2, 28, name, 16, B, weight='700')
    s.text(x + w / 2, 160, shp, 14, TX)
    x += max(w, 90) + 55
s.text(320, 198, '括號裡有幾個數字，就是幾「維」；每個數字是那一維的長度', 14, GR)
reg('tensor-shape', s, '純量、向量、矩陣與三維張量的形狀對照', '同一種「一格一格的數字」，只是疊的方向越來越多。')

# ---------- 2. broadcast
s = S(640, 230)
s.text(80, 28, 'A　形狀 (3, 1)', 15, B, weight='700')
for r in range(3):
    s.box(50, 45 + r * 34, 34, 30, str(r + 1), BL, B)
    for c in range(1, 4):
        s.box(50 + c * 34, 45 + r * 34, 34, 30, '', '#f3f6f9', '#b9c6d0', dash=True)
s.text(210, 28, '＋', 22, TX, weight='700')
s.text(310, 28, 'B　形狀 (1, 4)', 15, O, weight='700')
for c in range(4):
    s.box(250 + c * 34, 45, 34, 30, str(10 * (c + 1)), OL, O)
    for r in range(1, 3):
        s.box(250 + c * 34, 45 + r * 34, 34, 30, '', '#f3f6f9', '#d9c3ad', dash=True)
s.text(445, 28, '＝', 22, TX, weight='700')
s.text(530, 28, '結果　(3, 4)', 15, G, weight='700')
for r in range(3):
    for c in range(4):
        s.box(465 + c * 34, 45 + r * 34, 34, 30, str((r + 1) + 10 * (c + 1)), GL, G, size=13)
s.text(320, 178, '虛線格子是電腦「假裝複製」出來的；從最右邊的維度開始對齊，\n長度相同或其中一邊是 1 就可以', 14, GR)
reg('broadcast', s, '形狀 (3,1) 加上形狀 (1,4) 廣播成 (3,4)', '長度為 1 的那一維會被自動「複製貼上」到對方的長度。')

# ---------- 3. computation graph
s = S(640, 250)
nodes = [(30, 'x', '輸入'), (160, '×', ''), (290, '＋', ''), (420, '損失 L', '')]
s.box(30, 70, 70, 44, 'x = 2', BL, B)
s.box(30, 150, 70, 44, 'w = 3', BL, B)
s.box(170, 100, 60, 44, 'a = x·w\n= 6', '#fff', B, size=14)
s.box(290, 100, 70, 44, 'b = a + 1\n= 7', '#fff', B, size=14)
s.box(430, 100, 90, 44, 'L = b²\n= 49', '#fff', B, size=14)
for a, b in [((100, 92), (170, 115)), ((100, 172), (170, 130)), ((230, 122), (290, 122)), ((360, 122), (430, 122))]:
    s.arrow(*a, *b, color=B)
s.text(300, 36, '正向：先算出結果（藍色箭頭）', 15, B, weight='700')
s.path('M520 160 C 480 215, 330 215, 300 150', O, 1.9, True)
s.path('M290 156 C 270 200, 230 200, 215 150', O, 1.9, True)
s.text(400, 232, '反向：從損失出發，每一格乘上「局部斜率」往回傳（橘色）', 15, O, weight='700')
reg('compgraph', s, '計算圖的正向計算與反向傳梯度', '正向把每一步記下來；反向依鏈式法則，一層一層把「斜率」乘回去。')

# ---------- 4. split
s = S(640, 190)
s.box(20, 50, 410, 56, '訓練集 70%　（拿來學習）', BL, B, 16, B, '700')
s.box(430, 50, 95, 56, '驗證集 15%\n（調參數）', OL, O, 14, O, '700')
s.box(525, 50, 95, 56, '測試集 15%\n（最後一次）', RL, R, 14, R, '700')
s.text(225, 30, '全部資料，先切好、之後不再混在一起', 15, GR)
s.arrow(225, 112, 225, 140, B)
s.text(225, 160, '模型從這裡學', 14, B)
s.arrow(477, 112, 477, 140, O)
s.text(477, 160, '反覆看、反覆改', 14, O)
s.arrow(572, 112, 572, 140, R)
s.text(572, 160, '只開封一次', 14, R)
reg('split3', s, '訓練、驗證、測試三份資料的比例與用途', '像課本、模擬考與大考：大考的考卷只能在最後打開一次。')

# ---------- 5. confusion matrix
s = S(640, 290)
s.text(330, 24, '模型的預測', 15, GR)
s.text(220, 52, '預測：有', 15, B, weight='700')
s.text(380, 52, '預測：沒有', 15, B, weight='700')
s.text(70, 110, '實際：有', 15, B, weight='700')
s.text(70, 220, '實際：沒有', 15, B, weight='700')
s.box(140, 65, 160, 90, '真陽性 TP\n抓到了', GL, G, 16, G, '700')
s.box(300, 65, 160, 90, '偽陰性 FN\n漏掉了', RL, R, 16, R, '700')
s.box(140, 155, 160, 90, '偽陽性 FP\n誤報了', OL, O, 16, O, '700')
s.box(300, 155, 160, 90, '真陰性 TN\n正確放過', '#f3f6f9', GR, 16, GR, '700')
s.text(540, 100, '召回率\n= TP ÷ (TP+FN)\n「抓得全不全」', 14, B)
s.text(540, 200, '精確率\n= TP ÷ (TP+FP)\n「喊得準不準」', 14, O)
s.text(300, 272, '精確率看左欄、召回率看上列；正確率把四格混在一起，才會被大量 TN 灌水', 14, GR)
reg('confusion', s, '混淆矩陣四格與精確率、召回率的算法', '先分清楚四格，精確率與召回率就只是不同方向的比例。')

# ---------- 6. training loop
s = S(640, 240)
names = ['1 清梯度\nzero_grad()', '2 前向\nmodel(x)', '3 損失\ncriterion()', '4 反向\nbackward()', '5 更新\nstep()']
for k, nme in enumerate(names):
    hot = k == 4
    s.box(8 + k * 126, 50, 112, 62, nme, OL if hot else BL, O if hot else B, 14, O if hot else B, '700')
    if k:
        s.arrow(8 + k * 126 - 14, 81, 8 + k * 126, 81, B)
s.path('M570 114 C 570 180, 64 180, 64 116', GR, 1.9, True, True)
s.text(320, 206, '回到第 1 步，換下一批資料', 14, GR)
s.text(320, 28, '前四步只是「計算」，只有第 5 步真的改了權重', 15, TX, weight='700')
s.text(320, 230, '全部資料看完一遍＝ 1 個 epoch', 13, GR)
reg('train-loop', s, '訓練迴圈五步驟：清梯度、前向、損失、反向、更新', '訓練不過是把這五步轉了成千上萬圈。')

# ---------- 7. overfit curves
s = S(640, 280)
ox, oy, W, H = 60, 235, 540, 190
s.line(ox, oy, ox + W, oy, TX, 1.6)
s.line(ox, oy, ox, oy - H, TX, 1.6)
s.text(ox + W / 2, oy + 30, '訓練時間（epoch）→', 14, GR)
s.text(28, oy - H / 2, '損\n失', 14, GR)
pts_t = ' '.join(f'{ox + i * 5.4:.0f},{oy - 150 * (0.95 ** (i / 3)) - 8:.0f}' for i in range(0, 100, 3))
pts_v = ' '.join(f'{ox + i * 5.4:.0f},{oy - (150 * (0.95 ** (i / 3)) + 8 + (max(0, i - 40) ** 1.4) * 0.45) + 0:.0f}' for i in range(0, 100, 3))
# build clean curves
import math
tr = [(ox + i * 5.4, oy - (20 + 140 * math.exp(-i / 22))) for i in range(0, 100, 2)]
va = [(ox + i * 5.4, oy - (45 + 110 * math.exp(-i / 18) + (max(0, i - 42) ** 1.5) * 0.06 - 0)) for i in range(0, 100, 2)]
s.path('M' + ' L'.join(f'{x:.0f} {y:.0f}' for x, y in tr), B, 2.6)
s.path('M' + ' L'.join(f'{x:.0f} {y:.0f}' for x, y in va), O, 2.6)
sx = ox + 42 * 5.4
s.line(sx, oy, sx, oy - H + 10, G, 1.8, True)
s.text(sx, oy - H, '最佳停止點（早停）', 14, G, weight='700')
s.text(ox + 535, oy - 36, '訓練損失：一路下降', 14, B, anchor='end')
s.text(ox + 535, oy - 92, '驗證損失：先降後升', 14, O, anchor='end')
s.text(ox + 330, oy - 130, '分岔越大，過擬合越嚴重 ↓', 14, R, anchor='middle')
reg('overfit-curves', s, '訓練損失與驗證損失曲線的分岔與早停點', '訓練損失一路往下、驗證損失開始回升的那一刻，就是模型開始死背的時候。')

# ---------- 8. causal mask
s = S(640, 285)
toks = ['我', '愛', '吃', '蘋', '果']
n = 5
cs = 38
x0, y0 = 190, 50
for i, t in enumerate(toks):
    s.text(x0 + i * cs + cs / 2, y0 - 10, t, 15, GR)
    s.text(x0 - 14, y0 + i * cs + cs / 2 + 5, t, 15, GR, anchor='end')
for r in range(n):
    for c in range(n):
        ok = c <= r
        s.box(x0 + c * cs, y0 + r * cs, cs, cs, '✓' if ok else '✗', GL if ok else '#eceff2', G if ok else '#b9c6d0', 14, G if ok else '#9aa8b3', rx=2)
s.text(x0 + n * cs / 2, 16, '被看的字（Key）', 14, GR)
s.text(70, 120, '正在\n預測的字\n（Query）', 14, GR)
s.text(500, 100, '每個字只能看自己\n和左邊的字，\n右邊（未來）\n一律遮掉', 14, B, anchor='start')
s.text(320, 272, '遮罩要在 Softmax「之前」把 ✗ 的分數設成負無限大', 14, O)
reg('causal-mask', s, '因果遮罩：每個字只能看到自己與左邊的字', '三角形的下半部可以看、上半部遮住，訓練時才不會偷看答案。')

# ---------- 9. RAG flow
s = S(640, 290)
s.text(320, 24, '離線（先準備一次）', 15, B, weight='700')
offs = ['文件', '切塊', '轉成向量', '向量資料庫']
for i, t in enumerate(offs):
    s.box(20 + i * 155, 36, 120, 46, t, BL, B, 15)
    if i:
        s.arrow(20 + i * 155 - 35, 59, 20 + i * 155, 59, B)
s.text(20, 125, '線上（每次提問）', 15, O, weight='700', anchor='start')
ons = [('使用者問題', 20), ('轉成向量\n找最像的幾塊', 175), ('把片段＋問題\n組成提示', 330), ('LLM 回答\n並附來源', 485)]
for t, x in ons:
    s.box(x, 140, 135, 56, t, OL, O, 14)
for x in (155, 310, 465):
    s.arrow(x, 168, x + 20, 168, O)
s.arrow(640 - 20 - 55, 140, 640 - 20 - 55, 90, GR, True) if False else None
s.path('M620 59 L 620 59', GR, 0.1)
s.path('M452 82 C 452 110, 240 108, 240 140', G, 1.9, True, True)
s.text(330, 232, '答錯時先分清楚：是「找錯」（檢索那一格）還是「讀錯」（LLM 那一格）', 15, R)
s.text(330, 262, '先檢查檢索出來的片段裡有沒有正確答案，再決定要修哪裡', 14, GR)
reg('rag-flow', s, 'RAG 的離線建索引與線上檢索生成流程', 'RAG 就是兩段流水線：先把資料整理好，再在每次提問時現找現用。')

# ---------- 10. agent loop
s = S(640, 270)
s.box(40, 100, 150, 56, '思考\n下一步做什麼', BL, B, 15, B, '700')
s.box(245, 100, 150, 56, '行動\n呼叫一個工具', OL, O, 15, O, '700')
s.box(450, 100, 150, 56, '觀察\n讀取工具結果', GL, G, 15, G, '700')
s.arrow(190, 128, 245, 128, B)
s.arrow(395, 128, 450, 128, O)
s.path('M525 156 C 525 215, 115 215, 115 158', G, 1.9, True)
s.text(320, 235, '一圈一圈重複，直到完成', 14, GR)
s.box(190, 14, 260, 50, '停止條件：完成／步數用完\n預算用完／連續重複', RL, R, 14, R, '700')
s.arrow(320, 64, 320, 98, R, True)
reg('agent-loop', s, 'Agent 的思考、行動、觀察迴圈與停止條件', '代理程式就是一個迴圈；護欄的工作是確定這個迴圈一定會停。')

# ---------- 11. prefill / decode
s = S(640, 270)
s.text(150, 24, '預填充 Prefill', 16, B, weight='700')
s.text(150, 46, '整個提示一次平行算完', 14, GR)
for i in range(6):
    s.box(30 + i * 40, 62, 36, 36, '', BL, B)
s.arrow(150, 100, 150, 130, B)
s.box(60, 132, 180, 44, '建好 KV 快取', GL, G, 15, G, '700')
s.text(480, 24, '解碼 Decode', 16, O, weight='700')
s.text(480, 46, '一次只吐一個字，每個字都要讀整份快取', 14, GR)
for i in range(4):
    s.box(360 + i * 62, 62, 52, 36, f'字{i + 1}', OL if i < 3 else '#fff', O, 14, dash=(i == 3))
    if i < 3:
        s.arrow(360 + i * 62 + 52, 80, 360 + (i + 1) * 62, 80, O)
s.arrow(480, 100, 480, 130, O)
s.box(380, 132, 200, 44, '讀快取 → 算一個新字', OL, O, 15, O, '700')
s.arrow(240, 154, 380, 154, G)
s.text(320, 215, '預填充吃「算力」（越算越飽）；解碼吃「記憶體頻寬」（一直在搬資料）', 14, TX)
s.text(320, 242, '所以長提示讓第一個字變慢，長輸出讓整段變慢，兩者要分開優化', 14, GR)
reg('prefill-decode', s, '預填充與解碼兩階段的差異與 KV 快取', '同一個模型有兩種完全不同的工作模式，瓶頸也不一樣。')

# ---------- 12. HTTP journey
s = S(640, 230)
chain = [('瀏覽器\n輸入網址', 10), ('DNS\n查 IP 位址', 135), ('TCP＋TLS\n握手與加密', 260), ('HTTP\n請求→回應', 385), ('伺服器\n執行程式', 510)]
for t, x in chain:
    s.box(x, 60, 120, 62, t, BL, B, 15, B, '700')
for i in range(4):
    s.arrow(chain[i][1] + 120, 91, chain[i + 1][1], 91, B)
tips = ['example.com', '→ 93.184…', '先確認對方\n是誰、再加密', 'GET /api/x\n→ 200 OK', '查資料庫\n組成回應']
for (t, x), tip in zip(chain, tips):
    s.text(x + 60, 150, tip, 13, GR)
s.text(320, 214, '任何一格壞掉，錯誤訊息都不一樣：找不到網址、連不上、憑證錯、404、500', 14, O)
reg('http-journey', s, '從網址到伺服器回應的五個階段', '「打開網頁」其實是五個接力動作；除錯就是找出哪一棒掉了。')

# ---------- 13. ER diagram
s = S(640, 250)
s.box(20, 40, 150, 110, '', '#fff', B)
s.text(95, 62, 'students', 15, B, weight='700')
s.add(f'<line x1="20" y1="72" x2="170" y2="72" stroke="{B}"/>')
s.text(30, 94, 'id　　主鍵', 13, TX, anchor='start')
s.text(30, 116, 'name', 13, TX, anchor='start')
s.text(30, 138, 'email　唯一', 13, TX, anchor='start')
s.box(245, 40, 150, 110, '', '#fff', O)
s.text(320, 62, 'enrollments', 15, O, weight='700')
s.add(f'<line x1="245" y1="72" x2="395" y2="72" stroke="{O}"/>')
s.text(255, 94, 'student_id　外鍵', 13, TX, anchor='start')
s.text(255, 116, 'course_id　外鍵', 13, TX, anchor='start')
s.text(255, 138, '（兩欄合起來唯一）', 12, GR, anchor='start')
s.box(470, 40, 150, 110, '', '#fff', B)
s.text(545, 62, 'courses', 15, B, weight='700')
s.add(f'<line x1="470" y1="72" x2="620" y2="72" stroke="{B}"/>')
s.text(480, 94, 'id　　主鍵', 13, TX, anchor='start')
s.text(480, 116, 'title', 13, TX, anchor='start')
s.line(170, 95, 245, 95, B, 1.8)
s.line(395, 95, 470, 95, B, 1.8)
s.text(207, 84, '1', 15, B, weight='700')
s.text(232, 84, '∞', 15, O, weight='700')
s.text(407, 84, '∞', 15, O, weight='700')
s.text(458, 84, '1', 15, B, weight='700')
s.text(320, 190, '學生與課程是「多對多」，所以中間放一張交集表，', 14, TX)
s.text(320, 212, '把它拆成兩個「一對多」；同一組合只能出現一次。', 14, TX)
reg('er-many', s, '學生與課程透過交集表形成多對多關係的 ER 圖', '多對多不能直接存，要靠中間那張表拆成兩個一對多。')

# ---------- 14. C4 container
s = S(640, 300)
s.box(15, 120, 90, 60, '學生\n（使用者）', '#f3f6f9', GR, 14)
s.box(150, 40, 470, 230, '', '#fafcfe', B, dash=True)
s.text(385, 62, '學習平台系統（系統邊界）', 14, B, weight='700')
s.box(170, 110, 110, 60, '網頁前端\nReact／瀏覽器', BL, B, 13)
s.box(325, 110, 110, 60, 'API 後端\nFastAPI', BL, B, 13)
s.box(480, 85, 125, 50, '資料庫\nPostgreSQL', GL, G, 13)
s.box(480, 175, 125, 50, '背景工作程式\nWorker', OL, O, 13)
s.box(325, 205, 110, 44, '佇列 Queue', OL, O, 13)
s.arrow(105, 150, 170, 140, GR)
s.arrow(280, 140, 325, 140, B)
s.arrow(435, 128, 480, 112, B)
s.arrow(380, 170, 380, 205, O)
s.arrow(435, 227, 480, 205, O)
s.text(320, 288, '標出「誰跟誰說話」與使用的協定，其他細節留到需要時再畫', 14, GR)
s.add('<g/>')
reg('c4-container', s, 'C4 容器圖範例：前端、API、資料庫、佇列與背景工作程式', '容器圖只回答一件事：系統裡有哪幾個可以獨立部署的零件，彼此怎麼溝通。')

# ---------- 15. cache aside
s = S(640, 260)
s.box(15, 100, 100, 60, '應用程式', BL, B, 15, B, '700')
s.box(250, 30, 130, 56, '快取 Redis', OL, O, 15, O, '700')
s.box(250, 170, 130, 56, '資料庫', GL, G, 15, G, '700')
s.arrow(115, 118, 250, 62, O)
s.text(160, 78, '① 先問快取', 14, O, anchor='middle')
s.arrow(250, 74, 115, 124, G, True) if False else None
s.text(480, 52, '命中：直接回傳（快）', 14, G, anchor='start', weight='700')
s.arrow(380, 58, 470, 58, G)
s.arrow(115, 142, 250, 198, G)
s.text(160, 190, '② 沒有才去查', 14, G, anchor='middle')
s.arrow(380, 198, 470, 198, G) if False else None
s.text(400, 200, '③ 查到後寫回快取（設 TTL）', 14, TX, anchor='start')
s.arrow(315, 170, 315, 90, B)
s.text(330, 135, '寫回', 13, B, anchor='start')
s.text(320, 250, '資料一改，要記得讓對應的快取失效，否則使用者會看到舊資料', 14, R)
reg('cache-aside', s, 'Cache-Aside：先查快取，沒有再查資料庫並寫回', '「命中」就省下一趟資料庫；難的是資料改了以後怎麼讓舊快取作廢。')

# ---------- 16. queue flow
s = S(640, 300)
s.box(10, 110, 90, 56, '使用者\n按下提交', '#f3f6f9', GR, 14)
s.box(135, 110, 100, 56, 'API', BL, B, 15, B, '700')
s.box(270, 40, 130, 56, '資料庫\n作業＋發件箱', GL, G, 13, G, '700')
s.box(270, 180, 130, 56, '佇列', OL, O, 15, O, '700')
s.box(440, 180, 90, 56, 'Worker', BL, B, 15, B, '700')
s.box(545, 110, 85, 56, '死信佇列\n人工處理', RL, R, 13, R, '700')
s.arrow(100, 138, 135, 138, GR)
s.arrow(235, 125, 270, 80, G)
s.text(150, 82, '同一筆交易\n一起存', 13, G)
s.arrow(335, 96, 335, 180, O)
s.text(405, 144, '發件箱轉送', 13, O, anchor='start')
s.arrow(400, 208, 440, 208, O)
s.path('M485 180 C 520 130, 540 130, 545 135', R, 1.9, True, True)
s.text(585, 185, '失敗太多次', 13, R)
s.arrow(135, 158, 100, 158, B)
s.text(75, 192, '立刻回 202\n「處理中」', 13, B)
s.text(320, 275, '使用者不用等；Worker 可能重複收到同一個工作，所以處理要能「做兩次也無妨」（冪等）', 14, GR)
reg('queue-flow', s, '佇列與背景工作：API 立即回應，Worker 在背景處理，失敗進死信佇列', '把慢的事丟到背景，前台只負責誠實回報「已收到」。')

# ---------- 17. load balancer
s = S(640, 290)
s.box(20, 110, 90, 56, '使用者', '#f3f6f9', GR, 15)
s.box(150, 110, 100, 56, '負載平衡器\n健康檢查', OL, O, 13, O, '700')
for i, y in enumerate((30, 110, 190)):
    s.box(300, y, 120, 56, f'服務 {i + 1}\n（無狀態）', BL, B, 14, B, '700')
    s.arrow(250, 138, 300, y + 28, O)
    s.arrow(420, y + 28, 470, 95, B)
s.box(470, 70, 150, 50, '主資料庫\n（寫入）', GL, G, 14, G, '700')
s.box(470, 170, 150, 50, '複本（讀取）', GL, G, 14, G, '700')
s.path('M545 120 L 545 170', G, 1.8, True, True)
s.text(585, 150, '複製\n有延遲', 12, GR, anchor='start') if False else s.text(560, 148, '複製有延遲', 12, GR, anchor='start')
s.arrow(110, 138, 150, 138, GR)
s.text(320, 272, '服務不存檔在自己身上，所以哪一台壞了，其他台都能接手', 14, GR)
reg('load-balancer', s, '負載平衡器把請求分給多台無狀態服務並共用資料庫', '水平擴充的前提是服務「無狀態」；真正的瓶頸往往落在資料庫。')

# ---------- 18. lethal trifecta
s = S(640, 320)
s.circle(240, 120, 85, BL, B, 2, .7)
s.circle(400, 120, 85, OL, O, 2, .7)
s.circle(320, 218, 85, RL, R, 2, .7)
s.text(200, 100, '讀取\n私密資料', 15, B, weight='700')
s.text(445, 100, '接觸\n不可信內容', 15, O, weight='700')
s.text(320, 262, '能對外\n通訊或行動', 15, R, weight='700')
s.text(320, 160, '三者同時具備', 14, TX, weight='700')
s.text(320, 180, '= 高風險', 14, R, weight='700')
s.text(560, 150, '拿掉任何一圈，\n攻擊鏈就斷了', 14, GR)
reg('trifecta', s, '致命三件套：私密資料、不可信內容、對外行動三圈重疊', '設計 Agent 時，先確認這三圈有沒有同時出現在同一個流程裡。')

# ---------- 19. CI pipeline
s = S(640, 190)
st = [('提交\n程式碼', '#f3f6f9', GR), ('格式與\n型別檢查', BL, B), ('單元\n測試', BL, B), ('整合\n測試', BL, B), ('建置\n映像檔', OL, O), ('部署', GL, G)]
for i, (t, f, c) in enumerate(st):
    s.box(8 + i * 106, 55, 88, 56, t, f, c, 14, c if c != GR else TX, '700')
    if i:
        s.arrow(8 + i * 106 - 18, 83, 8 + i * 106, 83, GR)
s.text(320, 30, '越快的檢查放越前面，失敗就立刻停下，不往後走', 14, GR)
s.text(190, 145, '✗ 任何一關紅燈 → 不合併、不部署', 14, R, weight='700')
s.text(480, 145, '全部綠燈 → 才能上線', 14, G, weight='700')
s.text(320, 176, '綠燈只代表「測過的部分沒壞」，不代表整個系統沒問題', 13, GR)
reg('ci-pipeline', s, 'CI/CD 流水線由快到慢的檢查關卡', '把品質把關交給機器，每一關都是一道擋住壞程式的閘門。')

# ---------- 20. git areas
s = S(640, 190)
labs = [('工作目錄\n你正在改的檔案', BL, B), ('暫存區\n準備放進快照', OL, O), ('本機倉庫\n已存的歷史', GL, G), ('遠端 GitHub\n團隊共用', '#f3f6f9', GR)]
cmds = ['git add', 'git commit', 'git push']
for i, (t, f, c) in enumerate(labs):
    s.box(10 + i * 160, 50, 135, 66, t, f, c, 14, TX, '700')
for i, c in enumerate(cmds):
    s.arrow(145 + i * 160, 83, 170 + i * 160, 83, GR)
    s.text(157 + i * 160, 40, c, 13, B, weight='700')
s.path('M575 118 C 575 165, 100 165, 80 118', GR, 1.6, True, True)
s.text(330, 172, 'git pull／checkout：把別人的或舊的版本拿回來', 13, GR)
reg('git-areas', s, 'Git 的工作目錄、暫存區、本機倉庫與遠端倉庫', '每個指令只是把變更往右搬一格。')

# ---------- 21. Bloch sphere
s = S(640, 300)
cx, cy, r = 220, 150, 100
s.circle(cx, cy, r, '#f7fafc', B, 1.8)
s.add(f'<ellipse cx="{cx}" cy="{cy}" rx="{r}" ry="30" fill="none" stroke="{B}" stroke-width="1.2" stroke-dasharray="5 4"/>')
s.line(cx, cy + r + 22, cx, cy - r - 22, GR, 1.4)
s.line(cx - r - 22, cy, cx + r + 22, cy, GR, 1.2, True)
s.line(cx - 55, cy + 40, cx + 55, cy - 40, GR, 1.2, True)
s.circle(cx, cy - r, 6, B, B)
s.circle(cx, cy + r, 6, B, B)
s.circle(cx + r, cy, 5, O, O)
s.circle(cx - r, cy, 5, O, O)
s.text(cx, cy - r - 30, '|0⟩ 北極', 15, B, weight='700')
s.text(cx, cy + r + 40, '|1⟩ 南極', 15, B, weight='700')
s.text(cx + r + 8, cy + 20, '|+⟩', 15, O, anchor='start', weight='700')
s.text(cx - r - 8, cy + 20, '|−⟩', 15, O, anchor='end', weight='700')
s.path(f'M{cx} {cy} L{cx + 62} {cy - 62}', R, 2.4, True)
s.circle(cx + 62, cy - 62, 5, R, R)
s.text(cx + 90, cy - 78, '任意狀態', 14, R, anchor='start', weight='700')
s.text(500, 100, '北極＝確定是 0\n南極＝確定是 1\n赤道＝0 與 1 各一半機率\n\n點的緯度決定測量機率，\n經度（繞軸角度）是相位', 14, TX, anchor='middle')
reg('bloch', s, '布洛赫球：單一量子位元的狀態是球面上的點', '單一量子位元的所有純態，都對應到這顆球面上的某個點。')

# ---------- 22. Bell circuit
s = S(640, 200)
s.text(30, 62, '|0⟩', 17, TX, anchor='middle')
s.text(30, 130, '|0⟩', 17, TX, anchor='middle')
s.line(55, 55, 600, 55, TX, 1.6)
s.line(55, 125, 600, 125, TX, 1.6)
s.box(120, 35, 44, 40, 'H', BL, B, 17, B, '700', rx=4)
s.line(260, 55, 260, 125, B, 2)
s.circle(260, 55, 6, B, B)
s.circle(260, 125, 14, '#fff', B, 2)
s.line(260, 111, 260, 139, B, 2)
s.line(246, 125, 274, 125, B, 2)
s.text(142, 100, '造出疊加', 13, GR)
s.text(260, 168, 'CNOT：控制位元是 1 才翻轉目標', 13, GR)
s.text(470, 40, '輸出（貝爾態）', 14, O, weight='700')
s.text(470, 85, '(|00⟩ + |11⟩) / √2', 17, O, weight='700')
s.text(470, 150, '只會量到 00 或 11，各 50%', 13, GR)
s.text(470, 172, '兩顆的答案永遠一致', 13, GR)
reg('bell-circuit', s, '貝爾態電路：阿達瑪閘加 CNOT 閘', '一個 H 加一個 CNOT，就能把兩顆各自獨立的量子位元綁成糾纏態。')

# ---------- 23. Grover rotation
s = S(640, 300)
ox, oy = 200, 250
s.arrow(ox, oy, ox + 260, oy, GR)
s.arrow(ox, oy, ox, oy - 215, GR)
s.text(ox + 270, oy + 6, '其他選項', 14, GR, anchor='start')
s.text(ox, oy - 225, '正確答案', 14, GR)
import math as m
for k, (a, c, w, lab) in enumerate([(14, GR, 1.6, '起點：平均疊加'), (14 + 2 * 14, B, 2, ''), (14 + 4 * 14, B, 2, ''), (90, G, 2.6, '')]):
    x2, y2 = ox + 190 * m.cos(m.radians(a)), oy - 190 * m.sin(m.radians(a))
    s.arrow(ox, oy, x2, y2, c)
s.text(ox + 200, oy - 40, '起點：幾乎全在「其他」', 13, GR, anchor='start')
s.text(ox + 142, oy - 125, '第 1 次', 13, B, anchor='start')
s.text(ox + 66, oy - 175, '第 2 次', 13, B, anchor='start')
s.text(ox + 12, oy - 225, '', 13)
s.text(ox - 10, oy - 150, '第 3 次\n接近 90°', 13, G, anchor='end', weight='700')
s.path(f'M{ox + 55} {oy - 14} A 58 58 0 0 0 {ox + 52} {oy - 24}', B, 1.5)
s.text(515, 50, '每一輪＝一次「反射＋反射」，\n把向量轉固定角度，\n約 √N 輪後幾乎全指向答案。\n轉過頭會倒退，要在對的時機停。', 14, TX, anchor='middle')
reg('grover-rotation', s, 'Grover 搜尋把狀態向量逐步旋轉到正確答案方向', '每一輪旋轉一個固定角度，約 √N 次後就轉到答案那一邊。')

# ---------- 24. Shor flow
s = S(640, 190)
steps = [('古典電腦\n挑一個 a', '#f3f6f9', GR), ('量子電腦\n找週期 r\n（QFT）', OL, O), ('古典電腦\ngcd(a<tspan dy="-6" font-size="10">r/2</tspan><tspan dy="6"> ± 1, N)</tspan>', '#f3f6f9', GR), ('得到 N 的\n質因數', GL, G)]
for i, (t, f, c) in enumerate(steps):
    s.box(10 + i * 160, 45, 140, 78, t, f, c, 14, TX, '700')
    if i:
        s.arrow(10 + i * 160 - 20, 84, 10 + i * 160, 84, GR)
s.text(320, 26, '量子電腦只負責中間那一步：找週期', 15, O, weight='700')
s.text(320, 160, '難的是這一步需要上百萬個高品質量子位元，而且要做錯誤更正', 14, GR)
reg('shor-flow', s, 'Shor 演算法中古典與量子的分工', '因數分解被轉成「找週期」，只有這一步用到量子電腦。')

# ---------- 25. surface code
s = S(640, 330)
x0, y0, cs = 70, 40, 50
for r in range(5):
    for c in range(5):
        if (r + c) % 2 == 0:
            s.circle(x0 + c * cs + 25, y0 + r * cs + 25, 13, BL, B, 2)
        else:
            s.box(x0 + c * cs + 11, y0 + r * cs + 11, 28, 28, '', OL if r % 2 else GL, O if r % 2 else G, rx=3)
s.text(x0 + 125, y0 + 270 - 20, '', 12)
s.circle(430, 80, 11, BL, B, 2)
s.text(450, 85, '資料量子位元（存資訊）', 14, TX, anchor='start')
s.box(420, 108, 22, 22, '', OL, O, rx=3)
s.text(450, 125, '量 X 型檢查', 14, TX, anchor='start')
s.box(420, 140, 22, 22, '', GL, G, rx=3)
s.text(450, 157, '量 Z 型檢查', 14, TX, anchor='start')
s.text(420, 198, '檢查每一輪都量一次，只看\n「鄰居是否不一致」（徵狀），\n不直接碰資料，\n所以不會把疊加弄壞。', 14, GR, anchor='start')
s.text(195, 318, '碼距越大（格子越多），邏輯錯誤率越低', 14, B, weight='700')
reg('surface-code', s, '表面碼：資料量子位元與檢查量子位元交錯排列', '用一堆不可靠的實體量子位元，換一個更可靠的邏輯量子位元。')

if __name__ == '__main__':
    out = root / 'figs.js'
    out.write_text('window.FIGS = ' + json.dumps(FIGS, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf8')
    print(len(FIGS), 'figures')
    import sys
    if len(sys.argv) > 1:
        d = pathlib.Path(sys.argv[1]); d.mkdir(exist_ok=True)
        for k, v in FIGS.items():
            (d / f'{k}.svg').write_text(v['svg'].replace('<svg ', '<svg style="font-family:Noto Sans CJK TC" ', 1), encoding='utf8')
