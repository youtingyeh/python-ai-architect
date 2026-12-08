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
