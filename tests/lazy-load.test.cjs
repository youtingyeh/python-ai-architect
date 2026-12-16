// 頁面改成先載入精簡索引（study-index.js），打開某課才載入 lessons/<id>.js。
// 這裡確認：索引與完整資料一致、按需載入後畫面和一次載入全部時完全相同、全文搜尋與錯誤重試都正常。
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{parseHTML}=require('linkedom');
const html=fs.readFileSync('study.html','utf8');
const REST=['study-decision.js','study-gaps.js','glossary.js','ai-levels.js','figs.js','study.js'];
const FULL=['study-data.js',...REST],LAZY=['study-index.js',...REST];
const LEAK=['AI_LEVELS','STUDY','STUDY_LAZY','STUDY_SEARCH','__studyBody','GLOSSARY','FIGS'];

// 不同 vm 環境的陣列不能直接 deepEqual，先轉成一般 JSON 值
const J=v=>JSON.parse(JSON.stringify(v));
function data(file){const ctx={window:{}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(file,'utf8'),ctx);return J(ctx.window);}
function boot(files,hash=''){
  // linkedom's window falls back to the Node global, so data from an earlier boot would leak into the next one.
  for(const k of LEAK)delete globalThis[k];
  const {window}=parseHTML(html),saved={},search={value:''};
  Object.defineProperty(window.document.querySelector('#stage'),'value',{value:'',writable:true});
  Object.defineProperty(window.document.querySelector('#search'),'value',{get:()=>search.value,set:v=>{search.value=v;}});
  const location={hash:hash?'#'+hash:''};
  const ctx={window,document:window.document,location,localStorage:{getItem:k=>saved[k]||null,setItem:(k,v)=>saved[k]=v},Blob,URL,setTimeout:()=>0,confirm:()=>true};
  vm.createContext(ctx);
  for(const s of window.document.querySelectorAll('script[src]'))s.dataset.static='1';
  for(const file of files)vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
  const d=window.document;
  const go=h=>{location.hash='#'+h;window.dispatchEvent(new window.Event('hashchange'));};
  const find=v=>{search.value=v;d.querySelector('#search').dispatchEvent(new window.Event('input'));};
  const injected=()=>[...d.querySelectorAll('script[src]')].filter(s=>!s.dataset.static);
  // 模擬瀏覽器把動態加入的 <script> 下載並執行完
  async function serve(){
    for(const s of injected()){
      if(s.dataset.served)continue;s.dataset.served='1';
      vm.runInContext(fs.readFileSync(s.getAttribute('src').split('?')[0],'utf8'),ctx);
      s.onload();
    }
    for(let i=0;i<5;i++)await new Promise(r=>setImmediate(r));
  }
  return {window,d,ctx,go,find,serve,injected,lesson:()=>d.querySelector('#lesson').innerHTML,units:()=>d.querySelector('#units').innerHTML};
}

test('the index carries everything but prose, and each body file restores the full lesson',()=>{
  const full=data('study-data.js').STUDY,{STUDY:index,STUDY_LAZY:lazy}=data('study-index.js');
  const search=data(lazy.search.split('?')[0]).STUDY_SEARCH;
  assert.deepEqual(index.map(l=>l.id),full.map(l=>l.id));
  const indexBytes=fs.statSync('study-index.js').size,fullBytes=fs.statSync('study-data.js').size;
  assert.ok(indexBytes<fullBytes/8,`index should stay small: ${indexBytes} vs ${fullBytes}`);
  for(const [i,l] of full.entries()){
    const x=index[i];
    for(const k of Object.keys(l))if(!['sections','quiz','example','solution','walkthrough'].includes(k))assert.deepEqual(x[k],l[k],`${l.id}.${k}`);
    assert.deepEqual(x.sections.map(s=>s[0]),l.sections.map(s=>s[0]),l.id);
    if(Number.isInteger(l.caseIndex))assert.equal(x.sections[l.caseIndex][1],l.sections[l.caseIndex][1],l.id+' case');
    assert.deepEqual(x.quiz.map(q=>[q.id,q.answer,q.options.length]),l.quiz.map(q=>[q.id,q.answer,q.options.length]),l.id);
    // 預先算好的閱讀量必須和 study.js 用全文算出的一模一樣
    const ex=l.example||'',sol=l.solution||'';
    assert.deepEqual(x.m,{
      t:l.sections.reduce((n,[h,p])=>n+h.length+p.length,0),
      w:(l.walkthrough||[]).join('').length,e:ex.length,s:sol.length,
      q:l.quiz.reduce((n,q)=>n+String(q.prompt).length+q.options.join('').length+String(q.explanation).length,0),
      c:(ex+'\n'+sol).split('\n').filter(s=>s.trim()).length},l.id+' metrics');
    assert.equal(search[l.id],l.sections.map(s=>s.join(' ')).join(' '),l.id+' search text');
    let got;const ctx={window:{__studyBody:(id,b)=>{got=J([id,b]);}}};vm.createContext(ctx);
    vm.runInContext(fs.readFileSync(lazy.base+l.id+'.js','utf8'),ctx);
    assert.equal(got[0],l.id);
    const merged={...x,...got[1]};delete merged.m;delete merged.lazy;
    assert.deepEqual(merged,l,l.id+' merged');
  }
  assert.deepEqual(fs.readdirSync(lazy.base).sort(),full.map(l=>l.id+'.js').sort(),'no stray lesson files');
});

test('study.html loads the small index, not the full data file',()=>{
  const scripts=[...html.matchAll(/<script defer src="([^"?]+)/g)].map(m=>m[1]);
  assert.ok(scripts.includes('study-index.js'));
  assert.ok(!scripts.includes('study-data.js'));
  const yml=fs.readFileSync('.github/workflows/pages.yml','utf8');
  assert.ok(yml.includes('study-index.js')&&yml.includes('study-search.js')&&yml.includes('cp -r lessons _site/lessons'));
});

test('a lesson opened by link shows a loading state, then renders exactly like the full-data page',async()=>{
  for(const id of ['ext-tensor','ms-lesson-14','w7','q3','lean5']){
    const full=boot(FULL,id),lazy=boot(LAZY,id);
    assert.match(lazy.lesson(),/課文載入中/);
    assert.ok(lazy.injected().some(s=>s.getAttribute('src').startsWith('lessons/'+id+'.js?v=')),id);
    await lazy.serve();
    assert.equal(lazy.lesson(),full.lesson(),id);
  }
});

test('navigation, the quiz page, the levels page and the catalog match the full-data page',async()=>{
  const full=boot(FULL),lazy=boot(LAZY);
  await lazy.serve();
  assert.equal(lazy.units(),full.units(),'catalog');
  for(const h of ['ai-levels','quiz-ext-autograd','w12','quiz','case-ext-project-choice','decision-voi']){
    full.go(h);lazy.go(h);await lazy.serve();
    assert.equal(lazy.lesson(),full.lesson(),h);
  }
  full.go('quiz-ext-autograd');lazy.go('quiz-ext-autograd');await lazy.serve();
  assert.equal(lazy.d.querySelectorAll('#lesson fieldset').length,full.d.querySelectorAll('#lesson fieldset').length);
});

test('full-text search loads its text on first use and then finds the same lessons',async()=>{
  const full=boot(FULL),lazy=boot(LAZY);
  await lazy.serve();
  for(const b of [full,lazy])b.find('書架');
  assert.match(lazy.units(),/正在載入全文搜尋/);
  assert.ok(lazy.injected().some(s=>s.getAttribute('src').startsWith('study-search.js?v=')));
  await lazy.serve();
  assert.equal(lazy.units(),full.units());
  assert.match(lazy.units(),/ext-tensor/);
  for(const b of [full,lazy])b.find('第 5 課');
  assert.equal(lazy.units(),full.units(),'lesson-number search needs no text');
});

test('a failed download offers a retry that works',async()=>{
  const lazy=boot(LAZY,'ext-split');
  const first=lazy.injected().find(s=>s.getAttribute('src').startsWith('lessons/ext-split.js'));
  first.onerror();
  for(let i=0;i<5;i++)await new Promise(r=>setImmediate(r));
  assert.match(lazy.lesson(),/無法載入/);
  lazy.d.querySelector('#retry-body').onclick();
  await lazy.serve();
  assert.match(lazy.lesson(),/lesson-section/);
  assert.doesNotMatch(lazy.lesson(),/課文載入中/);
});

test('a missing data file shows a reload prompt instead of a blank page',()=>{
  for(const m of html.matchAll(/<script defer src="([^"?]+)[^>]*>/g))assert.ok(m[0].includes(`onerror="__studyFail('${m[1]}')"`),m[1]);
  assert.match(html,/id="load-warning"[^>]*hidden/);
  assert.doesNotMatch(html,/id="course-total">\d/,'no stale static lesson count');
  for(const k of LEAK)delete globalThis[k];
  const {window}=parseHTML(html),failed=[];
  window.__studyFail=f=>failed.push(f);
  const ctx={window,document:window.document,location:{hash:''},localStorage:{getItem:()=>null,setItem:()=>{}},setTimeout:()=>0};
  vm.createContext(ctx);
  assert.doesNotThrow(()=>vm.runInContext(fs.readFileSync('study.js','utf8'),ctx));
  assert.deepEqual(failed,['study-index.js']);
});
