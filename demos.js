(function(){
'use strict';
const NS='http://www.w3.org/2000/svg';
function h(tag,attrs,kids){const e=document.createElement(tag);for(const k in(attrs||{}))e.setAttribute(k,attrs[k]);for(const c of[].concat(kids||[]))e.append(c);return e;}
function sv(tag,attrs){const e=document.createElementNS(NS,tag);for(const k in(attrs||{}))e.setAttribute(k,attrs[k]);return e;}
function slider(label,min,max,step,val,fmtv,on){
  const out=h('b',{},fmtv(val));
  const inp=h('input',{type:'range',min,max,step,value:val,'aria-label':label});
  inp.addEventListener('input',()=>{out.textContent=fmtv(+inp.value);on(+inp.value);});
  return {row:h('label',{class:'demo-row'},[h('span',{},label+'：'),inp,out]),inp};
}
function shell(el,title,note){
  el.textContent='';
  el.append(h('div',{class:'demo-title'},'互動實驗 · '+title));
  const body=h('div',{class:'demo-body'});el.append(body);
  if(note)el.append(h('div',{class:'demo-note'},note));
  return body;
}
const pct=x=>(x*100).toFixed(1)+'%';

const D={};

// 分類門檻：拖動門檻看混淆矩陣和指標怎麼變
D.threshold=function(el){
  const pos=[.95,.9,.85,.8,.7,.6,.45,.3],neg=[.75,.55,.5,.4,.35,.3,.25,.2,.15,.1,.1,.05];
  const body=shell(el,'拖動「判定門檻」，看四格和指標怎麼變','範例資料是虛構的：8 筆真的有問題、12 筆正常，每筆都有模型給的「有問題的分數」。分數 ≥ 門檻就判成有問題。');
  const out=h('div',{class:'demo-out'});
  function draw(t){
    const TP=pos.filter(s=>s>=t).length,FN=pos.length-TP,FP=neg.filter(s=>s>=t).length,TN=neg.length-FP;
    const P=TP+FP?TP/(TP+FP):null,R=TP/pos.length,A=(TP+TN)/(pos.length+neg.length);
    out.textContent='';
    out.append(h('table',{class:'demo-table'},[
      h('tr',{},[h('th'),h('th',{},'模型說有問題'),h('th',{},'模型說正常')]),
      h('tr',{},[h('th',{},'真的有問題'),h('td',{},'TP '+TP),h('td',{},'FN '+FN)]),
      h('tr',{},[h('th',{},'其實正常'),h('td',{},'FP '+FP),h('td',{},'TN '+TN)])]));
    out.append(h('p',{},'精確率 '+(P==null?'—（沒有任何預測為有問題）':pct(P))+'　召回率 '+pct(R)+'　準確率 '+pct(A)));
  }
  const s=slider('門檻',0.05,0.95,0.05,0.5,v=>v.toFixed(2),draw);
  body.append(s.row,out);draw(0.5);
};

// Softmax 溫度（或縮放）：分數差越大，分佈越尖
D.softmax=function(el){
  const sc=[4,2,1,0],names=['詞 A','詞 B','詞 C','詞 D'];
  const body=shell(el,'調整縮放，看 Softmax 的權重怎麼變','四個詞的原始分數固定為 4、2、1、0。「縮放」是把分數除以的數字（注意力裡的 √dₖ 就扮演這個角色）。');
  const out=h('div',{class:'demo-out'});
  function draw(T){
    const e=sc.map(x=>Math.exp(x/T)),z=e.reduce((a,b)=>a+b,0),p=e.map(x=>x/z);
    out.textContent='';
    p.forEach((x,i)=>{
      const bar=h('div',{class:'demo-bar'});bar.style.width=Math.max(1,x*100)+'%';
      out.append(h('div',{class:'demo-barrow'},[h('span',{class:'demo-lab'},names[i]),h('div',{class:'demo-track'},bar),h('span',{class:'demo-val'},pct(x))]));
    });
  }
  const s=slider('縮放（除以）',0.5,8,0.5,1,v=>v.toFixed(1),draw);
  body.append(s.row,out);draw(1);
};

// 布洛赫球：角度 → 測量機率
D.bloch=function(el){
  const body=shell(el,'拖動兩個角度，看狀態和測量機率','狀態 = cos(θ/2)|0⟩ + e^{iφ}·sin(θ/2)|1⟩。θ 是離北極的角度，φ 是繞軸的角度。');
  let th=Math.PI/2,ph=0;
  const svg=sv('svg',{viewBox:'0 0 220 220',width:'220',height:'220',role:'img','aria-label':'布洛赫球的側視示意'});
  svg.append(sv('circle',{cx:110,cy:110,r:90,fill:'none',stroke:'#8aa',['stroke-width']:1.5}));
  svg.append(sv('ellipse',{cx:110,cy:110,rx:90,ry:26,fill:'none',stroke:'#bcd',['stroke-dasharray']:'4 3'}));
  svg.append(sv('line',{x1:110,y1:14,x2:110,y2:206,stroke:'#bcd'}));
  const t0=sv('text',{x:116,y:20,['font-size']:13});t0.textContent='|0⟩';svg.append(t0);
  const t1=sv('text',{x:116,y:214,['font-size']:13});t1.textContent='|1⟩';svg.append(t1);
  const line=sv('line',{x1:110,y1:110,stroke:'#d9534f',['stroke-width']:2});
  const dot=sv('circle',{r:6,fill:'#d9534f'});
  svg.append(line,dot);
  const out=h('div',{class:'demo-out'});
  function draw(){
    const x=Math.sin(th)*Math.cos(ph),y=Math.cos(th),d=Math.sin(th)*Math.sin(ph);
    const cx=110+90*x,cy=110-90*y*0.97+d*8;
    line.setAttribute('x2',cx);line.setAttribute('y2',cy);dot.setAttribute('cx',cx);dot.setAttribute('cy',cy);
    dot.setAttribute('opacity',d<-0.05?'0.45':'1');
    const p0=Math.cos(th/2)**2;
    out.textContent='測到 0 的機率 '+pct(p0)+'　測到 1 的機率 '+pct(1-p0)+'（只看 θ；φ 不影響這個測量）';
  }
  const a=slider('θ（度）',0,180,5,90,v=>v+'°',v=>{th=v*Math.PI/180;draw();});
  const b=slider('φ（度）',0,360,5,0,v=>v+'°',v=>{ph=v*Math.PI/180;draw();});
  body.append(a.row,b.row,svg,out);draw();
};

// Grover：迭代次數與成功機率
D.grover=function(el){
  const body=shell(el,'調整量子位元數和迭代次數，看成功機率','成功機率 = sin²((2k+1)θ)，其中 sinθ = 1/√N。迭代太少不夠，太多會轉過頭。');
  let n=6,k=0;
  const out=h('div',{class:'demo-out'});
  const svg=sv('svg',{viewBox:'0 0 300 120',width:'100%',role:'img','aria-label':'成功機率隨迭代次數變化的曲線'});
  let kslider;
  function draw(){
    const N=2**n,t=Math.asin(1/Math.sqrt(N)),kopt=Math.round(Math.PI/(4*t)-0.5),kmax=Math.max(3,Math.ceil(kopt*2.2));
    const P=j=>Math.sin((2*j+1)*t)**2;
    svg.textContent='';
    svg.append(sv('line',{x1:20,y1:100,x2:290,y2:100,stroke:'#999'}),sv('line',{x1:20,y1:10,x2:20,y2:100,stroke:'#999'}));
    let d='';for(let j=0;j<=kmax;j++){d+=(j?'L':'M')+(20+270*j/kmax).toFixed(1)+' '+(100-88*P(j)).toFixed(1);}
    svg.append(sv('path',{d,fill:'none',stroke:'#2a7ab8',['stroke-width']:2}));
    svg.append(sv('circle',{cx:20+270*Math.min(k,kmax)/kmax,cy:100-88*P(k),r:5,fill:'#d9534f'}));
    kslider.inp.max=kmax;if(k>kmax){k=kmax;kslider.inp.value=k;}
    out.textContent='N = '+N+' 個項目　最佳迭代約 '+kopt+' 次（約 π/4·√N）　目前 k = '+k+'，成功機率 '+pct(P(k))+'　（古典隨機猜一次：'+pct(1/N)+'）';
  }
  const a=slider('量子位元數 n',2,10,1,6,v=>v+'（N='+2**v+'）',v=>{n=v;draw();});
  kslider=slider('迭代次數 k',0,30,1,0,v=>String(v),v=>{k=v;draw();});
  body.append(a.row,kslider.row,svg,out);draw();
};

function choiceFeedback(group,result,choices){
  for(const [label,feedback] of choices){
    const btn=h('button',{type:'button','aria-pressed':'false'},label);
    btn.onclick=()=>{
      group.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
      result.textContent=feedback;
    };
    group.append(h('p',{},btn));
  }
}
D['workshop-tools']=function(el){
  const body=shell(el,'週報有準時啟動，為什麼名單還是舊的？','選一個處理方式，立即查看理由。這是練習，不改變章末成績。');
  const group=h('div',{role:'group','aria-label':'選擇資料取得方式'}),result=h('p',{role:'status'});
  body.append(h('p',{},'任務每週一整理報名人數。本週 CSV 只在未連線的筆電上，雲端只有上週檔案。該怎麼做？'),group,result);
  choiceFeedback(group,result,[
    ['A．改用更深入的思考模式，推估本週差額。','思考模式不會取得新的 CSV。推估值不能當作本週實際報名人數。'],
    ['B．先回報缺檔，待本週檔案出現在已授權的位置，再核對日期和人數。','答對了。排程負責開始，資料權限和檔案版本決定能不能交付本週的結果。'],
    ['C．將上週名單存入記憶，之後每週直接使用。','記住舊資料無法知道新報名。即使回答一致，資料版本仍然不對。']
  ]);
};

D['summary-review']=function(el){
  const body=shell(el,'哪一版摘要能交給主管？','教學情境為虛構；點選即看解析，可重試，不影響章末測驗成績。');
  const group=h('div',{role:'group','aria-label':'選擇忠於原始紀錄的摘要'});
  const result=h('p',{role:'status','aria-live':'polite'});
  body.append(h('p',{},'紀錄：改版當週，客服工單比上週少了 20%；當週也適逢連假。'),group,result);
  const choices=[
    ['A．新版讓客服負擔降低了 20%。','再看一次：20% 是工單件數的變化。沒有工時資料，也沒有證據把減少歸因於新版。'],
    ['B．改版當週工單比上週少 20%；現有資料無法區分改版與連假的影響。','答對了。這版保留比較期間、指標和限制。若要判斷負擔，可再查總處理工時；若要研究改版效果，還需要適當的比較。'],
    ['C．連假讓工單減少，因此這次改版沒有效果。','再看一次：連假只是另一種可能解釋。沒有證據證明連假造成下降，也不能斷言改版無效。']
  ];
  choiceFeedback(group,result,choices);
};

// Teaching scenarios use counts in a fixed observation window and a discrete queue.
D['service-level']=function(el){
  const body=shell(el,'晚間未達標次數如何影響全日數字？','白天 9,000 次有 18 次未達標。晚間 1,000 次。達標條件為十秒內顯示完整提示，目標比例為 99%。');
  const out=h('div',{class:'demo-out',role:'status'});
  function draw(n){
    out.textContent='';
    for(const [label,total,bad] of [['白天',9000,18],['晚間',1000,n],['全日',10000,n+18]]){
      const rate=(total-bad)*100/total;
      const bar=h('div',{class:'demo-bar'});
      bar.style.width=rate+'%';
      bar.style.background=rate>=99?'#0a9385':'#cf6321';
      out.append(h('div',{class:'demo-barrow'},[h('span',{class:'demo-lab'},label),h('div',{class:'demo-track'},bar),h('b',{},rate.toFixed(2)+'%')]));
    }
    const budget=82-n;
    out.append(h('strong',{},budget>=0?'全日達標，剩餘 '+budget+' 次額度':'全日未達標，超出 '+(-budget)+' 次額度'),
      h('div',{},n<=10?'晚間達標':'晚間單獨計算，超出 '+(n-10)+' 次額度'));
  }
  body.append(slider('晚間未達標',0,150,1,62,v=>v+' 次',draw).row,out);
  draw(62);
};
D.backlog=function(el){
  const body=shell(el,'暖機時間與未完成量','每秒進來 8 件。原有 2 個副本，每個每秒完成 2 件。下圖按秒結算前 120 秒，假設每件工作量相同。');
  const out=h('div',{class:'demo-out',role:'status'});
  const plot=sv('svg',{viewBox:'0 0 330 145',width:'100%',role:'img','aria-label':'前 120 秒未完成件數'});
  let copies=6,warm=20;
  function draw(){
    const points=[0];
    for(let t=1;t<=120;t++)points.push(Math.max(0,points[t-1]+8-2*(t<=warm?2:copies)));
    const scale=Math.max(100,Math.ceil(Math.max(...points)/50)*50);
    plot.textContent='';
    function label(x,y,str,anchor='middle'){
      const t=sv('text',{x,y,'text-anchor':anchor,'font-size':11,fill:'#425475'});
      t.textContent=str;plot.append(t);
    }
    for(const y of [0,scale/2,scale]){
      const v=119-y/scale*96;
      plot.append(sv('path',{d:'M33 '+v+'H310',stroke:'#ccdaeb'}));
      label(27,v+4,String(y),'end');
    }
    label(9,11,'件');
    for(const t of [0,30,60,90,120])label(33+t*2.3,137,t+'秒');
    plot.append(sv('path',{d:'M'+(33+warm*2.3)+' 17v102',stroke:'#b36112','stroke-dasharray':'4 3'}));
    plot.append(sv('polyline',{fill:'none',stroke:'#2458e8','stroke-width':2.5,points:points.map((n,t)=>(33+2.3*t)+','+(119-n/scale*96)).join(' ')}));
    const peak=warm*4,drain=2*copies-8;
    const message=drain<0?'每秒再增加 '+(-drain)+' 件':!peak?'沒有積壓':!drain?'積壓維持不變':'第 '+(warm+Math.ceil(peak/drain))+' 秒清空';
    out.textContent='暖機結束時有 '+peak+' 件未完成。'+message+'。第 120 秒剩下 '+points[120]+' 件。';
  }
  body.append(slider('總副本數',2,10,1,copies,v=>v+' 個',v=>{copies=v;draw();}).row,
    slider('暖機時間',0,60,1,warm,v=>v+' 秒',v=>{warm=v;draw();}).row,plot,out);
  draw();
};

window.DEMOS=D;
window.initDemos=function(root){
  root.querySelectorAll('[data-demo]').forEach(el=>{const f=D[el.getAttribute('data-demo')];if(f){try{f(el);}catch(e){el.textContent='';}}});
};
})();
