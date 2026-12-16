const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{parseHTML}=require('linkedom');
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

test('every AI-track lesson has exactly one level home and every referenced lesson exists',()=>{
  const {window}=boot();
  const A=window.AI_LEVELS,S=window.STUDY,byId=new Map(S.map(l=>[l.id,l]));
  assert.equal(A.levels.map(v=>v.id).join(),'L1,L2,L3,L4,L5,L6');
  const subs=A.levels.flatMap(v=>v.subs);
  assert.equal(subs.length,18);
  assert.deepEqual(Array.from(subs,s=>s.id),Array.from(A.levels).flatMap(v=>[1,2,3].map(k=>v.id+'-'+k)));
  const core=new Map(),anywhere=new Set();
  for(const s of subs){
    for(const k of ['title','can','eg','evidence','check'])assert.ok(String(s[k]||'').length>=(k==='title'?4:12),s.id+' '+k);
    assert.ok(s.core.length>0,s.id+' needs a core lesson');
    for(const id of s.core){assert.ok(!core.has(id),`${id} is core in ${core.get(id)} and ${s.id}`);core.set(id,s.id);}
    for(const id of [...s.core,...(s.support||[])]){
      assert.ok(byId.has(id),'unknown lesson '+id);
      assert.equal(byId.get(id).track,'ai',id+' must be an AI lesson');
      anywhere.add(id);
    }
    for(const id of s.cross||[]){assert.ok(byId.has(id),'unknown cross lesson '+id);assert.equal(byId.get(id).track,'decision',id);}
  }
  for(const g of A.groups)for(const id of g.lessons){
    assert.ok(byId.has(id),'unknown group lesson '+id);
    assert.ok(!anywhere.has(id),id+' is both in a level and in group '+g.id);
    anywhere.add(id);
  }
  const ai=S.filter(l=>l.track==='ai');
  for(const l of ai)assert.ok(anywhere.has(l.id),`AI lesson ${l.id} has no level mapping in ai-levels.js`);
  assert.equal(anywhere.size,ai.length);
});

test('levels page renders 18 sub-stages, a cell for every AI lesson, and working links',()=>{
  const {d,go}=boot();
  go('ai-levels');
  const page=d.querySelector('#lesson');
  assert.match(page.querySelector('h2').textContent,/L1～L6/);
  assert.equal(page.querySelectorAll('.lv-sub').length,18);
  const ai=boot().window.STUDY.filter(l=>l.track==='ai');
  const cells=[...page.querySelectorAll('.lv-strip .lv-cell')];
  assert.equal(cells.length,ai.length);
  assert.deepEqual(cells.map(a=>a.getAttribute('href').slice(1)),Array.from(ai,l=>l.id));
  assert.equal(page.querySelectorAll('.lv-plan tbody tr').length,6);
  assert.match(page.querySelector('.lv-caveat').textContent,/不等於達到那一級/);
  const ids=new Set(boot().window.STUDY.map(l=>l.id));
  for(const a of page.querySelectorAll('.lv-lessons a'))assert.ok(ids.has(a.getAttribute('href').slice(1)),a.getAttribute('href'));
  for(const k of ['L1','L3-2','L6-3','base','frontier'])assert.ok(page.querySelector('#lv-'+k),k);
  go('ai-levels/L3-2');
  assert.equal(d.querySelectorAll('#lesson .lv-sub').length,18);
  assert.equal(d.title.startsWith('AI 能力分階'),true);
});

test('AI lessons show their sub-stage; other tracks do not; search finds lessons by level code',()=>{
  const {d,go}=boot();
  go('ms-lesson-17');
  assert.match(d.querySelector('#lesson .lv-chip').textContent,/L3-2/);
  assert.match(d.querySelector('#lesson .lv-note').textContent,/核心課/);
  go('ext-tensor');
  assert.match(d.querySelector('#lesson .lv-chip').textContent,/原理層/);
  go('adv1');
  assert.ok([...d.querySelectorAll('#lesson .lv-note a')].some(a=>a.getAttribute('href')==='#ai-levels/L4-3'),'adv1 also supports L4-3');
  go('w1');
  assert.ok(d.querySelector('#lesson .lv-chip')===null,'no level chip expected');
  assert.ok(d.querySelector('#units .lv-tag'),'catalog shows level tags');
  const search=d.querySelector('#search');search.value='L6-1';search.dispatchEvent(new d.defaultView.Event('input'));
  const hits=[...d.querySelectorAll('#units a')].map(a=>a.getAttribute('href').slice(1));
  assert.ok(hits.includes('adv3'),hits.join());
});

test('page degrades gracefully without ai-levels.js and the file is loaded and deployed',()=>{
  const {d,go}=boot('',FILES.filter(f=>f!=='ai-levels.js'));
  go('ms-lesson-17');
  assert.ok(d.querySelector('#lesson .lv-chip')===null,'no level chip expected');
  go('ai-levels');
  assert.match(d.querySelector('#lesson').textContent,/沒有載入/);
  const scripts=[...html.matchAll(/<script defer src="([^"?]+)/g)].map(m=>m[1]);
  assert.ok(scripts.indexOf('ai-levels.js')>=0&&scripts.indexOf('ai-levels.js')<scripts.indexOf('study.js'));
  const copy=fs.readFileSync('.github/workflows/pages.yml','utf8').split('\n').find(l=>l.trim().startsWith('cp study.html'));
  assert.ok(copy.includes('ai-levels.js'));
  assert.ok(html.includes('href="#ai-levels"'));
});
