import sherpa_onnx, soundfile as sf, json, re, opencc, difflib, sys
M='/home/claude/tts/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17/'
rec=sherpa_onnx.OfflineRecognizer.from_sense_voice(model=M+'model.int8.onnx',tokens=M+'tokens.txt',language='zh',use_itn=False,num_threads=2)
cc=opencc.OpenCC('t2s')
norm=lambda s:re.sub(r'[^一-鿿]','',cc.convert(s))
for pid in sys.argv[1:]:
    e=json.load(open(f'out/{pid}.json',encoding='utf-8'))
    a,sr=sf.read(f'out/{pid}.wav',dtype='float32')
    L=e['lines']; ends=[l['at'] for l in L[1:]]+[len(a)/sr]
    bad=[]
    tot_err=tot=0
    for l,end in zip(L,ends):
        seg=a[int(l['at']*sr):int(end*sr)]
        s=rec.create_stream(); s.accept_waveform(sr,seg); rec.decode_stream(s)
        hyp=norm(s.result.text); ref=norm(l['text'])
        sm=difflib.SequenceMatcher(None,ref,hyp)
        err=sum(max(i2-i1,j2-j1) for op,i1,i2,j1,j2 in sm.get_opcodes() if op!='equal')
        tot_err+=err; tot+=len(ref)
        if err/len(ref)>0.12:
            diffs=[(ref[i1:i2],hyp[j1:j2]) for op,i1,i2,j1,j2 in sm.get_opcodes() if op!='equal']
            bad.append((round(err/len(ref),2),ref[:20],diffs[:8]))
    print(pid,'overall CER',round(tot_err/tot,3),'lines over 12%:',len(bad))
    for b in bad: print('  ',b)
