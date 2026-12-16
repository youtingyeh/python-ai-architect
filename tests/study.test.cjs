const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{parseHTML}=require('linkedom');
const {readTo}=require('./reading-helper.cjs');
function boot(){const {window}=parseHTML(fs.readFileSync('study.html','utf8')),saved={};for(const id of ['stage','search'])Object.defineProperty(window.document.querySelector('#'+id),'value',{value:'',writable:true});const ctx={window,document:window.document,location:{hash:''},localStorage:{getItem:()=>null,setItem:(k,v)=>saved[k]=v},Blob,URL,setTimeout,confirm:()=>true};vm.createContext(ctx);for(const n of ['study-data.js','glossary.js','study.js'])vm.runInContext(fs.readFileSync(n,'utf8'),ctx);return {window,ctx,saved,d:window.document};}
test('all 172 reading lessons render with AI-first order, reading sections, examples, and valid questions',()=>{
  const {window,ctx,d}=boot();
  assert.equal(window.STUDY.length,172);
  const base=window.STUDY.filter(l=>!l.supplement);
  assert.equal(base.length,171);
  assert.deepEqual(Array.from(window.STUDY.slice(21,24),l=>l.id),['ms-lesson-04','ai-boundaries','gai1']);
  assert.equal(window.STUDY[22].supplement,'22A');
  assert.equal(window.STUDY[22].track,'ai');
  // Order: AI track (81 lessons, sorted by ability level L0–L7; see ai-levels.js) first, then programming (35 core + 3 Google NetSec/PM = 38), quantum (26 + quantum×AI = 27), lean (14) then physics (10) and setup (track lean); numbering follows this order.
  for(let i=0;i<81;i++)assert.equal(base[i].track,'ai',`Lesson ${i+1} (${base[i].id}) should be AI track`);
  for(let i=81;i<119;i++)assert.equal(base[i].track,'programming',`Lesson ${i+1} (${base[i].id}) should be programming track`);
  for(let i=119;i<146;i++)assert.equal(base[i].track,'quantum',`Lesson ${i+1} (${base[i].id}) should be quantum track`);
  assert.deepEqual(Array.from(base.slice(146,160),l=>l.id),Array.from({length:14},(_,i)=>'lean'+(i+1)));
  assert.deepEqual(Array.from(base.slice(160,170),l=>l.id),Array.from({length:10},(_,i)=>'phys'+(i+1)));
  for(let i=160;i<170;i++)assert.equal(base[i].track,'lean');
  assert.equal(base[170].id,'setup1');assert.equal(base[170].track,'lean');
  assert.deepEqual(['adv1','adv2','adv3','adv4','adv5'].map(id=>base.findIndex(l=>l.id===id)+1),[54,70,72,73,79]);
  assert.deepEqual(['gai1','gda1','gda2','gda3','gsec2','gai2'].map(id=>base.findIndex(l=>l.id===id)+1),[23,25,69,38,68,39]);
  assert.deepEqual(Array.from(base.slice(116,119),l=>l.id),['gsec1','gpm1','gpm2']);
  assert.deepEqual(Array.from(base.slice(73,76),l=>l.id),['ai-sci1','ai-sci2','ai-sci3']);
  assert.deepEqual(Array.from(base.slice(79,81),l=>l.id),['ai-frontier1','ai-physical1']);
  assert.deepEqual(Array.from(base.slice(0,3),l=>l.id),['ext-orientation','ext-tensor','ext-autograd']);
  assert.equal(base[20].id,'ext-project-choice');
  assert.equal(base[145].id,'q-ai1');
  for(let i=65;i<81;i++)assert.equal(base[i].track,'ai');
  assert.equal(base[0].id,'ext-orientation');
  assert.equal(base[81].id,'w1');
  assert.equal(base[119].id,'w41');
  let count=0;
  for(const l of window.STUDY){
    ctx.location.hash='#'+l.id;
    window.dispatchEvent(new window.Event('hashchange'));
    assert.equal(d.querySelectorAll('textarea').length,0);
    // 閱讀頁不放選擇題，只放前往測驗區的連結
    assert.equal(d.querySelectorAll('fieldset').length,0);
    assert.ok(d.querySelector(`a[href="#quiz-${l.id}"]`),`Lesson ${l.id} should link to its quiz`);
    // Verify no raw $...$, unrendered LaTeX commands, {,}, or unfenced ``` appear in lesson prose outside <code> blocks
    const lessonHtml=Array.from(d.querySelectorAll('.lesson-prose, .walkthrough-list')).map(el=>el.innerHTML.replace(/<code[\s\S]*?<\/code>/g,'')).join(' ');
    assert.equal(/\\[a-zA-Z]+|\$[^$\n]+\$|\$|\{,\}|```/.test(lessonHtml),false,`Lesson ${l.id} prose has unrendered math, {,}, raw $, or raw code fence`);
    ctx.location.hash='#quiz-'+l.id;
    window.dispatchEvent(new window.Event('hashchange'));
    assert.equal(d.querySelectorAll('fieldset').length,l.quiz.length);
    assert.ok(l.sections.length>=5,`Lesson ${l.id} should have at least 5 deep sections`);
    const secChars=l.sections.reduce((n,[h,p])=>n+String(h).length+String(p).length,0);
    const totalChars=secChars+(l.example||'').length+(l.walkthrough||[]).join('').length+(l.solution||'').length;
    assert.ok(totalChars>=2500,`Lesson ${l.id} should have at least 2500 chars for 30-min study, got ${totalChars}`);
    assert.ok(l.example&&l.example.length>=150,`Lesson ${l.id} must have a code/case example`);
    assert.ok(Array.isArray(l.walkthrough)&&l.walkthrough.length>=4,`Lesson ${l.id} must have a step-by-step walkthrough`);
    assert.ok(l.quiz.length>=3,`Lesson ${l.id} must have at least 3 quiz questions`);
    for(const q of l.quiz){
      assert.ok(q.options[q.answer]);
      assert.ok(q.explanation&&q.explanation.length>=40);
      count++;
    }
    const quizHtml=Array.from(d.querySelectorAll('.quiz')).map(el=>el.innerHTML.replace(/<code[\s\S]*?<\/code>/g,'')).join(' ');
    assert.equal(/\\[a-zA-Z]+|\$[^$\n]+\$|\$|\{,\}|```/.test(quizHtml),false,`Lesson ${l.id} quiz has unrendered math, {,}, raw $, or raw code fence`);
  }
  assert.equal(count,519);
});
test('grading provides explanation and changing answer invalidates passed state',()=>{
  const {window,ctx,d,saved}=boot();
  const l=window.STUDY[0];
  ctx.location.hash='#quiz-'+l.id;
  window.dispatchEvent(new window.Event('hashchange'));
  for(let i=0;i<l.quiz.length;i++){
    const el=d.querySelector(`[name=q${i}][value="${l.quiz[i].answer}"]`);
    el.checked=true;
    el.dispatchEvent(new window.Event('change',{bubbles:true}));
  }
  d.querySelector('#quiz').dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true}));
  assert.match(d.querySelector('#result').textContent,/本課已通過/);
  assert.equal(d.querySelectorAll('.feedback').length,l.quiz.length);
  const el=d.querySelector(`[name=q0][value="${(l.quiz[0].answer+1)%l.quiz[0].options.length}"]`);
  el.checked=true;
  el.dispatchEvent(new window.Event('change',{bubbles:true}));
  assert.equal(d.querySelectorAll('.feedback').length,0);
  assert.equal(JSON.parse(saved['python-ai-reading-v1']).lessons[l.id].graded,false);
  d.querySelector('#quiz').dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true}));
  assert.match(d.querySelector('#result').textContent,new RegExp(`${l.quiz.length-1} \\/ ${l.quiz.length}`));
  assert.equal(d.querySelectorAll('.wrong').length,1);
});

test('quiz hub lists every lesson; term tooltips, code blocks, quotes, and math commas render',()=>{
  const {window,ctx,d}=boot();
  ctx.location.hash='#quiz';
  window.dispatchEvent(new window.Event('hashchange'));
  assert.equal(d.querySelectorAll('.quiz-hub a').length,172);
  ctx.location.hash='#ext-tensor';
  window.dispatchEvent(new window.Event('hashchange'));
  assert.ok(d.querySelectorAll('.lesson-prose .term').length>0);
  ctx.location.hash='#ext-orientation';
  window.dispatchEvent(new window.Event('hashchange'));
  assert.equal(d.querySelector('#lesson').textContent.includes('{,}'),false);
  assert.ok(d.querySelector('#lesson').textContent.includes('10,000,000'));
  ctx.location.hash='#ext-context';
  window.dispatchEvent(new window.Event('hashchange'));
  assert.ok(d.querySelectorAll('.lesson-prose pre.prose-code').length>0);
  assert.ok(d.querySelectorAll('.lesson-prose blockquote.prose-quote').length>0);
});

test('case-study practice reuses lesson text and leaves the reading bookmark and graded quiz intact',()=>{
  const {window,ctx,d,saved}=boot();
  const go=hash=>{ctx.location.hash=hash;window.dispatchEvent(new window.Event('hashchange'));};
  const key='python-ai-reading-v1';
  readTo(window,2);
  const original=window.STUDY[0];
  go('#quiz-'+original.id);
  original.quiz.forEach((q,i)=>{
    const radio=d.querySelector(`[name=q${i}][value="${q.answer}"]`);
    radio.checked=true;
    radio.dispatchEvent(new window.Event('change',{bubbles:true}));
  });
  d.querySelector('#quiz').dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true}));
  assert.match(d.querySelector('#result').textContent,/本課已通過/);
  const before=saved[key];
  go(d.querySelector('.case-entry a').getAttribute('href'));
  const steps=[...d.querySelectorAll('.case-nav a')].map(a=>a.getAttribute('href'));
  assert.equal(new Set(steps).size,6);
  for(const [i,hash] of steps.entries()){
    const lesson=window.STUDY.find(l=>'#case-'+l.id===hash);
    assert.equal(d.querySelector('.case-nav [aria-current="step"]').getAttribute('href'),hash);
    assert.equal(d.querySelector('#lesson h2').textContent,lesson.sections[lesson.caseIndex][0]);
    const q=lesson.caseQuiz;
    assert.equal(d.querySelectorAll('#case-practice input').length,4);
    for(const k of [(q.answer+1)%4,q.answer]){
      const option=d.querySelector(`[name=case-answer][value="${k}"]`);
      option.checked=true;
      option.dispatchEvent(new window.Event('change',{bubbles:true}));
      assert.equal(d.querySelector('#case-result').classList.contains('wrong'),k!==q.answer);
      assert.equal(d.querySelector('#case-result p').textContent,q.explanation);
    }
    if(i+1<steps.length)go(d.querySelector('.controls .button-link').getAttribute('href'));
  }
  assert.equal(saved[key],before);
  go('#quiz-'+original.id);
  assert.match(d.querySelector('#result').textContent,/本課已通過/);
});

test('subject routes keep original numbers and keep both pagers within a subject',()=>{
  const {window,ctx,d}=boot();
  const go=hash=>{ctx.location.hash=hash;window.dispatchEvent(new window.Event('hashchange'));};
  const ids=new Set();
  for(const [track,count,first] of [['ai',82,'ext-orientation'],['programming',38,'w1'],['quantum',27,'w41'],['lean',25,'lean1']]){
    const href=d.querySelector('.subjects [data-open="'+track+'"]').getAttribute('href');
    // AI 板塊的入口先介紹 L0～L7 怎麼區分；其他板塊直接進第一課
    assert.equal(href,track==='ai'?'#ai-levels':'#'+first);
    d.querySelector('button[data-track="'+track+'"]').click();
    go('#'+first);
    const links=[...d.querySelectorAll('#units a')].map(a=>a.getAttribute('href'));
    assert.equal(links.length,count);
    assert.equal(links[0],'#'+first);
    links.forEach(x=>ids.add(x));
    assert.ok(d.querySelector('#prev').disabled);
    go(links.at(-1));
    assert.ok(d.querySelector('#next').disabled);
    go('#quiz');
    assert.equal(d.querySelectorAll('.quiz-track[open] .quiz-hub a').length,count);
    go('#quiz-'+links.at(-1).slice(1));
    assert.ok(d.querySelector('#next').disabled);
  }
  assert.equal(ids.size,172);
  go('#w36');
  d.querySelector('#next').click();
  assert.equal(ctx.location.hash,'ms-lesson-14');
  go('#quiz-ms-lesson-14');
  d.querySelector('#prev').click();
  assert.equal(ctx.location.hash,'quiz-w36');
});
test('Lean covers all episodes once and proof navigation is reversible without grading',()=>{
  const {window,ctx,d,saved}=boot();
  const videos=[];
  for(const l of window.STUDY.filter(l=>l.id.startsWith('lean'))){
    ctx.location.hash='#'+l.id;
    window.dispatchEvent(new window.Event('hashchange'));
    const before=saved['python-ai-reading-v1'];
    videos.push(...l.refs.filter(([,u])=>u.includes('youtube.com/watch')).map(([,u])=>u));
    assert.ok(l.sections.reduce((n,[h,p])=>n+h.length+p.length,0)>=8850);
    const chapters=d.querySelectorAll('.lean-nav a');
    assert.equal(chapters.length,14);
    assert.equal(d.querySelector('.lean-nav a[aria-current]').getAttribute('href'),'#'+l.id);
    assert.ok(Array.from(chapters).every((a,i)=>a.getAttribute('href')==='#lean'+(i+1)&&!a.textContent.includes('undefined')));
    assert.equal(l.proofSteps.length,l.walkthrough.length);
    assert.ok(d.querySelector('#proof-back').disabled);
    const first=d.querySelector('#proof-view').textContent;
    for(let i=1;i<l.proofSteps.length;i++){
      d.querySelector('#proof-forward').click();
      assert.equal(d.querySelector('#proof-view pre').textContent,l.proofSteps[i][1]);
    }
    assert.ok(d.querySelector('#proof-forward').disabled);
    for(let i=1;i<l.proofSteps.length;i++)d.querySelector('#proof-back').click();
    assert.equal(d.querySelector('#proof-view').textContent,first);
    assert.equal(saved['python-ai-reading-v1'],before);
  }
  assert.equal(videos.length,14);
  assert.equal(new Set(videos).size,14);
});

test('quantum experiments distinguish phase and joint correlations without grading',()=>{
  const {window,ctx,d,saved}=boot();
  const go=id=>{ctx.location.hash='#lab-lean'+id;window.dispatchEvent(new window.Event('hashchange'));};
  const values=()=>Array.from(d.querySelectorAll('#quantum-lab td b'),n=>n.textContent);
  const preset=i=>d.querySelector('[data-ql-preset="'+i+'"]').click();
  go(13);
  let before=saved['python-ai-reading-v1'];
  preset(3);
  assert.deepEqual(values(),['50%','50%','50%','50%','100%','0%']);
  preset(4);
  assert.deepEqual(values(),['50%','50%','50%','50%','0%','100%']);
  assert.equal(saved['python-ai-reading-v1'],before);
  go(14);
  before=saved['python-ai-reading-v1'];
  preset(2);
  assert.deepEqual(values(),['36%','12.96%','0%','23.04%','0%','23.04%','64%','40.96%']);
  assert.match(d.querySelector('.ql-observe').textContent,/46.08%/);
  preset(3);
  assert.deepEqual(values(),['0%','0%','0%','0%','0%','0%','100%','100%']);
  assert.equal(saved['python-ai-reading-v1'],before);
});

test('sidebar filter drawer and collapse controls work without losing lesson filtering',()=>{
  const {window,d}=boot();
  const filterPanel=d.querySelector('#filter-panel');
  const filterToggle=d.querySelector('#filter-toggle');
  assert.equal(filterPanel.hidden,true);
  filterToggle.click();
  assert.equal(filterPanel.hidden,false);
  assert.equal(filterToggle.getAttribute('aria-expanded'),'true');
  d.querySelector('#todo').checked=true;
  d.querySelector('#todo').dispatchEvent(new window.Event('change'));
  assert.match(filterToggle.textContent,/篩選 \(1\)/);
  assert.equal(filterToggle.classList.contains('has-filter'),true);
  const ws=d.querySelector('#workspace');
  d.querySelector('#sidebar-collapse').click();
  assert.equal(ws.classList.contains('sidebar-collapsed'),true);
  assert.equal(d.querySelector('#sidebar-expand').hidden,false);
  d.querySelector('#sidebar-expand').click();
  assert.equal(ws.classList.contains('sidebar-collapsed'),false);
  assert.equal(d.querySelector('#sidebar-expand').hidden,true);
});

test('numeric lookup crosses tracks and a reading position inside the first section is stored automatically',()=>{
  const {window,d,saved}=boot();
  d.querySelector('button[data-track="lean"]').click();
  d.querySelector('#search').value='第 50 課';
  d.querySelector('#search').dispatchEvent(new window.Event('input'));
  assert.equal(d.querySelectorAll('#units a').length,1);
  assert.equal(d.querySelector('#units a').getAttribute('href'),'#ms-lesson-13');
  readTo(window,0,0.4);
  const record=JSON.parse(saved['python-ai-reading-v1']).lessons['ext-orientation'];
  assert.equal(record.marked,true);
  assert.equal(record.bookmark,0);
  assert.equal(d.querySelector('#question-total').textContent,'519');
});
test('22A is searchable and graded independently without renumbering other tracks',()=>{
  const {window,d,ctx,saved}=boot();
  const go=id=>{ctx.location.hash='#'+id;window.dispatchEvent(new window.Event('hashchange'));};
  for(const [num,id] of [['22','ms-lesson-04'],['22a','ai-boundaries'],['23','gai1'],['82','w1'],['166','phys6'],['171','setup1']]){
    d.querySelector('#search').value='第 '+num+' 課';
    d.querySelector('#search').dispatchEvent(new window.Event('input'));
    assert.equal(d.querySelectorAll('#units a').length,1,num);
    assert.equal(d.querySelector('#units a').getAttribute('href'),'#'+id);
    go(id);
    assert.ok(d.querySelector('.lesson-header').textContent.includes('第 '+num.toUpperCase()+' 課'));
  }
  const l=window.STUDY.find(l=>l.id==='ai-boundaries');
  assert.ok(l.sections.reduce((n,[a,b])=>n+a.length+b.length,0)>9000);
  for(const code of [l.example,l.solution]){
    const r=require('node:child_process').spawnSync('python3',['-c',code],{encoding:'utf8'});
    assert.equal(r.status,0,r.stderr);
  }
  go('lab-ai-boundaries/answer-gate');
  assert.equal(d.querySelectorAll('.demo').length,3);
  readTo(window,4);
  go('quiz-ai-boundaries');
  assert.equal(l.quiz.length,6);
  l.quiz.forEach((q,i)=>{
    const radio=d.querySelector('input[name=q'+i+'][value="'+q.answer+'"]');
    radio.checked=true;radio.dispatchEvent(new window.Event('change',{bubbles:true}));
  });
  d.querySelector('#quiz').dispatchEvent(new window.Event('submit',{cancelable:true}));
  const state=JSON.parse(saved['python-ai-reading-v1']).lessons;
  assert.equal(state['ai-boundaries'].bookmark,4);
  assert.equal(state['ai-boundaries'].graded,true);
  assert.equal(state['ms-lesson-04'].graded,false);
  assert.match(d.querySelector('#result').textContent,/6 \/ 6/);
});
