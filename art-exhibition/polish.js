/* polish.js — Claude 視覺優化層 c1（2026-12-12）
 * 只調整呈現，不改資料、不移除研究內容。依賴 index.html 內聯腳本的全域 A、BIO、EXHIBITION_GROUPS、museumSources。
 * 以 defer 載入：在 index.html 初次 render() 之後執行，並以 MutationObserver 追蹤之後的重新渲染。
 * 桌面版與手機版的版型分別寫在 polish.css。
 */
(()=>{
"use strict";
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safe=(label,fn)=>{try{fn()}catch(e){console.warn("[polish] "+label,e)}};
const WORKS=(typeof A!=="undefined"&&Array.isArray(A))?A:(window.ART||[]);
const BIOS=(typeof BIO!=="undefined"&&BIO)?BIO:(window.ARTIST_BIO||{});
const GROUPS=(typeof EXHIBITION_GROUPS!=="undefined")?EXHIBITION_GROUPS:[];
const yearNum=a=>{const m=String(a?.year||"").match(/\d{4}/);return m?+m[0]:9999};
const sourcesOf=a=>{try{return (typeof museumSources==="function"?museumSources(a):[a.photo]).filter(Boolean)}catch{return [a.photo].filter(Boolean)}};
const splitName=name=>{const at=name.search(/ [A-Za-zÀ-ÖØ-öø-ÿ]/);return at<0?[name,""]:[name.slice(0,at),name.slice(at+1)]};
const portraitOf=name=>(window.ARTIST_PORTRAITS?.[name]||[]).find(p=>p.photo)?.photo||"";
const worksOf=name=>WORKS.filter(a=>a.artist===name).sort((x,y)=>yearNum(x)-yearNum(y));

/* 圖片失敗時依序改用下一個館藏來源，全部失敗則交給 onEmpty */
function chainImage(img,srcs,onEmpty){
  let i=0;
  img.addEventListener("error",()=>{i++;if(i<srcs.length)img.src=srcs[i];else onEmpty()});
  img.src=srcs[0];
}

/* 1. 首頁主視覺：桌面版右側放三件本展作品；「已複習」為 0 時隱藏 */
function buildHero(){
  const header=$("body>header");
  if(!header||header.querySelector(".hero-copy"))return;
  const copy=document.createElement("div");copy.className="hero-copy";
  while(header.firstChild)copy.appendChild(header.firstChild);
  header.appendChild(copy);
  const picks=["2130","2128","2132"].map(id=>WORKS.find(a=>a.id===id)).filter(a=>a&&sourcesOf(a).length);
  if(picks.length===3){
    const art=document.createElement("div");art.className="hero-art";art.setAttribute("aria-label","本展精選作品");
    art.innerHTML=picks.map((a,i)=>'<button type="button" class="hero-work hero-work-'+(i+1)+'" data-hero-artist="'+esc(a.artist)+'" aria-label="閱讀 '+esc(splitName(a.artist)[0])+'《'+esc(a.title)+'》"><img alt="" decoding="async" referrerpolicy="no-referrer"><span class="hero-cap"><strong>'+esc(a.title)+'</strong>'+esc(splitName(a.artist)[0])+' · '+esc(a.year)+'</span></button>').join("");
    header.appendChild(art);header.classList.add("has-hero-art");
    art.querySelectorAll("img").forEach((img,i)=>chainImage(img,sourcesOf(picks[i]),()=>img.closest(".hero-work").classList.add("is-empty")));
    art.addEventListener("click",e=>{
      const b=e.target.closest("[data-hero-artist]");if(!b)return;
      const target=[...document.querySelectorAll("#artistIndex [data-artist]")].find(x=>x.dataset.artist===b.dataset.heroArtist);
      if(target)target.click();
    });
  }
  const done=$("#done");
  if(done){const upd=()=>done.parentElement.classList.toggle("is-zero",done.textContent.trim()==="0");upd();new MutationObserver(upd).observe(done,{childList:true,characterData:true,subtree:true})}
}

/* 2. 藝術家索引上方：長說明收合、工具列分組 */
function tidyGalleryTop(){
  const intro=$("#gallery>h2+p.muted");
  if(intro&&!intro.classList.contains("gallery-intro")){
    intro.classList.add("gallery-intro");intro.id="galleryIntro";
    const btn=document.createElement("button");btn.type="button";btn.className="intro-toggle";
    btn.setAttribute("aria-controls","galleryIntro");btn.setAttribute("aria-expanded","false");btn.textContent="展開閱讀說明";
    btn.addEventListener("click",()=>{const open=intro.classList.toggle("is-open");btn.setAttribute("aria-expanded",open);btn.textContent=open?"收合閱讀說明":"展開閱讀說明"});
    intro.after(btn);
  }
  const bar=$("#gallery .toolbar");
  if(bar&&!bar.querySelector(".toolbar-options")){
    const opts=document.createElement("div");opts.className="toolbar-options";
    const label=bar.querySelector('label[for="readingMode"]'),mode=$("#readingMode");
    for(const el of [$("#theme"),$("#sort"),$("#onlySaved")])if(el)opts.appendChild(el);
    if(label&&mode){const wrap=document.createElement("span");wrap.className="toolbar-mode";wrap.append(label,mode);opts.appendChild(wrap)}
    bar.appendChild(opts);
  }
}

/* 3. 藝術家索引：展區編號標題＋作品縮圖卡（桌面）／清單列（手機） */
function enhanceIndex(){
  const root=$("#artistIndex");if(!root)return;
  root.querySelectorAll(".artist-group:not([data-zone])").forEach(d=>{
    const s=d.querySelector("summary"),m=s?.textContent.trim().match(/^(.*?)\s*·\s*(\d+)\s*位$/);
    const n=m?GROUPS.findIndex(g=>g[0]===m[1])+1:0;
    d.dataset.zone=n||"";
    if(m)s.innerHTML=(n?'<span class="zone-num">'+String(n).padStart(2,"0")+'</span>':'')+'<span class="zone-name">'+esc(m[1])+'</span><span class="zone-count">'+m[2]+' 位畫家</span>';
  });
  root.querySelectorAll(".artist-link:not([data-polished])").forEach(b=>{
    b.dataset.polished="";
    const name=b.dataset.artist,[zh,en]=splitName(name),works=worksOf(name),life=BIOS[name]?.life||"";
    const lead=works.find(a=>sourcesOf(a).length),portrait=portraitOf(name);
    b.innerHTML='<span class="ai-thumb"><span class="ai-mono" aria-hidden="true">'+esc(zh.charAt(0))+'</span></span>'
      +'<span class="ai-body">'+(portrait?'<img class="artist-index-portrait" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" src="'+esc(portrait)+'">':'')
      +'<span class="ai-text"><strong class="ai-zh">'+esc(zh)+'</strong>'+(en?'<span class="ai-en">'+esc(en)+'</span>':'')
      +'<span class="ai-meta">'+(life?esc(life)+' · ':'')+works.length+' 件展品</span></span></span>';
    b.setAttribute("aria-label",name+"，"+works.length+" 件本展作品");
    const thumb=b.querySelector(".ai-thumb"),pImg=b.querySelector(".artist-index-portrait");
    if(pImg)pImg.addEventListener("error",()=>{pImg.hidden=true});
    const newImg=()=>{const img=document.createElement("img");img.alt="";img.loading="lazy";img.decoding="async";img.referrerPolicy="no-referrer";thumb.appendChild(img);return img};
    const empty=()=>{thumb.querySelector("img")?.remove();thumb.classList.add("is-empty")};
    const fallbackToPortrait=()=>{
      thumb.querySelector("img")?.remove();
      if(!portrait)return empty();
      thumb.classList.add("is-portrait");
      const img=newImg();img.addEventListener("error",empty,{once:true});img.src=portrait;
    };
    if(lead)chainImage(newImg(),sourcesOf(lead),fallbackToPortrait);
    else fallbackToPortrait();
  });
}

/* 4. 畫派流變（手機）：以直式年代清單取代需要橫向拖曳的族譜圖；完整圖可按鈕展開 */
function enhanceMovementIndex(){
  const idx=$("#movementIndex");if(!idx)return;
  const scroll=idx.querySelector(".movement-map-scroll");
  if(!scroll||idx.querySelector(".movement-timeline"))return;
  const map=window.MOVEMENT_MAP||{nodes:[],edges:[]},MV=window.ART_MOVEMENTS||[];
  const label=new Map(map.nodes.map(n=>[n[0],n[3]]));
  const nodes=[...map.nodes].sort((a,b)=>a[1]-b[1]||a[2]-b[2]);
  const items=nodes.map(([id,year,lane,name])=>{
    const m=MV.find(x=>x.id===id);
    const from=map.edges.filter(e=>e[1]===id);
    const solid=from.filter(e=>e[2]==="solid").map(e=>label.get(e[0])).filter(Boolean);
    const dash=from.filter(e=>e[2]!=="solid").map(e=>label.get(e[0])).filter(Boolean);
    const rel=(solid.length?'<span class="mt-rel mt-solid">承接　'+esc(solid.join("、"))+'</span>':'')+(dash.length?'<span class="mt-rel mt-dash">受影響　'+esc(dash.join("、"))+'</span>':'');
    return '<li class="mt-item"><span class="mt-year">'+year+'</span><a class="mt-card" href="#movement-'+esc(id)+'" data-movement="'+esc(id)+'"><strong>'+esc(name)+'</strong><small>'+(m?esc(m.en)+' · '+m.artists.length+' 位本展畫家':'')+'</small>'+rel+'</a></li>';
  }).join("");
  scroll.insertAdjacentHTML("beforebegin",'<ol class="movement-timeline" aria-label="1840–1960 畫派年代清單">'+items+'</ol><button type="button" class="map-toggle" aria-expanded="false">查看完整族譜圖（可橫向滑動）</button>');
  const btn=idx.querySelector(".map-toggle");
  btn.addEventListener("click",()=>{const open=idx.classList.toggle("show-map");btn.setAttribute("aria-expanded",open);btn.textContent=open?"收合完整族譜圖":"查看完整族譜圖（可橫向滑動）";if(open)scroll.scrollIntoView({behavior:"smooth",block:"start"})});
}

function observe(sel,fn){const el=$(sel);if(!el)return;safe(sel,fn);new MutationObserver(()=>safe(sel,fn)).observe(el,{childList:true})}

safe("hero",buildHero);
safe("gallery-top",tidyGalleryTop);
observe("#artistIndex",enhanceIndex);
observe("#movementIndex",enhanceMovementIndex);
document.documentElement.classList.add("polish-ready");
})();
