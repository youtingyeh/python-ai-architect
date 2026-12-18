const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{parseHTML}=require('linkedom');
const {readTo}=require('./reading-helper.cjs');
const html=fs.readFileSync('study.html','utf8');
const FILES=['study-data.js','study-decision.js','study-gaps.js','glossary.js','ai-levels.js','study.js'];
function boot(hash='',files=FILES){
  // linkedom's window falls back to the Node global, so data from an earlier boot would leak into the next one.
  delete globalThis.AI_LEVELS;
  const {window}=parseHTML(html),saved={};
  for(const id of ['stage','search'])Object.defineProperty(window.document.querySelector('#'+id),'value',{value:'',writable:true});
  const location={hash};
  const ctx={window,document:window.document,location,localStorage:{getItem:k=>saved[k]||null,setItem:(k,v)=>saved[k]=v},Blob,URL,setTimeout};
  vm.createContext(ctx);
  for(const file of files)vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
  const go=h=>{location.hash='#'+h;window.dispatchEvent(new window.Event('hashchange'));};
  return {window,d:window.document,go};
}

test('AI track is ordered by level: every lesson has one home sub-stage and homes never go backwards',()=>{
  const {window}=boot();
  const A=window.AI_LEVELS,S=window.STUDY,byId=new Map(S.map(l=>[l.id,l]));
  assert.equal(Array.from(A.levels,v=>v.id).join(),'L0,L1,L2,L3,L4,L5,L6,L7');
  assert.ok(Array.from(A.levels).every(v=>!('extra' in v)),'levels are one continuous path');
  const subs=Array.from(A.levels).flatMap(v=>Array.from(v.subs));
  for(const v of A.levels)assert.ok(v.subs.length>=2&&v.subs.every((s,k)=>s.id===v.id+'-'+(k+1)),v.id);
  const home=new Map();
  subs.forEach((s,k)=>{
    for(const key of ['title','can','eg','evidence','check'])assert.ok(String(s[key]||'').length>=(key==='title'?4:12),s.id+' '+key);
    assert.ok(s.core.length>0,s.id+' needs a core lesson');
    for(const id of [...s.core,...(s.support||[])]){
      assert.ok(!home.has(id),`${id} is placed in two sub-stages`);
      assert.ok(byId.has(id),'unknown lesson '+id);
      assert.equal(byId.get(id).track,'ai',id+' must be an AI lesson');
      home.set(id,k);
    }
    for(const id of s.related||[]){assert.ok(byId.has(id),'unknown related lesson '+id);assert.ok(![...s.core,...(s.support||[])].includes(id),id);}
    for(const id of s.cross||[]){assert.ok(byId.has(id),'unknown cross lesson '+id);assert.equal(byId.get(id).track,'decision',id);}
  });
  const ai=S.filter(l=>l.track==='ai');
  let last=0;
  for(const l of ai){
    assert.ok(home.has(l.id),`AI lesson ${l.id} has no home sub-stage in ai-levels.js`);
    assert.ok(home.get(l.id)>=last,`${l.id} (${subs[home.get(l.id)].id}) comes after a lesson of ${subs[last].id}; reorder scripts/study-data.orig.js or ai-levels.js`);
    last=home.get(l.id);
  }
  assert.equal(home.size,ai.length);
  for(const l of ai)assert.ok(l.stage.startsWith(subs[home.get(l.id)].id.slice(0,2)+' '),`${l.id} stage should start with its level`);
});

test('every AI lesson has a bridge whose prev is the actual previous lesson',()=>{
  const {window}=boot();
  const ai=window.STUDY.filter(l=>l.track==='ai'),B=window.AI_LEVELS.bridges;
  assert.equal(Object.keys(B).length,ai.length);
  ai.forEach((l,i)=>{
    const b=B[l.id];
    assert.ok(b,'missing bridge for '+l.id);
    assert.equal(b.prev||null,i?ai[i-1].id:null,`bridge of ${l.id} was written after ${b.prev}, but the previous lesson is now ${ai[i-1]?.id}; rewrite the bridge`);
    assert.ok(b.text.length>=30&&b.text.length<=200,l.id+' bridge length '+b.text.length);
    assert.ok(!/\{(?!prev\}|L1\})[^}]*\}/.test(b.text),l.id+' unknown placeholder');
  });
});

test('levels page renders every sub-stage, one cell per AI lesson in order, and working links',()=>{
  const {window,d,go}=boot();
  go('ai-levels');
  const page=d.querySelector('#lesson');
  assert.match(page.querySelector('h2').textContent,/L0～L7/);
  const subs=Array.from(window.AI_LEVELS.levels).flatMap(v=>Array.from(v.subs));
  assert.equal(page.querySelectorAll('.lv-sub').length,subs.length);
  const ai=window.STUDY.filter(l=>l.track==='ai');
  const cells=[...page.querySelectorAll('.lv-strip .lv-cell')];
  assert.deepEqual(cells.map(a=>a.getAttribute('href').slice(1)),Array.from(ai,l=>l.id));
  const rows=[...page.querySelectorAll('.lv-plan tbody tr')].map(r=>r.textContent);
  assert.equal(rows.length,8);
  assert.match(rows[0],/L0.*第 1～20 課/);
  assert.match(rows[1],/L1.*第 21～25 課（含 22A）/);
  assert.match(rows[7],/L7.*第 80～81 課/);
  assert.match(page.querySelector('.lv-caveat').textContent,/不等於達到那一級/);
  const ids=new Set(window.STUDY.map(l=>l.id));
  for(const a of page.querySelectorAll('.lv-lessons a'))assert.ok(ids.has(a.getAttribute('href').slice(1)),a.getAttribute('href'));
  for(const k of ['L0','L0-1','L3-2','L6-3','L7-2'])assert.ok(page.querySelector('#lv-'+k),k);
  go('ai-levels/L3-2');
  assert.equal(d.querySelectorAll('#lesson .lv-sub').length,subs.length);
  assert.ok(d.title.startsWith('AI 能力分階'));
});

test('lesson pages show sub-stage, bridge from the previous lesson and a preview of the next one',()=>{
  const {d,go}=boot();
  go('ms-lesson-17');
  assert.match(d.querySelector('#lesson .lv-chip').textContent,/L3-2/);
  assert.match(d.querySelector('#lesson .lv-note').textContent,/核心課/);
  const [bridge,next]=d.querySelectorAll('#lesson .lv-bridge');
  assert.match(bridge.textContent,/承接/);
  assert.equal(next.querySelector('a').getAttribute('href'),'#ext-harness');
  assert.match(next.textContent,/本課/);
  go('ext-tensor');
  assert.match(d.querySelector('#lesson .lv-chip').textContent,/L0-1/);
  assert.equal(d.querySelector('#lesson .lv-bridge a').getAttribute('href'),'#ext-orientation');
  go('ext-orientation');
  assert.match(d.querySelector('#lesson .lv-bridge').textContent,/起點/);
  assert.doesNotMatch(d.querySelector('#lesson').textContent,/可先跳過|直接跳到|本站自訂/);
  go('adv1');
  assert.ok([...d.querySelectorAll('#lesson .lv-note a')].some(a=>a.getAttribute('href')==='#ai-levels/L4-3'),'adv1 also supports L4-3');
  go('ai-physical1');
  assert.equal(d.querySelectorAll('#lesson .lv-bridge').length,1,'last AI lesson has no next preview');
  go('w1');
  assert.ok(d.querySelector('#lesson .lv-chip')===null,'no level chip on other tracks');
  assert.ok(d.querySelector('#lesson .lv-bridge')===null,'no bridge on other tracks');
  assert.ok(d.querySelector('#units .lv-tag'),'catalog shows level tags');
  const search=d.querySelector('#search');search.value='L6-1';search.dispatchEvent(new d.defaultView.Event('input'));
  const hits=[...d.querySelectorAll('#units a')].map(a=>a.getAttribute('href').slice(1));
  assert.ok(hits.includes('adv3'),hits.join());
});

test('page degrades gracefully without ai-levels.js and the file is loaded and deployed',()=>{
  const {d,go}=boot('',FILES.filter(f=>f!=='ai-levels.js'));
  go('ms-lesson-17');
  assert.ok(d.querySelector('#lesson .lv-chip')===null,'no level chip expected');
  assert.ok(d.querySelector('#lesson .lv-bridge')===null,'no bridge expected');
  go('ai-levels');
  assert.match(d.querySelector('#lesson').textContent,/沒有載入/);
  const scripts=[...html.matchAll(/<script defer src="([^"?]+)/g)].map(m=>m[1]);
  assert.ok(scripts.indexOf('ai-levels.js')>=0&&scripts.indexOf('ai-levels.js')<scripts.indexOf('study.js'));
  const copy=fs.readFileSync('.github/workflows/pages.yml','utf8').split('\n').find(l=>l.trim().startsWith('cp study.html'));
  assert.ok(copy.includes('ai-levels.js'));
  assert.ok(html.includes('href="#ai-levels"'));
});

test('quiz wording fixes keep old grades through a chain of reviewed versions',()=>{
  delete globalThis.AI_LEVELS;
  const {window}=parseHTML(html),saved={};
  for(const id of ['stage','search'])Object.defineProperty(window.document.querySelector('#'+id),'value',{value:'',writable:true});
  const ctx={window,document:window.document,location:{hash:''},localStorage:{getItem:k=>saved[k]||null,setItem:(k,v)=>saved[k]=v},Blob,URL,setTimeout};
  vm.createContext(ctx);
  for(const f of ['study-data.js','study-decision.js','study-gaps.js','glossary.js','ai-levels.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
  const l=window.STUDY.find(x=>x.id==='adv3'),n=l.quiz.length;
  l.quizCompatibility=[{from:'v-old',to:'v-mid'},{from:'v-mid',to:l.quizVersion}];
  const answers=l.quiz.map(q=>q.answer);
  saved['python-ai-reading-v1']=JSON.stringify({version:1,last:'adv3',lessons:{
    adv3:{quizVersion:'v-old',answers,graded:true,bookmark:0},
    adv4:{quizVersion:'v-unknown',answers:window.STUDY.find(x=>x.id==='adv4').quiz.map(q=>q.answer),graded:true,bookmark:0}}});
  vm.runInContext(fs.readFileSync('study.js','utf8'),ctx,{filename:'study.js'});
  readTo(window,0,0.4);
  const state=JSON.parse(saved['python-ai-reading-v1']).lessons;
  assert.equal(state.adv3.graded,true,'chained migration keeps the grade');
  assert.equal(state.adv3.answers.length,n);
  assert.equal(state.adv4.graded,false,'unknown versions are not trusted');
});

test('lesson numbers in prose link to the lesson, but not inside code, links or external course numbers',()=>{
  const {d,go}=boot();
  go('w37');
  const refs=[...d.querySelectorAll('#lesson .lesson-prose a.lesson-ref')];
  assert.ok(refs.some(a=>a.getAttribute('href')==='#w31'&&/第 112 課/.test(a.textContent)),'第 112 課 links to w31');
  go('ms-lesson-11');
  const prose=d.querySelector('#lesson .lesson-prose').innerHTML;
  assert.match(prose,/Beginners》第 11 課/,'external course number stays plain text');
  for(const k of ['ext-agent-patterns','adv5','ai-physical1','decision-voi']){
    go(k);
    assert.equal(d.querySelectorAll('#lesson a a, #lesson pre a.lesson-ref, #lesson code a.lesson-ref').length,0,k);
  }
  go('ai-physical1');
  const hrefs=[...d.querySelectorAll('#lesson .lesson-prose a.lesson-ref')].map(a=>a.getAttribute('href'));
  for(const id of ['#ext-orientation','#ext-project-choice','#ai-frontier1'])assert.ok(hrefs.includes(id),id);
  go('ms-lesson-04');
  assert.ok([...d.querySelectorAll('#lesson a.lesson-ref')].every(a=>/^#[\w-]+$/.test(a.getAttribute('href'))));
});

test('research and frontier quizzes key the option their explanation defends',()=>{
  const {window}=boot();
  const key=id=>{for(const l of window.STUDY)for(const q of l.quiz)if(q.id===id)return q.options[q.answer];throw Error(id);};
  const expect={'ai-sci1-q2':'能被證明','ai-sci1-q3':'模型先推測','ai-sci2-q1':'自動檢查','ai-sci2-q2':'獨立的檢查','ai-sci3-q1':'DOI','ai-sci3-q2':'校正多重比較',
    'ai-frontier1-q2':'不忘記','ai-frontier1-q3':'追蹤方法','ai-physical1-q1':'長期可靠','ai-physical1-q2':'抽象表示','q-ai1-q1':'載入量子態','q-ai1-q2':'串流'};
  for(const [id,frag] of Object.entries(expect))assert.ok(key(id).includes(frag),id+' → '+key(id));
});

test('engineering map has 20 practical tasks, valid cross-track links and ungraded feedback',()=>{
  const {window,d,go}=boot('ai-levels/map');
  const groups=window.AI_LEVELS.engineering;
  assert.deepEqual(Array.from(groups,g=>g.skills.length),[6,5,5,4]);
  const ids=new Set(Array.from(window.STUDY,l=>l.id));
  const tracks=new Set();
  for(const [i,g] of groups.entries()){
    go('ai-levels/map/'+(i+1));
    assert.equal(d.querySelector('.em-areas [aria-current]').textContent.includes(g.title),true);
    assert.equal(d.querySelectorAll('.em-skill').length,g.skills.length);
    assert.equal(d.querySelectorAll('.em-skill a').length,2*g.skills.length);
    for(const [,task,check,links] of g.skills){
      assert.ok(task&&check);
      for(const id of links){
        assert.ok(ids.has(id),id);
        tracks.add(window.STUDY.find(l=>l.id===id).track);
      }
    }
    for(const [k,b] of [...d.querySelectorAll('.em-options button')].entries()){
      b.click();
      assert.ok(d.querySelector('.em-answer').textContent.includes(g.choices[k][1]));
      assert.equal(d.querySelector('.em-answer').classList.contains('em-ok'),k===g.answer);
      assert.equal(d.querySelectorAll('.em-options [aria-pressed=true]').length,1);
    }
  }
  assert.equal(tracks.size,3);
  assert.equal(d.querySelector('#ratio').textContent,'0%');
  go('ai-levels/map/999');
  assert.equal(d.querySelector('.em-skill summary span').textContent,'1.1');
  go('ai-physical1');
  assert.ok(d.querySelector('#lesson a[href="#ai-levels/map/1"]'));
});
