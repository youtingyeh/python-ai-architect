const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {spawnSync}=require('node:child_process');
const {parseHTML}=require('linkedom');

function lab(name){
  const {window}=parseHTML('<html><body><section></section></body></html>');
  const document=window.document, el=document.querySelector('section');
  vm.runInNewContext(fs.readFileSync('demos.js','utf8'),{window,document});
  window.DEMOS[name](el);
  const output=el.querySelector('.lab-results');
  function preset(index){
    el.querySelectorAll('button')[index].click();
    assert.doesNotMatch(el.querySelector('svg').outerHTML,/NaN|Infinity/);
    return [...output.querySelectorAll('b')].map(v=>parseFloat(v.textContent));
  }
  function speed(value){
    const input=el.querySelector('input');
    input.value=String(value);
    input.dispatchEvent(new window.Event('input'));
  }
  return {preset,output,speed};
}

test('phase-space presets keep time fixed and converge as h decreases',()=>{
  const {preset,output}=lab('orbit');
  let previousError=1;
  for(const [i,h] of [.2,.1,.05].entries()){
    const [e,lf]=preset(i);
    assert.match(output.textContent,/4\.00 單位時間/);
    assert.ok(Math.abs(e-(1+h*h)**(4/h))<.00001);
    assert.ok(Math.abs(lf-1)<previousError);
    previousError=Math.abs(lf-1);
  }
});

test('only the spacelike pair reverses order under a boost',()=>{
  const {preset,speed,output}=lab('spacetime');
  assert.deepEqual(preset(0),[0,4,-16]);
  for(const v of [-.9,0,.6,.9]){
    speed(v);
    const [t,,s]=preset(0);
    assert.equal(s,-16);
    assert.equal(Math.sign(t),Math.sign(.6-v));
    if(v>.6)assert.match(output.textContent,/B 先發生/);
    for(const i of [1,2]){
      const [T,,S]=preset(i);
      assert.ok(T>0);
      assert.equal(S,i===1?0:16);
    }
  }
});

test('vacuum wave presets distinguish the two curl residuals',()=>{
  const {preset}=lab('maxwell');
  assert.deepEqual([0,1,2,3].map(preset),[[0,0],[1,1],[0,1.5],[3,0]]);
});

test('physics examples execute independently and reproduce counterexamples',()=>{
  const ctx={window:{}};
  vm.runInNewContext(fs.readFileSync('study-data.js','utf8'),ctx);
  for(const [id,labName,count] of [['phys4','orbit',1],['phys5','spacetime',2],['phys6','maxwell',1]]){
    const lesson=ctx.window.STUDY.find(l=>l.id===id);
    const body=lesson.sections.map(s=>s[1]).join('\n');
    assert.ok(body.includes('[[demo:'+labName+']]'));
    assert.ok(lesson.sections.reduce((sum,[h,p])=>sum+h.length+p.length,0)>=9000);
    const blocks=[...body.matchAll(/^`{3}python\n([\s\S]*?)^`{3}/gm)].map(m=>m[1]);
    assert.equal(blocks.length,count);
    const runs=[lesson.example,lesson.solution,...blocks].map(code=>{
      const r=spawnSync('python3',['-c',code],{encoding:'utf8',timeout:10000});
      assert.equal(r.status,0,id+' '+r.stderr);
      return r.stdout;
    });
    if(id==='phys4')assert.match(runs[0],/真解.*True\n直線路徑.*False/);
    if(id==='phys5')assert.match(runs[0],/合成速度 w = 4\/5/);
    if(id==='phys6')assert.match(runs[1],/True\n.*True\n.*True\n.*2ck.*False/);
  }
});
