const {test}=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),{parseHTML}=require('linkedom');
function lab(name){
  const {window}=parseHTML('<section><div class="demo"></div></section>');
  const {document}=window,root=document.querySelector('.demo');
  vm.runInNewContext(fs.readFileSync('demos.js','utf8'),{window,document});
  window.DEMOS[name](root);
  assert.equal(root.querySelectorAll('.jp-nav a').length,3);
  assert.ok(root.querySelector('[aria-current]').getAttribute('href').endsWith('/'+name));
  const answers=root.querySelectorAll('.crash-choices button');
  for(const button of answers){
    button.click();
    assert.equal(root.querySelectorAll('.crash-choices [aria-pressed=true]').length,1);
    assert.ok(root.querySelector('.jp-feedback').textContent.length>10);
  }
  return {root,summary:()=>root.querySelector('.boundary-result').textContent,
    slide:n=>{const input=root.querySelector('input');input.value=String(n);input.dispatchEvent(new window.Event('input'));}};
}
test('JEPA probes separate collapse, spurious lighting and discriminative features',()=>{
  const {root,summary}=lab('jepa-probe');
  for(const [i,pattern] of [[0,/0\.01.*4 \/ 4/],[1,/0\.00.*2 \/ 4.*光線/],[2,/0\.00.*2 \/ 4.*無法/]]){
    root.querySelectorAll('.boundary-choices button')[i].click();assert.match(summary(),pattern);
  }
});
test('VL-JEPA includes the visual cost even without decoding',()=>{
  const {root,summary,slide}=lab('jepa-language');
  assert.match(summary(),/57\.0%/);assert.match(root.querySelector('.jp-bars').textContent,/1200 毫秒.*516 毫秒/);
  slide(0);assert.match(summary(),/減少 0\.0%/);
  slide(40);assert.match(summary(),/減少 79\.2%/);
});
test('planning lab switches at the analytical cost tie',()=>{
  const {summary,slide}=lab('jepa-plan');
  for(const [x,re] of [[0,/選甲/],[0.2,/選甲/],[0.25,/打平/],[0.3,/選乙/],[1,/選乙/]]){
    slide(x);assert.match(summary(),re);
  }
});
