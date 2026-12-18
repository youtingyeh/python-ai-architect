(()=>{'use strict';
if(!Array.isArray(window.STUDY)||!window.STUDY.length){window.__studyFail?.('study-index.js');return;}
const lessons=window.STUDY,KEY='python-ai-reading-v1',$=s=>document.querySelector(s),esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state={last:lessons[0].id,lessons:{}},current,trackFilter='all';
// ---------- 課文按需載入：頁面只先載入 study-index.js，打開某課才下載那課的全文 ----------
const LAZY=window.STUDY_LAZY||{},BODY={};let pending=null,searchLoad=null,searchFailed=false;
function bodyReady(l){return !l||!l.lazy||!!l._full;}
function loadScript(src){return new Promise((ok,fail)=>{const s=document.createElement('script');s.src=src;s.async=true;s.onload=()=>ok();s.onerror=()=>{s.remove();fail(Error('無法載入 '+src));};document.head.append(s);});}
window.__studyBody=(id,b)=>{const l=lessons.find(x=>x.id===id);if(l&&!l._full){Object.assign(l,b);l._full=true;}};
function loadBody(l){
  if(bodyReady(l))return Promise.resolve(l);
  return BODY[l.id]||(BODY[l.id]=loadScript((LAZY.base||'lessons/')+l.id+'.js?v='+l.lazy).then(()=>{if(!l._full)throw Error('課文檔內容不完整');return l;}).catch(err=>{delete BODY[l.id];throw err;}));
}
function prefetch(l){if(l&&!bodyReady(l))loadBody(l).catch(()=>{});}
let waitSeq=0;
function waitBody(l,again,kind){
  current=l;const seq=++waitSeq;
  $('#lesson').innerHTML=`<div class="lesson-header"><div class="meta-row"><span class="track-badge ${kind==='quiz'?'quiz':esc(l.track)}">${kind==='quiz'?'自我測驗區':esc(trackOf(l).name)}</span><span class="meta">第 ${lessonLabel(l)} 課</span></div>
    <h2>${esc(l.title)}</h2><p class="lesson-loading" role="status">課文載入中…</p></div>`;
  hidePop();list();
  pending=loadBody(l).then(()=>{if(seq===waitSeq&&current===l)again();},err=>{
    if(seq!==waitSeq||current!==l)return;
    const p=$('#lesson .lesson-loading');if(!p)return;
    p.innerHTML=`${esc(err.message)}，請確認網路連線後再試。 <button type="button" class="ghost" id="retry-body">重新載入</button>`;
    $('#retry-body').onclick=()=>again();
  });
  return pending;
}
function loadSearch(){
  if(window.STUDY_SEARCH||!LAZY.search)return Promise.resolve();
  return searchLoad||(searchLoad=loadScript(LAZY.search).catch(err=>{searchLoad=null;throw err;}));
}

const SYMBOLS={
  '\\alpha':'α','\\beta':'β','\\theta':'θ','\\tau':'τ','\\eta':'η',
  '\\lambda':'λ','\\sigma':'σ','\\mu':'μ','\\delta':'δ','\\Delta':'Δ',
  '\\epsilon':'ε','\\nabla':'∇','\\partial':'∂','\\infty':'∞','\\emptyset':'∅',
  '\\cap':'∩','\\in':'∈','\\sim':'∼','\\approx':'≈','\\neq':'≠',
  '\\ge':'≥','\\le':'≤','\\ll':'≪','\\pm':'±','\\times':'×',
  '\\cdot':'·','\\cdots':'⋯','\\dots':'…','\\to':'→','\\rightarrow':'→',
  '\\leftarrow':'←','\\mid':'∣','\\circ':'°','\\quad':' ',
  '\\sum':'∑','\\prod':'∏','\\log':'log','\\exp':'exp','\\max':'max',
  '\\min':'min','\\arg':'arg','\\div':'÷','\\top':'⊤','\\ln':'ln','\\tanh':'tanh','\\cos':'cos','\\ldots':'…','\\ell':'ℓ','\\lceil':'⌈','\\rceil':'⌉','\\lfloor':'⌊','\\rfloor':'⌋','\\pi':'π','\\odot':'⊙'
};
function replaceBraced(s,cmd,fn){
  const tok=cmd+'{';let idx=s.indexOf(tok);
  while(idx!==-1){
    let d=1,i=idx+tok.length;
    while(i<s.length&&d>0){if(s[i]==='{')d++;else if(s[i]==='}')d--;i++;}
    if(d!==0)break;
    const inner=s.slice(idx+tok.length,i-1);
    s=s.slice(0,idx)+fn(inner)+s.slice(i);
    idx=s.indexOf(tok);
  }
  return s;
}
function replaceFrac(s){
  const tok='\\frac{';let idx=s.indexOf(tok);
  while(idx!==-1){
    let d=1,i=idx+tok.length;
    while(i<s.length&&d>0){if(s[i]==='{')d++;else if(s[i]==='}')d--;i++;}
    if(d!==0)break;
    const num=s.slice(idx+tok.length,i-1);
    while(i<s.length&&s[i]===' ')i++;
    if(s[i]!=='{')break;
    i++;const denStart=i;d=1;
    while(i<s.length&&d>0){if(s[i]==='{')d++;else if(s[i]==='}')d--;i++;}
    if(d!==0)break;
    const den=s.slice(denStart,i-1);
    s=s.slice(0,idx)+`<span class="mfrac"><span class="mnum">${renderMath(num)}</span><span class="mden">${renderMath(den)}</span></span>`+s.slice(i);
    idx=s.indexOf(tok);
  }
  return s;
}
function renderMath(tex){
  let s=tex.trim();
  s=s.replace(/\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g,(_,body)=>{
    const rows=body.split(/\\\\/).map(r=>r.trim()).filter(Boolean).map(r=>{
      const parts=r.split(/&amp;|&/).map(p=>renderMath(p.trim()));
      return `<span class="mcase-row">${parts.join('<span class="mcase-sep">，</span>')}</span>`;
    }).join('');
    return `<span class="mcases"><span class="mcases-brace">{</span><span class="mcases-body">${rows}</span></span>`;
  });
  s=s.replace(/\^\s*\{?\\circ\}?/g,'°');
  s=s.replace(/\\(?:left|right|bigl|bigr)\b/g,'');
  s=s.replace(/\{,\}/g,',').replace(/\{\.\}/g,'.').replace(/\\[,;! ]/g,' ');
  s=s.replace(/\\\|/g,'‖').replace(/\\%/g,'%').replace(/\\\{/g,'{').replace(/\\\}/g,'}');
  s=replaceBraced(s,'\\text',inner=>`<span class="mtext">${inner}</span>`);
  s=replaceBraced(s,'\\mathbf',inner=>`<b>${renderMath(inner)}</b>`);
  s=replaceBraced(s,'\\mathbb',inner=>inner==='R'?'ℝ':`<b>${inner}</b>`);
  s=replaceBraced(s,'\\mathcal',inner=>({O:'𝒪',N:'𝒩',I:'ℐ',L:'ℒ'}[inner]||`<i>${inner}</i>`));
  s=replaceBraced(s,'\\hat',inner=>`${renderMath(inner)}&#770;`);
  s=replaceBraced(s,'\\sqrt',inner=>`<span class="msqrt">&radic;<span class="mrad">${renderMath(inner)}</span></span>`);
  s=replaceBraced(s,'\\bar',inner=>`<span class="moverline">${renderMath(inner)}</span>`);
  s=replaceFrac(s);
  s=s.replace(/\\top\b/g,'⊤');
  s=s.replace(/\\hat\s*([a-zA-Z0-9])/g,'$1&#770;');
  s=replaceBraced(s,'_',inner=>`<sub>${renderMath(inner)}</sub>`);
  s=replaceBraced(s,'^',inner=>`<sup>${renderMath(inner)}</sup>`);
  s=s.replace(/_([a-zA-Z0-9+\-])/g,'<sub>$1</sub>');
  s=s.replace(/\^([a-zA-Z0-9⊤+\-′']+)/g,'<sup>$1</sup>');
  s=s.replace(/\\[a-zA-Z]+/g,cmd=>SYMBOLS[cmd]||`<span class="math-error" title="未支援的公式命令">${cmd}</span>`);
  return s;
}
function fmt(raw){
  const escaped=esc(raw),blocks=[],codes=[];
  let s=escaped.replace(/```[^\n]*\n([\s\S]*?)```/g,(_,body)=>{
    const id=blocks.length;
    blocks.push(`<pre class="prose-code"><code>${body.replace(/\n$/,'')}</code></pre>`);
    return `\u0000B${id}\u0000`;
  });
  s=s.replace(/`([^`\n]+)`/g,(_,c)=>{const id=codes.length;codes.push(`<code class="inline-code">${c}</code>`);return `\u0000C${id}\u0000`;});
  s=s.replace(/(?:^|\n)((?:&gt;[ \t]?[^\n]*(?:\n|$))+)/g,(m,grp)=>{
    const inner=grp.trimEnd().split('\n').map(line=>line.replace(/^&gt;[ \t]?/,'')).join('\n');
    return (m.startsWith('\n')?'\n':'')+`<blockquote class="prose-quote">${inner}</blockquote>`+(grp.endsWith('\n')?'\n':'');
  });
  s=s.replace(/\$\$([\s\S]*?)\$\$/g,(_,t)=>`<div class="math-block" role="math">${renderMath(t)}</div>`);
  s=s.replace(/\$([^$\n]+)\$/g,(_,t)=>`<span class="math-inline" role="math">${renderMath(t)}</span>`);
  s=s.replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>');
  s=s.replace(/\[\[demo:([a-z0-9-]+)\]\]/g,(m,k)=>`<div class="demo" id="demo-${k}" data-demo="${k}"></div>`);
  s=s.replace(/\[\[fig:([a-z0-9-]+)\]\]/g,(m,k)=>{const f=(window.FIGS||{})[k];return f?`<figure class="fig" role="img" aria-label="${esc(f.alt)}">${f.svg}<figcaption>${esc(f.cap)}</figcaption></figure>`:'';});
  s=s.replace(/\u0000C(\d+)\u0000/g,(_,id)=>codes[Number(id)]);
  s=s.replace(/\u0000B(\d+)\u0000/g,(_,id)=>blocks[Number(id)]);
  return s;
}

const tracks=Array.from(document.querySelectorAll('.subjects a'),a=>({
  id:a.dataset.open,name:a.querySelector('strong').textContent,card:a,
  rows:lessons.filter(l=>l.track===a.dataset.open)
}));
const catalog=tracks.flatMap(t=>t.rows);
let baseNumber=0;
const numbers=new Map(lessons.map(l=>[l,l.supplement||String(++baseNumber)]));
const lessonLabel=l=>numbers.get(l);
const trackOf=l=>tracks.find(t=>t.id===l.track);
function neighbors(l){
  const {rows}=trackOf(l),pos=rows.indexOf(l);
  return {prev:rows[pos-1],next:rows[pos+1],pos};
}
function progressText(t){return `${t.rows.filter(passed).length} / ${t.rows.length} 課`;}
// AI 能力分階（ai-levels.js）：課程 id → 細階與課程銜接；資料未載入時整個功能自動隱藏。
const AIL=window.AI_LEVELS&&Array.isArray(window.AI_LEVELS.levels)?window.AI_LEVELS:null;
const levelSubs=AIL?AIL.levels.flatMap(v=>v.subs.map(s=>({...s,level:v}))):[];
const levelOf=new Map();
for(const s of levelSubs){
  for(const id of s.core)levelOf.set(id,{key:s.id,lv:s.level.id,name:s.level.name,title:s.title,role:'核心'});
  for(const id of s.support||[])levelOf.set(id,{key:s.id,lv:s.level.id,name:s.level.name,title:s.title,role:'補強'});
}
const lessonLevel=l=>l.track==='ai'?levelOf.get(l.id):undefined;
const levelAlso=id=>levelSubs.filter(s=>(s.related||[]).includes(id)).map(s=>s.id);
const levelTag=v=>v.key;
function lessonRef(l,text){
  const t=l.title.split(/[：:｜]/)[0];
  return `<a href="#${l.id}" title="${esc(l.title)}">${text||'第 '+lessonLabel(l)+' 課〈'+esc(t.length>24?t.slice(0,23)+'…':t)+'〉'}</a>`;
}
function bridgeHtml(l,self){
  const b=AIL?.bridges?.[l.id];
  if(!b)return '';
  const prev=b.prev&&lessons.find(x=>x.id===b.prev);
  const firstL1=levelSubs.find(s=>s.level.id==='L1');
  const l1=firstL1&&lessons.find(x=>x.id===firstL1.core[0]);
  return esc(b.text).replace(/\{prev\}/g,self?'本課':prev?lessonRef(prev):'上一課').replace(/\{L1\}/g,l1?'L1 的'+lessonRef(l1):'L1');
}
function configurePager(l,prefix=''){
  const {prev,next}=neighbors(l);
  for(const [id,dest] of [['prev',prev],['next',next]]){
    const b=$('#'+id);
    b.disabled=!dest;
    if(dest)b.onclick=()=>{location.hash=prefix+dest.id;};
  }
}
function message(x){$('#status').textContent=x;}
function clean(raw){
  if(raw?.version!==1||!raw.lessons||typeof raw.lessons!=='object'||Array.isArray(raw.lessons))throw Error('格式不符');
  const out={last:lessons.some(l=>l.id===raw.last)?raw.last:lessons[0].id,lessons:{}};
  for(const l of lessons){
    const r=raw.lessons[l.id];
    if(!r)continue;
    // Only honor reviewed wording corrections: each {from,to} pair, chained back from the current version.
    const ok=new Set([l.quizVersion]),migrations=[].concat(l.quizCompatibility||[]);
    for(let grew=true;grew;){grew=false;for(const m of migrations)if(ok.has(m?.to)&&!ok.has(m.from)){ok.add(m.from);grew=true;}}
    const compatible=ok.has(r.quizVersion);
    const validMark=Number.isInteger(r.bookmark)&&r.bookmark>=0&&r.bookmark<l.sections.length;
    const n=l.sections.length,read=Array.isArray(r.read)?[...new Set(r.read.filter(i=>Number.isInteger(i)&&i>=0&&i<n))].sort((a,b)=>a-b):[];
    out.lessons[l.id]={
      quizVersion:l.quizVersion,marked:validMark&&(r.marked===true||r.bookmark>0),
      bookmark:validMark?r.bookmark:0,
      pos:validMark&&typeof r.pos==='number'&&r.pos>=0&&r.pos<=1?r.pos:0,
      read,seen:Number.isFinite(r.seen)&&r.seen>0?r.seen:0,secs:Number.isFinite(r.secs)&&r.secs>0?Math.round(r.secs):0,
      answers:l.quiz.map((q,i)=>compatible&&Number.isInteger(r.answers?.[i])&&r.answers[i]>=0&&r.answers[i]<q.options.length?r.answers[i]:null),
      graded:compatible&&r.graded===true
    };
  }
  return out;
}
try{const s=localStorage.getItem(KEY);if(s){const raw=JSON.parse(s);if(Object.values(raw.lessons||{}).some(r=>!r.quizVersion)){try{localStorage.setItem(KEY+'-before-20261127-fix',s);}catch{}message('題目已修訂；舊成績已另存備份，修訂題目需重新驗收。');}state=clean(raw);}}catch{message('進度無法讀取，可匯入備份。');}
function save(){try{localStorage.setItem(KEY,JSON.stringify({version:1,...state}));}catch{message('無法儲存，離開前請匯出。');}}
function record(l){
  const r=state.lessons[l.id];
  if(!r||!Array.isArray(r.answers)||r.answers.length!==l.quiz.length){
    state.lessons[l.id]={bookmark:0,pos:0,read:[],seen:0,secs:0,...(r&&{marked:r.marked,bookmark:r.bookmark||0,pos:r.pos||0,read:r.read||[],seen:r.seen||0,secs:r.secs||0}),answers:l.quiz.map(()=>null),graded:false,quizVersion:l.quizVersion};
  }
  return state.lessons[l.id];
}
function passed(l){const r=state.lessons[l.id];return !!r?.graded&&l.quiz.every((q,i)=>r.answers[i]===q.answer);}
// ---------- 自動閱讀紀錄：捲動時自動記住讀到哪一節的哪個位置，也自動判斷哪些小節已讀過 ----------
// 閱讀線在畫面高度 30% 處；閱讀線停在同一節超過 2 秒、或離開本課時，就記下位置（課首不算）。
// 一節要「看到結尾」而且在畫面中停留夠久（約每秒 20 字，最少 10 秒、最多 90 秒）才算讀過。
const LINE=0.3;let reading=null,saveTimer=null,dirty=false;
function readCount(l){return state.lessons[l.id]?.read?.length||0;}
function readState(l){const n=readCount(l),N=l.sections.length;return n>=N&&N?'done':n||state.lessons[l.id]?.marked?'reading':'';}
function readPercent(l){return l.sections.length?Math.round(100*readCount(l)/l.sections.length):0;}
function resumeTarget(l){
  const r=state.lessons[l.id];if(!r)return null;
  if(r.marked&&(r.bookmark>0||r.pos>0.03))return {k:r.bookmark,f:r.pos||0};
  const read=new Set(r.read||[]),k=l.sections.findIndex((_,i)=>!read.has(i));
  return read.size&&k>0?{k,f:0}:null;
}
function viewH(){return window.innerHeight||document.documentElement?.clientHeight||800;}
function scrollToPos(t){
  const el=t&&document.getElementById('sec-'+t.k);if(!el)return;
  el.scrollIntoView?.({block:'start'});
  const b=el.getBoundingClientRect?.();
  if(b&&t.f>0)window.scrollBy?.(0,b.top+t.f*b.height-viewH()*LINE);
}
function queueSave(now){
  dirty=true;
  if(now||typeof setTimeout!=='function'){if(saveTimer&&typeof clearTimeout==='function')clearTimeout(saveTimer);saveTimer=null;dirty=false;save();return;}
  if(!saveTimer)saveTimer=setTimeout(()=>{saveTimer=null;if(dirty){dirty=false;save();}},1000);
}
function startReading(l){
  reading={l,dwell:[],end:[],at:Date.now(),cand:null};
  try{navigator.storage?.persist?.().catch?.(()=>{});}catch{}
}
function trackReading(flush){
  if(!reading||!document.getElementById('sec-0')){if(flush&&dirty)queueSave(true);return;}
  const l=reading.l,r=record(l);if(!Array.isArray(r.read))r.read=[];
  const secs=l.sections.map((_,i)=>document.getElementById('sec-'+i));
  const rects=secs.map(x=>x?.getBoundingClientRect?.()||{top:0,bottom:0,height:0});
  if(!rects.some(b=>b.height>0)){if(flush&&dirty)queueSave(true);return;}  // 沒有版面（隱藏或非瀏覽器環境）就不記
  const H=viewH(),line=H*LINE,now=Date.now(),hidden=document.visibilityState==='hidden';
  const dt=hidden?0:Math.min(15000,Math.max(0,now-reading.at));reading.at=now;
  let k=-1;rects.forEach((b,i)=>{if(b.top<=line)k=i;});
  rects.forEach((b,i)=>{
    if(b.bottom>H*0.15&&b.top<H*0.85)reading.dwell[i]=(reading.dwell[i]||0)+dt;
    if(b.bottom>=0&&b.bottom<=H)reading.end[i]=true;
    const [h,p]=l.sections[i]||['',''],need=1000*Math.min(90,Math.max(10,(h.length+p.length)/20));
    if(reading.end[i]&&reading.dwell[i]>=need&&!r.read.includes(i)){
      r.read=[...r.read,i].sort((a,b)=>a-b);dirty=true;
      document.querySelector(`[data-sec="${i}"]`)?.closest('li')?.classList.add('sec-read');
      const c=$('#read-count');if(c)c.textContent=`已讀 ${r.read.length} / ${l.sections.length} 節`;
    }
  });
  if(k>=0&&dt){r.secs=(r.secs||0)+dt/1000;dirty=true;}
  const f=k<0?0:Math.max(0,Math.min(1,(line-rects[k].top)/Math.max(1,rects[k].height)));
  if(k<0)reading.cand=null;
  else if(!reading.cand||reading.cand.k!==k)reading.cand={k,f,since:now};
  else reading.cand.f=f;
  const c=reading.cand;
  if(c&&(flush||now-c.since>=2000)&&(r.bookmark!==c.k||Math.abs((r.pos||0)-c.f)>0.02||state.last!==l.id||!r.marked)){
    r.bookmark=c.k;r.pos=Math.round(c.f*1000)/1000;r.marked=true;r.seen=now;
    if(state.last!==l.id){state.last=l.id;updateOverview(lessons.filter(passed).length);}
    dirty=true;
  }
  if(dirty)queueSave(flush);
}
let rafQueued=false;
window.addEventListener('scroll',()=>{
  if(!reading||rafQueued)return;
  if(window.requestAnimationFrame){rafQueued=true;window.requestAnimationFrame(()=>{rafQueued=false;trackReading(false);});}
  else trackReading(false);
},{passive:true});
if(typeof setInterval==='function')setInterval(()=>trackReading(false),5000);
window.addEventListener('pagehide',()=>trackReading(true));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')trackReading(true);else if(reading)reading.at=Date.now();});
function lessonCharCount(l){
  if(l.m)return l.m.t+l.m.e+l.m.w+l.m.s+l.m.q;
  const sec=l.sections.reduce((n,[h,p])=>n+String(h).length+String(p).length,0);
  const ex=(l.example||'').length+(l.walkthrough||[]).reduce((n,t)=>n+String(t).length,0)+(l.solution||'').length;
  const qz=l.quiz.reduce((n,q)=>n+String(q.prompt).length+q.options.join('').length+String(q.explanation).length,0);
  return sec+ex+qz;
}

// ---------- 白話入門篇 / 名詞點按解釋 ----------
const GLOSS=new Map(window.GLOSSARY||[]);
const GTERMS=[...GLOSS.keys()].sort((a,b)=>b.length-a.length);
function termKey(t){return t.replace(/（.*?）|\(.*?\)/g,'').trim();}
// 正文裡的「第 N 課」自動變成連到那一課的連結；程式碼、既有連結與外部課程的編號（例如「Beginners》第 11 課」）不處理。
const byLabel=new Map(lessons.map(l=>[lessonLabel(l),l]));
const LESSON_REF=/第(\s?)([1-9]\d*A?)((?:\s?(?:、|，|,|～|~|到第|到|至|-|與|和|及)\s?[1-9]\d*A?)*)(\s?)課/g;
function linkLessons(html){
  const parts=String(html).split(/(<[^>]+>)/),stack=[];
  const link=(n,text)=>{const l=byLabel.get(n.toUpperCase());return l?`<a class="lesson-ref" href="#${l.id}" title="${esc(l.title)}">${text}</a>`:text;};
  for(let i=0;i<parts.length;i++){
    const p=parts[i];
    if(p.startsWith('<')){
      if(p.startsWith('</')){stack.pop();continue;}
      if(/^<(br|img|hr|input)\b/.test(p)||p.endsWith('/>'))continue;
      const parentSkip=stack.length?stack[stack.length-1]:false;
      stack.push(parentSkip||/^<(pre|code|a|svg|button|script|style|textarea|label|legend|h[1-6])\b/.test(p)||/class="(math|m|prose-code)/.test(p));
      continue;
    }
    if((stack.length&&stack[stack.length-1])||!p.includes('第'))continue;
    parts[i]=p.replace(LESSON_REF,(m,sp1,first,rest,sp2,at,str)=>{
      if(/》|課程的?\s?$|原課程|集\s?$/.test(str.slice(Math.max(0,at-6),at)))return m;
      const nums=[first,...[...rest.matchAll(/[1-9]\d*A?/g)].map(x=>x[0])];
      if(!nums.every(n=>byLabel.has(n.toUpperCase())))return m;
      if(nums.length===1)return link(first,m);
      return '第'+sp1+link(first,first)+rest.replace(/[1-9]\d*A?/g,n=>link(n,n))+sp2+'課';
    });
  }
  return parts.join('');
}
function termify(html,used){
  if(!GTERMS.length)return html;
  const parts=html.split(/(<[^>]+>)/),stack=[];
  for(let i=0;i<parts.length;i++){
    const p=parts[i];
    if(p.startsWith('<')){
      if(p.startsWith('</')){stack.pop();continue;}
      if(/^<(br|img|hr|input)\b/.test(p)||p.endsWith('/>'))continue;
      const parentSkip=stack.length?stack[stack.length-1]:false;
      stack.push(parentSkip||/^<(pre|code|strong|a|sub|sup|svg|button|script|style|textarea)\b/.test(p)||/class="(math|term|m|prose-code)/.test(p));
      continue;
    }
    const skip=stack.length?stack[stack.length-1]:false;
    if(skip||!p.trim())continue;
    let seg=p;
    for(const t of GTERMS){
      const k=termKey(t);if(!k||used.has(k))continue;
      const at=seg.indexOf(k);if(at<0)continue;
      const before=seg[at-1]||'',after=seg[at+k.length]||'';
      if(/[A-Za-z]/.test(k[0])&&/[A-Za-z]/.test(before))continue;
      if(/[A-Za-z]/.test(k[k.length-1])&&/[A-Za-z]/.test(after))continue;
      used.add(k);
      seg=seg.slice(0,at)+`\u0001${GTERMS.indexOf(t)}\u0001`+seg.slice(at+k.length);
    }
    parts[i]=seg.replace(/\u0001(\d+)\u0001/g,(_,n)=>{const t=GTERMS[+n];return `<span class="term" role="button" tabindex="0" data-term="${esc(t)}">${esc(termKey(t))}</span>`;});
  }
  return parts.join('');
}
function readingStats(l){
  if(l.m){const {t,w,q,c}=l.m;return {deep:t+w,quiz:q,codeLines:c,min:Math.round(t/300),optionalMin:Math.round(w/300+c/12)+(Number.isFinite(l.practiceMinutes)?l.practiceMinutes:0),text:t};}
  const deep=l.sections.reduce((n,[h,p])=>n+String(h).length+String(p).length,0)+(l.walkthrough||[]).join('').length;
  const quiz=l.quiz.reduce((n,q)=>n+String(q.prompt).length+q.options.join('').length+String(q.explanation).length,0);
  const codeLines=((l.example||'')+'\n'+(l.solution||'')).split('\n').filter(x=>x.trim()).length;
  // 初學者閱讀速度：白話文約每分鐘 350 字、技術文約每分鐘 250 字、程式碼約每分鐘 12 行
  const min=Math.round(l.sections.reduce((n,[h,p])=>n+h.length+p.length,0)/300);
  const optionalMin=Math.round((l.walkthrough||[]).join('').length/300+codeLines/12)+(Number.isFinite(l.practiceMinutes)?l.practiceMinutes:0);
  return {deep,quiz,codeLines,min,optionalMin,text:l.sections.reduce((n,[h,p])=>n+h.length+p.length,0)};
}
let pop;
function hidePop(){if(pop)pop.hidden=true;}
function showPop(el){
  if(!pop){pop=document.createElement('div');pop.className='term-pop';pop.setAttribute('role','dialog');document.body.append(pop);}
  const t=el.dataset.term,d=GLOSS.get(t);if(!d)return;
  pop.innerHTML=`<b>${esc(t)}</b><p>${fmt(d)}</p><button type="button" class="pop-close">知道了</button>`;
  pop.hidden=false;
  const r=el.getBoundingClientRect?.();
  if(r){const w=Math.min(360,(window.innerWidth||800)-24);pop.style.width=w+'px';pop.style.left=Math.max(12,Math.min(r.left+(window.scrollX||0),(window.scrollX||0)+(window.innerWidth||800)-w-12))+'px';pop.style.top=(r.bottom+(window.scrollY||0)+8)+'px';}
  pop.querySelector('.pop-close').onclick=hidePop;
}
document.addEventListener('click',e=>{const el=e.target.closest?.('.term');if(el){showPop(el);e.stopPropagation();}else if(pop&&!pop.contains(e.target))hidePop();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hidePop();const el=e.target.closest?.('.term');if(el&&(e.key==='Enter'||e.key===' ')){e.preventDefault();showPop(el);}});
const lessonNumber=/^(?:第 *)?0*(\d+a?) *(?:課)?$/i;
// ---------- 目錄分組：AI 依 L0～L7，其他板塊依單元；小節可收合，搜尋時自動展開 ----------
const openGroups=new Set();let autoOpened='',closedCurrent=false;
function catalogGroups(rows){
  const runs=[];
  for(const l of rows){const r=runs[runs.length-1];if(r&&r.stage===l.stage)r.rows.push(l);else runs.push({stage:l.stage,rows:[l]});}
  if(runs.length>12){  // 單元很零碎的板塊改成每 10 課一組
    const out=[];
    for(let i=0;i<rows.length;i+=10){const part=rows.slice(i,i+10);out.push({key:part[0].track+':'+part[0].id,name:`第 ${lessonLabel(part[0])}～${lessonLabel(part[part.length-1])} 課`,note:[...new Set(part.map(l=>l.stage.replace(/^進階｜/,'')))].slice(0,3).join('、'),rows:part});}
    return out;
  }
  const seen=new Map();
  return runs.map(r=>{const n=(seen.get(r.stage)||0)+1;seen.set(r.stage,n);return {key:r.rows[0].track+':'+r.stage+':'+n,name:r.stage+(n>1?'（續）':''),rows:r.rows};});
}
function groupMeta(g){
  const a=lessonLabel(g.rows[0]),b=lessonLabel(g.rows[g.rows.length-1]);
  const done=g.rows.filter(l=>readState(l)==='done').length,ok=g.rows.filter(passed).length;
  return `${a===b?'第 '+a+' 課':'第 '+a+'～'+b+' 課'} · ${g.rows.length} 課${done?' · 讀完 '+done:''}${ok?' · 通過 '+ok:''}`;
}
function list(){
  const term=$('#search').value.trim().toLowerCase(),phase=$('#stage').value;
  const match=term.match(lessonNumber);
  const filtered=catalog.filter(l=>{
    if(trackFilter!=='all'&&l.track!==trackFilter)return false;
    if(phase&&l.stage!==phase)return false;
    if($('#todo').checked&&passed(l))return false;
    if(!term)return true;
    if(match)return lessonLabel(l)===match[1].toUpperCase();
    const prose=bodyReady(l)?l.sections.map(s=>s.join(' ')).join(' '):window.STUDY_SEARCH?.[l.id]??l.sections.map(s=>s.join(' ')).join(' ');
    const lvb=lessonLevel(l),blob=(l.title+' '+l.stage+' '+(l.source||'')+' '+(lvb?levelTag(lvb)+' '+lvb.name+' ':'')+prose+' '+l.refs.map(r=>r[0]).join(' ')).toLowerCase();
    return blob.includes(term);
  });
  let html='';
  const showGroups=trackFilter==='all',searching=!!(term||phase||$('#todo').checked);
  const keep=new Set(filtered);
  if(current&&current.id!==autoOpened){autoOpened=current.id;closedCurrent=false;}
  const item=l=>{
    const idx=lessonLabel(l);
    const meta=l.stage+(l.source?' · '+l.source:''),lv=lessonLevel(l);
    return `<a href="#${l.id}" class="${current?.id===l.id?'active':''}" ${current?.id===l.id?'aria-current="page"':''} title="${idx}. ${esc(l.title)}（${lv?'能力分階 '+esc(levelTag(lv))+' · ':''}${esc(meta)}）">
      <span class="unit-title">${passed(l)?'✓ ':''}${idx}. ${esc(l.title)}</span>${readState(l)==='done'?'<span class="unit-read done">已讀完</span>':readState(l)?`<span class="unit-read" style="--read:${readPercent(l)}%">讀 ${readPercent(l)}%</span>`:''}
      <small class="unit-meta">${lv?`<b class="lv-tag lv-${lv.lv}">${esc(levelTag(lv))}</b>`:''}${esc(l.source||l.stage)}</small>
    </a>`;
  };
  for(const t of tracks){
    if(!t.rows.some(l=>keep.has(l)))continue;
    if(showGroups)html+=`<div class="unit-group-header">${esc(t.name)}</div>`;
    if(t.id==='ai'&&!searching&&AIL)html+=`<button type="button" class="unit-intro" data-goto="ai-levels">先看 L0～L7 怎麼區分 →</button>${AIL.engineering?'<button type="button" class="unit-intro" data-goto="ai-levels/map">AI 工程技能地圖 · 20 項實作 →</button>':''}`;
    for(const g of catalogGroups(t.rows)){
      const rows=g.rows.filter(l=>keep.has(l));
      if(!rows.length)continue;
      const here=g.rows.includes(current),open=searching||openGroups.has(g.key)||(here&&!closedCurrent);
      html+=`<details class="unit-sub${here?' has-current':''}" data-group="${esc(g.key)}" data-rendered="${open?1:0}"${open?' open':''}><summary><span class="unit-sub-name">${esc(g.name)}</span><small>${esc(groupMeta(g))}${g.note?' · '+esc(g.note):''}${searching&&rows.length<g.rows.length?' · 符合 '+rows.length:''}</small></summary>${rows.map(item).join('')}</details>`;
    }
  }
  const waiting=term&&!match&&!window.STUDY_SEARCH&&LAZY.search&&catalog.some(l=>!bodyReady(l));
  if(waiting)loadSearch().then(list,()=>{searchFailed=true;list();});
  const note=waiting?(searchFailed?'<p class="empty-msg">全文搜尋暫時無法載入，目前只比對標題、小節名稱與出處。</p>':'<p class="empty-msg">正在載入全文搜尋…</p>'):'';
  const unitsEl=$('#units');
  unitsEl.innerHTML=note+(html||(note?'':'<p class="empty-msg">沒有符合的主題。</p>'));
  unitsEl.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>{location.hash=b.dataset.goto;});
  unitsEl.querySelectorAll('details[data-group]').forEach(d=>d.addEventListener('toggle',()=>{
    // 瀏覽器在插入已展開的 <details> 時也會發出 toggle；只有狀態真的被讀者改變才記下來
    const now=d.hasAttribute('open')?'1':'0';if(searching||now===d.dataset.rendered)return;d.dataset.rendered=now;const here=d.classList.contains('has-current');if(d.hasAttribute('open')){openGroups.add(d.dataset.group);if(here)closedCurrent=false;}else{openGroups.delete(d.dataset.group);if(here)closedCurrent=true;}}));
  const activeUnit=unitsEl.querySelector('a.active');
  if(activeUnit&&unitsEl.clientHeight){
    const top=activeUnit.getBoundingClientRect().top-unitsEl.getBoundingClientRect().top+unitsEl.scrollTop;
    if(top<unitsEl.scrollTop||top+activeUnit.offsetHeight>unitsEl.scrollTop+unitsEl.clientHeight){
      unitsEl.scrollTop=Math.max(0,top-Math.round((unitsEl.clientHeight-activeUnit.offsetHeight)/2));
    }
  }
  const filterBtn=$('#filter-toggle');
  if(filterBtn){
    const activeCount=(phase?1:0)+($('#todo').checked?1:0);
    filterBtn.classList.toggle('has-filter',activeCount>0);
    filterBtn.querySelector('span').textContent=activeCount?`篩選 (${activeCount})`:'篩選';
  }
  $('#matches').textContent='共 '+filtered.length+' 課';
  const n=lessons.filter(passed).length;
  $('#count').textContent=n+' / '+lessons.length+' 課通過';
  $('#progress').max=lessons.length;
  $('#track-counts').textContent=tracks.map(t=>t.name+' '+progressText(t)).join(' · ');
  for(const t of tracks){
    const total=t.rows.length,done=t.rows.filter(passed).length;
    t.card.querySelector('small').textContent=total?`共 ${total} 課 · 已通過 ${done}`:'教材未載入（請重新整理）';
    t.card.querySelector('.rail i').style.width=(total?100*done/total:0)+'%';
    for(const a of document.querySelectorAll('[data-open="'+t.id+'"]')){
      a.classList.toggle('selected',trackFilter===t.id);
    }
  }
  $('#progress').value=n;
  updateOverview(n);
}
// The case reader reuses the six lesson sections. Its practice questions are
// independent of the graded quizzes, saved reading position and progress export.
const caseLessons=lessons.filter(l=>l.caseQuiz&&Number.isInteger(l.caseIndex));
function showCase(l){
  current=l;
  const i=caseLessons.indexOf(l),[title,body]=l.sections[l.caseIndex],q=l.caseQuiz;
  const next=caseLessons[i+1],prev=caseLessons[i-1];
  $('#lesson').innerHTML=`
    <div class="meta-row"><span class="track-badge ai">Agent 實作案例 · ${i+1} / ${caseLessons.length}</span>
      <span class="meta">本段約 ${Math.max(1,Math.round(body.length/300))} 分鐘 · 教學情境與數據均為假設</span></div>
    <h2>${esc(title)}</h2>
    <nav class="case-nav ref-links" aria-label="錯題導讀案例">
      ${caseLessons.map((c,k)=>`<a href="#case-${c.id}" ${c===l?'aria-current="step"':''}>${k+1}. ${esc(c.caseQuiz.label)}</a>`).join('')}
    </nav>
    <div class="lesson-prose">${termify(linkLessons(fmt(body)),new Set())}</div>
    <section class="quiz" id="case-practice">
      <h3>換個情境試試看</h3>
      <p class="muted">選一項就能看解析，可重選。這題不計入原課成績。</p>
      <fieldset><legend>${fmt(q.prompt)}</legend>
        ${q.options.map((o,k)=>`<label><input type="radio" name="case-answer" value="${k}"> <span>${fmt(o)}</span></label>`).join('')}
        <div id="case-result" role="status" aria-live="polite"></div>
      </fieldset>
    </section>
    <nav class="controls" aria-label="案例換頁">
      ${prev?`<a href="#case-${prev.id}">← ${esc(prev.caseQuiz.label)}</a>`:''}
      <a href="#${l.id}">閱讀第 ${lessonLabel(l)} 課全文</a>
      ${next?`<a class="button-link" href="#case-${next.id}">下一段：${esc(next.caseQuiz.label)} →</a>`:'<a href="#quiz">回到自我測驗區</a>'}
    </nav>
    <details class="resources"><summary>本段參考資料（選讀）</summary>
      <div class="ref-links">${l.refs.map(([n,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)} ↗</a>`).join('')}</div>
    </details>`;
  $('#case-practice').addEventListener('change',e=>{
    if(e.target.name!=='case-answer')return;
    const ok=Number(e.target.value)===q.answer,output=$('#case-result');
    output.className='feedback'+(ok?'':' wrong');
    output.innerHTML=`<b>${ok?'✓ 答對':'再想一下'} · 正確答案：${fmt(q.options[q.answer])}</b><p>${linkLessons(fmt(q.explanation))}</p>`;
  });
  hidePop();list();
}
const quantumLabs={
  basis:{
    title:'改變相位，哪一組量測會改變？',
    prompt:'先切換「+」與「−」，再比較「+i」與「−i」。三列各代表拿同樣製備的新樣本，在不同基底量測。',
    presets:[['|0⟩',0,0],['|+⟩',50,0],['|−⟩',50,180],['|+i⟩',50,90],['|−i⟩',50,270],['|1⟩',100,0]],
    columns:['基底','第一種結果','第二種結果'],
    rows:[['Z','0','1'],['X','+','−'],['Y','+i','−i']],
    formula:'輸入態 √(1−p) |0⟩ + exp(iφ) √p |1⟩。令 t = √(p(1−p))，三列第一項機率依序為 1−p、½ + t cos φ、½ + t sin φ。每列的另一項機率是 1 減去第一項。Y 的 +i 方向是 (|0⟩ + i|1⟩)/√2，−i 方向則把 i 換成 −i。',
    next:'cloning',link:'下一個實驗：比較 CNOT 與兩份副本'
  },
  cloning:{
    title:'兩個結果相同，就代表複製成功嗎？',
    prompt:'左欄把輸入態和空白 |0⟩ 送進 CNOT，右欄則依同一配方獨立製備兩份。比較 01 和 10 出現的機率。',
    presets:[['|0⟩',0],['|+⟩',50],['(3/5, 4/5)',64],['|1⟩',100]],
    columns:['結果','CNOT 輸出','兩份獨立副本'],
    rows:[['00'],['01'],['10'],['11']],
    formula:'用 Z 基底讀取兩個位元。CNOT 將輸入 α|0⟩ + β|1⟩ 與空白態變成 α|00⟩ + β|11⟩。兩份獨立副本則依機率相乘，依序得到 (1−p)²、(1−p)p、p(1−p)、p²。這裡選用非負實振幅；改變相對相位不會改變這張 Z 基底機率表。',
    next:'basis',link:'回上一個實驗：切換量測基底'
  }
};
function quantumLabHtml(kind){
  const lab=quantumLabs[kind],basis=kind==='basis';
  const other=lessons.find(l=>l.quantumLab===lab.next);
  const slider=(key,label,max,step,value)=>`<div class="ql-slider">
    <label for="ql-${key}">${label}</label><output for="ql-${key}" id="ql-${key}-value"></output>
    <input type="range" id="ql-${key}" min="0" max="${max}" step="${step}" value="${value}">
  </div>`;
  return `<section class="quantum-lab" id="quantum-lab" aria-labelledby="ql-title">
    <div class="ql-kicker">量子小實驗 · 理想機率</div>
    <h3 id="ql-title">${lab.title}</h3><p>${lab.prompt}</p>
    <div class="ql-presets" role="group" aria-label="選擇輸入態">${lab.presets.map(([name],i)=>`<button type="button" data-ql-preset="${i}">${name}</button>`).join('')}</div>
    <div class="ql-sliders">${slider('p','Z 基底量到 1 的機率 p',100,1,50)}
      ${basis?slider('phase','相對相位 φ',360,15,0):''}
    </div>
    <table aria-label="${basis?'同一輸入在三種基底的量測機率':'兩種輸出的聯合機率'}">
      <thead><tr>${lab.columns.map(s=>`<th scope="col">${s}</th>`).join('')}</tr></thead>
      <tbody>${lab.rows.map(([name,a,b])=>`<tr><th scope="row">${name}</th>${[a,b].map(label=>`<td>${label?`<span>${label}</span>`:''}<b></b><div aria-hidden="true"><i></i></div></td>`).join('')}</tr>`).join('')}</tbody>
    </table>
    <div class="ql-observe" role="status" aria-atomic="true"></div>
    <details><summary>機率怎麼算？</summary><p>${lab.formula}</p></details>
    ${other?`<a class="ql-link" href="#lab-${other.id}">${lab.link} →</a>`:''}
  </section>`;
}

function setupQuantumLab(kind){
  const pInput=$('#ql-p'),phaseInput=$('#ql-phase'),presets=quantumLabs[kind].presets;
  const buttons=document.querySelectorAll('[data-ql-preset]');
  const cells=document.querySelectorAll('#quantum-lab td');
  const pct=n=>Math.round(n*10000)/100+'%';
  function draw(){
    const p=Number(pInput.value)/100,q=1-p,degrees=phaseInput?Number(phaseInput.value):0;
    const phase=degrees*Math.PI/180,amplitude=Math.sqrt(p*q);
    const endpoint=p===0||p===1;
    $('#ql-p-value').textContent=pct(p);
    pInput.setAttribute('aria-valuetext',pct(p));
    buttons.forEach((b,i)=>{
      const [,value,angle=0]=presets[i];
      b.setAttribute('aria-pressed',String(value===Number(pInput.value)&&(endpoint||degrees%360===angle)));
    });
    let values,note;
    if(phaseInput){
      $('#ql-phase-value').textContent=degrees+'°';
      phaseInput.setAttribute('aria-valuetext',degrees+' 度');
      const x=.5+amplitude*Math.cos(phase),y=.5+amplitude*Math.sin(phase);
      values=[q,p,x,1-x,y,1-y];
      note=endpoint?'只有一個非零振幅，改變 φ 不影響機率。X、Y 基底中，每種結果的機率都是 50%。':
        `Z 基底量到 0 的機率是 ${pct(q)}。相位 ${degrees}° 時，X 的 + 為 ${pct(x)}，Y 的 +i 為 ${pct(y)}。${p===.5?'比較相差 180° 的兩個相位，看看 X、Y 各列的機率怎麼互換。':'把 p 調到 50%，干涉能改變機率的幅度最大。'}`;
    }else{
      values=[q,q*q,0,p*q,0,p*q,p,p*p];
      note=endpoint?'選到基底態，這兩欄完全一致。試著把 p 移到兩端之間，看看兩份副本會多出什麼結果。':
        `兩個位元各自量到 1 的機率都是 ${pct(p)}。但兩個讀值不同的機率，CNOT 是 0%，兩份獨立副本是 ${pct(2*p*q)}。若把 |0⟩ 和目前的態都完美複製，重疊量平方會從 ${pct(q)} 降到 ${pct(q*q)}，違反酉運算的守恆要求。`;
    }
    cells.forEach((cell,i)=>{
      const label=pct(values[i]);
      cell.querySelector('b').textContent=label;
      cell.querySelector('i').style.width=label;
    });
    $('.ql-observe').textContent=note;
  }
  buttons.forEach((button,i)=>button.onclick=()=>{
    const [,p,phase]=presets[i];
    pInput.value=String(p);
    if(phaseInput)phaseInput.value=String(phase);
    draw();
  });
  pInput.oninput=draw;
  if(phaseInput)phaseInput.oninput=draw;
  draw();
}

function lessonLabLinks(l){
  const labels={'question-check':'提問檢查表','meaning-spread':'語意熵','answer-gate':'回答門檻',
    'decision-desk':'影片與月報實驗','crash-check':'當機修正驗收練習','jepa-probe':'JEPA · 辨認表徵坍縮',
    'jepa-language':'VL-JEPA · 估算解碼成本','jepa-plan':'V-JEPA · 比較兩個抓取方案',
    'robot-loop':'機器人 · 手臂搬運','robot-cal':'機器人 · 相機校正','robot-mpc':'機器人 · 兩步規劃'};
  const keys=l.sections.flatMap(([,p])=>Array.from(p.matchAll(/\[\[demo:([a-z0-9-]+)\]\]/g),m=>m[1]));
  const links=keys.map(key=>`<a class="lab-link" data-jump="demo-${key}" href="#lab-${l.id}/${key}">${labels[key]||'跳到互動實驗'} ↓</a>`);
  if(l.id==='ext-multimodal')links.push('<a class="lab-link" href="#lab-ai-physical1/robot-loop">機器人 · 搬運任務 →</a>');
  return links.length>1?'<div class="boundary-links">'+links.join('')+'</div>':links.join('');
}
function show(id){
  pending=null;
  trackReading(true);reading=null;
  if(AIL?.engineering&&(id==='ai-levels/map'||id?.startsWith('ai-levels/map/')))return showEngineering(id.split('/')[2]);
  if(id==='ai-levels'||id?.startsWith('ai-levels/'))return showAiLevels();
  if(id?.startsWith('lab-'))id=id.slice(4).split('/')[0];
  const target=lessons.find(l=>l.id===id?.replace(/^(case|quiz)-/,''));
  if(target&&trackFilter!=='all'&&target.track!==trackFilter)setTrack(target.track,true);
  const part=caseLessons.find(l=>'case-'+l.id===id);
  if(part)return showCase(part);
  if(id==='quiz')return showQuizHub();
  if(id&&id.startsWith('quiz-')&&lessons.some(l=>l.id===id.slice(5)))return showQuiz(id.slice(5));
  const want=lessons.find(l=>l.id===id)||lessons[0];
  if(!bodyReady(want))return waitBody(want,()=>show(id));
  current=want;
  const l=current,r=record(l);
  save();
  const st=readingStats(l),used=new Set();
  const track=trackOf(l),{prev,next}=neighbors(l);
  const badgeClass='track-badge '+l.track,lv=lessonLevel(l),also=lv?levelAlso(l.id):[];
  const lvChip=lv?`<a class="lv-chip lv-${lv.lv}" href="#ai-levels/${lv.key}">能力分階 ${esc(lv.key+' '+lv.name)}｜${esc(lv.role)}</a>`:'';
  const lvNote=!lv?'':`<p class="lv-note">這課是 <a href="#ai-levels/${lv.key}">${lv.key}「${esc(lv.title)}」</a>的${lv.role==='核心'?'核心課':'補強課'}（${lv.lv} ${esc(lv.name)}）${also.length?'，也用於 '+also.map(k=>`<a href="#ai-levels/${k}">${k}</a>`).join('、'):''}。</p>`;
  const lvBridge=lv&&AIL?.bridges?.[l.id]?`<p class="lv-bridge"><b>${AIL.bridges[l.id].prev?'承接':'起點'}</b><span>${bridgeHtml(l)}</span></p>`:'';
  const nextBridge=lv&&next&&next.track==='ai'&&AIL?.bridges?.[next.id]?`<p class="lv-bridge next"><b>下一課</b><span>${lessonRef(next)}：${bridgeHtml(next,true)}</span></p>`:'';
  const toc=`<nav class="lesson-toc" aria-label="本章小節導覽">
    <strong>本課導覽 <small>${l.sections.length} 節</small></strong>
    ${lessonLabLinks(l)}
    <ol>
      ${l.sections.map(([h],k)=>`<li${(r.read||[]).includes(k)?' class="sec-read"':''}><a href="#" data-sec="${k}">${fmt(h)}</a></li>`).join('')}
      ${l.quantumLab?`<li><a href="#lab-${l.id}" data-jump="quantum-lab">互動實驗：${quantumLabs[l.quantumLab].title}</a></li>`:''}
      ${l.example?`<li><a href="#" data-jump="lesson-example">${l.proofSteps?'互動推演：逐步看證明':'程式碼／量化案例與逐步拆解'}</a></li>`:''}
      ${l.solution?'<li><a href="#" data-jump="lesson-solution">進階完整參考實作與驗證範本</a></li>':''}
    </ol>
  </nav>`;
  $('#lesson').innerHTML=`
    <div class="lesson-header">
      <div class="meta-row">
        <span class="${badgeClass}">${esc(track.name)}</span><span class="meta">第 ${lessonLabel(l)} 課　/　${esc(l.stage)}</span>${lvChip}
        <a class="take-quiz" href="#quiz-${l.id}">本課測驗 ↗</a>
      </div>
      <h2>${esc(l.title)}</h2>${lvNote}${lvBridge}
      <div class="reading-stats"><span><svg class="ico" aria-hidden="true"><use href="#i-clock"/></svg>正文約 ${st.min} 分鐘</span><span>實作約 ${st.optionalMin} 分鐘</span><span>${l.quiz.length} 道測驗</span><span id="read-count">已讀 ${(r.read||[]).length} / ${l.sections.length} 節</span></div>
      ${l.proofSteps?`<nav class="lean-nav" aria-label="Lean 章節導覽">${track.rows.filter(c=>c.proofSteps).map((c,k)=>`<a href="#${c.id}" ${c===l?'aria-current="page"':''}>${k+1} · ${esc(c.navName||['型別','邏輯','歸納','Mathlib'][k]||c.title)}</a>`).join('')}</nav>`:''}
      ${toc}
      <button id="reading-bookmark" type="button">${resumeTarget(l)?`從上次讀到的地方繼續：第 ${resumeTarget(l).k+1} 節〈${esc(l.sections[resumeTarget(l).k][0].replace(/[*`$]/g,''))}〉 →`:readState(l)==='done'?'本課已讀完，從頭複習 →':'開始閱讀 →'}</button>
    </div>
    ${GLOSS.size?'<p class="term-tip">文中有<span class="term-demo">虛線底線</span>的詞，點一下可以看白話解釋。</p>':''}
    ${l.sections.map(([h,p],k)=>`<section class="lesson-section" id="sec-${k}"><h3>${fmt(h)}</h3><div class="lesson-prose">${termify(linkLessons(fmt(p)),used)}</div></section>`).join('')}
    ${l.quantumLab?quantumLabHtml(l.quantumLab):''}
    ${engineeringLink(l.id)}
    ${l.id==='ms-lesson-04'?'<p class="time"><a href="#lab-ms-lesson-05/decision-desk">影片實作 · 店長只有半天，如何交代 AI 找出該先改善的事？ →</a></p>':''}
    ${['ms-lesson-04','ms-lesson-12','gai1','ai-sci3'].includes(l.id)?'<p class="time"><a href="#ai-boundaries">延伸閱讀 · 第 '+lessonLabel(lessons.find(x=>x.id==='ai-boundaries'))+' 課｜找出沒問到的問題，檢查 AI 回答的依據 →</a></p>':''}
    ${({"ai-boundaries":["decision-voi","decision-bayes","decision-ident","decision-blindspots","decision-search-coverage","decision-provenance","gap-adaptive-design","gap-human-factors","decision-capstone","decision-shift","decision-multiplicity","decision-rare-failures","decision-transport","gap-missing-data","gap-equivalence","gap-stpa"],"ai-sci3":["decision-ident","decision-causal","decision-doe","decision-blindspots","decision-search-coverage","decision-hierarchy","decision-model-credibility","decision-uncertainty-budget","gap-adaptive-design","decision-conditioning","decision-capstone"],"gda2":["decision-bayes","decision-causal","decision-doe"],"ext-harness":["decision-oracle","decision-metrics","gap-states","decision-production","decision-shift","decision-capstone","decision-rare-failures","decision-multiplicity"],"w18":["decision-oracle","decision-production"],"w32":["decision-threat"],"w25":["decision-threat"],"gpm1":["decision-flow","decision-options","decision-coordination"],"gpm2":["decision-flow","decision-metrics"],"decision-voi":["ai-boundaries","decision-bayes","decision-blindspots","gap-adaptive-design"],"decision-ident":["ai-sci3","decision-doe","decision-model-credibility","decision-quantum-receiver","gap-adaptive-design","decision-conditioning","decision-capstone"],"decision-causal":["gda2","decision-doe","decision-psych","decision-transport","gap-missing-data","gap-equivalence"],"decision-doe":["decision-ident","gda2","decision-hierarchy","decision-uncertainty-budget","decision-drift","gap-adaptive-design","decision-multiplicity","decision-transport","gap-equivalence","gap-missing-data"],"decision-oracle":["ext-harness","w18","decision-threat","decision-production","decision-model-credibility","gap-states","gap-human-factors","gap-stpa","gap-equivalence"],"decision-threat":["w32","w25","gap-stpa"],"decision-psych":["decision-causal","decision-learning","gap-equivalence","gap-missing-data"],"decision-learning":["decision-psych","gap-human-factors","gap-missing-data"],"decision-flow":["gpm1","gpm2"],"decision-metrics":["decision-oracle","decision-flow"],"decision-options":["decision-voi","decision-coordination"],"decision-coordination":["decision-options","decision-flow"],"decision-blindspots":["ai-boundaries","decision-voi","ai-sci3","decision-ident","decision-search-coverage","decision-provenance","gap-human-factors","gap-adaptive-design","decision-capstone"],"data1":["decision-provenance"],"w22":["decision-production"],"w13":["decision-production","gap-human-factors"],"obs1":["decision-production","decision-drift"],"phys1":["decision-model-credibility","decision-uncertainty-budget"],"lean12":["decision-model-credibility"],"q18":["decision-drift","decision-quantum-receiver","decision-uncertainty-budget","gap-adaptive-design","decision-conditioning"],"q9":["decision-quantum-receiver","decision-drift","gap-adaptive-design"],"decision-search-coverage":["decision-blindspots","ai-boundaries","decision-voi","decision-provenance","gap-adaptive-design","decision-capstone"],"decision-uncertainty-budget":["decision-ident","decision-hierarchy","decision-drift","decision-quantum-receiver","gap-adaptive-design","decision-conditioning"],"decision-hierarchy":["decision-doe","decision-causal","decision-psych","gap-adaptive-design","gap-missing-data","gap-equivalence"],"decision-model-credibility":["phys1","lean12","decision-ident","decision-uncertainty-budget","decision-conditioning"],"decision-provenance":["data1","decision-search-coverage","decision-production","decision-threat"],"decision-production":["w18","w22","obs1","decision-oracle","decision-provenance","gap-states","gap-human-factors","decision-shift","decision-capstone"],"decision-drift":["q18","decision-uncertainty-budget","decision-hierarchy"],"decision-quantum-receiver":["q9","q18","decision-ident","decision-uncertainty-budget"],"w17":["gap-states"],"w23":["gap-states","gap-human-factors"],"w26":["gap-states"],"w29":["gap-states"],"w33":["gap-states"],"ms-lesson-12":["gap-human-factors"],"gap-adaptive-design":["decision-voi","decision-ident","decision-doe","decision-hierarchy","decision-uncertainty-budget","q18"],"gap-states":["w17","w26","w29","ext-harness","decision-production","decision-oracle","decision-capstone","gap-stpa"],"gap-human-factors":["decision-learning","decision-production","decision-metrics","ms-lesson-12","w13"],"decision-conditioning":["decision-ident","decision-model-credibility","decision-uncertainty-budget","decision-capstone"],"decision-shift":["ai-boundaries","decision-bayes","decision-production","decision-capstone","decision-rare-failures","decision-transport"],"decision-capstone":["decision-search-coverage","decision-conditioning","decision-shift","gap-states","gap-adaptive-design","gap-human-factors","decision-provenance","decision-multiplicity","decision-rare-failures","decision-transport","gap-missing-data","gap-equivalence","gap-stpa"],"decision-multiplicity":["decision-doe","decision-hierarchy","decision-rare-failures","gap-equivalence"],"decision-rare-failures":["decision-shift","decision-oracle","decision-hierarchy"],"decision-transport":["decision-causal","decision-doe","decision-shift"],"gap-missing-data":["decision-causal","decision-hierarchy","decision-transport"],"gap-equivalence":["decision-multiplicity","decision-doe","decision-rare-failures"],"gap-stpa":["decision-threat","gap-states","decision-production"]}[l.id]||[]).map(id=>lessons.find(x=>x.id===id)).filter(Boolean).map(x=>`<p class="time"><a href="#${esc(x.id)}">相關課程 · 第 ${lessonLabel(x)} 課｜${esc(x.title)} →</a></p>`).join('')}
    ${l.caseQuiz?`<p class="time"><a href="#case-${l.id}">錯題導讀｜${esc(l.caseQuiz.label)}：試做本段選擇題，或接著讀跨課案例 →</a></p>`:''}
    ${l.codeNotice?`<p class="code-notice">範例限制：${esc(l.codeNotice)}</p>`:''}
    ${l.proofSteps?`<section class="lesson-section" id="lesson-example">
      <h3>逐步看證明</h3>
      <p class="section-hint">這是依 Lean 4.36.0 範例整理的分步示範。每次只列出這一步的關鍵條件與目標，⊢ 後面是還要證明的內容。</p>
      <div class="proof-panel">
        <div class="proof-controls">
          <button id="proof-back" type="button">← 上一步</button>
          <strong id="proof-count"></strong>
          <button id="proof-forward" type="button">下一步 →</button>
        </div>
        <div id="proof-view" aria-live="polite" aria-atomic="true"></div>
      </div>
      <details class="proof-source"><summary>對照完整 Lean 4 程式與逐步說明</summary><pre><code>${esc(l.example)}</code></pre><ol>${l.walkthrough.map(t=>'<li>'+linkLessons(fmt(t))+'</li>').join('')}</ol></details>
    </section>`:l.example?`<section class="lesson-section example-box" id="lesson-example"><h3>範例與逐步解說</h3><p class="section-hint">請先閱讀下方範例並思考每一段的輸入、狀態變化與輸出，再逐條核對下方的拆解說明：</p><pre><code>${esc(l.example)}</code></pre><h4>逐步拆解與關鍵細節</h4><ol class="walkthrough-list">${l.walkthrough.map(t=>'<li>'+linkLessons(fmt(t))+'</li>').join('')}</ol></section>`:''}
    ${l.solution?`<details class="solution-box" id="lesson-solution" open><summary>進一步看完整解法與進階實作範本（不用提交作業）</summary>${l.solutionNote?`<p>${linkLessons(fmt(l.solutionNote))}</p>`:''}<pre><code>${esc(l.solution)}</code></pre></details>`:''}
    <section class="quiz-cta">
      <div><b>想考考自己嗎？</b><span>本課有 ${l.quiz.length} 題情境選擇題，答完會顯示詳解。${passed(l)?'<strong class="ok">✓ 你已通過本課測驗</strong>':''}</span></div>
      <a class="button-link" href="#quiz-${l.id}">前往本課測驗 →</a>
    </section>
    ${nextBridge}
    <div class="controls">
      <button id="prev" type="button">← 上一課${prev?'：'+esc(prev.title):''}</button>
      <button id="next" type="button">下一課${next?'：'+esc(next.title):''} →</button>
    </div>
    <details class="resources" open>
      <summary>對應官方教材與延伸閱讀來源（選讀，不影響本課完成）</summary>
      <p>${l.source?'教材來源 · '+esc(l.source):'延伸閱讀'}</p>
      <div class="ref-links">${l.refs.map(([n,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)} ↗</a>`).join('')}</div>
    </details>`;
  if(window.initDemos)window.initDemos($('#lesson'));
  document.querySelectorAll('[data-sec]').forEach(a=>a.onclick=e=>{e.preventDefault();document.getElementById('sec-'+a.dataset.sec)?.scrollIntoView?.({behavior:'smooth'});});
  document.querySelectorAll('[data-jump]').forEach(a=>a.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();document.getElementById(a.dataset.jump)?.scrollIntoView?.({behavior:'smooth'});});
  {const t=resumeTarget(l);$('#reading-bookmark').onclick=()=>t?scrollToPos(t):document.getElementById('sec-0')?.scrollIntoView?.({behavior:'smooth'});}
  hidePop();
  configurePager(l);
  if(l.proofSteps)setupProof(l);
  if(l.quantumLab)setupQuantumLab(l.quantumLab);
  list();
  startReading(l);
  if(next)setTimeout(()=>prefetch(next),800);
}
function setupProof(l){
  let step=0;
  const draw=()=>{
    const [command,goal]=l.proofSteps[step];
    $('#proof-count').textContent=(step+1)+' / '+l.proofSteps.length;
    $('#proof-back').disabled=step===0;
    $('#proof-forward').disabled=step===l.proofSteps.length-1;
    $('#proof-view').innerHTML=`<code>${esc(command)}</code><pre>${esc(goal)}</pre><p>${fmt(l.walkthrough[step])}</p>`;
  };
  $('#proof-back').onclick=()=>{if(step>0){step--;draw();}};
  $('#proof-forward').onclick=()=>{if(step+1<l.proofSteps.length){step++;draw();}};
  draw();
}
function quizStatus(l){const r=state.lessons[l.id];if(passed(l))return '<span class="qs ok">✓ 已通過</span>';if(r?.graded)return '<span class="qs retry">↻ 再試一次</span>';return '<span class="qs todo">尚未作答</span>';}
function showQuizHub(){
  current=null;
  const row=l=>`<li><a href="#quiz-${l.id}"><span>${lessonLabel(l)}. ${esc(l.title)}</span>${quizStatus(l)}</a></li>`;
  const picked=trackFilter==='all'?'ai':trackFilter;
  $('#lesson').innerHTML=`<div class="lesson-header"><div class="meta-row"><span class="track-badge quiz">自我測驗區</span></div>
    <h2>讀完了？挑一課考考自己</h2>
    <p><a href="#case-ext-project-choice">跨課練習：設計一張有用的錯題複習卡（六段案例，逐題看解析，不計分）</a></p>
    <p>每課 3 題情境選擇題，答完立即顯示正確答案與詳解；全部答對就會在課程列表打勾。測驗是選做的——還沒讀完的課也可以先試試看，答錯了再回去讀。</p>
    </div>
    ${tracks.map(t=>`<details class="resources quiz-track" data-subject="${t.id}" ${picked===t.id?'open':''}>
      <summary>${esc(t.name)} · 已通過 ${progressText(t)}</summary>
      <ol class="quiz-hub">${t.rows.map(row).join('')}</ol></details>`).join('')}`;
  hidePop();list();
}
function levelLink(id){
  const l=lessons.find(x=>x.id===id);
  if(!l)return '';
  const t=l.title.split(/[：:｜]/)[0];
  return `<a href="#${l.id}" title="${esc(l.title)}">第 ${lessonLabel(l)} 課 ${esc(t.length>24?t.slice(0,23)+'…':t)}</a>`;
}
function engineeringLink(id){
  if(!AIL?.engineering)return '';
  const n=AIL.engineering.findIndex(p=>p.skills.some(s=>s[3].includes(id)));
  if(n<0&&!['ai-physical1','loc3','adv5'].includes(id))return '';
  return `<p class="time"><a href="#ai-levels/map/${n<0?1:n+1}">AI 工程技能地圖 · ${n<0?'用機械手臂練習四種工程決策':esc(AIL.engineering[n].focus)} →</a></p>`;
}
function showEngineering(id){
  current=null;
  const groups=AIL.engineering;
  const n=groups.findIndex((_,i)=>String(i+1)===id)+1||1;
  const group=groups[n-1],total=groups.reduce((a,b)=>a+b.skills.length,0);
  const tabs=groups.map((p,i)=>`<a href="#ai-levels/map/${i+1}" ${n===i+1?'aria-current="page"':''}>
    <b><span>0${i+1}</span> ${esc(p.title)}</b><small>${esc(p.focus)}</small></a>`).join('');
  const grid=group.table?`<table><thead><tr>${group.table[0].map(label=>`<th scope="col">${esc(label)}</th>`).join('')}</tr></thead>
    <tbody>${group.table.slice(1).map(([label,...v])=>`<tr><th scope="row">${esc(label)}</th>${v.map(t=>`<td>${esc(t)}</td>`).join('')}</tr>`).join('')}</tbody></table>`:'';
  const rows=group.skills.map(([name,task,check,ids],i)=>`<details class="em-skill">
    <summary><span>${n}.${i+1}</span><strong>${esc(name)}</strong><small>${esc(task)}</small></summary>
    <div>${esc(check)}</div><nav aria-label="${esc(name)}相關課程">${ids.map(levelLink).join('')}</nav>
  </details>`).join('');
  $('#lesson').innerHTML=`<div class="lesson-header em-page">
    <div class="em-kicker"><a href="#ai-levels">← AI 能力分階</a><span>4 個面向 · ${total} 項技能</span></div>
    <h2>AI 工程技能地圖</h2>
    <p class="em-lead">同一座機械手臂工作站，從測試到試行。選一個問題，先做決定，再展開下方技能看做法和對應課程。</p>
    <nav class="em-areas" aria-label="切換工程問題">${tabs}</nav>
    <section class="em-case" aria-label="機械手臂情境練習">
      <small>情境 0${n}　／　模擬資料 · 不計分</small>
      <h3>${esc(group.question)}</h3>
      <p>${esc(group.brief)}</p>${grid}
      <div class="em-options">${group.choices.map(([a],i)=>`<button type="button" aria-pressed="false"><b>${'ABC'[i]}</b>${esc(a)}</button>`).join('')}</div>
      <div class="em-answer" role="status" aria-live="polite"></div>
    </section>
    <h3 class="em-guide">${esc(group.title)} · ${group.skills.length} 項技能</h3>
    ${rows}
    <nav class="em-next"><a href="#lab-ai-physical1/robot-loop">操作手臂模擬器 ↗</a>
      ${n<groups.length?`<a href="#ai-levels/map/${n+1}">下一題 · ${esc(groups[n].title)} →</a>`:'<a href="#ai-levels/map/1">回到第一題 →</a>'}</nav>
    <div class="em-source">四個面向取自 <a href="https://www.deeplearning.ai/the-batch/the-ai-engineering-skills-map/" target="_blank" rel="noopener">Andrew Ng 的文章 ↗</a>，細項依 <a href="https://ai-dev.deeplearning.ai/" target="_blank" rel="noopener">DeepLearning.AI 技能地圖 ↗</a> 排列。編號用來分類，沒有難度順序。中文題目、數字、解法與課程對照由本站編寫。閱讀進度與作答結果不代表技能認證。</div>
  </div>`;
  const buttons=[...document.querySelectorAll('.em-options button')];
  const feedback=$('.em-answer');
  buttons.forEach((b,i)=>b.onclick=()=>{
    buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    const ok=i===group.answer;
    feedback.classList.toggle('em-ok',ok);
    feedback.innerHTML=`<strong>${ok?'判斷正確':'再想一想'}</strong>　${esc(group.choices[i][1])}`;
    if(feedback.getBoundingClientRect().bottom>window.innerHeight-80)
      feedback.scrollIntoView?.({block:'nearest'});
  });
  hidePop();list();
}
function showAiLevels(){
  current=null;
  if(!AIL){
    $('#lesson').innerHTML='<div class="lesson-header"><h2>AI 能力分階</h2><p>分階資料沒有載入，請重新整理頁面。</p></div>';
    hidePop();list();return;
  }
  if(trackFilter!=='all'&&trackFilter!=='ai')setTrack('ai',true);
  const rows=(tracks.find(t=>t.id==='ai')||{rows:[]}).rows;
  const minutes=ls=>ls.reduce((n,l)=>n+readingStats(l).min,0);
  const hours=m=>(Math.round(m/6)/10).toFixed(1);
  const links=ids=>ids.map(levelLink).filter(Boolean).join('');
  const legend=AIL.levels.map(v=>`<span><i class="lv-swatch lv-${v.id}"></i>${esc(v.id+' '+v.name)}</span>`).join('');
  const strip=rows.map(l=>{
    const v=levelOf.get(l.id);
    if(!v)return '';
    return `<a class="lv-cell lv-${v.lv}" href="#${l.id}" title="第 ${lessonLabel(l)} 課｜${esc(v.key+' '+v.name+'・'+v.role)}｜${esc(l.title)}"><b>${lessonLabel(l)}</b><span>${esc(v.key)}</span></a>`;
  }).join('');
  let total=0;
  const plan=AIL.levels.map(v=>{
    const ls=rows.filter(l=>levelOf.get(l.id)?.lv===v.id);
    if(!ls.length)return '';
    const m=minutes(ls);total+=m;
    const sup=ls.filter(l=>l.supplement).map(l=>lessonLabel(l));
    const base=ls.filter(l=>!l.supplement);
    const range=base.length>1?`第 ${lessonLabel(base[0])}～${lessonLabel(base[base.length-1])} 課`:`第 ${lessonLabel(base[0])} 課`;
    return `<tr><th scope="row"><a href="#ai-levels/${v.id}">${v.id} ${esc(v.name)}</a></th><td>${range}${sup.length?'（含 '+sup.join('、')+'）':''}</td><td>${ls.length} 課</td><td>約 ${hours(m)} 小時</td><td>約 ${hours(total)} 小時</td></tr>`;
  }).join('');
  const sub=s=>`<div class="lv-sub" id="lv-${s.id}">
      <h4><span class="lv-code lv-${s.level.id}">${s.id}</span>${esc(s.title)}</h4>
      <dl>
        <dt>能做到</dt><dd>${esc(s.can)}</dd>
        <dt>${esc(AIL.example||'')}例子</dt><dd>${esc(s.eg)}</dd>
        <dt>拿得出的證據</dt><dd>${esc(s.evidence)}</dd>
        <dt>自我檢查</dt><dd>${esc(s.check)}</dd>
      </dl>
      <p class="lv-lessons"><b>核心課</b>${links(s.core)}</p>
      ${s.support?.length?`<p class="lv-lessons support"><b>補強課</b>${links(s.support)}</p>`:''}
      ${s.related?.length?`<p class="lv-lessons related"><b>也會用到</b>${links(s.related)}</p>`:''}
      ${s.cross?.length&&s.cross.some(id=>lessons.some(l=>l.id===id))?`<p class="lv-lessons cross"><b>決策板塊</b>${links(s.cross)}</p>`:''}
    </div>`;
  const firstL1=rows.find(l=>levelOf.get(l.id)?.lv==='L1');
  // 進入 AI 板塊先看到的「L0～L7 怎麼區分」：每級一列，寫你負責什麼、AI 負責什麼，並可直接跳到該級第一課
  const lastAi=rows.find(l=>l.id===state.last&&state.lessons[l.id]?.marked);
  const ladder=AIL.levels.map(v=>{
    const ls=rows.filter(l=>levelOf.get(l.id)?.lv===v.id);
    if(!ls.length)return '';
    const base=ls.filter(l=>!l.supplement),first=base[0]||ls[0],last=base[base.length-1]||first;
    const done=ls.filter(l=>readState(l)==='done').length;
    const lead=(v.def.split('。')[0]||v.def)+'。';
    return `<li class="lv-step"><div class="lv-step-head"><span class="lv-code lv-${v.id}">${v.id}</span><b>${esc(v.name)}</b><small>${first===last?'第 '+lessonLabel(first)+' 課':'第 '+lessonLabel(first)+'～'+lessonLabel(last)+' 課'} · ${ls.length} 課 · 約 ${hours(minutes(ls))} 小時${done?' · 已讀完 '+done:''}</small></div>
      <p>${esc(lead)}</p>
      <p class="lv-step-roles"><span><b>你</b>${esc(v.you)}</span><span><b>AI</b>${esc(v.ai)}</span></p>
      <p class="lv-step-go"><a href="#${first.id}">從第 ${lessonLabel(first)} 課開始 →</a><a href="#ai-levels/${v.id}">看這級的細階與證據</a></p></li>`;
  }).join('');
  $('#lesson').innerHTML=`<div class="lesson-header">
      <div class="meta-row"><span class="track-badge ai">AI 能力分階</span><span class="meta">對照 ${esc(AIL.source.name)} · ${esc(AIL.source.checked)} 查閱</span></div>
      <h2>讀到哪一課，需要哪一級能力？AI 板塊 L0～L7 細部分階</h2>
      <section class="lv-ladder" aria-label="L0～L7 怎麼區分">
        <p class="lv-ladder-lead">AI 板塊 ${rows.length} 課分成八級。<b>差別在於你負責什麼、AI 負責什麼</b>：L0 先打底，弄懂模型怎麼學；L1～L6 從「自己核對 AI 的產出」一路到「替 AI 系統訂判準與邊界」；L7 看研究前線。已經會的等級可以直接跳到下一級。</p>
        <p class="lv-step-go top">${lastAi?`<a href="#${lastAi.id}" data-resume-ai>接著讀第 ${lessonLabel(lastAi)} 課 →</a>`:''}<a href="#${rows[0]?.id}">從第 1 課開始 →</a>${AIL.engineering?'<a href="#ai-levels/map">AI 工程技能地圖 · 20 項實作 →</a>':''}</p>
        <ol class="lv-ladder-steps">${ladder}</ol>
        <p class="lv-ladder-more">下面是完整說明：每一級拆成的細階、要能做到什麼、拿得出什麼證據，以及每一課的對照。</p>
      </section>
      <p>AI 板塊從 L0 基礎原理排到 L7 前沿視野，課號越後面，需要的能力等級越高；L1～L6 的定義來自<a href="${esc(AIL.source.url)}" target="_blank" rel="noopener">知識衛星的分級說明 ↗</a>。每一級拆成二到三個細階，寫出要能做到什麼、可以拿出什麼證據，並對照每一課。每課開頭的「承接」說明它和上一課的關係，課末預告下一課。</p>
      <p class="lv-caveat">細階、課程對照與週報例子都是本站自行整理的解讀，不是官方評分表。官方等級是用一段約 10 到 15 分鐘的文字訪談判定：從你最近用 AI 完成的一件工作問起，追問做法與理由，由兩個模型各自評級，少數結果再由人員確認。所以<strong>讀完某一階的課不等於達到那一級</strong>；做過、而且說得出為什麼這樣做，才是評估看的東西。</p>
    </div>
    <section class="lesson-section" id="lv-how"><h3>怎麼用這張表</h3>
      <ol class="lv-steps">
        <li>從第 1 課依序讀：L0 先打好模型原理的地基，L1 起每一級對應一組能力，前一級做得到，下一級才接得上。</li>
        <li>讀每一級時，挑一件你真的在用 AI 做的工作，逐一回答細階的「自我檢查」。答不出來的細階，就是你目前的缺口。</li>
        <li>讀那一階的核心課，一邊讀一邊做出「拿得出的證據」那一欄的東西；補強課在遇到困難時再讀。證據做出來，再往下一階。</li>
      </ol>
    </section>
    <section class="lesson-section" id="lv-map"><h3>一眼看懂：AI 板塊每一課對應的細階</h3>
      <p class="section-hint">依課號排列，顏色越深代表等級越高。點方塊可以直接開那一課。</p>
      <div class="lv-legend">${legend}</div>
      <div class="lv-strip">${strip}</div>
    </section>
    <section class="lesson-section" id="lv-plan"><h3>每一級的課號與時間</h3>
      <p class="section-hint">時間只算正文，以每分鐘 300 字估算，不含範例、練習與測驗。累計從第 1 課起算。</p>
      <div class="table-wrap"><table class="lv-plan">
        <thead><tr><th scope="col">等級</th><th scope="col">課號</th><th scope="col">課數</th><th scope="col">正文時間</th><th scope="col">從第 1 課累計</th></tr></thead>
        <tbody>${plan}</tbody>
      </table></div>
    </section>
    ${AIL.levels.map(v=>`<section class="lesson-section lv-block" id="lv-${v.id}">
      <h3><span class="lv-code lv-${v.id}">${v.id}</span>${esc(v.name)} ${esc(v.en)}</h3>
      <p class="lv-def">${esc(v.def)}</p>
      <ul class="lv-facts"><li><b>你負責</b>${esc(v.you)}</li><li><b>AI 做到</b>${esc(v.ai)}</li><li><b>往下一級</b>${esc(v.next)}</li></ul>
      ${levelSubs.filter(s=>s.level===v).map(sub).join('')}
    </section>`).join('')}
    <details class="resources">
      <summary>分級來源與本頁的限制</summary>
      <p>L1～L6 的名稱、定義與「往下一級」的差別，依 <a href="${esc(AIL.source.url)}" target="_blank" rel="noopener">${esc(AIL.source.name)} ↗</a>（${esc(AIL.source.checked)} 查閱）改寫。知識衛星公開的是 L1～L6 的定義、各級分工與判定方式，沒有公開細項評分表；L0、L7、各細階、證據與課程對照是本站依課程內容整理的學習路線。</p>
      <p>${levelLink('adv5')}有十二週實作計畫與證據檔案範本，可以和本頁一起用。</p>
    </details>`;
  hidePop();list();
}
function showQuiz(lid){
  const want=lessons.find(l=>l.id===lid);
  if(!bodyReady(want))return waitBody(want,()=>showQuiz(lid),'quiz');
  current=want;
  const l=current,r=record(l);
  $('#lesson').innerHTML=`<div class="lesson-header"><div class="meta-row"><span class="track-badge quiz">自我測驗區</span><span class="meta">${trackOf(l).name} · 第 ${lessonLabel(l)} 課 · ${l.quiz.length} 題</span></div>
    <h2>${esc(l.title)}</h2>
    <p class="quiz-nav"><a href="#${l.id}">← 回到本課閱讀</a> · <a href="#quiz">測驗區總覽</a></p></div>
    <section class="quiz-section">
      <h3>情境選擇題</h3>
      <p>答題後立即顯示正確答案與深度解析。全部答對即記錄本課通過，可隨時修改選項後重新作答。</p>
      <form id="quiz" class="quiz">
        ${l.quiz.map((q,j)=>`<fieldset><legend>${j+1}. ${fmt(q.prompt)}</legend>${q.options.map((o,k)=>`<label><input type="radio" name="q${j}" value="${k}" ${r.answers[j]===k?'checked':''} required> <span>${fmt(o)}</span></label>`).join('')}${r.graded?`<div class="feedback ${r.answers[j]===q.answer?'':'wrong'}"><b>${r.answers[j]===q.answer?'✓ 答對':'✕ 答錯'} · 正確答案：${fmt(q.options[q.answer])}</b><p>${linkLessons(fmt(q.explanation))}</p></div>`:''}</fieldset>`).join('')}
        <button class="primary" type="submit">檢查答案</button>
        <p class="question-status" id="result" role="status">${r.graded?l.quiz.filter((q,j)=>r.answers[j]===q.answer).length+' / '+l.quiz.length+' 題正確'+(passed(l)?' · 本課已通過':' · 可重新作答'):''}</p>
      </form>
    </section>
    <div class="controls">
      <button id="prev" type="button">← 上一課測驗</button>
      <button id="next" type="button">下一課測驗 →</button>
    </div>`;
  $('#quiz').addEventListener('change',e=>{
    if(e.target.type!=='radio')return;
    const j=Number(e.target.name.slice(1));
    r.answers[j]=Number(e.target.value);
    r.graded=false;save();
    document.querySelectorAll('.feedback').forEach(el=>el.remove());
    $('#result').textContent='答案已修改，請重新檢查。';
    list();
  });
  $('#quiz').addEventListener('submit',e=>{
    e.preventDefault();
    if(r.answers.some(v=>v===null)){message('請先回答所有題目。');return;}
    r.graded=true;save();showQuiz(l.id);
    $('#result').scrollIntoView?.({block:'nearest'});
  });
  hidePop();
  configurePager(l,'quiz-');
  list();
}
function setTrack(id,clear=false){
  trackFilter=id;
  if(clear){
    $('#search').value='';
    $('#todo').checked=false;
  }
  const rows=id==='all'?catalog:tracks.find(t=>t.id===id).rows;
  const stages=[...new Set(rows.map(l=>l.stage))];
  $('#stage').innerHTML='<option value="">全部階段</option>'+stages.map(s=>`<option value="${esc(s)}">${esc(s)}</option>`).join('');
  $('#stage').value='';
  document.querySelectorAll('.track-btn').forEach(b=>{
    b.classList.toggle('active',b.dataset.track===id);
    b.setAttribute('aria-pressed',String(b.dataset.track===id));
  });
}
$('.track-tabs').innerHTML=[{id:'all',name:'全部',rows:lessons},...tracks].map(t=>
  `<button type="button" class="track-btn" title="${t.rows.length} 課" data-track="${t.id}">${t.name}</button>`
).join('');
document.querySelectorAll('.track-btn').forEach(btn=>btn.addEventListener('click',()=>{
  setTrack(btn.dataset.track);
  if(location.hash==='#quiz')showQuizHub();else list();
}));
document.querySelectorAll('[data-open]').forEach(a=>a.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  setTrack(a.dataset.open,true);
  if(location.hash===a.getAttribute('href')){
    e.preventDefault();
    show(location.hash.slice(1));
    $('#lesson').scrollIntoView?.({block:'start'});
  }
}));
$('#stage').addEventListener('change',list);
$('#todo').addEventListener('change',list);
$('#search').addEventListener('input',()=>{
  if(lessonNumber.test($('#search').value.trim()))setTrack('all');
  list();
});
$('#units').addEventListener('click',e=>{
  if(e.target.closest?.('a')&&lessonNumber.test($('#search').value.trim())){
    $('#search').value='';
    if(e.target.closest('a').hash===location.hash)list();
  }
});
const filterToggle=$('#filter-toggle'),filterPanel=$('#filter-panel');
if(filterToggle&&filterPanel){
  filterToggle.onclick=()=>{
    const open=filterPanel.hidden;
    filterPanel.hidden=!open;
    filterToggle.setAttribute('aria-expanded',String(open));
  };
}
const workspaceEl=$('#workspace'),collapseBtn=$('#sidebar-collapse'),expandBtn=$('#sidebar-expand');
if(workspaceEl&&collapseBtn&&expandBtn){
  const setCollapsed=collapsed=>{
    workspaceEl.classList.toggle('sidebar-collapsed',collapsed);
    collapseBtn.setAttribute('aria-expanded',String(!collapsed));
    expandBtn.hidden=!collapsed;
  };
  collapseBtn.onclick=()=>setCollapsed(true);
  expandBtn.onclick=()=>setCollapsed(false);
}
// The same catalog moves into a native modal on narrow screens, retaining filters.
const sheet=$('#catalog-sheet'), sidebar=$('#course-sidebar');
const compact=window.matchMedia?.('(max-width:960px)');
function placeCatalog(){
  if(compact?.matches)sheet.append(sidebar);
  else if(sheet.contains(sidebar)){
    sheet.close();
    workspaceEl.prepend(sidebar);
  }
}
placeCatalog();
compact?.addEventListener('change',placeCatalog);
function closeDialogs(){document.querySelectorAll('dialog[open]').forEach(d=>d.close());}
function openDialog(panel){
  closeDialogs();
  if(panel.id==='records'){
    trackReading(true);
    const recent=lessons.filter(l=>state.lessons[l.id]?.seen).sort((a,b)=>state.lessons[b.id].seen-state.lessons[a.id].seen);
    const done=lessons.filter(l=>readState(l)==='done').length,going=lessons.filter(l=>readState(l)==='reading').length;
    const mins=Math.round(lessons.reduce((n,l)=>n+(state.lessons[l.id]?.secs||0),0)/60);
    const ago=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?'剛剛':m<60?m+' 分鐘前':m<1440?Math.round(m/60)+' 小時前':Math.round(m/1440)+' 天前';};
    $('#bookmarks').innerHTML=`<b>閱讀紀錄</b><p class="read-summary">已讀完 ${done} 課 · 閱讀中 ${going} 課 · 累計閱讀約 ${mins<60?mins+' 分鐘':(mins/60).toFixed(1)+' 小時'}</p>`+
      (recent.length?'<p class="read-sub">最近讀過（點一下回到上次讀到的位置）</p>'+recent.slice(0,8).map(l=>{const r=state.lessons[l.id],t=resumeTarget(l);
        return `<a href="#${l.id}" data-saved="${l.id}"><span>第 ${lessonLabel(l)} 課 · ${esc(l.title)}</span><small>${readState(l)==='done'?'已讀完':'讀到第 '+((t?.k??r.bookmark)+1)+' 節'} · ${readPercent(l)}% · ${ago(r.seen)}</small></a>`;}).join('')
      :'<p>打開任何一課往下讀，網站會自動記住你讀到哪裡，不用手動按。</p>')+
      '<p class="read-note">紀錄只存在這台裝置的這個瀏覽器，朋友在自己的手機或電腦上看，各自有各自的紀錄。換裝置時，用下面的「備份進度」與「還原進度」搬過去。</p>';
    panel.append($('#status'));
  }
  panel.showModal();
  panel.scrollTop=0;
}
$('#records').addEventListener('close',()=>$('#workspace').before($('#status')));
document.querySelectorAll('[data-dialog]').forEach(b=>b.onclick=()=>openDialog($('#'+b.dataset.dialog)));
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{
  const a=e.target.closest?.('a');
  if(a?.getAttribute('href')?.startsWith('#'))closeDialogs();
  if(e.target===d){
    const r=d.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
  }
}));
document.querySelectorAll('[data-catalog]').forEach(b=>b.onclick=()=>{
  if(compact?.matches)openDialog(sheet);
  else{
    if(workspaceEl.classList.contains('sidebar-collapsed'))expandBtn.click();
    workspaceEl.scrollIntoView({block:'start'});
    $('#search').focus({preventScroll:true});
  }
  list();
});
document.querySelectorAll('[data-home]').forEach(a=>a.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  if(location.hash)window.history.pushState(null,'',location.pathname+location.search);
  setTrack('all',true);
  show(state.last);
  window.scrollTo(0,0);
});
document.addEventListener('click',e=>{
  const a=e.target.closest?.('a');
  if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const href=a.getAttribute('href');
  if(a.dataset.saved){
    if(location.hash===href){e.preventDefault();scrollToBookmark();}
    else resumeId=a.dataset.saved;
  }else if(href?.length>1&&href===location.hash&&!a.dataset.open&&!a.hasAttribute('data-jump')){
    e.preventDefault();scrollToLesson(href.slice(1));
  }
});
$('#to-reader').onclick=()=>{
  if($('.lesson-toc'))scrollToLesson(current.id);
  else location.hash=current?.id||state.last;
};
const refs=lessons.flatMap(l=>l.refs.map(r=>r[1]));
$('#source-stats').textContent='（共 '+refs.length+' 筆，含 '+new Set(refs).size+' 個不同網址）';
$('#course-total').textContent=lessons.length;
$('#progress').max=lessons.length;
$('#question-total').textContent=lessons.reduce((n,l)=>n+l.quiz.length,0);
function updateOverview(n){
  const percent=n===lessons.length?100:Math.min(99,Math.round(n*100/lessons.length));
  $('#ratio').textContent=percent+'%';
  $('.progress-link i').style.setProperty('--done',percent+'%');
  const l=lessons.find(x=>x.id===state.last)||lessons[0];
  $('#resume span').textContent=state.lessons[l.id]?.marked||l!==lessons[0]||passed(l)?'續讀第 '+lessonLabel(l)+' 課':'開始學習';
  $('#resume').title=l.title;
  const quiz=location.hash.startsWith('#quiz'),practice=location.hash.startsWith('#case-'),levels=location.hash.startsWith('#ai-levels');
  $('#mobile-quiz').href=current&&!practice&&!quiz?'#quiz-'+current.id:'#quiz';
  document.querySelectorAll('.desktop-links a,.dock a').forEach(a=>{
    const href=a.getAttribute('href');
    const selected=a.hasAttribute('data-home')?!quiz&&!practice&&!levels:href.startsWith('#case-')?practice:href.startsWith('#ai-levels')?levels:quiz;
    a.classList.toggle('here',selected);
  });
  updateDock();
  document.title=(quiz?'自我測驗':practice?'跨課案例':levels?(location.hash.startsWith('#ai-levels/map')?'AI 工程技能地圖':'AI 能力分階'):location.hash&&current?current.title:'Python → AI Architect')+'｜自學講堂';
}

function updateDock(){
  if(!compact?.matches)return;
  const top=window.scrollY<$('.launch').offsetHeight;
  const quiz=location.hash.startsWith('#quiz');
  $('.dock [data-home]').classList.toggle('here',top);
  $('#to-reader').classList.toggle('here',!top&&!quiz);
  $('#mobile-quiz').classList.toggle('here',!top&&quiz);
}
window.addEventListener('scroll',updateDock,{passive:true});
// Isometric illustration in local SVG. All traces terminate on chip contacts.
function drawProcessor(){
  let traces='',contacts='',squares='';
  for(let i=0;i<17;i++){
    const x=(i-8)*7;
    for(const a of [-1,1])for(const b of [-1,1]){
      const u=400+a*(72+x),v=155+b*(72-x)*.46;
      const run=22+(i*13%7)*9,dx=run*a,dy=run*.46*b;
      const end=30+(i*23%11)*18;
      const data='M'+u+' '+v+' l'+dx+' '+dy+'h'+(end*a);
      const color=i%4===0?'#5ce9ff':i%3===0?'#5175ff':'#309af9';
      traces+=`<path d="${data}" stroke="${color}" opacity="${.13+.28*(i%3)}"/><circle cx="${u+dx+end*a}" cy="${v+dy}" r="${i%3===0?2:1.2}" fill="${color}"/>`;
      contacts+=`<path d="M${u} ${v-5}v5l${9*a} ${4*b}" stroke="${color}" stroke-width="2.5"/>`;
    }
  }
  for(let i=0;i<100;i++)squares+=`<rect x="${(i%10-5)*11+1}" y="${Math.floor(i/10-5)*11+1}" width="9" height="9" fill="#73ecff" opacity="${.04+(i*37%23)*.006}"/>`;
  const tile=(y,w,d,c)=>`<g transform="translate(400 ${y}) scale(${w/150} 1)">
    <path d="M-150 0v${d}l150 69 150-69V0" fill="url(#edge)" stroke="${c}"/>
    <path d="M-150 0 0-69 150 0 0 69Z" fill="url(#face)" stroke="${c}" stroke-width="1.5"/>
    <path d="M-133 0 0-61 133 0 0 61Z" fill="none" stroke="${c}" opacity=".64"/></g>`;
  $('#processor').innerHTML=`<svg viewBox="0 0 730 268" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="edge"><stop stop-color="#173891"/><stop offset=".47" stop-color="#178ded"/><stop offset=".5" stop-color="#69faff"/><stop offset=".52" stop-color="#0956d8"/><stop offset="1" stop-color="#101d67"/></linearGradient>
      <linearGradient id="face" x2=".9" y2=".6"><stop stop-color="#2047c4"/><stop offset=".55" stop-color="#1161cd"/><stop offset="1" stop-color="#111e76"/></linearGradient>
      <radialGradient id="halo"><stop stop-color="#17eaff" stop-opacity=".85"/><stop offset="1" stop-color="#1751ff" stop-opacity="0"/></radialGradient>
      <pattern id="grid" width="64" height="30" patternUnits="userSpaceOnUse"><path d="M0 0 64 30M64 0 0 30" stroke="#79adff" stroke-opacity=".12" stroke-width=".7"/><circle r="1" fill="#6ce8ff" opacity=".6"/></pattern>
    </defs>
    <rect width="730" height="268" fill="url(#grid)"/><ellipse cx="400" cy="138" rx="327" ry="154" fill="url(#halo)"/>
    <g fill="none">${traces}</g>
    ${tile(153,146,13,'#387aff')}${contacts}
    ${tile(137,146,8,'#63faff')}${tile(122,146,9,'#5fcfff')}
    <ellipse cx="400" cy="113" rx="170" ry="76" fill="url(#halo)"/>
    ${tile(94,131,19,'#78faff')}
    <g transform="matrix(1 .46 -1 .46 400 94)">${squares}</g>
    <path d="M269 94 400 154 531 94" fill="none" stroke="#a5ffff" stroke-width="2"/>
    <text x="400" y="124" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="78" letter-spacing="-3" transform="translate(400 94) scale(1 .7) rotate(-26) translate(-400 -94)" fill="white">AI</text>
    <g fill="#c3ffff">${[[269,94],[400,154],[531,94],[400,34],[254,137],[546,137],[400,214]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="20" fill="url(#halo)"/><circle cx="${x}" cy="${y}" r="2.8"/>`).join('')}</g>
  </svg>`;
}
drawProcessor();

let resumeId=null;
function scrollToBookmark(){
  const t=current&&resumeTarget(current);
  if(t)scrollToPos(t);else scrollToLesson(current.id);
}
$('#resume').onclick=()=>{
  const l=lessons.find(x=>x.id===state.last)||lessons[0];
  setTrack(l.track,true);
  if(location.hash==='#'+l.id){
    list();
    scrollToBookmark();
  }else{
    resumeId=l.id;
    location.hash=l.id;
  }
};
$('#export').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,type:KEY,...state},null,2)],{type:'application/json'})),a=document.createElement('a');
  a.href=url;a.download='ai-reading-progress.json';try{a.click();}catch{}
  try{navigator.clipboard?.writeText(JSON.stringify({version:1,type:KEY,...state})).then(()=>message('已下載備份檔；若沒有出現下載，進度也已複製到剪貼簿，可貼到記事本保存。'),()=>{});}catch{}
  setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$('#import').addEventListener('change',async e=>{
  const f=e.target.files[0];if(!f)return;
  try{
    if(f.size>2000000)throw Error('檔案過大');
    const raw=JSON.parse(await f.text());
    if(raw.type!==KEY)throw Error('不是新版閱讀進度檔');
    const next=clean(raw);
    state=next;save();setTrack('all',true);show(state.last);location.hash=state.last;message('進度已匯入。');
  }catch(err){message('匯入失敗：'+err.message);}finally{e.target.value='';}
});
function scrollToLesson(id){
  const key=id.split('/')[1]||(id==='lab-ai-physical1'?'jepa-plan':'');
  const lab=id.startsWith('lab-')&&((key&&document.getElementById('demo-'+key))||$('#quantum-lab')||$('#lesson .demo'));
  const level=id.startsWith('ai-levels/')&&key&&document.getElementById('lv-'+key);
  (lab||level||$('#lesson')).scrollIntoView?.({block:'start'});
}
window.addEventListener('hashchange',()=>{
  const id=location.hash.slice(1);
  const toBookmark=resumeId===id;
  resumeId=null;
  closeDialogs();
  show(id||state.last);
  if(!id){window.scrollTo?.(0,0);return;}
  const go=()=>{if(toBookmark&&current)scrollToBookmark();else scrollToLesson(id);};
  go();
  pending?.then(()=>{if(location.hash.slice(1)===id)go();});
});
const startId=location.hash.slice(1);
const direct=lessons.find(l=>l.id===startId.split('/')[0].replace(/^(case|quiz|lab)-/,''));
setTrack(direct?.track||'all');
show(startId||state.last);
if(startId){scrollToLesson(startId);pending?.then(()=>{if(location.hash.slice(1)===startId)scrollToLesson(startId);});}
document.addEventListener('pointerover',e=>{const a=e.target.closest?.('a[href^="#"]');if(a)prefetch(lessons.find(l=>l.id===a.getAttribute('href').slice(1)));});
document.addEventListener('touchstart',e=>{const a=e.target.closest?.('a[href^="#"]');if(a)prefetch(lessons.find(l=>l.id===a.getAttribute('href').slice(1)));},{passive:true});
$('#quiz-hub-btn').onclick=()=>{
  if(location.hash==='#quiz')$('#lesson').scrollIntoView?.({block:'start'});
  else location.hash='quiz';
};
window.__studyBooted=true;{const w=document.getElementById('load-warning');if(w)w.hidden=true;}
})();
