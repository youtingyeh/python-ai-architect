// Keep a single media element so that the next stop inherits the listener's playback rate.
const openTour = (() => {
  const panel = document.getElementById('audio');
  const ui = name => document.getElementById('tour' + name);
  const media = ui('Sound'), seek = ui('Seek'), play = ui('Play');
  const programs = TOUR_PROGRAM;
  const clock = v => Math.floor(v / 60) + ':' + String(Math.floor(v % 60)).padStart(2, '0');
  const artists = {'2231':'布勒東', '2225':'米勒', '2224':'馬內'};
  // Each label links to its first cue, including stops inside a shared recording.
  const stops = programs.flatMap((p,k)=>p.chapters.flatMap((c,j)=>{
    if(j && c.work===p.chapters[j-1].work)return [];
    const work=by(c.work);
    return [{k,at:c.at,id:c.work,number:work.number,title:work.title}];
  }));
  const sources = {
    breton:['托雷多美術館 · 模特兒身分及館方轉引的 1888 年評論',by('2231').url],
    waller:['延伸閱讀 · Susan Waller（2008） 米勒與布勒東的鄉間畫室及農民模特兒','https://academic.oup.com/arthistory/article-abstract/31/2/187/7277684'],
    archive:['布勒東家族檔案 · 作品目錄 P1887-04，創作年份與展覽紀錄','https://julesbreton.com/letoile-du-berger/'],
    millet:['托雷多美術館 · 鐵路工程、筆觸及米勒自述',by('2225').url],
    getty:['蓋蒂博物館 · 米勒於 1849 年移居巴比松','https://www.getty.edu/art/collection/person/103JZS'],
    manet:['托雷多美術館 · 沙龍評論、普魯斯特回憶與畫面裂紋',by('2224').url],
    zola:['奧賽美術館 · 馬內《左拉》，1868 年（展外比較）','https://www.musee-orsay.fr/en/artworks/emile-zola-713'],
    nga:['美國國家藝廊 · 馬內與維拉斯奎茲、色塊並置','https://www.nga.gov/artworks/provenance/1506-edouard-manet']
  };
  let index = -1, track, chapter = -1, line = -1, speed = 1, pending = null, serial = 0;
  const duration = () => Number.isFinite(media.duration) && media.duration > 0 ? media.duration : track.duration;
  const position = () => pending ?? media.currentTime;
  const show = message => { ui('Message').textContent = message; };
  function syncArt() {
    const art = ui('Art'), id = track.chapters[chapter].work;
    if (art.hidden || art.dataset.work === id) return;
    art.dataset.work = id;
    art.innerHTML = imageMarkup(by(id),true);
  }
  function refresh(t = position()) {
    if (!track) return;
    const total = duration();
    seek.max = total;
    seek.value = Math.min(total, t);
    seek.setAttribute('aria-valuetext', clock(t)+'，共 '+clock(total));
    ui('Now').textContent = clock(t);
    seek.parentElement.style.setProperty('--progress',Math.min(100,100*t/total)+'%');
    const next = track.lines.reduce((a,v,k) => v.at<=t ? k : a,0);
    if (next === line) return;
    line = next;
    const row = track.lines[line];
    ui('Speaker').textContent = row.speaker;
    ui('Category').textContent = row.kind;
    const proof=ui('Evidence');
    proof.replaceChildren();
    if(row.source){
      const [label,url]=sources[row.source];
      const link=document.createElement('a');
      link.href=url;
      link.target='_blank';
      link.rel='noopener noreferrer';
      link.textContent='查看出處 ↗';
      link.setAttribute('aria-label',label+'（新分頁）');
      proof.append(link);
    }else proof.textContent='本站分析';
    ui('Text').textContent = row.text;
    ui('Script').querySelectorAll('button').forEach((b,k) => b.setAttribute('aria-current',k===line));
    if(chapter === row.chapter) return;
    chapter = row.chapter;
    const c = track.chapters[chapter], work = by(c.work);
    ui('Subject').innerHTML='<span>'+esc(work.number)+'</span>'+esc(work.title);
    ui('Piece').textContent=artists[c.work]+'　·　'+work.year+' 年';
    panel.querySelectorAll('[data-stop]').forEach(b=>b.setAttribute('aria-current',b.dataset.stop===work.number));
    if(!panel.hidden && /^#audio-10[234]$/.test(location.hash))route();
    ui('Cue').textContent = c.title;
    syncArt();
    ui('Chapters').querySelectorAll('button').forEach((b,k) => b.setAttribute('aria-current',k===chapter));
    ui('Works').querySelectorAll('button').forEach(b=>b.classList.toggle('now',b.dataset.jump===c.work));
    ui('Prev').disabled = chapter===0 && index===0;
    ui('Next').disabled = chapter===track.chapters.length-1 && index===programs.length-1;
  }
  function changeRate() {
    media.defaultPlaybackRate = speed;
    media.playbackRate = speed;
    media.preservesPitch = true;
    ui('Speed').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.speed===speed));
  }
  function state() {
    const moving = !media.paused && !media.ended;
    play.classList.toggle('playing',moving);
    play.setAttribute('aria-label',moving?'暫停':media.ended?'重新播放':'播放');
  }
  function start(){
    const request=++serial;
    if (media.error) media.load();
    else if (media.ended) move(0);
    changeRate();
    show('');
    media.play().catch(err=>{
      if(request===serial && err.name!=='AbortError')
        show('未能播放，請再按一次播放鍵，或開啟下方的音檔。');
    });
  }
  function move(where){
    const t=Math.max(0,Math.min(where,duration()));
    if(media.readyState>=1) { pending=null; media.currentTime=t; }
    else { pending=t; if(media.networkState!==2) media.load(); }
    refresh(t);
  }
  function select(k, resume=false, at=0){
    ++serial;
    media.pause();
    index=k;
    track=programs[k];
    line=chapter=-1;
    pending=at || null;
    show('');
    media.src='audio/'+track.id+'.mp3?v=56';
    media.load();
    changeRate();
    ui('Kind').textContent='畫家第一人稱導覽';
    ui('Time').textContent=clock(Math.round(track.duration));
    panel.querySelector('.tour-wave svg').innerHTML=track.bars.map((v,i)=>
      '<rect x="'+(i*4+1)+'" y="'+(50-v/2)+'" rx="1" width="2.3" height="'+v+'"/>').join('');
    ui('Chapters').innerHTML=track.chapters.map(c=>'<button data-at="'+c.at+'"><time>'+clock(c.at)+'</time><span>'+esc(c.title)+'</span></button>').join('');
    const works=[...new Set(track.chapters.map(c=>c.work))];
    ui('Works').innerHTML=works.map(id=>'<button data-jump="'+id+'">《'+esc(by(id).title)+'》詳解 ↗</button>').join('');
    ui('Script').innerHTML=track.lines.map((l,i)=>{
      const h=track.chapters[l.chapter];
      return ((i===0||l.chapter!==track.lines[i-1].chapter)?'<h4>'+esc(by(h.work).number)+'　'+esc(h.title)+'</h4>':'')+
        '<button data-at="'+l.at+'"><time>'+clock(l.at)+'</time><span><b>'+esc(l.speaker)+' · '+esc(l.kind)+'</b>'+esc(l.text)+'</span></button>';
    }).join('');
    const refs=[...new Set(track.lines.map(l=>l.source).filter(Boolean))].map(key=>sources[key]);
    if(k===0)refs.push(sources.waller);
    ui('Refs').innerHTML=refs.map(([label,url])=>'<a href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(label)+' ↗</a>').join('')+
      '<a href="audio/'+track.id+'.mp3?v=56" target="_blank" rel="noopener">開啟本段音檔 ↗</a>';
    refresh(at);state();
    if(resume) start();
  }
  function route(){
    const target='#audio-'+by(track.chapters[chapter].work).number;
    if(location.hash!==target)history.replaceState(null,'',target);
  }
  ui('Numbers').innerHTML=stops.map(s=>'<button data-stop="'+s.number+'"><strong>'+s.number+'</strong>'+artists[s.id]+'</button>').join('');
  ui('Tracks').innerHTML=stops.map((s,i)=>{
    const next=stops[i+1], end=next?.k===s.k?next.at:programs[s.k].duration;
    return '<button data-stop="'+s.number+'"><b>'+s.number+'</b><span><strong>'+esc(s.title)+'</strong><small>'+
      artists[s.id]+' · '+(s.k===0?'雙幅接力':'單幅導覽')+'</small></span><time>'+clock(Math.round(end-s.at))+'</time></button>';
  }).join('');
  panel.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const d=b.dataset;
    if(b===play){ if(media.paused||media.ended)start();else media.pause(); }
    else if(b===ui('Sync')){
      ui('Art').hidden=!ui('Art').hidden;
      b.setAttribute('aria-pressed',!ui('Art').hidden);
      b.textContent=ui('Art').hidden?'同步看畫':'收起畫作';
      syncArt();
    }
    else if(d.speed){speed=Number(d.speed);changeRate();}
    else if(d.skip)move(position()+Number(d.skip));
    else if(d.stop){
      const dest=stops.find(s=>s.number===d.stop);
      if(index!==dest.k)select(dest.k,true,dest.at);
      else {move(dest.at);if(media.paused)start();}
      route();
      if(matchMedia('(max-width:899px)').matches)panel.scrollIntoView({block:'start',behavior:'instant'});
    }
    else if(d.at!==undefined){move(+d.at);if(media.paused)start();}
    else if(b===ui('Next') || b===ui('Prev')){
      const direction=b===ui('Next')?1:-1, dest=chapter+direction;
      if(track.chapters[dest])move(track.chapters[dest].at);
      else if(programs[index+direction]){
        const target=programs[index+direction];
        select(index+direction,!media.paused,direction===1?0:target.chapters[target.chapters.length-1].at);
        route();
      }
    }
  });
  media.addEventListener('loadedmetadata',()=>{ if(pending!==null)move(pending);changeRate();refresh(); });
  media.addEventListener('timeupdate',()=>refresh());
  media.addEventListener('waiting',()=>{if(!media.paused)show('正在載入語音…')});
  media.addEventListener('error',()=>show('音檔暫時無法載入，請重試或閱讀逐字稿。'));
  media.addEventListener('playing',()=>{show('');state();});
  media.addEventListener('play',state);
  media.addEventListener('pause',state);
  media.addEventListener('ended',()=>{
    state();
    if(!panel.hidden && ui('Chain').checked && programs[index+1]){select(index+1,true);route();}
    else show(index===programs.length-1?'本次試聽已結束。':'本段結束。');
  });
  seek.oninput=()=>move(Number(seek.value));
  function open(hash){
    showView('audio');
    const dest=stops.find(s=>hash==='#audio-'+s.number);
    const target=dest?.k ?? programs.findIndex(p=>hash==='#audio-'+p.id);
    if(target>=0 && target!==index)select(target,false,dest?.at);
    else if(index<0)select(0);
    else if(dest)move(dest.at);
    route();
    panel.scrollIntoView({block:'start',behavior:'instant'});
  }
  document.querySelector('[data-tour-link]').addEventListener('click',e=>{
    e.preventDefault(); open('#audio');route();
  });
  window.addEventListener('hashchange',()=>{if(/^#audio(?:-duo|-solo|-10[234])?$/.test(location.hash))open(location.hash)});
  return open;
})();
