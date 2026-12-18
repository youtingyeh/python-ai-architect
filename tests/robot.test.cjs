const {test}=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),{parseHTML}=require('linkedom');
function lab(key,params=''){
  const {window}=parseHTML('<section><div class="demo"></div></section>');
  const {document}=window,root=document.querySelector('.demo');
  const host={location:{hash:'#lab-test/'+key+params}};
  vm.runInNewContext(fs.readFileSync('demos.js','utf8'),{window:host,document});
  host.DEMOS[key](root);
  return {root,summary:()=>root.querySelector('.boundary-result').textContent,
    click:(selector,i)=>root.querySelectorAll(selector+' button')[i].click(),
    slide:(i,v)=>{const s=root.querySelectorAll('input')[i];s.value=String(v);s.dispatchEvent(new window.Event('input'));}};
}
test('robot links carry bounded displacement and calibration across lessons',()=>{
  const a=lab('robot-cal','/12/0');
  a.slide(0,12);
  assert.match(a.summary(),/112 mm/);
  assert.equal(a.root.querySelectorAll('.rb-nav a')[1].getAttribute('href'),'#lab-ai-physical1/robot-loop/12/12');
  assert.match(lab('robot-cal','/12/500').summary(),/100 mm/);
});
test('grasp threshold, stale observations, cancelled bias and fixed-length links',()=>{
  const a=lab('robot-loop');
  for(const [d,b,mode,re] of [[40,0,0,/夾取失敗/],[40,0,1,/搬運成功/],[40,0,2,/暫停抓取/],[12,12,0,/搬運成功/],[12,12,1,/夾取失敗/],[-40,-8,1,/搬運成功/],[60,10,1,/夾取失敗/]]){
    a.slide(0,d);a.slide(1,b);a.click('.boundary-choices',mode);
    for(let i=0;i<6;i++){
      const points=[...a.root.querySelectorAll('.rb-stage > g')].slice(1).map(g=>g.getAttribute('transform').slice(10,-1).split(' ').map(Number));
      assert.equal(points.length,3);
      for(const [j,len] of [145,135].entries())
        assert.ok(Math.abs(Math.hypot(points[j][0]-points[j+1][0],points[j][1]-points[j+1][1])-len)<1e-6);
      if(a.root.querySelectorAll('.rb-buttons button')[2].disabled)break;
      a.click('.rb-buttons',2);
    }
    assert.match(a.summary(),re);
    a.click('.rb-buttons',3);assert.match(a.summary(),/步驟 1/);
  }
});
test('MPC grid and feedback re-solve after a second disturbance',()=>{
  const a=lab('robot-mpc');
  assert.equal(a.root.querySelectorAll('.rb-matrix span').length,9);
  assert.equal(a.root.querySelector('.chosen').textContent,'800');
  assert.match(a.root.querySelector('.rb-board').textContent,/剩餘誤差 20 mm.*剩餘誤差 0 mm/);
  a.slide(0,10);a.slide(2,0);
  assert.match(a.summary(),/仍超過/);
  a.slide(1,3);assert.match(a.summary(),/代價 200/);
});
