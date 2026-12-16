// 測試用：在沒有版面計算的 linkedom 裡，假裝讀者捲到第 k 節的某個位置。
// 每節假設高 1000px、畫面高 800px，閱讀線在畫面 30% 處（與 study.js 的 LINE 相同）。
exports.readTo=(window,k,frac=0.5,{leave=true}={})=>{
  const d=window.document,H=800,line=H*0.3;
  [...d.querySelectorAll('#lesson .lesson-section[id^="sec-"]')].forEach((s,i)=>{
    const top=line-(k+frac)*1000+i*1000;
    s.getBoundingClientRect=()=>({top,bottom:top+1000,height:1000});
  });
  window.innerHeight=H;
  window.dispatchEvent(new window.Event('scroll'));
  if(leave)window.dispatchEvent(new window.Event('pagehide'));
};
