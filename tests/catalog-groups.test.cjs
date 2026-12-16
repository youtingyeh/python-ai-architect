// 目錄分組可收合（AI 依 L0～L7），以及 AI 板塊入口先介紹 L0～L7 怎麼區分。
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{parseHTML}=require('linkedom');
function boot(){
  delete globalThis.AI_LEVELS;
  const {window}=parseHTML(fs.readFileSync('study.html','utf8'));
  const search={value:''};
  Object.defineProperty(window.document.querySelector('#stage'),'value',{value:'',writable:true});
  Object.defineProperty(window.document.querySelector('#search'),'value',{get:()=>search.value,set:v=>{search.value=v;}});
  const location={hash:''};
  const ctx={window,document:window.document,location,localStorage:{getItem:()=>null,setItem:()=>{}},Blob,URL,setTimeout:()=>0};
  vm.createContext(ctx);
  for(const f of ['study-data.js','study-decision.js','study-gaps.js','glossary.js','ai-levels.js','study.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
  const d=window.document;
  const go=id=>{location.hash='#'+id;window.dispatchEvent(new window.Event('hashchange'));};
  const find=v=>{search.value=v;d.querySelector('#search').dispatchEvent(new window.Event('input'));};
  const groups=()=>[...d.querySelectorAll('#units details.unit-sub')];
  return {window,d,ctx,go,find,groups};
}

test('the AI catalog is grouped by level, with only the current level open',()=>{
  const b=boot();
  b.d.querySelector('button[data-track="ai"]').click();
  b.go('ms-lesson-13');  // 第 50 課，屬於 L3
  const g=b.groups();
  assert.deepEqual(g.map(x=>x.querySelector('.unit-sub-name').textContent.slice(0,2)),['L0','L1','L2','L3','L4','L5','L6','L7']);
  assert.deepEqual(g.map(x=>x.hasAttribute('open')),[false,false,false,true,false,false,false,false]);
  assert.match(g[0].querySelector('summary small').textContent,/^第 1～20 課 · 20 課/);
  assert.match(g[1].querySelector('summary small').textContent,/^第 21～25 課 · 6 課/,'22A is counted in L1');
  assert.equal(b.d.querySelectorAll('#units a').length,82,'every lesson link is still in the list');
  assert.ok(b.d.querySelector('#units .unit-intro'));
});

test('opening or closing a group survives re-rendering; searching opens the matching groups',()=>{
  const b=boot();
  b.d.querySelector('button[data-track="ai"]').click();
  b.go('ext-tensor');
  const l5=b.groups()[5];l5.setAttribute('open','');l5.dispatchEvent(new b.window.Event('toggle'));
  const l0=b.groups()[0];l0.removeAttribute('open');l0.dispatchEvent(new b.window.Event('toggle'));
  b.go('quiz');b.go('ext-tensor');  // 重新繪製目錄
  assert.equal(b.groups()[5].hasAttribute('open'),true);
  assert.equal(b.groups()[0].hasAttribute('open'),false,'a group the reader closed stays closed while reading in it');
  b.go('w12');b.d.querySelector('button[data-track="ai"]').click();b.go('ai-frontier1');
  assert.equal(b.groups()[7].hasAttribute('open'),true,'moving to another lesson opens its group');
  b.find('第 50 課');
  const open=b.groups().filter(x=>x.hasAttribute('open'));
  assert.equal(open.length,1);
  assert.equal(open[0].querySelectorAll('a').length,1);
  assert.match(open[0].querySelector('summary small').textContent,/符合 1/);
});

test('every track gets usable groups; fragmented tracks are grouped ten lessons at a time',()=>{
  const b=boot();
  b.d.querySelector('button[data-track="all"]').click();
  b.go('w1');
  const names=b.groups().map(x=>x.querySelector('.unit-sub-name').textContent);
  assert.ok(names.includes('網站與資料工程'));
  assert.ok(names.includes('系統架構與可靠性（續）'),'a stage that comes back later is marked as continued');
  const decision=b.groups().filter(x=>x.dataset.group.startsWith('decision:'));
  assert.equal(decision.length,5);
  assert.match(decision[0].querySelector('.unit-sub-name').textContent,/^第 \d+～\d+ 課$/);
  assert.equal(b.d.querySelectorAll('#units .unit-group-header').length,5,'one header per track in the all-track view');
});

test('the AI card opens a plain L0–L7 overview with a way into each level',()=>{
  const b=boot();
  assert.equal(b.d.querySelector('.subjects [data-open="ai"]').getAttribute('href'),'#ai-levels');
  b.go('ai-levels');
  const steps=[...b.d.querySelectorAll('#lesson .lv-ladder-steps > li')];
  assert.equal(steps.length,8);
  const starts=steps.map(s=>s.querySelector('.lv-step-go a').getAttribute('href'));
  assert.deepEqual(starts,['#ext-orientation','#ext-project-choice','#ms-lesson-05','#ms-lesson-00','#adv1','#ms-lesson-14','#adv3','#ai-frontier1']);
  for(const s of steps){
    assert.match(s.querySelector('.lv-step-roles').textContent,/你.+AI/);
    assert.match(s.querySelector('.lv-step-head small').textContent,/第 \d+(～\d+)? 課 · \d+ 課 · 約 [\d.]+ 小時/);
  }
  assert.match(b.d.querySelector('#lesson .lv-ladder-lead').textContent,/你負責什麼、AI 負責什麼/);
  // 詳細的細階說明仍在下面
  assert.ok(b.d.querySelector('#lv-L0-1'));
});
