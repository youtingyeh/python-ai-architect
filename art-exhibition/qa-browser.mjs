// Run from repository root: npm install --no-save playwright && npx playwright install chromium
// node art-exhibition/qa-browser.mjs
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
const root=resolve('art-exhibition');
const server=createServer(async(req,res)=>{
  try{
    const path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html'));
    if(!path.startsWith(root+'/'))throw Error('invalid path');
    const b=await readFile(path);
    res.setHeader('Content-Type',extname(path)==='.js'?'text/javascript; charset=utf-8':extname(path)==='.html'?'text/html; charset=utf-8':extname(path)==='.css'?'text/css; charset=utf-8':'application/octet-stream');
    res.end(b);
  }catch{res.statusCode=404;res.end('not found')}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({headless:true});
const report={layout:[],errors:[],imageUrls:[],imageFailures:[]};
const urls=new Set();
try{
  for(const viewport of [{width:390,height:844},{width:430,height:932},{width:768,height:1024},{width:1440,height:900}]){
    const page=await browser.newPage({viewport});
    page.on('pageerror',e=>report.errors.push({viewport:viewport.width,error:String(e)}));
    await page.goto(base,{waitUntil:'domcontentloaded'});
    await page.waitForSelector('[data-artist]');
    const names=await page.locator('[data-artist]').evaluateAll(ns=>ns.map(n=>n.dataset.artist));
    const articles=await page.locator('#compareTopic option').evaluateAll(ns=>ns.map(n=>n.value).filter(Boolean));
    const row={width:viewport.width,artists:names.length,articles:articles.length,checkedArtists:0,checkedArticles:0,overflow:[],missing:[],columnIssues:[],checkedColumnGroups:0};
    async function inspect(label,selector){
      const d=await page.evaluate(sel=>{
        const el=document.querySelector(sel);
        return {width:document.documentElement.scrollWidth,client:document.documentElement.clientWidth,exists:!!el,html:el?.textContent?.length||0,images:[...document.querySelectorAll(sel+' img')].map(x=>x.getAttribute('src')).filter(Boolean)};
      },selector);
      if(d.width>d.client+2)row.overflow.push(label);
      if(!d.exists||d.html<100)row.missing.push(label);
      for(const u of d.images)if(/^https?:/.test(u))urls.add(u);
    }
    for(const name of names){
      await page.evaluate(n=>{const b=[...document.querySelectorAll('[data-artist]')].find(x=>x.dataset.artist===n);b.click()},name);
      await inspect(name,'#artistReading');row.checkedArtists++;
    }
    for(const id of articles){
      await page.locator('nav [data-compare-menu]').click();
      await page.locator('#compareIndex [data-article]').evaluateAll((nodes,id)=>{const a=nodes.find(n=>n.dataset.article===id);if(!a)throw Error('Missing comparison card '+id);a.click()},id);
      await page.waitForSelector('#compareArticle:not([hidden])');
      await inspect(id,'#compareArticle');row.checkedArticles++;
      const groups=await page.locator('#compareArticle .compare-study-layout:not([data-count="1"]) .compare-study-text:has(>p:nth-child(2))').evaluateAll(nodes=>nodes.map(el=>{
        const ps=[...el.querySelectorAll(':scope > p')],style=getComputedStyle(el),rect=el.getBoundingClientRect();
        const pairs=ps.filter((p,i)=>i%2===1).map(p=>({border:parseFloat(getComputedStyle(p).borderLeftWidth)||0,offset:p.getBoundingClientRect().left-rect.left}));
        const last=ps.at(-1);
        return {display:style.display,width:rect.width,pairs,odd:ps.length%2===1,lastWidth:last.getBoundingClientRect().width};
      }));
      row.checkedColumnGroups+=groups.length;
      for(const g of groups){
        if(viewport.width>=1000){
          if(g.display!=='grid'||g.pairs.some(p=>p.border<2||Math.abs(p.offset-g.width/2)>2)||(g.odd&&Math.abs(g.lastWidth-g.width)>2))row.columnIssues.push({id,group:g});
        }else if(g.pairs.some(p=>p.border>0||Math.abs(p.offset)>2))row.columnIssues.push({id,group:g});
      }
    }
    report.layout.push(row);
    await page.close();
  }
  // External URLs are checked separately; browser UI can still show fallback if an origin denies requests.
  const list=[...urls];report.imageUrls=list;
  const ctx=await browser.newContext();
  for(let i=0;i<list.length;i+=8)await Promise.all(list.slice(i,i+8).map(async u=>{
    try{const res=await ctx.request.get(u,{timeout:15000,failOnStatusCode:false});const type=res.headers()['content-type']||'';if(!res.ok()||!type.startsWith('image/'))report.imageFailures.push({url:u,status:res.status(),type});await res.dispose()}
    catch(e){report.imageFailures.push({url:u,error:String(e).slice(0,250)})}
  }));
  await ctx.close();
}finally{
  await browser.close();server.close();
  console.log(JSON.stringify(report,null,2));
}
if(report.errors.length||report.layout.some(x=>x.artists!==53||x.articles!==22||x.overflow.length||x.missing.length||x.columnIssues.length||!x.checkedColumnGroups)||report.imageFailures.length)process.exitCode=1;
