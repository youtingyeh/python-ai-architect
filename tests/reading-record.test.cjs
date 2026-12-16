// 自動閱讀紀錄：捲動就記住位置、看完一節才算讀過、續讀回到原位，不需要手動按「讀到這裡」。
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{parseHTML}=require('linkedom');
const {readTo}=require('./reading-helper.cjs');
const KEY='python-ai-reading-v1';
function boot(initial={}){
  delete globalThis.AI_LEVELS;
  const {window}=parseHTML(fs.readFileSync('study.html','utf8')),saved={...initial};
  for(const id of ['stage','search'])Object.defineProperty(window.document.querySelector('#'+id),'value',{value:'',writable:true});
  const location={hash:''};
  const ctx={window,document:window.document,location,localStorage:{getItem:k=>saved[k]||null,setItem:(k,v)=>saved[k]=v},Blob,URL,setTimeout:()=>0,__now:1_800_000_000_000};
  vm.createContext(ctx);
  vm.runInContext('Date.now=()=>__now',ctx);
  for(const f of ['study-data.js','glossary.js','study.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
  const go=id=>{location.hash='#'+id;window.dispatchEvent(new window.Event('hashchange'));};
  const rec=id=>JSON.parse(saved[KEY]||'{"lessons":{}}').lessons[id];
  const wait=s=>{ctx.__now+=s*1000;};
  return {window,d:window.document,ctx,saved,go,rec,wait,state:()=>JSON.parse(saved[KEY])};
}

test('scrolling records the exact reading position without any button',()=>{
  const b=boot();
  b.go('ext-tensor');
  assert.equal(b.d.querySelectorAll('[data-bookmark]').length,0,'no manual bookmark buttons');
  readTo(b.window,3,0.4);
  const r=b.rec('ext-tensor');
  assert.equal(r.bookmark,3);
  assert.equal(r.pos,0.4);
  assert.equal(r.marked,true);
  assert.ok(r.seen>0);
  assert.equal(b.state().last,'ext-tensor');
});

test('looking at the top of a lesson does not overwrite where you were reading',()=>{
  const b=boot();
  b.go('ext-tensor');readTo(b.window,5,0.2);
  b.go('ext-split');readTo(b.window,0,-0.3);  // 只看了課首，閱讀線還沒進入第一節
  assert.equal(b.state().last,'ext-tensor','continue reading still points to the lesson you were reading');
  assert.ok(!b.rec('ext-split')?.marked);
  b.go('ext-tensor');
  assert.match(b.d.querySelector('#reading-bookmark').textContent,/從上次讀到的地方繼續：第 6 節/);
  assert.equal(b.d.querySelector('#resume span').textContent,'續讀第 2 課');
});

test('a section counts as read only after its end was on screen long enough',()=>{
  const b=boot(),l=b.window.STUDY.find(x=>x.id==='ext-tensor');
  b.go('ext-tensor');
  // 快速掃過：看到第 1 節結尾但只停一秒，不算讀過
  readTo(b.window,0,0.9,{leave:false});b.wait(1);readTo(b.window,0,0.9,{leave:false});
  assert.equal(b.d.querySelector('#read-count').textContent,`已讀 0 / ${l.sections.length} 節`);
  // 停留足夠時間（每次最多計 15 秒）
  for(let i=0;i<10;i++){b.wait(10);readTo(b.window,0,0.9,{leave:false});}
  readTo(b.window,0,0.9);
  assert.deepEqual(b.rec('ext-tensor').read,[0]);
  assert.equal(b.d.querySelector('#read-count').textContent,`已讀 1 / ${l.sections.length} 節`);
  assert.ok(b.d.querySelector('[data-sec="0"]').closest('li').classList.contains('sec-read'));
  assert.ok(!b.d.querySelector('[data-sec="1"]').closest('li').classList.contains('sec-read'));
  assert.ok(b.rec('ext-tensor').secs>=90,'reading time is accumulated');
});

test('catalog badges, the reading log and a reload all reflect the record',()=>{
  const b=boot(),t=b.window.STUDY.find(x=>x.id==='ext-tensor');
  b.go('ext-split');readTo(b.window,2,0.5);
  // 模擬另一課已全部讀完，並混入不合法的資料：超出範圍的節數與錯誤的位置要被丟掉
  const s=b.state();
  s.lessons['ext-tensor']={...s.lessons['ext-split'],quizVersion:t.quizVersion,answers:t.quiz.map(()=>null),read:[...t.sections.keys(),99,-1,'x'],bookmark:0,pos:7,seen:1,marked:false};
  const c=boot({[KEY]:JSON.stringify(s)});
  assert.match(c.d.querySelector('#units a[href="#ext-tensor"]').textContent,/已讀完/);
  assert.match(c.d.querySelector('#units a[href="#ext-split"]').textContent,/讀 0%/);
  c.go('ext-tensor');
  assert.match(c.d.querySelector('#reading-bookmark').textContent,/本課已讀完，從頭複習/);
  readTo(c.window,1,0.3);
  const r=c.rec('ext-tensor');
  assert.deepEqual(r.read,[...t.sections.keys()]);
  assert.equal(r.bookmark,1);
  assert.equal(r.pos,0.3);
  const dlg=c.d.querySelector('#records');dlg.showModal=()=>{};
  c.d.querySelector('[data-dialog="records"]').onclick();
  const html=c.d.querySelector('#bookmarks').innerHTML;
  assert.match(html,/閱讀紀錄/);
  assert.match(html,/已讀完 1 課 · 閱讀中 1 課/);
  assert.match(html,/第 2 課 · [^<]+<\/span><small>已讀完 · 100% · 剛剛/);
  assert.match(html,/只存在這台裝置的這個瀏覽器/);
});

test('continue reading opens the last lesson and the old manual bookmark data still works',()=>{
  const old={version:1,last:'ms-lesson-10',lessons:{}};
  const b0=boot();const l=b0.window.STUDY.find(x=>x.id==='ms-lesson-10');
  old.lessons['ms-lesson-10']={quizVersion:l.quizVersion,answers:l.quiz.map(()=>null),graded:false,bookmark:4,marked:true};
  const b=boot({[KEY]:JSON.stringify(old)});
  b.d.querySelector('#resume').click();
  assert.equal(b.ctx.location.hash,'ms-lesson-10');
  b.go('ms-lesson-10');
  assert.match(b.d.querySelector('#reading-bookmark').textContent,/第 5 節/);
});
