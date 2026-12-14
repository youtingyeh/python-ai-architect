import re, opencc, jieba
from scripts_106_110 import PROGRAMS
cc=opencc.OpenCC('t2s')
D='/home/claude/tts/kokoro-multi-lang-v1_1/'
LEX=set(l.split(' ',1)[0] for l in open(D+'lexicon-zh.txt',encoding='utf-8'))
jieba.set_dictionary(D+'dict/jieba.dict.utf8'); jieba.initialize()
DIG='零一二三四五六七八九'
def num(n):
    n=int(n)
    if n<10: return DIG[n]
    if n<100: return ('' if n//10==1 else DIG[n//10])+'十'+(DIG[n%10] if n%10 else '')
    h,r=divmod(n,100); s=DIG[h]+'百'
    if r==0: return s
    if r<10: return s+'零'+DIG[r]
    return s+DIG[r//10]+'十'+(DIG[r%10] if r%10 else '')
# 只在必要時用同音字或改寫修正多音字；鍵為簡體
FIX={'著':'着','长裙':'常裙','露在外面':'漏在外面','这只':'这隻','两只':'两隻','那只':'那隻','地方':'第方','地上':'第上','作曲家':'作取家','教法文':'交法文','得到荣誉':'获得荣誉','重复使用':'崇复使用','教过素描':'交过素描','长住':'常住','身为':'身维'}
def tts_text(t):
    t=re.sub(r'\s*(\d+)\s*号',lambda m:num(m.group(1))+'号',cc.convert(t))
    t=re.sub(r'(\d+)',lambda m:num(m.group(1)),t)
    t=re.sub(r'[《》「」・．－—]','',t)
    for a,b in FIX.items(): t=t.replace(a,b)
    return t
POLY=set('长着为处行重还得了调乐种背传曾模薄露地的和差当好看只教数便奇中干相应将空难发分正假倒几降量冲省藏参扎散累系结给觉单朝称弹强转卷圈宿缝蒙泊剥恶横划济间解禁壳落没磨宁铺曲塞似通吐鲜血咽要与载钻刷片撑合供佛扇石舍盛识术提挑兴旋压应晕扎涨折挣殖中轴属')
def check(t):
    flags=[]
    for w in jieba.cut(t):
        if w in LEX or not re.search(r'[一-鿿]',w): continue
        for c in w:
            if c in POLY: flags.append(w+':'+c)
    return flags
if __name__=='__main__':
    for p in PROGRAMS:
        for c in p['chapters']:
            for kind,src,text in c['lines']:
                t=tts_text(text); f=check(t)
                if f: print(p['id'],'|',' '.join(f),'|',t[:60])
