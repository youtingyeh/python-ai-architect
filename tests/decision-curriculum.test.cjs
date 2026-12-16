const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),{spawnSync}=require('node:child_process'),{parseHTML}=require('linkedom');
const ids=['decision-first-principles','decision-information-theory','decision-system-id','decision-observability','decision-kalman','decision-optimal-control','decision-sobol','decision-surrogate','decision-pareto','decision-multifidelity','decision-sciml'];
const html=fs.readFileSync('study.html','utf8');
function boot(hash=''){
  const {window}=parseHTML(html),saved={};
  for(const id of ['stage','search']) Object.defineProperty(window.document.querySelector('#'+id),'value',{value:'',writable:true});
  const ctx={window,document:window.document,location:{hash},localStorage:{getItem:k=>saved[k]||null,setItem:(k,v)=>saved[k]=v},Blob,URL,setTimeout};
  vm.createContext(ctx);
  for(const file of ['study-data.js','study-decision.js','study-gaps.js','glossary.js','study.js'])vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
  return {window,ctx,d:window.document};
}
test('decision and gap files load before the study application; deployment includes them',()=>{
  const scripts=[...html.matchAll(/<script defer src="([^"?]+)/g)].map(m=>m[1]);
  // 頁面載入精簡索引 study-index.js；完整的 study-data.js 留給測試與工具使用
  for(const f of ['study-index.js','study-decision.js','study-gaps.js']){
    assert.ok(scripts.indexOf(f)>=0 && scripts.indexOf(f)<scripts.indexOf('study.js'),f);
    assert.ok(fs.readFileSync('.github/workflows/pages.yml','utf8').split('\n').some(line=>line.includes('cp study.html')&&line.includes(f)),f);
  }
  const b=boot(),lessons=b.window.STUDY,decision=lessons.filter(l=>l.track==='decision');
  assert.ok(decision.length>=44);
  assert.equal(decision[0].id,'decision-first-principles');
  assert.equal(new Set(lessons.map(l=>l.id)).size,lessons.length);
  // Legacy questions may lack IDs; require uniqueness for present IDs and explicit IDs for all new lessons.
  const quizIds=lessons.flatMap(l=>l.quiz.map(q=>q.id)).filter(Boolean);
  assert.equal(new Set(quizIds).size,quizIds.length);
  const card=b.d.querySelector('.subjects [data-open="decision"] small');
  assert.ok(card, 'decision card');
  assert.ok(card.textContent.includes('共 '+decision.length+' 課'),card.textContent);
  for(const id of ids){
    const l=lessons.find(l=>l.id===id);
    assert.ok(l && l.track==='decision' && l.sections.length>=5 && l.refs.length && l.example && l.walkthrough.length,id);
    assert.equal(l.quiz.length,3,id);
    assert.ok(l.quiz.every(q=>q.id&&q.answer>=0&&q.answer<q.options.length&&q.explanation),id);
    assert.ok(html.includes('href="#'+id+'"'),id);
    b.ctx.location.hash='#'+id;
    b.window.dispatchEvent(new b.window.Event('hashchange'));
    assert.ok(b.d.querySelector('#lesson').textContent.includes(l.title),id);
  }
});
test('all new decision lesson Python examples execute',()=>{
  const ctx=vm.createContext({window:{STUDY:[]}});
  vm.runInContext(fs.readFileSync('study-decision.js','utf8'),ctx);
  const examples=ctx.window.STUDY.filter(l=>ids.includes(l.id)).map(l=>({id:l.id,code:l.example}));
  assert.equal(examples.length,ids.length);
  const py="import json,sys,contextlib,io\nfor item in json.load(sys.stdin):\n with contextlib.redirect_stdout(io.StringIO()): exec(compile(item['code'],item['id'],'exec'),{})\n";
  const r=spawnSync('python',['-c',py],{input:JSON.stringify(examples),encoding:'utf8',timeout:15000});
  assert.equal(r.status,0,r.stdout+r.stderr);
});
