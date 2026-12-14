import sherpa_onnx, numpy as np, soundfile as sf, sys, time
D='/home/claude/tts/kokoro-multi-lang-v1_1/'
_cfg=sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(
  model=D+'model.onnx',voices=D+'voices.bin',tokens=D+'tokens.txt',data_dir=D+'espeak-ng-data',dict_dir=D+'dict',
  lexicon=D+'lexicon-us-en.txt,'+D+'lexicon-zh.txt'),num_threads=2,provider='cpu'),
  rule_fsts=D+'phone-zh.fst,'+D+'date-zh.fst,'+D+'number-zh.fst',max_num_sentences=1)
tts=sherpa_onnx.OfflineTts(_cfg)
def say(text,sid,speed=1.1):
    a=tts.generate(text,sid=sid,speed=speed)
    return np.array(a.samples,dtype=np.float32),a.sample_rate
if __name__=='__main__':
    print('speakers',tts.num_speakers,'sr',tts.sample_rate)
