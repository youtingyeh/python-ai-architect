const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function load(){const ctx={window:{}};vm.createContext(ctx);for(const n of ['study-data.js','figs.js'])vm.runInContext(fs.readFileSync(n,'utf8'),ctx);return ctx.window;}
test('every [[fig:name]] in lessons exists in figs.js and every figure is used once',()=>{
  const w=load(),used=[];
  for(const l of w.STUDY)for(const [,body] of l.sections)for(const m of body.matchAll(/\[\[fig:([a-z0-9-]+)\]\]/g))used.push(m[1]);
  for(const k of used)assert.ok(w.FIGS[k],'missing figure '+k);
  assert.equal(new Set(used).size,used.length,'a figure is used twice');
  assert.deepEqual(Object.keys(w.FIGS).filter(k=>!used.includes(k)),[],'unused figures');
});
test('figures are well-formed single-line SVG with alt text and caption',()=>{
  const w=load();
  for(const [k,f] of Object.entries(w.FIGS)){
    assert.match(f.svg,/^<svg viewBox="0 0 \d+ \d+"/,k);
    assert.ok(f.svg.endsWith('</svg>')&&!f.svg.includes('\n')&&!f.svg.includes('<script'),k);
    assert.ok(f.alt.length>5&&f.cap.length>5,k);
  }
});
test('opening a lesson renders its figures and no raw markers',()=>{
  const {parseHTML}=require('linkedom');
  for(const [hash,fig] of [['#ext-tensor','tensor-shape'],['#w10','er-many']]){
    const {window}=parseHTML(fs.readFileSync('study.html','utf8'));
    for(const id of ['stage','search'])Object.defineProperty(window.document.querySelector('#'+id),'value',{value:'',writable:true});
    const ctx={window,document:window.document,location:{hash},localStorage:{getItem:()=>null,setItem(){}},Blob,URL,setTimeout,confirm:()=>true};
    vm.createContext(ctx);
    for(const n of ['study-data.js','glossary.js','figs.js','study.js'])vm.runInContext(fs.readFileSync(n,'utf8'),ctx);
    const html=window.document.querySelector('#lesson').innerHTML;
    assert.ok(html.includes('<figure class="fig"'),hash+' has no figure');
    assert.ok(html.includes(ctx.window.FIGS[fig].cap.slice(0,8)),hash+' caption missing');
    assert.ok(!html.includes('[[fig:'),hash+' leaked marker');
  }
});
test('glossary underlines never break SVG figures (every figure renders all its labels inside the SVG)',()=>{
  const {parseHTML}=require('linkedom');
  const w=load(),pages=[];
  for(const l of w.STUDY)for(const [,body] of l.sections)for(const m of body.matchAll(/\[\[fig:([a-z0-9-]+)\]\]/g))pages.push([l.id,m[1]]);
  for(const [id,fig] of pages){
    const {window}=parseHTML(fs.readFileSync('study.html','utf8'));
    for(const x of ['stage','search'])Object.defineProperty(window.document.querySelector('#'+x),'value',{value:'',writable:true});
    const ctx={window,document:window.document,location:{hash:'#'+id},localStorage:{getItem:()=>null,setItem(){}},Blob,URL,setTimeout,confirm:()=>true};
    vm.createContext(ctx);
    for(const n of ['study-data.js','glossary.js','figs.js','study.js'])vm.runInContext(fs.readFileSync(n,'utf8'),ctx);
    const svg=ctx.window.FIGS[fig].svg,lesson=window.document.querySelector('#lesson');
    assert.equal(lesson.querySelectorAll('figure svg .term, figure svg span').length,0,id+' '+fig+': HTML span inserted inside SVG');
    const want=(svg.match(/<text\b/g)||[]).length,got=[...lesson.querySelectorAll('figure svg')].reduce((n,s)=>n+s.querySelectorAll('text').length,0);
    assert.ok(got>=want,id+' '+fig+': expected '+want+' SVG labels, got '+got);
  }
});
test('every [[demo:name]] exists in demos.js and renders on its lesson page',()=>{
  const {parseHTML}=require('linkedom');
  const w=load(),ctx0={window:{}};vm.createContext(ctx0);
  const used=[];
  for(const l of w.STUDY)for(const [,body] of l.sections)for(const m of body.matchAll(/\[\[demo:([a-z0-9-]+)\]\]/g))used.push([l.id,m[1]]);
  assert.ok(used.length>=4);
  for(const [id,name] of used){
    const {window}=parseHTML(fs.readFileSync('study.html','utf8'));
    for(const x of ['stage','search'])Object.defineProperty(window.document.querySelector('#'+x),'value',{value:'',writable:true});
    const ctx={window,document:window.document,location:{hash:'#'+id},localStorage:{getItem:()=>null,setItem(){}},Blob,URL,setTimeout,confirm:()=>true};
    vm.createContext(ctx);
    for(const n of ['study-data.js','glossary.js','figs.js','demos.js','study.js'])vm.runInContext(fs.readFileSync(n,'utf8'),ctx);
    assert.ok(ctx.window.DEMOS[name],'missing demo '+name);
    const el=window.document.querySelector('[data-demo="'+name+'"]');
    assert.ok(el,id+' has no demo container');
    if(name==='jepa-probe'){
      const modes=el.querySelectorAll('.boundary-choices button');
      assert.equal(modes.length,3);
      modes[2].click();
      assert.equal(el.querySelectorAll('.jp-tile').length,4);
      assert.match(el.querySelector('.boundary-result').textContent,/0\.00.*2 \/ 4/);
    }else if(name==='decision-desk'){
      const video='https://www.youtube.com/watch?v=NJ-tnablU7U';
      const clips=Array.from(el.querySelectorAll('.dent-guide a'),a=>a.getAttribute('href'));
      assert.deepEqual(clips,[video,...[96,181,252,342].map(t=>video+'&t='+t+'s')]);
      const buttons=el.querySelectorAll('button'),status=()=>el.querySelector('[role=status] strong').textContent;
      const slider=el.querySelector('input');
      buttons[0].click();assert.match(status(),/北店/);
      buttons[1].click();assert.match(status(),/南店/);
      buttons[2].click();
      for(const [val,expected,amount] of [[0,'北店','0'],[50,'北店','8'],[75,'打平','12'],[80,'南店','12.8'],[100,'南店','16']]){
        slider.value=String(val);slider.dispatchEvent(new window.Event('input'));
        assert.ok(status().includes(expected));
        assert.equal(el.querySelectorAll('.desk-item strong')[1].textContent,amount+' 筆');
      }
    }else if(name==='crash-check'){
      const buttons=el.querySelectorAll('button');
      for(const [i,expected] of [[0,'回報管道'],[1,'小規模試用'],[2,'退回修正']]){
        buttons[i].click();
        assert.ok(el.querySelector('[role=status]').textContent.includes(expected));
        assert.equal(el.querySelectorAll('[aria-pressed=true]').length,1);
      }
    }else if(name==='question-check'){
      assert.equal(el.querySelectorAll('.boundary-line').length,6);
      const active=()=>el.querySelectorAll('.boundary-line [aria-pressed=true]');
      assert.equal(active().length,6);
      el.querySelectorAll('.boundary-choices button')[2].click();
      assert.match(el.querySelector('[role=status]').textContent,/直接|先作答/);
      el.querySelectorAll('.boundary-line button')[2].click();
      assert.match(el.querySelector('.boundary-prompt').textContent,/原始紀錄/);
    }else if(name==='meaning-spread'){
      const choices=el.querySelectorAll('button');
      for(const [i,expected,n] of [[0,'0.000',10],[1,'0.000',0],[2,'0.325',9],[3,'0.325',1],[4,'1.366',3]]){
        choices[i].click();
        const status=el.querySelector('[role=status]').textContent;
        assert.ok(status.includes(expected+' nat')&&status.includes('答對 '+n+' / 10'));
      }
    }else if(name==='answer-gate'){
      const slider=el.querySelector('input[type=range]');
      for(const [t,risk,cost] of [[0,'40.0%',20],[80,'20.0%',10],[90,'33.3%',12],[100,'無法計算',10]]){
        slider.value=String(t);slider.dispatchEvent(new window.Event('input'));
        const result=el.querySelector('[role=status]').textContent;
        assert.ok(result.includes('錯誤率 '+risk)&&result.includes('總代價 '+cost+' 點'));
      }
    }else if(name==='summary-review'){
      const options=el.querySelectorAll('button'),status=el.querySelector('[role=status]');
      assert.equal(options.length,3);
      for(const [i,expected] of [[0,'工單件數'],[1,'答對了'],[2,'不能斷言']]){
        options[i].click();assert.ok(status.textContent.includes(expected));
        assert.equal(el.querySelectorAll('[aria-pressed=true]').length,1);
      }
    }else if(name==='workshop-tools'){
      const btn=el.querySelectorAll('button');assert.equal(btn.length,3);
      for(const [i,msg] of [[1,'答對了'],[2,'版本'],[0,'CSV']]){btn[i].click();assert.ok(el.querySelector('[role=status]').textContent.includes(msg));}
    }else assert.ok(el.querySelector('input[type=range]'),name+' not initialised');
    assert.ok(!window.document.querySelector('#lesson').innerHTML.includes('[[demo:'),'leaked marker');
  }
});

test('service budget and capacity labs match the worked examples and edge cases',()=>{
  const {parseHTML}=require('linkedom');
  const {window}=parseHTML('<html><body><div></div></body></html>');
  const ctx={window,document:window.document};
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync('demos.js','utf8'),ctx);
  const el=window.document.querySelector('div');
  const adjust=(n,val)=>{
    const s=el.querySelectorAll('input')[n];
    s.value=String(val);s.dispatchEvent(new window.Event('input'));
    return el.querySelector('.demo-out').textContent;
  };
  window.DEMOS['service-level'](el);
  assert.match(el.textContent,/99.20%/);
  assert.match(adjust(0,82),/剩餘 0 次/);
  assert.match(adjust(0,83),/超出 1 次/);
  window.DEMOS.backlog(el);
  assert.match(el.textContent,/第 40 秒清空/);
  assert.match(adjust(0,8),/第 30 秒清空/);
  assert.match(adjust(0,4),/維持不變/);
  assert.match(adjust(1,0),/沒有積壓/);
  assert.match(adjust(0,2),/剩下 480 件/);
});
