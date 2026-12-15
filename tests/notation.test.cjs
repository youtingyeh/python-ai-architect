const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({window:{}});
for(const name of ['study-data','study-decision','study-gaps','glossary','figs'])
  vm.runInContext(fs.readFileSync(name+'.js','utf8'),ctx);
const {STUDY,GLOSSARY,FIGS}=ctx.window;
const lesson=id=>STUDY.find(l=>l.id===id);
test('exponents are typeset throughout the reading, quizzes, glossary and figures',()=>{
  function check(value,where){
    if(typeof value==='string'){
      // Ignore source syntax in runnable code and markup handled by the formula renderer.
      const prose=value.replace(/\x60{3}[\s\S]*?\x60{3}|\x60[^\x60\n]*\x60|\$\$[\s\S]*?\$\$|\$[^$\n]+\$/g,' ');
      assert.doesNotMatch(prose, /[\^＾]|\b\d+(?:\.\d+)?[eE][+−-]\d+\b/,where);
      assert.doesNotMatch(value,/\^\*|\^\d+[A-Za-z]_/,where+' ambiguous unbraced exponent');
    }else if(value && typeof value==='object'){
      for(const [k,v] of Object.entries(value))check(v,where+'.'+k);
    }
  }
  for(const l of STUDY){
    for(const k of ['title','sections','walkthrough','solutionNote','caseQuiz','quiz'])check(l[k],l.id+'.'+k);
  }
  check(GLOSSARY,'glossary');
  check(FIGS,'figures');
  assert.match(lesson('decision-first-principles').sections.flat().join(' '),/7 × 10⁹ × 4 ÷ 8 = 3\.5 × 10⁹/);
  assert.match(lesson('decision-quantum-receiver').walkthrough[0],/4\.6 × 10⁻⁹/);
  assert.match(lesson('q5').quiz[1].explanation,/1\/512.*1\/1024/);
  assert.match(lesson('q5').example,/i \^ \(1 <</);
  assert.match(lesson('decision-first-principles').example,/7e9\*4\/8\/1e9/);
});
