// Keep a single media element so that the next stop inherits the listener's playback rate.
const openTour = (() => {
  const panel = document.getElementById('audio');
  const ui = name => document.getElementById('tour' + name);
  const media = ui('Sound'), seek = ui('Seek'), play = ui('Play');
  const programs = TOUR_PROGRAM;
  const clock = v => Math.floor(v / 60) + ':' + String(Math.floor(v % 60)).padStart(2, '0');
  const artists = {"2227": "雷諾瓦", "dubourg": "杜布爾", "degas": "竇加", "2222": "莫莉索", "2091": "弗斯曼", "2089": "畢沙羅", "2097": "蔡斯", "2099": "蔡斯", "2101": "范．戈爾德", "2105": "華納", "2107": "卡耶博特", "2108": "雷諾瓦", "2110": "希區考克", "2112": "普倫德加斯特", "2128": "梵谷", "2130": "莫內", "2135": "塞尚", "2115": "高更", "2117": "惠斯勒", "2119": "席涅克", "bonnard": "博納爾", "henri": "亨利", "2124": "德勞內", "2127": "莫迪里亞尼", "2138": "畢卡索", "2132": "馬諦斯", "2141": "維亞爾", "2139": "貝克曼", "2144": "德．基里訶", "2231": "布勒東", "2225": "米勒", "2224": "馬內"};
  // Each label links to its first cue, including stops inside a shared recording.
  const AUDIO_NO = {"2089": "104", "2091": "105", "2097": "111", "2099": "112", "2101": "113", "2105": "114", "2107": "115", "2108": "116", "2110": "117", "2112": "118", "2115": "123", "2117": "124", "2119": "125", "2124": "129", "2127": "130", "2128": "120", "2130": "121", "2132": "132", "2135": "122", "2138": "131", "2139": "134", "2141": "133", "2144": "135", "2147": "141", "2149": "142", "2151": "143", "2152": "143", "2154": "145", "2156": "146", "2157": "147", "2161": "149", "2162": "148", "2164": "150", "2166": "139", "2168": "140", "2170": "137", "2172": "138", "2174": "151", "2181": "154", "2184": "160", "2191": "155", "2192": "156", "2222": "110", "2224": "107", "2225": "103", "2227": "106", "2231": "102", "dubourg": "108", "degas": "109", "bonnard": "126", "henri": "127", "sheeler": "152", "crawford": "153", "bolotowsky": "157", "mondrian": "158", "greene": "159", "synchromy": "161"};
  const num = id => AUDIO_NO[id]||by(id).number;
  const stops = programs.flatMap((p,k)=>p.chapters.flatMap((c,j)=>{
    if(j && c.work===p.chapters[j-1].work)return [];
    const work=by(c.work);
    return [{k,at:c.at,id:c.work,number:num(c.work),title:work.title}];
  }));
  const sources = {
    breton:['托雷多美術館 · 模特兒身分及館方轉引的 1888 年評論',by('2231').url],
    waller:['延伸閱讀 · Susan Waller（2008） 米勒與布勒東的鄉間畫室及農民模特兒','https://academic.oup.com/arthistory/article-abstract/31/2/187/7277684'],
    archive:['布勒東家族檔案 · 作品目錄 P1887-04，創作年份與展覽紀錄','https://julesbreton.com/letoile-du-berger/'],
    millet:['托雷多美術館 · 鐵路工程、筆觸及米勒自述',by('2225').url],
    getty:['蓋蒂博物館 · 米勒於 1849 年移居巴比松','https://www.getty.edu/art/collection/person/103JZS'],
    manet:['托雷多美術館 · 沙龍評論、普魯斯特回憶與畫面裂紋',by('2224').url],
    zola:['奧賽美術館 · 馬內《左拉》，1868 年（展外比較）','https://www.musee-orsay.fr/en/artworks/emile-zola-713'],
    nga:['美國國家藝廊 · 馬內與維拉斯奎茲、色塊並置','https://www.nga.gov/artworks/provenance/1506-edouard-manet'],
    renoir:["托雷多美術館 · 模特兒阿琳、重複使用的畫布與另一版本",by('2227').url],
    met_renoir:["大都會博物館 · 雷諾瓦：瓷器畫工、格萊爾畫室、羅浮宮臨摹與義大利之旅","https://www.metmuseum.org/essays/auguste-renoir-1841-1919"],
    frick:["弗里克收藏館 · 雷諾瓦年表 1841–1886","https://www.frick.org/exhibitions/renoir/chronology"],
    sothebys_renoir:["蘇富比 · 雷諾瓦與阿琳．夏里戈","https://www.sothebys.com/en/articles/21-facts-about-pierre-auguste-renoir"],
    christies_renoir:["佳士得 · 雷諾瓦 1881–1882 年的旅行與華格納肖像","https://www.christies.com.cn/en/stories/10-things-to-know-about-renoir-a8d8c692ac9d4b01a803854cde63585e"],
    worldhistory_renoir:["世界歷史百科 · 雷諾瓦的家庭背景","https://www.worldhistory.org/Pierre-Auguste_Renoir/"],
    smithsonian_renoir:["史密森尼學會講座年表 · 阿琳的家鄉艾索瓦","https://smithsonianassociates.org/ticketing/attachments/257030/pdf/Renoir-Hand-Out"],
    wiki_renoir:["維基百科 · 雷諾瓦（長子皮耶出生年份）","https://en.wikipedia.org/wiki/Pierre-Auguste_Renoir"],
    gac_batignolles:["奧賽美術館（Google 藝術與文化）· 方丹－拉圖《巴提紐勒的畫室》","https://artsandculture.google.com/asset/PwGDbjLwp5UCWw"],
    met_degas:["大都會博物館 · 竇加：訓練、義大利與印象派展覽","https://www.metmuseum.org/essays/edgar-degas-1834-1917-painting-and-drawing"],
    met_vase:["大都會博物館 · 竇加《坐在花瓶旁的女人》（1865，展外比較）","https://www.metmuseum.org/art/collection/search/436121"],
    smithsonian_morisot:["史密森尼雜誌 · 馬內與莫莉索：《陽台》與相互影響","https://www.smithsonianmag.com/smart-news/see-how-manet-and-morisots-creative-friendship-influenced-their-artistic-styles-180987574/"],
    wiki_dubourg:["維基百科 · 杜布爾（方丹－拉圖 1873 年首幅肖像）","https://en.wikipedia.org/wiki/Victoria_Dubourg"],
    nmwa:["東京國立西洋美術館 · 杜布爾《花卉》（松方收藏）","https://collection.nmwa.go.jp/en/P.1959-0088.html"],
    culture_morisot:["法國文化部 · 莫莉索生平、署名、回顧展與國家收藏","https://www.culture.gouv.fr/switchToLanguage/263136/fre-FR"],
    nga_degas:["美國國家藝廊 · 竇加的家族與美國之行","https://www.nga.gov/features/slideshows/edgar-degas.html"],
    dubourg:["托雷多美術館 · 杜布爾靜物、與方丹－拉圖相識及女畫家處境",by('dubourg').url],
    culture_dubourg:["法國文化部 · 杜布爾：沙龍、國家委託與收購、婚姻與勳章","https://www.culture.gouv.fr/Sites-thematiques/Musees/Les-musees-en-France/Les-collections-des-musees-de-France/Decouvrir-les-collections/Les-femmes-artistes-sortent-de-leur-reserve/Icones/Dubourg-Victoria"],
    aware_dubourg:["AWARE 女性藝術家檔案 · 杜布爾：臨摹證、訂婚靜物與作品目錄","https://awarewomenartists.com/en/artiste/victoria-dubourg/"],
    degas:["托雷多美術館 · 竇加的習作、被覆蓋的畫框與丁香",by('degas').url],
    cleveland:["克里夫蘭美術館 · 竇加《維多利亞．杜布爾》素描","https://www.clevelandart.org/art/1951.483"],
    metvisit:["大都會博物館 · 《馬內／竇加》展覽導覽","https://www.metmuseum.org/exhibitions/manet-degas/visiting-guide"],
    metpod:["大都會博物館 · 《馬內／竇加》Podcast：被割開的肖像","https://www.metmuseum.org/perspectives/manet-degas-audio"],
    morisot:["托雷多美術館 · 莫莉索生平、人物辨識與水彩般的筆觸",by('2222').url],
    agsa:["南澳美術館 · 托雷多館藏巡展語音導覽第 84 站（莫莉索）","https://www.agsa.sa.gov.au/whats-on/exhibitions/monet-to-matisse-defying-tradition/monet-to-matisse-audio-guide/self-guided-audio/stop/84/"],
    ng_morisot:["英國國家美術館 · 莫莉索生平與參展紀錄","https://www.nationalgallery.org.uk/artists/berthe-morisot"],
    marmottan:["瑪摩丹美術館 · 1868 年方丹－拉圖在羅浮宮介紹馬內與莫莉索","https://www.marmottan.fr/en/notice/6086"],
    artuk_pissarro:["Art UK · 畢沙羅：八屆聯展、蓬圖瓦茲與埃拉尼","https://artuk.org/discover/artists/pissarro-camille-18301903"],
    christies_pissarro:["佳士得 · 于斯曼評 1882 年第七屆印象派展","https://www.christies.com.cn/lot/lot-5289385"],
    fubon104:["富邦美術館數位導覽 · 104《休憩中的農民》","https://www.fubonartmuseum.org/DigiGuideArtwork?Guide_PKNO=X008E0Q6&PKNO=X008E8JE"],
    fubon110:["富邦美術館數位導覽 · 110《在莫爾庫爾的花園中》","https://www.fubonartmuseum.org/DigiGuideArtwork?Guide_PKNO=X008E0Q6&PKNO=X008E9Y4"],
    fubon137:["富邦美術館數位導覽 · 137《靜物》","https://www.fubonartmuseum.org/DigiGuideArtwork?Guide_PKNO=X008E0Q6&PKNO=X008E9YV"],
    pissarro:["托雷多美術館 · 《農民休憩》說明與展覽紀錄",by('2089').url],
    wh_pissarro:["世界歷史百科 · 畢沙羅：求學、普法戰爭損失、高更與點描","https://www.worldhistory.org/Camille_Pissarro/"],
    chase111:["托雷多美術館 · 《戶外早餐》人物與道具",by('2097').url],
    crystal_chase:["水晶橋美國藝術博物館 · 蔡斯的學生風格各異","https://crystalbridges.emuseum.com/people/27/william-merritt-chase"],
    fubon105:["富邦美術館數位導覽 · 105《在花園裡》","https://www.fubonartmuseum.org/DigiGuideArtwork?Guide_PKNO=X008E0Q6&PKNO=X008E8JF"],
    fubon111:["富邦美術館數位導覽 · 111《戶外早餐》","https://www.fubonartmuseum.org/DigiGuideArtwork?Guide_PKNO=X008E0Q6&PKNO=X008E9Y5"],
    fubon112:["富邦美術館數位導覽 · 112《辛納科克海灘附近》","https://www.fubonartmuseum.org/DigiGuideArtwork?Guide_PKNO=X008E0Q6&PKNO=X008E9Y6"],
    fubon113:["富邦美術館數位導覽 · 113《巴黎花市》","https://www.fubonartmuseum.org/DigiGuideArtwork?Guide_PKNO=X008E0Q6&PKNO=X008E9Y7"],
    fursman:["托雷多美術館 · 弗斯曼《在花園裡》展覽與入藏紀錄",by('2091').url],
    henri:["展牌與托雷多美術館 · 亨利與 1908 年「八人展」",by('henri').url],
    ilgov_fursman:["伊利諾州長官邸藝術收藏 · 弗斯曼的戶外人物畫與教學","https://governorsmansion.illinois.gov/exhibition/art-of-illinois/fine-arts/art.fursman-maizie-under-the-boughs.html"],
    illinois_fursman:["伊利諾歷史藝術計畫 · 弗斯曼在朱利安學院的戶外訓練","https://www.illinoisart.org/essays/frederick-frary-fursman"],
    jhmi_chase:["約翰霍普金斯醫學檔案館 · 蔡斯辛納科克故居列入國家史蹟名錄","https://medicalarchives.jhmi.edu/artist/william-merritt-chase/"],
    met_chase:["大都會博物館 · 蔡斯：慕尼黑、第十街、馬內、惠斯勒與辛納科克","https://www.metmuseum.org/essays/william-merritt-chase-1849-1916"],
    met_whistler_chase:["大都會博物館 · 蔡斯《惠斯勒像》（1885）","https://www.metmuseum.org/art/collection/search/10469"],
    norton_fursman:["Richard Norton Gallery · 1910 年創辦索格塔克夏季繪畫學校","https://richardnortongallery.com/artists/frederick-frary-fursman"],
    norton_fursman2:["Richard Norton Gallery · 2018 年弗斯曼個展《野獸派的色彩》","https://www.richardnortongallery.com/exhibitions/53-an-exhibition-of"],
    philbrook_chase:["菲爾布魯克美術館 · 蔡斯在贊助人力勸下開辦辛納科克學校","https://philbrook.emuseum.com/people/2938/william-merritt-chase"],
    phillips_chase:["菲利普斯收藏館 · 《戶外早餐》畫中人物與背景","https://phillipscollection.org/blog/2016-07-26-whos-who-william-merritt-chases-open-air-breakfast"],
    phillips_master:["菲利普斯收藏館 · 《蔡斯：現代大師》展覽","https://www.phillipscollection.org/event/2016-06-03-william-merritt-chase-modern-master"],
    questroyal_chase:["Questroyal Fine Art · 蔡斯接手比爾施塔特的第十街畫室","https://www.questroyalfineart.com/artist/william-merritt-chase/"],
    saam_chase:["史密森尼美國藝術博物館 · 蔡斯的教學與學生","https://americanart.si.edu/node/72"],
    schwartz_fursman:["Schwartz Collection · 弗斯曼在布列塔尼海岸寫生","https://schwartzcollection.com/artist/frederick-fursman/"],
    smithsonian_chase:["史密森尼雜誌 · 蔡斯第十街畫室的收藏","https://www.smithsonianmag.com/arts-culture/william-merritt-chase-71963962/"],
    wiki_chase:["維基百科 · 蔡斯：婚姻與八個孩子","https://en.wikipedia.org/wiki/William_Merritt_Chase"],
    wiki_fursman:["維基百科 · 弗斯曼：出生、學歷與奧克斯堡學校","https://en.wikipedia.org/wiki/Frederick_F._Fursman"],
    wisc_oxbow:["威斯康辛大學數位典藏 · 密爾瓦基早期德裔美籍藝術家：奧克斯堡學校","https://search.library.wisc.edu/digital/API3UUO6QQKQPD8V/text/ADDZ7IZ7EZ6RUI8B"]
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
    ui('Subject').innerHTML='<span>'+esc(num(c.work))+'</span>'+esc(work.title);
    ui('Piece').textContent=artists[c.work]+'　·　'+work.year+' 年';
    panel.querySelectorAll('[data-stop]').forEach(b=>b.setAttribute('aria-current',b.dataset.stop===num(c.work)));
    if(!panel.hidden && /^#audio-\d+$/.test(location.hash))route();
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
    media.src='audio/'+track.id+'.mp3?v=59';
    media.load();
    changeRate();
    ui('Kind').textContent='畫家第一人稱導覽';
    panel.querySelector('.tour-meta span:last-child').textContent=track.voice||'台灣華語 · AI 配音';
    ui('Time').textContent=clock(Math.round(track.duration));
    panel.querySelector('.tour-wave svg').innerHTML=track.bars.map((v,i)=>
      '<rect x="'+(i*4+1)+'" y="'+(50-v/2)+'" rx="1" width="2.3" height="'+v+'"/>').join('');
    ui('Chapters').innerHTML=track.chapters.map(c=>'<button data-at="'+c.at+'"><time>'+clock(c.at)+'</time><span>'+esc(c.title)+'</span></button>').join('');
    const works=[...new Set(track.chapters.map(c=>c.work))];
    ui('Works').innerHTML=works.map(id=>'<button data-jump="'+id+'">《'+esc(by(id).title)+'》詳解 ↗</button>').join('');
    ui('Script').innerHTML=track.lines.map((l,i)=>{
      const h=track.chapters[l.chapter];
      return ((i===0||l.chapter!==track.lines[i-1].chapter)?'<h4>'+esc(num(h.work))+'　'+esc(h.title)+'</h4>':'')+
        '<button data-at="'+l.at+'"><time>'+clock(l.at)+'</time><span><b>'+esc(l.speaker)+' · '+esc(l.kind)+'</b>'+esc(l.text)+'</span></button>';
    }).join('');
    const refs=[...new Set(track.lines.map(l=>l.source).filter(Boolean))].map(key=>sources[key]);
    if(k===0)refs.push(sources.waller);
    ui('Refs').innerHTML=refs.map(([label,url])=>'<a href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(label)+' ↗</a>').join('')+
      '<a href="audio/'+track.id+'.mp3?v=59" target="_blank" rel="noopener">開啟本段音檔 ↗</a>';
    refresh(at);state();
    if(resume) start();
  }
  function route(){
    const target='#audio-'+num(track.chapters[chapter].work);
    if(location.hash!==target)history.replaceState(null,'',target);
  }
  ui('Numbers').innerHTML=stops.map(s=>'<button data-stop="'+s.number+'"><strong>'+s.number+'</strong>'+artists[s.id]+'</button>').join('');
  ui('Tracks').innerHTML=stops.map((s,i)=>{
    const next=stops[i+1], end=next?.k===s.k?next.at:programs[s.k].duration;
    return '<button data-stop="'+s.number+'"><b>'+s.number+'</b><span><strong>'+esc(s.title)+'</strong><small>'+
      artists[s.id]+' · '+(new Set(programs[s.k].chapters.map(c=>c.work)).size>1?'雙幅接力':'單幅導覽')+'</small></span><time>'+clock(Math.round(end-s.at))+'</time></button>';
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
  window.addEventListener('hashchange',()=>{if(/^#audio(?:-\w+)?$/.test(location.hash))open(location.hash)});
  return open;
})();
