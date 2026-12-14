# 語音導覽 106、108–110 的製作工具

- `scripts_106_110.py`：講稿。每行為（類別, 來源鍵, 文字）；來源鍵對應 `guide.js` 的 `sources`，`None` 表示本站分析而非史實陳述。
- `prep.py`：轉簡體供合成、數字轉中文讀法、修正多音字（`FIX`），並列出可能誤讀的字供人工檢查。
- `tts.py`／`build.py`：以 sherpa-onnx 執行 Kokoro v1.1-zh（`kokoro-multi-lang-v1_1`，GitHub releases 的 tts-models），逐行合成、控制停頓、正規化響度至 -20 LUFS，輸出 mp3 與 `program.js` 用的 JSON（lines 的 at、chapters、bars）。
- `proof.py`：用 SenseVoice 把錄音轉回文字，與講稿比對，找出含糊或漏讀的句子。

聲線：雷諾瓦 62、杜布爾 56、竇加 100、莫莉索 30。語速目標每秒約 5.8 字（純語音）。
