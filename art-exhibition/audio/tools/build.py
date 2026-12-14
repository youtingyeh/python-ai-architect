import sys, json, re, subprocess, numpy as np, soundfile as sf
from tts import say
from prep import tts_text
from scripts_106_110 import PROGRAMS

TARGET = 5.8          # 純語音每秒中文字數（現有 102–104 約 5.0，含停頓）
GAP_LINE, GAP_CHAPTER, GAP_SPEAKER, LEAD = 0.42, 0.85, 1.15, 0.35
OUT = '/home/claude/tts/out/'
cjk = lambda s: len(re.findall(r'[一-鿿]', s))
speeds = {}

def calibrate(sid, text):
    a, sr = say(tts_text(text), sid, 1.0)
    rate = cjk(text) / (len(a) / sr)
    return max(0.95, min(1.4, TARGET / rate))

def build(p):
    sr = 24000
    pieces, lines, chapters, t = [np.zeros(int(LEAD * sr), np.float32)], [], [], LEAD
    prev_speaker = None
    for ci, ch in enumerate(p['chapters']):
        sid = p['voices'][ch['speaker']]
        if sid not in speeds:
            speeds[sid] = calibrate(sid, ch['lines'][0][2])
            print('voice', ch['speaker'], sid, 'speed', round(speeds[sid], 3), flush=True)
        for li, (kind, src, text) in enumerate(ch['lines']):
            if lines:
                gap = GAP_SPEAKER if ch['speaker'] != prev_speaker else (GAP_CHAPTER if li == 0 else GAP_LINE)
                pieces.append(np.zeros(int(gap * sr), np.float32)); t += gap
            if li == 0:
                chapters.append({'work': ch['work'], 'title': ch['title'], 'at': round(t, 2)})
            a, r = say(tts_text(text), sid, speeds[sid])
            assert r == sr
            # 去掉頭尾靜音，讓停頓長度可控
            idx = np.where(np.abs(a) > 0.01)[0]
            a = a[max(0, idx[0] - 240): idx[-1] + 480] if len(idx) else a
            row = {'text': text, 'speaker': ch['speaker'], 'chapter': ci, 'at': round(t, 2), 'kind': kind}
            if src: row['source'] = src
            lines.append(row)
            pieces.append(a.astype(np.float32)); t += len(a) / sr
            prev_speaker = ch['speaker']
    pieces.append(np.zeros(int(0.8 * sr), np.float32))
    audio = np.concatenate(pieces)
    wav = OUT + p['id'] + '.wav'; mp3 = OUT + p['id'] + '.mp3'
    sf.write(wav, audio, sr)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', wav, '-af', 'loudnorm=I=-20:TP=-1.5:LRA=7',
                    '-ar', '24000', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '64k', mp3], check=True)
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3],
                               capture_output=True, text=True).stdout)
    seg = np.array_split(audio, 112)
    rms = np.array([np.sqrt((s ** 2).mean()) for s in seg])
    bars = [int(round(18 + 62 * (v / rms.max()) ** 0.7)) for v in rms]
    entry = {'id': p['id'], 'title': p['title'], 'subtitle': p['subtitle'], 'duration': round(dur, 2),
             'bars': bars, 'chapters': chapters, 'lines': lines}
    json.dump(entry, open(OUT + p['id'] + '.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    chars = sum(cjk(l['text']) for l in lines)
    print(p['id'], 'duration', round(dur, 1), 's', 'lines', len(lines), 'chars', chars, 'overall chars/s', round(chars / dur, 2), flush=True)
    for c in chapters: print('  ', c['at'], c['work'], c['title'])

if __name__ == '__main__':
    import os; os.makedirs(OUT, exist_ok=True)
    for p in PROGRAMS:
        if p['id'] in sys.argv[1:]: build(p)
