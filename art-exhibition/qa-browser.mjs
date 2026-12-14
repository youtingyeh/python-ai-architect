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
    res.setHeader('Content-Type',extname(path)==='.mp3'?'audio/mpeg':extname(path)==='.jpg'?'image/jpeg':extname(path)==='.js'?'text/javascript; charset=utf-8':extname(path)==='.html'?'text/html; charset=utf-8':extname(path)==='.css'?'text/css; charset=utf-8':'application/octet-stream');
    if(extname(path)==='.mp3'){
      res.setHeader('Accept-Ranges','bytes');
      const m=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
      if(m){
        const start=Number(m[1]),end=Math.min(b.length-1,m[2]?Number(m[2]):b.length-1);
        if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+b.length});res.end();return}
        res.writeHead(206,{'Content-Length':end-start+1,'Content-Range':'bytes '+start+'-'+end+'/'+b.length});
        res.end(b.subarray(start,end+1));return;
      }
    }
    res.end(b);
  }catch{res.statusCode=404;res.end('not found')}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({headless:true});
const report={layout:[],errors:[],imageUrls:[],imageFailures:[]};
const urls=new Set();
try{
  // A partial mobile page load must still render the logo and all six tabs.
  const phone=await browser.newPage({viewport:{width:354,height:768},isMobile:true,hasTouch:true});
  await phone.route('**/*',r=>r.request().resourceType()==='document'?r.continue():r.abort());
  await phone.goto(base,{waitUntil:'domcontentloaded'});
  const brokenHeader=await phone.evaluate(()=>{
    const rect=el=>el.getBoundingClientRect();
    const logo=rect(document.querySelector('.brand svg')),nav=document.querySelector('.mast nav');
    const tabs=[...nav.querySelectorAll('a')];
    return logo.width<20||logo.width>40||logo.height>40||rect(document.querySelector('.mast')).height>70||
      Math.abs(rect(nav).bottom-innerHeight)>1||tabs.length!==6||tabs.some(a=>{
        const icon=a.querySelector('svg'),box=rect(icon);
        return Math.abs(rect(a).top-rect(tabs[0]).top)>1||a.scrollWidth>a.clientWidth+1||
          box.width<16||box.width>26||box.height>26||getComputedStyle(icon).fill!=='none';
      });
  });
  if(brokenHeader)report.errors.push({viewport:354,error:'Mobile header breaks without external styles'});
  await phone.close();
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
    await inspect('首頁','#gallery');
    row.homeIssues=await page.evaluate(()=>{
      const errors=[],nav=document.querySelector('.mast nav'),rooms=[...document.querySelectorAll('.room')];
      if(!nav||nav.querySelectorAll('a').length!==6||nav.scrollWidth>nav.clientWidth+1)errors.push('navigation clipped');
      if((getComputedStyle(nav).position==='fixed')!==(innerWidth<=819))errors.push('wrong navigation mode');
      if(rooms.length!==5||rooms.some(b=>!document.getElementById('room-'+b.dataset.room)))errors.push('chapter links');
      const link=document.querySelector('#plateLink'),next=document.querySelector('[data-turn="1"]');
      for(const id of ['2130','2089','2097','2130']){
        if(link?.dataset.jump!==id||!document.querySelector('.cover h1')?.getClientRects().length)errors.push('missing plate '+id);
        next?.click();
      }
      return errors;
    });
    for(const name of names){
      await page.evaluate(n=>{const b=[...document.querySelectorAll('[data-artist]')].find(x=>x.dataset.artist===n);b.click()},name);
      await inspect(name,'#artistReading');row.checkedArtists++;
      row.statusIssues??=[];
      const statusIssues=await page.locator('#artistReading [data-artwork-id],#artistReading .artwork-reader').evaluateAll(nodes=>nodes.flatMap(el=>{const id=el.dataset.artworkId||el.id.replace(/^art-/,'');const w=by(id),tag=el.matches('.artwork-reader')?el.querySelector('.work-heading>.work-status'):el.querySelector('figcaption>.work-status');const expected=exhibitWork(w)?'exhibited':'external';return !w||!tag||tag.dataset.exhibitStatus!==expected?[{id,expected,actual:tag?.dataset.exhibitStatus}]:[]}));
      row.statusIssues.push(...statusIssues);

      // Check all original-image panels, including entries without a public reproduction.
      // The optional legacy filters were removed in the research edition.
      const panels=await page.locator('#artistReading .artwork-reader').evaluateAll(nodes=>nodes.map(el=>{
        const visual=el.querySelector('.work-visual');
        return {id:el.id,ok:!!visual?.querySelector('img[data-image],.placeholder')&&!!visual.getClientRects().length&&!!el.querySelector('.work-heading h3')};
      }));
      row.checkedOriginals=(row.checkedOriginals||0)+panels.length;
      row.viewingIssues=(row.viewingIssues||[]).concat(panels.filter(p=>!p.ok));
      const viewing=await page.locator('#artistReading [data-art-view]').evaluateAll(nodes=>nodes.map(el=>{const v=el.closest('.work-visual'),buttons=[...el.querySelectorAll('[data-art-filter]')],issues=[];for(const b of buttons){b.click();if(v.dataset.artFilter!==b.dataset.artFilter||b.getAttribute('aria-pressed')!=='true'||buttons.filter(x=>x.getAttribute('aria-pressed')==='true').length!==1)issues.push(b.dataset.artFilter)}buttons[0]?.click();return {issues,count:buttons.length}}));
      row.checkedViewingTools=(row.checkedViewingTools||0)+viewing.length;
      row.viewingIssues=(row.viewingIssues||[]).concat(viewing.filter(x=>x.issues.length||x.count!==3).map(x=>({name,...x})));
      const labs=page.locator('#artistReading [data-inline-lab]');
      row.checkedLabs=(row.checkedLabs||0)+await labs.count();
      row.labIssues??=[];
      for(let i=0;i<await labs.count();i++){
        const lab=labs.nth(i),kind=await lab.getAttribute('data-inline-lab');
        const result=await lab.evaluate(async el=>{
          const range=el.querySelector('[data-inline-range]'),original=el.closest('.work-visual-pair')?.querySelector('.work-original');
          const issues=[],states=[],densities=[];
          if(!original||!el.querySelector('.lab-model-explanation'))issues.push('missing work linkage');
          if(el.querySelector('.lab-work-guide,.lab-interpretation,[data-lab-original]'))issues.push('removed guide still exists');
          if(el.querySelector('[data-lab-detail],[data-detail-zoom],[data-detail-focus]'))issues.push('removed zoom panel still exists');
          if(!range)return ['missing range'];
          const initial=range.value,play=el.querySelector('[data-inline-play]');
          const bounds=[...el.querySelectorAll('[data-bound]')];
          if(bounds.length!==2||!play)return ['missing playback or endpoints'];
          if(el.scrollWidth>el.clientWidth+1||!el.querySelector('.inline-svg').getClientRects().length)issues.push('hidden or clipped model');
          const notes=new Set();
          const canvas=document.createElement('canvas');
          canvas.width=320; canvas.height=190;
          const ctx=canvas.getContext('2d',{willReadFrequently:true});
          let previous;
          for(const v of [0,25,50,75,100]){
            range.value=String(v);range.dispatchEvent(new Event('input',{bubbles:true}));
            const svg=el.querySelector('.inline-svg svg');
            if(!svg||/NaN|undefined|Infinity/.test(svg.outerHTML))issues.push('invalid SVG '+v);
            notes.add(el.querySelector('.lab-readout').textContent);
            // Exclude labels so changing a description alone cannot pass.
            const scene=svg.cloneNode(true);
            scene.querySelectorAll('text,title,desc').forEach(n=>n.remove());
            states.push(scene.innerHTML);
            scene.setAttribute('width',320);scene.setAttribute('height',190);
            scene.querySelector('[data-bridge]')?.remove();
            const img=new Image();
            img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(scene));
            await img.decode();
            ctx.clearRect(0,0,320,190);ctx.drawImage(img,0,0);
            const pixels=ctx.getImageData(0,0,320,190).data;
            if(previous){
              let changed=0;
              for(let j=0;j<pixels.length;j+=4){
                if(Math.max(...[0,1,2].map(c=>Math.abs(previous[j+c]-pixels[j+c])))>3)changed++;
                if(changed>=20)break;
              }
              if(changed<20)issues.push('static pixels '+v);
            }
            previous=pixels;
            if(el.dataset.inlineLab==='光學'){
              const rays=[...svg.querySelectorAll('[data-ray]')];
              const angle=l=>Math.atan2(l.x2.baseVal.value-l.x1.baseVal.value,l.y1.baseVal.value-l.y2.baseVal.value);
              if(rays.length!==6)issues.push('missing rays');
              for(const group of rays){
                const [normal,incoming,reflected]=group.querySelectorAll('line');
                if(Math.abs(angle(incoming)+angle(reflected)-2*angle(normal))>1e-5)issues.push('reflection '+v);
              }
            }
            const ids=new Set([...svg.querySelectorAll('[id]')].map(n=>n.id));
            for(const m of svg.innerHTML.matchAll(/(?:url\(#|href="#)([\w-]+)/g))if(!ids.has(m[1]))issues.push('missing SVG resource '+m[1]);
            if(el.dataset.inlineLab==='同時對比'&&svg.querySelectorAll('[data-gray-pair] rect[fill="#b7b7ae"]').length!==2)issues.push('reference grey changed');
            if(el.dataset.inlineLab==='分色'){const p=svg?.querySelector('[data-division-panel="adjustable"]'),near=svg?.querySelector('[data-division-panel="near"]'),d=1+3*v/100;if(!p||!near||svg.querySelector('filter')||Math.abs(Number(p.dataset.relativeDensity)-d*d)>.006||Math.abs(Number(p.dataset.angularPitch)-12/d)>1e-8||Number(near.dataset.relativeDensity)!==1)issues.push('division density '+v);densities.push(Number(p?.dataset.relativeDensity));}
          }
          if(new Set(states).size!==5||notes.size<3)issues.push('static model or feedback');
          for(const button of bounds){
            button.click();
            if(button.dataset.bound!==range.value)issues.push('endpoint failed');
          }
          const join=el.querySelector('[data-join]');
          if(join){
            join.click();
            if(!el.querySelector('[data-bridge]').getClientRects().length)issues.push('missing grey bridge');
          }
          range.value='50';range.dispatchEvent(new Event('input',{bubbles:true}));
          // As with a pointer press, bring the demo into view before starting playback.
          el.scrollIntoView({block:'center',behavior:'instant'});
          await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
          const before=el.querySelector('svg').innerHTML;
          play.click();
          const until=performance.now()+1500;
          while(range.value==='50'&&performance.now()<until&&play.getAttribute('aria-pressed')==='true')await new Promise(resolve=>setTimeout(resolve,32));
          if(range.value==='50'||before===el.querySelector('svg').innerHTML||play.getAttribute('aria-pressed')!=='true')issues.push('no playback');
          play.click();
          const paused=range.value;
          await new Promise(resolve=>setTimeout(resolve,70));
          if(range.value!==paused||play.getAttribute('aria-pressed')!=='false')issues.push('pause failed');
          if(densities.length&&densities.some((d,i)=>i&&!(d>densities[i-1])))issues.push('density did not increase');
          el.querySelector('[data-inline-reset]')?.click();
          if(range.value!==initial||el.classList.contains('joined'))issues.push('reset failed');
          return issues;
        });
        if(result.length)row.labIssues.push({name,kind,issues:result});
      }
    }
    for(const id of articles){
      await page.locator('nav [data-compare-menu]').click();
      await page.locator('#compareIndex [data-article]').evaluateAll((nodes,id)=>{const a=nodes.find(n=>n.dataset.article===id);if(!a)throw Error('Missing comparison card '+id);a.click()},id);
      await page.waitForSelector('#compareArticle:not([hidden])');
      await inspect(id,'#compareArticle');row.checkedArticles++;
      row.statusIssues??=[];
      row.statusIssues.push(...await page.locator('#compareArticle [data-artwork-id]').evaluateAll(nodes=>nodes.flatMap(el=>{const id=el.dataset.artworkId,w=by(id),tag=el.querySelector('figcaption>.work-status'),expected=exhibitWork(w)?'exhibited':'external';return !w||!tag||tag.dataset.exhibitStatus!==expected?[{id,expected,actual:tag?.dataset.exhibitStatus}]:[]})));
      if(id==='women-impressionists-valadon'){
        const graph=await page.locator('#women-relations').evaluate(el=>({nodes:el.querySelectorAll('.women-graph-node').length,lines:el.querySelectorAll('.women-edge-history,.women-edge-compare').length,rows:el.querySelectorAll('.women-relation-list li').length,svgVisible:!!el.querySelector('svg').getClientRects().length,listVisible:!!el.querySelector('.women-relation-list').getClientRects().length}));
        if(graph.nodes!==9||graph.lines!==13||graph.rows!==13||graph.svgVisible!==(viewport.width>=900)||graph.listVisible!==(viewport.width<900)||await page.locator('#compare-part-0 [data-compare-work]').count()!==4)row.statusIssues.push({id,graph});
      }
      const sections=await page.locator('#compareArticle .compare-study-section').evaluateAll(nodes=>nodes.map(el=>{
        const grid=el.querySelector('.compare-work-grid'),summary=el.querySelector('.compare-section-summary'),brief=el.querySelector('.compare-section-brief'),cards=[...el.querySelectorAll('[data-compare-work]')];
        const rect=e=>e.getBoundingClientRect(),cols=grid?getComputedStyle(grid).gridTemplateColumns.split(/\s+/).length:0;
        return {count:cards.length,cols,question:el.querySelector('h4')?.textContent.trim().endsWith('？'),brief:!!brief?.textContent.trim(),summary:!!summary?.textContent.trim(),summaryBelow:!!summary&&!!grid&&rect(summary).top>=rect(grid).bottom-1,cards:cards.map(card=>{const f=card.querySelector('figure'),t=card.querySelector('.compare-work-analysis');return {id:card.dataset.compareWork,analysis:!!t?.querySelector('p')?.textContent.trim(),below:!!f&&!!t&&rect(t).top>=rect(f).bottom-1,border:parseFloat(getComputedStyle(card).borderLeftWidth)||0}})};
      }));
      row.checkedColumnGroups+=sections.length;row.checkedCompareWorks=(row.checkedCompareWorks||0)+sections.reduce((n,g)=>n+g.count,0);
      for(const g of sections){const expected=viewport.width<700||g.count===1?1:viewport.width>=1100&&[3,6].includes(g.count)?3:2;
        if(g.cols!==expected||!g.question||!g.brief||!g.summary||!g.summaryBelow||g.cards.some((c,i)=>!c.analysis||!c.below||(expected===1?c.border!==0:i%expected!==0&&c.border<1)))row.columnIssues.push({id,group:g});
      }
    }
    await page.locator('nav [data-movement]').click();
    const compact=viewport.width<1100;
    const map=page.locator(compact?'.movement-rail':'.movement-map-scroll');
    row.mapLabels=await page.locator('#movementIndex .map-edge-caption').count();
    row.visibleMapLabels=await page.locator('#movementIndex .map-edge-caption:visible,#movementIndex .lineage-note summary:visible').count();
    row.mapIssues=[];
    if(row.mapLabels!==20||row.visibleMapLabels!==20)row.mapIssues.push('relationship labels');
    // Check the inner chart too. A scrolling container can mask clipping at document level.
    const mapFits=await map.evaluate(el=>{
      const box=el.getBoundingClientRect(),links=[...el.querySelectorAll('a[data-movement]')];
      return box.width>0&&box.left>=0&&box.right<=innerWidth+1&&el.scrollWidth<=el.clientWidth+1&&
        new Set(links.map(a=>a.dataset.movement)).size===18&&
        [...links,...el.querySelectorAll('summary')].every(n=>{
          const r=n.getBoundingClientRect();
          return r.width>0&&r.left>=box.left-1&&r.right<=box.right+1;
        });
    });
    if(!mapFits)row.mapIssues.push('clipped movement chart');
    if(compact){
      const item=map.locator('.lineage-note').first();
      await item.locator('summary').click();
      if(!await item.locator('p a').isVisible()||await map.evaluate(el=>el.scrollWidth>el.clientWidth+1))row.mapIssues.push('relationship sources');
      await map.locator('[data-movement="impressionism"]').click();
      await page.waitForSelector('#movementArticle:not([hidden]) .movement-hero');
      await page.locator('.movement-page-top [data-movement]').click();
      await map.waitFor({state:'visible'});
    }
    if(await page.locator('#search,#compareSearch').count())row.mapIssues.push('removed search still exists');if(await page.locator('#done,[data-review]').count())row.mapIssues.push('removed review still exists');
    const movements=await page.locator('#movementIndex .movement-index [data-movement]').evaluateAll(ns=>ns.map(n=>n.dataset.movement));
    row.movements=movements.length;row.checkedMovements=0;row.movementIssues=[];
    for(const id of movements){
      await page.locator('nav [data-movement]').click();
      await page.locator('#movementIndex .movement-index [data-movement]').evaluateAll((nodes,id)=>{const a=nodes.find(n=>n.dataset.movement===id);if(!a)throw Error('Missing movement '+id);a.click()},id);
      await page.waitForSelector('#movementArticle:not([hidden]) .movement-hero');
      await inspect('movement:'+id,'#movementArticle');row.checkedMovements++;
      const d=await page.locator('#movementArticle').evaluate(el=>{
        const q=s=>el.querySelector(s),visible=s=>!!q(s)?.getClientRects().length,cols=s=>getComputedStyle(q(s)).gridTemplateColumns.split(/\s+/).length;
        return {desktopToc:visible('.movement-toc'),mobileToc:visible('.movement-mobile-toc'),layoutCols:cols('.movement-reader-layout'),heroCols:cols('.movement-hero'),chapterCols:cols('.movement-chapter'),galleryCols:cols('.movement-works'),chapters:el.querySelectorAll('.movement-chapter').length,research:!!q('#mv-research'),sourcesClosed:[...el.querySelectorAll('.video-source-fold')].every(x=>!x.open),heading:!!q('.movement-hero h3')?.textContent.trim()};
      });
      const desktop=viewport.width>=1100,tablet=viewport.width>=700&&!desktop;
      if(d.desktopToc!==desktop||d.mobileToc===desktop||d.layoutCols!==(desktop?2:1)||d.heroCols!==(desktop||tablet?2:1)||d.chapterCols!==(desktop?2:1)||d.galleryCols!==(desktop?3:tablet?2:1)||d.chapters<3||!d.research||!d.sourcesClosed||!d.heading)row.movementIssues.push({id,...d});
    }

    const aliasIssues=await page.evaluate(()=>{const aliases=ARTICLES.flatMap(a=>(a.aliases||[]).map(id=>[id,a.id]));return aliases.length!==9||aliases.some(([id,target])=>resolveArticle(id)?.id!==target)||MOVEMENTS.some(m=>m.comparisons.some(id=>!resolveArticle(id)))});
    if(aliasIssues)row.mapIssues.push('merged article links');
    await page.locator('nav [data-network-nav]').click();
    await page.waitForSelector('#relationships:not([hidden]) .network-lineage-svg');
    await inspect('人物關係圖','#relationships');
    row.networkIssues=[];
    await page.locator('[data-network-group="all"]').click();
    row.networkNodes=await page.locator('#relationships .network-lineage-svg .network-node').count();
    row.networkEdges=await page.locator('#relationships [data-network-edge-record]').count();
    if(row.networkNodes!==112||row.networkEdges!==120)row.networkIssues.push('network counts');
    const checks=await page.locator('#relationships .network-lineage-svg').evaluate(svg=>{
      const issues=[],nodes=[...svg.querySelectorAll('.network-node')],labels=[...svg.querySelectorAll('.network-edge-caption')],by=new Map(nodes.map(n=>[n.dataset.networkPerson,n.querySelector('rect').getBBox()]));
      const overlap=(a,b)=>a.x<b.x+b.width-.5&&a.x+a.width>b.x+.5&&a.y<b.y+b.height-.5&&a.y+a.height>b.y+.5;
      if(by.size!==nodes.length||labels.length!==120)issues.push('duplicate node or missing label');
      for(let i=0;i<labels.length;i++){const label=labels[i],box=label.querySelector('rect').getBBox(),t=label.querySelector('text').getBBox();if(t.x<box.x-1||t.x+t.width>box.x+box.width+1)issues.push('caption clipping');if([...by.values()].some(n=>overlap(n,box)))issues.push('label overlaps node');if(labels.slice(0,i).some(n=>overlap(n.querySelector('rect').getBBox(),box)))issues.push('label overlap');}
      for(const e of svg.querySelectorAll('[data-directed="true"]')){const a=by.get(e.dataset.source),b=by.get(e.dataset.target);if(!a||!b||a.y>=b.y||!e.hasAttribute('marker-end'))issues.push('incorrect direction');}
      for(const el of [svg.parentElement,svg.closest('.network-main'),document.querySelector('#relationships .network-people')])if(['auto','scroll'].includes(getComputedStyle(el).overflowY)||el.scrollWidth>el.clientWidth+2)issues.push('nested scroll or overflow');
      return issues;
    });row.networkIssues.push(...new Set(checks));
    await page.locator('.people-shortcuts select').selectOption('2089');
    if(!(await page.locator('.network-main h3').innerText()).includes('畢沙羅'))row.networkIssues.push('quick focus');
    await page.locator('.people-shortcuts select').selectOption('');
    await page.locator('[data-network-kind="education"]').click();
    if(!await page.locator('#relationships [data-network-edge-record]').count())row.networkIssues.push('education filter');
    await page.locator('[data-network-kind="all"]').click();
    await page.locator('.network-people [data-network-person="2089"]').click();
    if(await page.locator('#relationships .network-lineage-svg').count()!==1||!(await page.locator('#relationships .network-main h3').textContent()).includes('畢沙羅'))row.networkIssues.push('focus');
    if(await page.locator('#relationships .network-topics [data-article]').count()!==11)row.networkIssues.push('topics');
    await page.locator('.network-picker [data-network-clear]').click();
    const profiles=await page.evaluate(()=>{const {nodes,edges}=networkData();return [...nodes.values()].filter(n=>n.status!=='exhibited').map(n=>({id:n.id,label:n.label,profile:!!n.profile&&networkProfile(n,edges,nodes).includes('與本展的連結')}))});
    if(profiles.length!==59||profiles.some(n=>!n.profile||/^(Arthur|Burgoyne|David|Design|Dorothy|Edmund|Ernest|Everett|George|Hobart|Isaac|John|Lee|Richard|Wells|William)$/.test(n.label)))row.networkIssues.push('external name or biography missing');
    await page.locator('.network-people [data-network-person="ext:Wells Sawyer"]').click();
    const profile=page.locator('.network-profile');
    if(await profile.count()!==1||!(await profile.textContent()).includes('Wells Moses Sawyer'))row.networkIssues.push('external biography display');
    await inspect('展外人物介紹','#relationships');

    await page.locator('nav [data-index-return]').click();
    await page.waitForSelector('#gallery:not([hidden]) [data-artist]');
    // Public reader must never offer file ingestion or expose internal materials.
    row.privacyIssues=await page.evaluate(()=>{
      const problems=[];
      if(document.querySelector('input[type="file"]'))problems.push('file input');
      if(document.querySelector('a[href*="WORKLOG.md"]'))problems.push('internal worklog link');
      if(A.some(a=>museumSources(a).some(u=>/^(field\/|data:|blob:)/i.test(u))))problems.push('nonpublic image source');
      if(typeof initPhotos!=='undefined'||typeof fieldPhoto!=='undefined')problems.push('legacy photo ingestion');
      return problems;
    });
    row.audioIssues=[];
    try{
      const sound=page.locator('#tourSound');
      const playing=()=>page.waitForFunction(()=>{
        const a=document.getElementById('tourSound');
        return !a.paused && a.currentTime>.1 && Number.isFinite(a.duration);
      },null,{timeout:5500});
      await page.locator('nav [data-tour-link]').click();
      await inspect('雙畫導覽','#audio');
      const art=page.locator('#tourArt'), sync=page.locator('#tourSync');
      const synced=async id=>await art.isVisible() && await art.getAttribute('data-work')===id &&
        await sync.getAttribute('aria-pressed')==='true' && await sync.textContent()==='收起畫作';
      if(!await synced('2231'))row.audioIssues.push('artwork not open by default');
      if(!await page.locator('#tourEvidence a[href*="55124"]').count())row.audioIssues.push('missing Breton source');
      await page.locator('#tourPlay').click();
      await playing();
      const duoDuration=await sound.evaluate(a=>a.duration);
      if(duoDuration<300)row.audioIssues.push('duo duration');
      if(await page.locator('#tourSubject span').textContent()!=='102'||await page.locator('#tourSpeaker').textContent()!=='布勒東')row.audioIssues.push('opening label');
      await page.locator('[data-speed="1.5"]').click();
      const firstMillet=await page.evaluate(()=>TOUR_PROGRAM[0].chapters.findIndex(c=>c.work==='2225'));
      if(firstMillet<1)throw Error('Missing chapter for 103');
      await page.locator('#tourChapters button').nth(firstMillet).click();
      await page.waitForSelector('#tourArt[data-work="2225"]:not([hidden])',{state:'attached',timeout:3000});
      if(await page.locator('#tourSubject span').textContent()!=='103'||await page.locator('#tourSpeaker').textContent()!=='米勒')row.audioIssues.push('second label');
      if(!await sound.evaluate(a=>a.currentTime>80&&a.playbackRate===1.5))row.audioIssues.push('chapter jump');
      if(!await synced('2225'))row.audioIssues.push('artwork not synced after jump');
      await sound.evaluate(a=>a.currentTime=a.duration-.25);
      await page.waitForFunction(()=>new URL(document.getElementById('tourSound').src).pathname.endsWith('/solo.mp3'),null,{timeout:5500});
      await playing();
      if(!await sound.evaluate(a=>a.duration>=300&&a.playbackRate===1.5))row.audioIssues.push('solo duration or rate');
      await inspect('單幅導覽','#audio');
      if(!await synced('2224'))row.audioIssues.push('artwork not synced after autoplay');
      await sync.click();
      if(await art.isVisible()||await sync.getAttribute('aria-pressed')!=='false'||await sync.textContent()!=='同步看畫')row.audioIssues.push('collapse artwork');
      await sync.click();
      if(!await synced('2224'))row.audioIssues.push('reopen artwork');
      const cueErrors=await page.evaluate(()=>TOUR_PROGRAM.flatMap(p=>{
        const issues=[];
        const badOrder=rows=>rows.some((c,i)=>!Number.isFinite(c.at)||c.at<0||c.at>=p.duration||(i===0?c.at!==0:c.at<=rows[i-1].at));
        if(badOrder(p.chapters)||badOrder(p.lines))issues.push(p.id+' invalid cue order');
        if(p.chapters.some((c,i)=>p.lines.find(l=>l.chapter===i)?.at!==c.at))issues.push(p.id+' chapter out of sync');
        if(p.lines.some(l=>!l.speaker||!l.text||!p.chapters[l.chapter]))issues.push(p.id+' missing transcript');
        const painters={'2231':'布勒東','2225':'米勒','2224':'馬內'};
        if(p.lines.some(l=>!l.kind||l.speaker!==painters[p.chapters[l.chapter]?.work]))issues.push('incorrect perspective');
        if(p.lines.some(l=>!['構圖分析','技法分析','作品分析','作品比較'].includes(l.kind)&&!l.source))issues.push('missing evidence');
        for(const work of new Set(p.chapters.map(c=>c.work))){
          const intro=p.lines.find(l=>p.chapters[l.chapter]?.work===work);
          if(!intro?.text.startsWith('我是'+painters[work]))issues.push('missing artist introduction '+work);
        }
        return issues;
      }));
      row.audioIssues.push(...cueErrors);
      if(await page.locator('#tourSubject span').textContent()!=='104'||await page.locator('#tourSpeaker').textContent()!=='馬內')row.audioIssues.push('portrait label');
      await page.locator('nav [data-index-return]').click();
      if(!await sound.evaluate(a=>a.paused))row.audioIssues.push('leaving audio view');
    }catch(e){row.audioIssues.push(String(e).slice(0,300))}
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
if(report.errors.length||report.layout.some(x=>x.artists!==53||x.articles!==22||x.overflow.length||x.missing.length||x.columnIssues.length||x.checkedColumnGroups!==129||x.checkedCompareWorks!==412||x.mapIssues?.length||x.movements!==18||x.checkedMovements!==18||x.movementIssues.length||x.labIssues?.length||x.checkedLabs!==43||x.homeIssues?.length||x.audioIssues?.length||x.checkedOriginals!==57||x.privacyIssues?.length||(x.checkedViewingTools!==0&&x.checkedViewingTools!==57)||x.viewingIssues?.length||x.statusIssues?.length||x.networkIssues?.length)||report.imageFailures.length)process.exitCode=1;
