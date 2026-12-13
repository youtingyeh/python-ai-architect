// Decorative exhibition signs. The actual works and their captions come from data.js.
const roomSigns = [
  '<circle fill="#d48d42" cx="61" cy="31" r="18"/><path fill="#a8ac78" d="M0 102Q57 45 112 65V112H0Z"/><path fill="#61785c" d="M0 98Q72 105 110 49V111H0Z"/><path fill="#374c3e" d="M31 111l3-39C18 64 35 8 37 3c5 22 13 62 2 69l-2 39zm46 0 1-27c-11-8 2-47 3-54 6 25 11 50 1 54v27Z"/><path fill="#fff1c9" d="M21 111q71-24 36-37 43 16-6 37Z"/>',
  '<circle fill="#f8d697" cx="35" cy="35" r="19"/><path fill="#849caa" d="M0 87l30-22 16 5 40-33 25 13v61H0Z"/><path fill="#34566b" d="M0 104l54-21 34 5 23-8v31H0Z"/><path fill="#fdf1d7" d="M68 18 41 78l26-4zm3 11 1 45 20 5Z"/><path fill="#b6583e" d="m37 82 57-1-13 8-31-1z"/><path stroke="#e9e7c9" stroke-width="2" d="M49 96h38m-28 6h30"/>',
  '<circle fill="#ebae75" cx="66" cy="53" r="46"/><path fill="#a95441" d="M1 110q45-11 25-49c-13-25 11-48 31-45 27 3 28 28 24 38l10 13-11 2q0 16-9 15l-12-1 3 28Z"/><path fill="#413447" d="M42 111Q61 77 52 53 45 35 72 20l-9-5C32 2 9 31 20 61q10 27-16 50Z"/><path fill="none" stroke="#fbe6c3" stroke-width="2" d="M72 22q-14 21-4 44l-8 3m12-17 8 1m-4 21 5 1"/>',
  '<path fill="#cfa459" d="M12 84Q30 12 110 21v90H2Z"/><path fill="#68614f" d="M0 94 111 75v36H0Z"/><path fill="#465770" d="M36 94Q14 53 40 44l2-33h14l2 34q22 9 5 49Z"/><path fill="#f9e5b7" d="M65 49h33q-11 16-2 24c9 9 7 22-4 27H66Q52 90 66 73q9-11-1-24Z"/><circle fill="#b95034" cx="32" cy="87" r="17"/><path fill="#333e35" d="M31 72q6-17 21-12-6 12-21 12Z"/>',
  '<path fill="#d4a24d" d="m6 99 22-84 78 26-17 69Z"/><circle fill="#bb5740" cx="76" cy="49" r="37"/><path fill="#454865" d="M26 110 85 9l-7 101Z"/><path fill="#778b82" d="m5 77 105-24v25L5 96Z"/><path stroke="#292d35" stroke-width="4" d="m25 11 72 100M4 65l104-23"/><circle fill="#eee5c8" cx="54" cy="68" r="13"/>'
];
function roomMenu(groups, sort) {
  const rooms = $('.rooms');
  rooms.hidden = sort !== 'visit' || !groups.length;
  rooms.innerHTML = EXHIBITION_GROUPS.map(([name], i) => {
    const count = groups.filter(g => g.group === i).length;
    return '<button class="room" data-room="'+i+'" '+(count?'':'disabled')+'><svg viewBox="0 0 110 110" aria-hidden="true">'+roomSigns[i]+'</svg><em>0'+(i+1)+'</em><strong>'+esc(name)+'</strong></button>';
  }).join('');
}
function scrollToEntry(el){
  el?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
$('.rooms').addEventListener('click',e=>{
  const b=e.target.closest('[data-room]');
  if(!b)return;
  const group=$('#room-'+b.dataset.room);
  if(!group)return;
  group.open=true;
  group.querySelector('summary').focus({preventScroll:true});
  scrollToEntry(group);
});
$('.brand').onclick=e=>{
  e.preventDefault();
  showView('gallery');
  selectedArtist=returnArtistName=null;
  render();
  history.replaceState(null,'',location.pathname+location.search);
  scrollToEntry(document.body);
};

const plates=['2130','2089','2097'];
let plate=0;
function showPlate(step) {
  plate=(plate+step+plates.length)%plates.length;
  const a=by(plates[plate]), cell=$('.canvas'), link=$('#plateLink');
  const sources=[...new Set([window.ART_IMAGE_CACHE?.[a.id],a.backupPhoto,a.photo,fieldPhoto(a)].filter(Boolean))];
  const picture=new Image();
  picture.alt='';
  picture.referrerPolicy='no-referrer';
  picture.fetchPriority='high';
  picture.onload=()=>{if(picture.isConnected){picture.classList.add('ready');link.textContent=a.artist.split(' ')[0]+'《'+a.title+'》局部 ↗'}};
  picture.onerror=()=>{if(sources.length)picture.src=sources.shift();else if(picture.isConnected)picture.remove()};
  cell.replaceChildren(picture);
  link.textContent='閱讀'+a.artist.split(' ')[0]+'《'+a.title+'》 ↗';
  link.href='#art-'+a.id;
  link.dataset.jump=a.id;
  $('#plateNumber').textContent='0'+(plate+1);
  picture.src=sources.shift();
}
document.querySelectorAll('[data-turn]').forEach(b=>b.onclick=()=>showPlate(+b.dataset.turn));
showPlate(0);

// Keep labels clear of nodes and other labels for both hover and keyboard use.
function placeCaptions(svg) {
  if (!svg) return;
  const {width,height}=svg.viewBox.baseVal;
  const boxes=Array.from(svg.querySelectorAll('.network-node rect'), el=>el.getBBox());
  const labels=Array.from(svg.querySelectorAll('.network-edge-caption'),g=>{
    const rect=g.querySelector('rect'), text=g.querySelector('text');
    return {rect,text,w:Math.max(+rect.getAttribute('width'),Math.ceil(text.getComputedTextLength())+12),
      x:+text.getAttribute('x'),y:+text.getAttribute('y')-4};
  });
  for(const {rect,text,w,x,y} of labels){
    let spot=null;
    for(let r=0; r<Math.max(width,height)&&!spot; r+=12){
      const steps=Math.max(1,Math.ceil(r*.45));
      for(let j=0; j<steps; j++){
        const a=j*2*Math.PI/steps, left=x+Math.cos(a)*r-w/2, top=y+Math.sin(a)*r-10;
        if(left<2||left+w>width-2||top<2||top+20>height-2)continue;
        if(boxes.some(b=>left<b.x+b.width+3&&left+w+3>b.x&&top<b.y+b.height+3&&top+23>b.y))continue;
        spot={x:left,y:top,width:w,height:20};
        break;
      }
    }
    if(!spot)continue;
    boxes.push(spot);
    rect.setAttribute('width',w);
    rect.setAttribute('x',spot.x);
    rect.setAttribute('y',spot.y);
    text.setAttribute('x',spot.x+w/2);
    text.setAttribute('y',spot.y+14);
  }
}
function addGraphTools(people,focus,edges) {
  const main=$('.network-main'), head=main.querySelector('h3');
  const bar=document.createElement('div');
  bar.className='people-shortcuts';
  const pick=document.createElement('select');
  pick.setAttribute('aria-label','選擇人物或機構');
  pick.add(new Option('選擇人物或機構', ''));
  for(const n of people) pick.add(new Option(n.label+' · '+networkStatusText[n.status],n.id));
  pick.value=focus||'';
  pick.onchange=()=>{
    networkFocus=pick.value;
    renderNetwork();
    scrollToEntry($('.network-main'));
    $('.people-shortcuts select').focus({preventScroll:true});
  };
  bar.append(pick);
  const records=main.querySelector('.network-evidence');
  const heading=records.previousElementSibling;
  const button=document.createElement('button');
  button.textContent='關係詳解（'+edges.length+'）↓';
  button.onclick=()=>{scrollToEntry(heading);heading.focus({preventScroll:true})};
  heading.tabIndex=-1;
  bar.append(button);
  head.before(bar);
  const graph=main.querySelector('.network-spatial-svg');
  if(graph){
    placeCaptions(graph);
    graph.parentElement.classList.toggle('pan',innerWidth<900);
  }
}
