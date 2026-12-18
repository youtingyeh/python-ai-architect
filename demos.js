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
  const body=shell(el,'拖動兩個角度，看狀態和測量機率','狀態 = cos(θ/2)|0⟩ + exp(iφ)·sin(θ/2)|1⟩。θ 是離北極的角度，φ 是繞軸的角度。');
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

// Shared axes use the same spatial scale in x and y for phase space and spacetime.
function physicsPanel(el,title,note,alt){
  const body=shell(el,title,note);
  body.classList.add('physics-panel');
  const chart=sv('svg',{viewBox:'0 0 320 258',role:'img','aria-label':alt});
  const graph=h('div',{class:'lab-graph'},chart);
  const controls=h('div',{class:'lab-controls'});
  const out=h('div',{class:'lab-results',role:'status','aria-live':'polite'});
  body.append(graph,controls);
  const blue='#255ae1',teal='#008774',orange='#c04a17',gray='#586984';
  function shape(tag,attrs){const e=sv(tag,attrs);chart.append(e);return e;}
  function line(x,y,x2,y2,color='#d9e2ef',dash=''){
    shape('line',{x1:x,y1:y,x2,y2,stroke:color,'stroke-dasharray':dash});
  }
  function label(x,y,text,color=gray,anchor='middle'){
    shape('text',{x,y,'text-anchor':anchor,'font-size':11,fill:color}).textContent=text;
  }
  function path(points,color,dash=''){
    shape('polyline',{points:points.map(p=>p.map(x=>x.toFixed(2)).join(',')).join(' '),stroke:color,fill:'none','stroke-width':2,'stroke-dasharray':dash,'stroke-linejoin':'round'});
  }
  function dot(x,y,color){shape('circle',{cx:x,cy:y,r:4,fill:color,stroke:'white','stroke-width':1.2});}
  function axes(extent,xlabel,ylabel){
    chart.textContent='';
    const unit=104/extent;
    for(let i=-4;i<=4;i++){
      line(56+26*(i+4),18,56+26*(i+4),226);
      line(56,18+26*(i+4),264,18+26*(i+4));
    }
    line(48,122,272,122,gray);line(160,10,160,234,gray);
    label(277,117,xlabel,gray,'start');label(169,12,ylabel,gray,'start');
    label(56,136,'−'+extent);label(264,136,extent);label(150,27,extent,gray,'end');
    return (x,y)=>[160+x*unit,122-y*unit];
  }
  const result=(rows,summary)=>{
    out.textContent='';
    for(const [key,value,color] of rows){
      const val=h('b',{},value);val.style.color=color;
      out.append(h('div',{},[h('span',{},key),val]));
    }
    out.append(h('p',{},summary));
  };
  function presets(items){
    const row=h('div',{class:'lab-presets'});
    items.forEach(([name,fn])=>{const btn=h('button',{type:'button'},name);btn.onclick=fn;row.append(btn);});
    controls.append(row);
  }
  const control=(...args)=>{const s=slider(...args);controls.append(s.row);return s.inp;};
  const adjust=(input,n)=>{input.value=String(n);input.dispatchEvent(new window.Event('input'));};
  return {chart,controls,out,blue,teal,orange,gray,line,label,path,dot,axes,result,presets,control,adjust};
}

D.orbit=function(el){
  const ui=physicsPanel(el,'同一個彈簧，兩種數值軌跡','設 m = k = 1，從位置 1、動量 0 出發。虛線圓是精確軌道。座標範圍會隨軌道調整，兩軸等比例。','諧振子相圖。橘色為顯式歐拉，藍色為 leapfrog，圓點標記最後一步。');
  const {blue,orange,gray,axes,path,dot,label,result}=ui;
  let step=.1,n=40;
  function draw(){
    let x=1,p=0,y=1,q=0;
    const e=[[x,p]],l=[[y,q]];
    for(let i=0;i<n;i++){
      [x,p]=[x+step*p,p-step*x];
      q-=step*y/2;y+=step*q;q-=step*y/2;
      e.push([x,p]);l.push([y,q]);
    }
    const radius=Math.hypot(x,p),pt=axes(Math.ceil(radius*2)/2,'x','p');
    path(Array.from({length:161},(_,i)=>pt(Math.cos(i*Math.PI/80),Math.sin(i*Math.PI/80))),gray,'3 4');
    for(const [arr,c] of [[e,orange],[l,blue]]){path(arr.map(v=>pt(...v)),c);dot(...pt(...arr.at(-1)),c);}
    label(94,250,'● 顯式歐拉',orange);label(221,250,'● leapfrog',blue);
    result([['歐拉 E / E₀',(x*x+p*p).toFixed(5),orange],['leapfrog E / E₀',(y*y+q*q).toFixed(5),blue]],
      '經過 '+(step*n).toFixed(2)+' 單位時間。歐拉的面積倍率為 '+Math.pow(1+step*step,n).toFixed(4)+'，leapfrog 理論值為 1。');
  }
  const a=ui.control('步長 h',.02,.3,.01,step,v=>v.toFixed(2),v=>{step=v;draw();});
  const b=ui.control('步數',0,100,1,n,String,v=>{n=v;draw();});
  ui.presets([['0.2 × 20',()=>{ui.adjust(a,.2);ui.adjust(b,20);}],['0.1 × 40',()=>{ui.adjust(a,.1);ui.adjust(b,40);}],['0.05 × 80',()=>{ui.adjust(a,.05);ui.adjust(b,80);}]]);
  ui.controls.append(ui.out);draw();
};

D.spacetime=function(el){
  const ui=physicsPanel(el,'換一個慣性系，先後順序會改變嗎？','以光秒量距、秒計時，令 c = 1。座標按 (t,x) 列出。A 固定在原點，兩條斜線是光線。藍點是 B 在原系的座標，橘點是同一事件換到新系後的座標。','原座標與變換後的座標疊圖。虛線為固定區間的軌跡。');
  const {blue,orange,gray,axes,path,dot,label,result}=ui;
  let v=.6,t=3,x=5;
  const num=n=>(Math.abs(n)<1e-9?0:n).toFixed(2);
  function draw(){
    const g=1/Math.sqrt(1-v*v),T=g*(t-v*x),X=g*(x-v*t),s=t*t-x*x;
    const pt=axes(Math.ceil(Math.max(6,Math.abs(X),Math.abs(T))/2)*2,'x','t');
    ui.line(56,18,264,226,gray);ui.line(56,226,264,18,gray);
    if(s!==0)path(Array.from({length:181},(_,i)=>{
      const u=i/100-.9,k=1/Math.sqrt(1-u*u);
      return pt(k*(x-u*t),k*(t-u*x));
    }).filter(([a,b])=>a<=264.1&&a>=55.9&&b<=226.1&&b>=17.9),blue,'3 3');
    dot(...pt(0,0),gray);label(148,138,'A');
    dot(...pt(x,t),blue);dot(...pt(X,T),orange);
    label(85,248,'B ('+t+', '+x+')',blue);label(223,248,'B′ ('+num(T)+', '+num(X)+')',orange);
    result([['Δt′',num(T)+' 秒',orange],['Δx′',num(X)+' 光秒',orange],['區間 Δs²',num(T*T-X*X),blue]],
      (s===0?'類光':s>0?'類時':'類空')+'事件。在新系中，'+(Math.abs(T)<1e-9?'A 和 B 同時發生。':T>0?'A 先發生。':'B 先發生。'));
  }
  const a=ui.control('速度 v / c',-.9,.9,.05,v,num,u=>{v=u;draw();});
  ui.presets([['類空 (3,5)',()=>{t=3;x=5;draw();}],['類光 (4,4)',()=>{t=4;x=4;draw();}],['類時 (5,3)',()=>{t=5;x=3;draw();}],['回到 0.60 c',()=>ui.adjust(a,.6)]]);
  ui.controls.append(ui.out);draw();
};

D.maxwell=function(el){
  const ui=physicsPanel(el,'一個取樣點能判定平面波是解嗎？','相位 θ = kx − ωt。橫軸為一個週期，縱軸為無因次殘差。兩線都貼住零軸時，兩條旋度方程才在所有相位成立。','法拉第殘差為藍色實線，安培–馬克士威殘差為橘色虛線。圖下報告整週期的最大絕對值。');
  const {blue,orange,gray,line,label,path,result}=ui;
  let q=2,r=1;
  function draw(){
    const f=1-q*r,a=r-q,m=Math.max(1,Math.ceil(Math.max(Math.abs(f),Math.abs(a))));
    ui.chart.textContent='';
    for(let i=0;i<5;i++){
      line(30+i*66,24,30+i*66,200);
      label(30+i*66,219,['0','π/2','π','3π/2','2π'][i]);
    }
    for(let i=-1;i<=1;i++){
      line(30,112-88*i,294,112-88*i,i===0?gray:'#d9e2ef');
      label(24,116-88*i,i*m,gray,'end');
    }
    for(const [scale,color,dash] of [[f,blue,''],[a,orange,'5 4']]){
      path(Array.from({length:161},(_,i)=>[30+264*i/160,112-88*scale*Math.sin(i*Math.PI/80)/m]),color,dash);
    }
    label(79,244,'━ 法拉第',blue);label(220,244,'┄ 安培–馬克士威',orange);
    const pass=Math.max(Math.abs(f),Math.abs(a))<1e-9;
    result([['法拉第峰值 |1 − qr|',Math.abs(f).toFixed(3),blue],['安培式峰值 |r − q|',Math.abs(a).toFixed(3),orange]],
      pass?'全週期通過。兩條殘差皆為零。':'在 θ = 0 都通過，換到 π/2 就會看到偏差。'+(Math.abs(f-a)<1e-9?'兩條曲線重合。':''));
  }
  const u=ui.control('頻率比 q',.5,2,.05,q,v=>v.toFixed(2),v=>{q=v;draw();});
  const b=ui.control('振幅比 r',0,2,.05,r,v=>v.toFixed(2),v=>{r=v;draw();});
  ui.presets([['真空解',1,1],['頻率加倍',2,1],['只滿足法拉第',2,.5],['只滿足安培式',2,2]].map(([name,x,y])=>[name,()=>{ui.adjust(u,x);ui.adjust(b,y);}]));
  ui.controls.append(ui.out);draw();
};

// No remote inference or storage. All judgments in this checklist come from the learner.
D['question-check']=function(el){
  const body=shell(el,'這個問題還缺什麼？','依你的選項產生追問，沒有模型評分。輸入只留在本頁，切換課程後會清除。');
  body.classList.add('boundary-grid');
  const checks=[
    ['缺少特定資料或原始紀錄','列出缺少的原始紀錄與可取得的來源，無法取得的欄位留空。'],
    ['答案會隨日期或版本變動','先確認適用日期、版本和對象，附上可回查的原文位置。'],
    ['需要多步推算','列出可重算的公式、單位與邊界測試，分開標示輸入與計算結果。'],
    ['條件或用語不明確','先問我一個能改變結論的問題，說明不同答案分別會怎麼處理。'],
    ['牽涉未來或尚待驗證的假說','提出競爭假說或替代方案，分別指出可推翻它的觀察。'],
    ['難以取得獨立證據','指出目前無法判定的主張與最小驗證步驟，不用模型投票取代外部證據。']
  ];
  const examples=[
    ['收件時間','17:02 收到確認信，算不算遲交？',[2,2,0,2,0,1]],
    ['研究設計','換量子接收機，望遠鏡能看得更遠嗎？',[2,1,2,2,2,2]],
    ['時間差','同日同時區，17:02 比 17:00 晚幾分鐘？',[0,0,0,0,0,0]],
    ['自己出題','',[1,1,1,1,1,1]]
  ];
  const left=h('div',{}),right=h('div',{class:'boundary-result'});
  const question=h('input',{type:'text',maxlength:300,'aria-label':'要檢查的問題',placeholder:'輸入自己的問題',autocomplete:'off'});
  const status=h('strong',{role:'status'}),prompt=h('div',{class:'boundary-prompt'}),copy=h('button',{type:'button'},'複製提問');
  const notice=h('small',{role:'status'});
  let flags=[];
  function draw(){
    notice.textContent='';
    const title=question.value.trim();
    const first=[3,0,1,4,5,2].find(i=>flags[i]===2)??[3,0,1,4,5,2].find(i=>flags[i]===1);
    status.textContent=first==null?'可以先作答，再核對結果':'優先檢查 · '+checks[first][0];
    const steps=['先檢查我的前提，區分已知資料與猜測。'];
    for(const i of [3,0,1,4,5,2]){
      if(flags[i]===2)steps.push(checks[i][1]);
      if(flags[i]===1)steps.push('請判斷是否「'+checks[i][0]+'」。若有，'+checks[i][1]);
    }
    steps.push('回答有證據支持的部分，指出我可能漏問的一題和下一步怎麼查。');
    prompt.textContent=(title||'〔請填入你的問題〕')+'\n\n'+steps.join('\n');
    copy.disabled=!title;
    groups.forEach((row,i)=>row.forEach((button,j)=>button.setAttribute('aria-pressed',String(flags[i]===j))));
  }
  const choices=h('div',{class:'boundary-choices'}),items=h('div',{});
  const groups=checks.map(([key],i)=>{
    const row=h('div',{class:'boundary-line',role:'group','aria-label':key},h('span',{},key));
    const buttons=['無','待查','有'].map((label,j)=>{
      const b=h('button',{type:'button'},label);
      b.onclick=()=>{flags[i]=j;draw();};row.append(b);return b;
    });
    items.append(row);return buttons;
  });
  function select(i){
    question.value=examples[i][1];flags=examples[i][2].slice();draw();
    if(i===3)question.focus?.();
  }
  examples.forEach(([name],i)=>{
    const b=h('button',{type:'button'},name);b.onclick=()=>select(i);choices.append(b);
  });
  question.oninput=()=>{flags=Array(6).fill(1);draw();};
  copy.onclick=async()=>{
    try{await navigator.clipboard.writeText(prompt.textContent);notice.textContent='已複製';}
    catch{
      const selection=window.getSelection?.();
      if(selection){selection.removeAllRanges();selection.selectAllChildren(prompt);}
      notice.textContent=selection?'已選取文字，請手動複製。':'請選取上方文字複製。';
    }
  };
  left.append(choices,question,items);
  right.append(status,prompt,copy,notice);body.append(left,right);select(0);
};

D['meaning-spread']=function(el){
  const body=shell(el,'同樣的熵，答案可以相反','假設報名於 16:00 截止。色條表示各時間被回答的次數，總和固定為十次。');
  const chart=h('div',{class:'spread-rows'}),out=h('div',{class:'boundary-result',role:'status'});
  const choices=h('div',{class:'boundary-choices'});
  const sets=[['全對',[10,0,0,0]],['全錯',[0,10,0,0]],['九次對',[9,1,0,0]],['九次錯',[1,9,0,0]],['四種答案',[3,3,2,2]]];
  function pick(i){
    const counts=sets[i][1];
    const entropy=counts.reduce((sum,k)=>k?sum-k/10*Math.log(k/10):sum,0);
    buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)));
    chart.textContent='';
    counts.forEach((k,j)=>{
      const bar=h('div',{class:'spread-fill'});bar.style.width=k*10+'%';
      chart.append(h('div',{class:'spread-row'},[h('span',{},(16+j)+':00'),h('div',{class:'spread-track'},bar),h('b',{},k+' 次')]));
    });
    out.textContent='';
    out.append(h('strong',{},'語意熵 '+entropy.toFixed(3)+' nat　答對 '+counts[0]+' / 10'),
      h('div',{},i<2?'比較「全對」與「全錯」。兩組都只出現一個意思。':i<4?'九比一的比例沒變。交換答案，正確次數就會改變。':'分歧增加了。判斷哪一組正確，仍要查公告。'));
  }
  const buttons=sets.map(([name],i)=>{
    const b=h('button',{type:'button'},name);b.onclick=()=>pick(i);choices.append(b);return b;
  });
  body.append(choices,chart,out);pick(1);
};

D['answer-gate']=function(el){
  const body=shell(el,'該讓系統回答幾題？','十筆模擬資料按分數由高到低排列。分數達到門檻便自動回答。錯答計五點，轉人工計一點。');
  const scores=[95,90,90,85,80,70,65,60,55,40],wrong=new Set([0,5,7,9]);
  const chart=h('div',{class:'gate-chart'}),out=h('div',{class:'boundary-result',role:'status'});
  function draw(t){
    let errors=0,n=0;chart.textContent='';
    scores.forEach((score,i)=>{
      const accepted=score>=t,bad=wrong.has(i);
      if(accepted){n++;if(bad)errors++;}
      chart.append(h('div',{class:'gate-item '+(accepted?bad?'miss':'hit':'review')},
        [h('b',{},String(score)),h('span',{},accepted?bad?'錯答':'答對':'人工')]));
    });
    out.textContent='';
    out.append(h('strong',{},'覆蓋率 '+pct(n/10)+'　已回答錯誤率 '+(n?pct(errors/n):'無法計算')),
      h('div',{},'自動回答 '+n+' 題，錯 '+errors+' 題。轉人工 '+(10-n)+' 題，總代價 '+(5*errors+10-n)+' 點。'));
  }
  const s=slider('回答門檻',0,100,5,80,String,draw);
  body.append(s.row,chart,out);draw(80);
};

// Chapter links open YouTube only when a reader follows one.
function dentVideo(){
  const video='https://www.youtube.com/watch?v=NJ-tnablU7U';
  const link=(label,t)=>h('a',{target:'_blank',rel:'noopener noreferrer',href:video+(t?'&t='+t+'s':'')},label);
  const clips=h('div',{class:'dent-chapters'});
  for(const [time,label,t] of [['01:36','往上問一層',96],['03:01','專家怎麼做',181],['04:12','挑戰目標',252],['05:42','黑板兩題',342]]){
    clips.append(link(time+' '+label,t));
  }
  return h('nav',{class:'dent-guide','aria-label':'Dent 影片與選段'},[
    link('▶  Dent｜你對 Claude 真的太客氣了？　07:07 ↗',0),clips
  ]);
}

D['decision-desk']=function(el){
  const body=shell(el,'兩家店，半天時間。你會先去哪一家？','模擬資料。兩店的試驗成本相同，假設下月訂單與逾時情形維持不變。比例由你設定，並非實測成效。');
  el.prepend(dentVideo());
  const targets=h('div',{class:'boundary-choices',role:'group','aria-label':'選擇比較目標'});
  const graph=h('div',{class:'desk-graph'});
  const output=h('div',{class:'boundary-result',role:'status'});
  const s=slider('南店可避免的逾時比例',0,100,5,50,v=>v+'%',v=>{reduction=v;draw();});
  let mode=2,reduction=50;
  const buttons=['逾時件數','逾時率','預計避免件數'].map((name,i)=>{
    const btn=h('button',{type:'button'},name);
    btn.onclick=()=>{mode=i;draw();};targets.append(btn);return btn;
  });
  function draw(){
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));
    s.row.hidden=mode!==2;
    const rows=[['北店',1000,40,30],['南店',200,16,reduction]];
    const values=rows.map(([,orders,late,p])=>[late,100*late/orders,late*p/100][mode]);
    graph.textContent='';
    const max=Math.max(...values);
    rows.forEach(([name,orders,late,p],i)=>{
      const fill=h('div',{class:'desk-fill'});fill.style.width=100*values[i]/max+'%';
      const formula=[late+' 筆逾時，共 '+orders+' 筆訂單',late+' ÷ '+orders,late+' × '+p+'%'][mode];
      graph.append(h('div',{class:'desk-item'},[
        h('b',{},name),h('span',{},formula),h('strong',{},values[i]+(mode===1?'%':' 筆')),
        h('div',{class:'desk-track','aria-hidden':'true'},fill)
      ]));
    });
    const leader=values[0]===values[1]?'兩店打平':values[0]>values[1]?'北店':'南店';
    const msg=['若要找逾時總件數最多的店，先看北店。訂單量也比較大，還不能說它每筆更容易逾時。',
      '若要找逾時比例較高的店，先看南店。這還沒有算進方案能改善多少。',
      '北店預計避免 12 筆。南店要避免原有 16 筆中的 75% 才能打平。'+(reduction<75?'試著把比例調到 80%。':reduction===75?'兩店預期效益相同，再比較執行難度。':'南店的預期效益已超過北店。實際選擇前，先查這個比例有沒有試驗資料支持。')][mode];
    output.textContent='';
    output.append(h('strong',{},leader==='兩店打平'?leader+'，需另訂取捨條件':'依目前目標優先看'+leader),h('div',{},msg));
  }
  body.append(targets,graph,s.row,output,h('a',{class:'dent-next',href:'#lab-ext-harness/crash-check'},'下一個案例 · 怎麼驗收 AI 的修正？ →'));
  draw();
};

D['crash-check']=function(el){
  const body=shell(el,'哪一份修正報告足以進入下一輪試用？','自編練習。舊版在相同測試環境可重現失敗。試用前需同時保留正常書籤、成績與可用的回報管道。練習不計入章末成績。');
  const choices=h('div',{class:'crash-choices'}),feedback=h('div',{class:'boundary-result',role:'status'},'選一份報告，查看下一步應該怎麼做。');
  const cases=[
    ['甲','新版沒有當機報告，但工作階段和測試事件也都沒收到。','先查回報管道。','分母與已知事件都消失了。先核對收集流程，不能把沒有資料寫成零當機。'],
    ['乙','新版通過問題案例，正常書籤及成績保留，測試事件也能收到。','可以進入小規模試用。','驗收涵蓋重現、正常功能與回報管道。仍應限定試用範圍、持續監測並保留回復舊版的方法。'],
    ['丙','所有人改從第一課開始，沒有再當機，測試事件回報正常。','退回修正。','重設全部書籤讓故障消失，卻破壞原有功能。應只處理失效位置，再測合法的進度是否保留。']
  ];
  const buttons=cases.map(([label,report,headline,detail],i)=>{
    const btn=h('button',{type:'button','aria-pressed':'false'},[h('b',{},label),h('span',{},report)]);
    btn.onclick=()=>{
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      feedback.textContent='';
      feedback.append(h('strong',{},headline),h('div',{},detail));
    };
    choices.append(btn);return btn;
  });
  body.append(choices,feedback,h('a',{class:'dent-next',href:'#lab-ms-lesson-05/decision-desk'},'← 回到第 26 課影片與月報實驗'));
};

// These small counterexamples use deterministic numbers, never downloaded weights.
const jepaPath=[
  ['ext-vision','jepa-probe','影像'],
  ['ext-multimodal','jepa-language','語言'],
  ['ai-physical1','jepa-plan','規劃']
];
function jepaLab(el,index,title,brief){
  const body=shell(el,['I-JEPA','VL-JEPA','V-JEPA 2-AC'][index]+'｜'+title,'自編數值示範，沒有執行研究模型。可重試，不計入章末成績。');
  el.classList.add('jepa');
  const start=h('button',{type:'button',class:'jp-start'},'↑ 讀本節原理');
  start.onclick=()=>el.closest('section')?.scrollIntoView({block:'start'});
  const nav=h('nav',{'aria-label':'JEPA 三個實驗',class:'jp-nav'});
  jepaPath.forEach(([id,key,name],i)=>{
    nav.append(h('a',{href:'#lab-'+id+'/'+key,...(i===index?{'aria-current':'step'}:{})},(i+1)+' '+name));
  });
  el.prepend(h('div',{class:'jp-top'},[nav,start]));
  body.append(h('div',{class:'jp-brief'},brief));
  const robotLinks=[['ext-vision/robot-cal','相機校正'],['ai-physical1/robot-loop','指令與搬運'],['ai-physical1/robot-loop','機械手臂搬運']];
  const [route,label]=robotLinks[index];
  el.append(h('a',{class:'dent-next',href:'#lab-'+route},'機器人實驗 · '+label+' →'));
  return body;
}
function jepaCheck(body,prompt,answers){
  const choices=h('div',{class:'crash-choices',role:'group','aria-label':prompt});
  const result=h('div',{class:'jp-feedback',role:'status'});
  const buttons=answers.map(([answer,why],i)=>{
    const button=h('button',{type:'button','aria-pressed':'false'},[h('b',{},'甲乙丙'[i]),h('span',{},answer)]);
    button.onclick=()=>{
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      result.textContent=why;
    };
    choices.append(button);return button;
  });
  body.append(h('div',{class:'jp-prompt'},prompt),choices,result);
}
D['jepa-probe']=function(el){
  const body=jepaLab(el,0,'誤差最低的模型，看得見刮痕嗎？','四張照片的真實標籤依序是完好、完好、有痕、有痕。切換編碼方式，看看特徵值 ≥ 0.5 就判為有痕的規則能答對幾張。');
  const modes=[
    ['刮痕',[0,0,1,1],[0.1,0.1,0.9,0.9],'預測有微小偏差，特徵仍能分開兩類。'],
    ['光線',[0,1,0,1],[0,1,0,1],'特徵隨光線變化，沒有坍縮，卻把兩張照片分錯。'],
    ['固定值',[0,0,0,0],[0,0,0,0],'所有照片都變成 0。預測完全吻合，卻無法靠這個特徵分辨刮痕。']
  ];
  const choices=h('div',{class:'boundary-choices',role:'group','aria-label':'編碼方式'});
  const grid=h('div',{class:'jp-grid'}),out=h('div',{class:'boundary-result',role:'status'});
  const buttons=modes.map(([name],i)=>{
    const b=h('button',{type:'button'},name);
    b.onclick=()=>draw(i);choices.append(b);return b;
  });
  function draw(i){
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    const [,z,pred,detail]=modes[i];
    let errors=0,hits=0;
    grid.textContent='';
    z.forEach((v,k)=>{
      const correct=(v>=0.5)===(k>=2);
      hits+=Number(correct);errors+=(v-pred[k])**2;
      grid.append(h('div',{class:'jp-tile'},[
        h('div',{class:'jp-photo'+(k%2?' bright':'')+(k>=2?' mark':''),'aria-hidden':'true'}),
        h('b',{},(k%2?'亮':'暗')+' · '+(k>=2?'有痕':'完好')),
        h('span',{},'特徵 '+v),h('span',{},'預測 '+pred[k]),
        h('strong',{class:correct?'':'miss'},correct?'✓ 判對':'× 判錯')
      ]));
    });
    out.textContent='';
    out.append(h('strong',{},'平均平方誤差 '+(errors/4).toFixed(2)+'　判對 '+hits+' / 4'),h('div',{},detail));
  }
  body.append(choices,grid,out);
  draw(0);
  jepaCheck(body,'哪個結果足以排除「全部輸出同一個值」？',[
    ['平均平方誤差為零','再想想。固定值模式也能做到零誤差。'],
    ['同一批照片有不同特徵值','正確。這排除了完全坍縮。再切到光線模式，看看為什麼仍要做下游測試。']
  ]);
};
D['jepa-language']=function(el){
  const body=jepaLab(el,1,'少解碼 95%，總耗時少多少？','每分鐘做 60 次視覺處理，每次 8 毫秒。固定策略解碼 60 次，選擇性策略只解碼 3 次。兩者都按序執行，忽略額外開銷。');
  const out=h('div',{class:'boundary-result',role:'status'});
  const bars=h('div',{class:'jp-bars'});
  function draw(cost){
    bars.textContent='';
    const visual=60*8,base=visual+60*cost,selective=visual+3*cost;
    for(const [label,total] of [['每秒解碼',base],['選擇性解碼',selective]]){
      const v=h('div',{}),d=h('div',{});
      v.style.width=visual/base*100+'%';d.style.width=(total-visual)/base*100+'%';
      bars.append(h('div',{class:'jp-label'},[label,h('b',{},total+' 毫秒')]),
        h('div',{class:'jp-track','aria-hidden':'true'},[v,d]));
    }
    out.textContent='';
    out.append(h('strong',{},'總耗時減少 '+(100*(base-selective)/base).toFixed(1)+'%'),
      h('div',{},'兩者都要花 480 毫秒處理影像。文字解碼由 '+60*cost+' 降到 '+3*cost+' 毫秒。'));
  }
  const s=slider('每次文字解碼',0,40,1,12,v=>v+' 毫秒',draw);
  body.append(s.row,h('div',{class:'jp-key'},[h('span',{},'視覺處理'),h('span',{},'文字解碼')]),bars,out);
  draw(12);
  jepaCheck(body,'成本下降後，還需驗證哪一項才能調高門檻？',[
    ['短暫事件的漏報率和延遲','正確。調高門檻可能使關鍵事件沒有觸發解碼。請用帶時間戳的事件逐一核對。'],
    ['輸出的句子是否變短','句長能影響成本，但無法證明系統有捕捉短暫事件。']
  ]);
};
D['jepa-plan']=function(el){
  const body=jepaLab(el,2,'夾爪到了，杯子也到了嗎？','目標是把杯子移到位置 1。甲的夾爪到 1，杯子留在 0。乙的夾爪與杯子都到 0.8。兩者都是模型推算的終點。');
  const tracks=h('div',{class:'jp-bars'});
  const out=h('div',{class:'boundary-result',role:'status'});
  const candidates=[['甲',1,0],['乙',0.8,0.8]];
  function draw(weight){
    tracks.textContent='';
    const scores=candidates.map(([label,hand,cup])=>{
      const score=Math.abs(1-hand)+weight*Math.abs(1-cup);
      const lane=h('div',{class:'jp-lane','aria-hidden':'true'});
      for(const [value,sym] of [[hand,'爪'],[cup,'杯']]){
        const point=h('span',{},sym);
        point.style.left=value*100+'%';lane.append(point);
      }
      tracks.append(h('div',{class:'jp-label'},[label+'　爪 '+hand+' · 杯 '+cup,h('b',{},'代價 '+score.toFixed(2))]),lane);
      return score;
    });
    const delta=scores[0]-scores[1];
    const [pick,why]=Math.abs(delta)<1e-8?['兩案打平','兩案代價都為 0.25。若必須移動杯子，可另設杯子位置的合格門檻。']:
      delta<0?['選甲','位置評分偏向夾爪，甲雖然勝出，杯子卻完全沒動。']:
      ['選乙','乙的杯子更接近目標。還需實際觀測杯子有沒有跟上，才能決定下一步。'];
    out.textContent='';
    out.append(h('strong',{},pick+'　·　代價越小越好'),h('div',{},why));
  }
  const s=slider('杯子位置的權重',0,1,0.05,0,v=>v.toFixed(2),draw);
  body.append(h('div',{class:'jp-rule'},'代價 = 夾爪離目標的距離 + 權重 × 杯子離目標的距離'),s.row,tracks,out);
  draw(0);
  jepaCheck(body,'如果模型只輸出夾爪位置，還能靠調權重解決嗎？',[
    ['把杯子權重調到最大即可','沒有杯子的位置，就算不出杯子這一項的代價。滑桿示範假設兩個位置都已知。'],
    ['先取得杯子位置或抓握狀態','正確。分清楚資訊缺失和評分權重過小。可另做位置估測或加入抓握感測，並用真實任務驗證。']
  ]);
};

// Shared simulated bench. Hash links carry only bounded integer distances (mm).
const robotPages=[
  ['ext-vision','robot-cal','相機校正'],
  ['ai-physical1','robot-loop','手臂搬運'],
  ['decision-optimal-control','robot-mpc','兩步規劃']
];
const mm=n=>(n>0?'+':'')+n+' mm';
function robotLab(el,index,title){
  const body=shell(el,title,'平面教學模擬，未接實機或 AI 模型。數值為自編，練習不計分。');
  el.classList.add('robot-lab');
  const parts=(window.location?.hash||'').split('/');
  const read=(i,min,max,def)=>{
    const v=Number(parts[i]);
    return parts[1]===robotPages[index][1]&&Number.isInteger(v)&&v%2===0&&v>=min&&v<=max?v:def;
  };
  const state={d:read(2,-40,60,40),b:read(3,-20,20,0)};
  const nav=h('nav',{class:'rb-nav','aria-label':'機器人實驗'});
  const tabs=robotPages.map(([,key,label],i)=>{
    const tab=h('a',i===index?{'aria-current':'step'}:{},label);
    nav.append(tab);return tab;
  });
  const lesson=h('button',{type:'button',class:'rb-intro'},'讀原理 ↑');
  lesson.onclick=()=>el.closest('section')?.scrollIntoView({block:'start'});
  nav.append(lesson);el.prepend(nav);
  function sync(){
    tabs.forEach((a,i)=>{
      const [id,key]=robotPages[i];
      a.setAttribute('href','#lab-'+id+'/'+key+'/'+state.d+'/'+state.b);
    });
  }
  sync();
  const out=h('div',{class:'boundary-result',role:'status','aria-atomic':'true'});
  const say=(title,desc)=>{out.textContent='';out.append(h('strong',{},title),h('div',{},desc));};
  return {body,state,sync,out,say};
}
D['robot-cal']=function(el){
  const {body,state,sync,out,say}=robotLab(el,0,'相機看對了，手臂怎麼還會偏？');
  const plot=h('div',{class:'rb-scale'});
  const bias=slider('座標零點偏差',-20,20,2,state.b,mm,v=>{state.b=v;draw();});
  function draw(){
    const b=state.b;
    sync();plot.textContent='';
    for(const [label,x] of [['真實杯心',100],['換算位置',100+b]]){
      const pin=h('span',{});pin.style.left=((x-60)/80*100)+'%';
      plot.append(h('div',{class:'rb-label'},[label,h('b',{},x+' mm')]),h('div',{class:'rb-ruler'},pin));
    }
    plot.append(h('div',{class:'rb-label'},['60',h('span',{},'100'),h('span',{},'140 mm')]));
    say('200 px × 0.5 mm/px '+(b<0?'−':'+')+' '+Math.abs(b)+' mm = '+(100+b)+' mm',
      (Math.abs(b)<=8?'在本例的 ±8 mm 容許範圍內。':'已超出本例的 ±8 mm 容許範圍。')+'選「手臂搬運」會帶入這個偏差，看看重新觀測能否補救。');
  }
  body.append(h('div',{},'杯心在 200 px，比例為每像素 0.5 mm。試著把偏差調到 +12 mm。'),bias.row,plot,out);
  draw();
};
function robotScene(){
  const svg=sv('svg',{viewBox:'0 -32 400 248',class:'rb-stage',role:'img','aria-label':'俯視模型，橘色杯子、藍色夾爪與右側綠色托盤。'});
  function add(parent,tag,attrs){
    const node=sv(tag,attrs);parent.append(node);return node;
  }
  const grid=add(add(svg,'defs',{}),'pattern',{id:'rbGrid',width:20,height:20,patternUnits:'userSpaceOnUse'});
  add(grid,'path',{d:'M20 0H0V20',fill:'none',stroke:'#294969','stroke-width':1});
  for(const fill of ['#0c223d','url(#rbGrid)'])add(svg,'rect',{x:0,y:-32,width:400,height:248,fill});
  const label=(x,y,s,color='#b1cef3')=>{
    add(svg,'text',{x,y,fill:color,'font-size':15,'text-anchor':'middle'}).textContent=s;
  };
  add(svg,'rect',{x:282,y:122,width:76,height:66,rx:10,stroke:'#56daba','stroke-width':2,fill:'#123f4b'});
  add(svg,'path',{d:'M310 160H330 M320 150V170',stroke:'#56daba','stroke-width':2});
  label(320,206,'托盤 320','#8bf6d7');
  add(svg,'path',{d:'M40 160H265',stroke:'#6896c4','stroke-dasharray':'4 5',fill:'none'});
  add(svg,'circle',{cx:100,cy:160,r:18,stroke:'#95b8e8','stroke-dasharray':'3 3',fill:'none'});
  label(100,206,'原位 100');
  label(47,-7,'俯視 · mm');
  const cup=add(svg,'g',{});
  for(const [r,fill] of [[13,'#ffb84d'],[9,'#fff0ce'],[7,'#b95017']])add(cup,'circle',{r,fill});
  const links=['#061728','#8caed6','#e3efff','#499afa'].map((stroke,i)=>add(svg,'path',{fill:'none',stroke,'stroke-width':[22,18,13,3][i],'stroke-linejoin':'round','stroke-linecap':'round'}));
  const joints=[0,1,2].map(i=>{
    const g=add(svg,'g',{});
    for(const [r,fill] of [[i===0?21:14,'#688bba'],[i===0?17:11,'#162e50'],[6,'#87d6ff']])add(g,'circle',{r,fill});
    return g;
  });
  const grip=add(svg,'path',{fill:'none',stroke:'#64d4ff','stroke-width':5,'stroke-linecap':'round','stroke-linejoin':'round'});
  function render(x,c,gap){
    // Wrist is 35 mm above the jaw line in this top view. Use one elbow branch.
    const dx=x-200,dy=125,r=Math.hypot(dx,dy);
    if(r<10||r>280)throw Error('超過模擬手臂可達範圍');
    const a=(145*145-135*135+r*r)/(2*r),h=Math.sqrt(Math.max(0,145*145-a*a));
    const ex=200+(dx*a+dy*h)/r,ey=(dy*a-dx*h)/r;
    const coords=[[200,0],[ex,ey],[x,dy]];
    links.forEach(p=>p.setAttribute('d','M'+coords.map(pt=>pt.join(' ')).join(' L')));
    joints.forEach((j,i)=>j.setAttribute('transform','translate('+coords[i].join(' ')+')'));
    const center=gap===30?0:(c-x)*(30-gap)/14;
    grip.setAttribute('transform','translate('+x+' 160)');
    grip.setAttribute('d','M0 -34V-21 M'+(center-gap)+' 8V-21H'+(center+gap)+'V8');
    cup.setAttribute('transform','translate('+c+' 160)');
  }
  return {svg,render};
}
D['robot-loop']=function(el){
  const {body,state,sync,out,say}=robotLab(el,1,'把橘色杯子送到綠色托盤');
  const scene=robotScene(),choices=h('div',{class:'boundary-choices',role:'group','aria-label':'抓取策略'});
  const meters=['杯心','夾爪','杯到托盤'].map(name=>h('div',{},[h('span',{},name),h('b',{},'')]));
  const btn=(title,fn)=>{const b=h('button',{type:'button'},title);b.onclick=fn;return b;};
  let mode=0,phase=0,playing=false,frame=0,elapsed=0,poses=[];
  const modes=['照原計畫','重新觀測','影像過期'].map((name,i)=>{
    const b=btn(name,()=>{mode=i;reset();});choices.append(b);return b;
  });
  const delta=slider('杯子途中位移',-40,60,2,state.d,mm,v=>{state.d=v;reset();});
  const bias=slider('相機校正偏差',-20,20,2,state.b,mm,v=>{state.b=v;reset();});
  function build(){
    const {b,d}=state,first=100+b,real=100+d,target=mode===1?real+b:first;
    const err=target-real,hit=Math.abs(err)<=8;
    const path=[
      [200,100,30,'觀測','相機第一次回報 '+first+' mm。手臂從 200 mm 出發。'],
      [first,real,30,'接近','手臂到了原定位置。杯子已移至 '+real+' mm。']
    ];
    if(mode===2){
      path.push([first,real,30,'暫停抓取','新影像未到。這個策略要求新觀測才允許閉合，請切換策略重試。']);
      return path;
    }
    path.push([target,real,30,mode===1?'修正':'沿用',
      (mode===1?'新影像回報 '+target+' mm，已重新定位。':'仍採用第一張影像的位置。')+'抓取偏差 '+Math.abs(err)+' mm。']);
    if(!hit){
      path.push([target,real,30,'夾取失敗','偏差超過 8 mm，模擬抓握確認失敗，杯子留在原處。'+(mode===0?'試試重新觀測。':'檢查相機零點偏差。')]);
      return path;
    }
    path.push([target,real,16,'已夾取','偏差在 8 mm 以內。模擬夾爪已抓住杯子，接著水平搬運。'],
      [320,320-err,16,'移至托盤','手臂到位。杯子還在夾爪上，任務尚未驗收。'],
      [320,320-err,30,'放開','杯子已放開，等待夾爪退回後再確認。'],
      [200,320-err,30,'搬運成功','夾爪退回，杯子留在 '+(320-err)+' mm，距托盤中心 '+Math.abs(err)+' mm。']);
    return path;
  }
  function paint(x,c,gap){
    scene.render(x,c,gap);
    [c,x,Math.abs(c-320)].forEach((n,i)=>meters[i].lastChild.textContent=Math.round(n)+' mm');
  }
  function settle(){
    elapsed=0;
    const [x,c,gap,label,desc]=poses[phase];
    paint(x,c,gap);
    const last=phase===poses.length-1;
    if(last)playing=false;
    say('步驟 '+(phase+1)+' · '+label,desc);
    next.disabled=last;
    prev.disabled=!phase;
    play.textContent=playing?'暫停':last?'重播':phase?'繼續播放':'播放';
  }
  function stop(){
    playing=false;
    if(frame)window.cancelAnimationFrame(frame);
    frame=0;
  }
  function reset(){
    stop();phase=0;sync();poses=build();
    modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));
    settle();
  }
  function run(){
    const src=poses[phase],dst=poses[phase+1];
    const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let start;
    function tick(t){
      if(!playing||!el.isConnected){stop();return;}
      start??=t-elapsed;
      elapsed=t-start;
      const f=Math.max(0,Math.min(1,(elapsed-650)/850));
      const s=f*f*(3-2*f);
      if(!reduced&&f>0)paint(...src.slice(0,3).map((v,i)=>v+(dst[i]-v)*s));
      if(f<1)frame=window.requestAnimationFrame(tick);
      else{frame=0;phase++;settle();if(playing)run();}
    }
    frame=window.requestAnimationFrame(tick);
  }
  const play=btn('播放',()=>{
    if(playing){stop();play.textContent='繼續播放';return;}
    if(phase===poses.length-1){phase=0;settle();}
    playing=true;play.textContent='暫停';run();
  });
  const next=btn('下一步',()=>{stop();phase=Math.min(phase+1,poses.length-1);settle();});
  const prev=btn('上一步',()=>{stop();phase=Math.max(0,phase-1);settle();});
  body.append(choices,scene.svg,h('div',{class:'rb-meters'},meters),
    h('div',{class:'rb-buttons'},[play,prev,next,btn('重設',reset)]),out,delta.row,bias.row,
    h('div',{class:'rb-caption'},'切換策略或移動滑桿，會從第一步開始。重設保留本組條件。'));
  reset();
  jepaCheck(body,'杯子和校正偏差都向右 12 mm，哪一種會夾到？',[
    ['照原計畫','正確。原本就多估了 12 mm，杯子恰好移到那裡。這次成功掩蓋了校正錯誤。'],
    ['重新觀測','第二次會把 112 mm 誤讀成 124 mm，仍偏了 12 mm，超過 8 mm 的容許值。']
  ]);
  body.append(h('a',{class:'dent-next',href:'#lab-ai-physical1/jepa-plan'},'接著比較 JEPA 的兩個候選動作 →'));
};
function robotPlans(e,lambda){
  const rows=[];
  for(const a of [0,-20,20])for(const b of [0,-20,20]){
    const x=e-a,y=x-b;
    rows.push({a,b,loss:x*x+y*y+lambda*(a*a+b*b)});
  }
  return rows.sort((u,v)=>u.loss-v.loss);
}
D['robot-mpc']=function(el){
  const {body,state,sync,out,say}=robotLab(el,2,'規劃兩步，先做一步');
  let lambda=0.5,drift=-20;
  const e=slider('初始位移',-40,60,2,state.d,mm,n=>{state.d=n;draw();});
  const w=slider('移動代價 λ',0,3,0.25,lambda,n=>n.toFixed(2),n=>{lambda=n;draw();});
  const moved=slider('第一步後杯子再移動',-40,40,2,drift,mm,n=>{drift=n;draw();});
  const board=h('div',{class:'rb-board'}),matrix=h('div',{class:'rb-matrix'});
  function draw(){
    sync();
    const plans=robotPlans(state.d,lambda),opt=plans[0],after=state.d-opt.a+drift;
    const now=robotPlans(after,lambda)[0];
    const planned=Math.abs(after-opt.b),fresh=Math.abs(after-now.a);
    matrix.textContent='';
    for(const x of ['步一 ↓','−20','0','+20'])matrix.append(h('b',{},x));
    for(const a of [-20,0,20]){
      matrix.append(h('b',{},a>0?'+'+a:String(a)));
      for(const b of [-20,0,20]){
        const p=plans.find(r=>r.a===a&&r.b===b);
        matrix.append(h('span',{class:p===opt?'chosen':''},String(p.loss)));
      }
    }
    board.textContent='';
    for(const [title,move,error] of [['沿用第二步',opt.b,planned],['重算後的第一步',now.a,fresh]]){
      board.append(h('div',{},[h('span',{},title),h('b',{},mm(move)),h('span',{},'剩餘誤差 '+error+' mm')]));
    }
    const effect=fresh===planned?'兩者當下的誤差相同。':fresh<planned?'重算後更接近杯心。':'重算後此刻的誤差較大。移動代價也會影響決策。';
    say('原計畫 '+mm(opt.a)+' → '+mm(opt.b)+'，代價 '+opt.loss,
      '第一步後量得誤差 '+mm(after)+'。'+effect+(fresh<=8?'重算後落在 8 mm 以內。':'重算後仍超過 8 mm。'));
  }
  body.append(h('div',{},'沿用搬運實驗的杯子位移，本題假設相機已校正。右移為正，每步可選 −20、0、+20 mm。'),
    e.row,w.row,h('div',{class:'rb-caption'},'第一步看左欄，第二步看上列。藍格為選中的最低代價。'),
    matrix,moved.row,board,out,
    h('div',{class:'rb-caption'},'代價相同時，每步依 0、−20、+20 的順序先取第一組。回到搬運實驗會還原先前的校正偏差。'));
  draw();
  jepaCheck(body,'誤差恰為 10 mm，杯子靜止。只靠原有三種動作能對準到 8 mm 內嗎？',[
    ['多規劃幾步就可以','每一步位移都是 20 mm 的整數倍，反覆重算仍無法落入容許範圍。'],
    ['需要更細的動作','正確。每次移動 20 mm 時，離目標最近只能到 ±10 mm。加入 10 mm 的選項即可解這一例。']
  ]);
};

window.DEMOS=D;
window.initDemos=function(root){
  root.querySelectorAll('[data-demo]').forEach(el=>{const f=D[el.getAttribute('data-demo')];if(f){try{f(el);}catch(e){el.textContent='';}}});
};
})();
