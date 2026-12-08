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
