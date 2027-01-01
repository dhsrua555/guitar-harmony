/* 쪽 넘김 점검: 모든 주소 × 화면 크기 × 쪽을 넘겨 보며 넘침 · 잘림 · 글자 겹침 · 지나친 축소 · JS 오류를 찾는다. 문제 0건이어야 게시한다.
   쓰는 법: 저장소 폴더를 python3 -m http.server 8080 으로 열어 두고
     node dev/pages.mjs                                  모든 크기 · 모든 주소
     node dev/pages.mjs 360x640,1366x700 /learn,/ear     크기 · 주소를 골라서
     node dev/pages.mjs 360x640 /learn 그림폴더           쪽마다 화면도 저장
   크롬(google-chrome-stable)이 필요하고, 네 번째 값은 디버그 포트(기본 18810부터 크기 수만큼) */
import {spawn} from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function open({w,h,touch,port,base}){
 if(await fetch(`http://127.0.0.1:${port}/json`).then(()=>true,()=>false))throw new Error('port '+port+' is already someone else\'s browser');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'ghcdp-'));
 const ch=spawn('google-chrome-stable',['--headless=new','--no-first-run','--mute-audio','--autoplay-policy=no-user-gesture-required',`--user-data-dir=${tmp}`,`--remote-debugging-port=${port}`,'about:blank'],{stdio:'ignore'});
 let tabs; for(let i=0;i<75&&!tabs?.length;i++){await sleep(200);tabs=await fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).catch(()=>null)}
 const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
 let id=0; const done={}, errors=[];
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&done[m.id]){done[m.id](m.result||m);delete done[m.id]}if(m.method==='Runtime.exceptionThrown')errors.push((m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).slice(0,300));if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errors.push('console '+m.params.args.map(a=>a.description||a.value).join(' ').slice(0,300))};
 const send=(method,params={})=>new Promise(r=>{done[++id]=r;ws.send(JSON.stringify({id,method,params}))});
 const js=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};
 await send('Runtime.enable');await send('Network.enable');await send('Network.setBlockedURLs',{urls:['*docs.google.com*']});
 const size=(W,H,t)=>send('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:!!t}).then(()=>send('Emulation.setTouchEmulationEnabled',{enabled:!!t}));
 await size(w,h,touch);
 const nav=async u=>{await send('Page.navigate',{url:base+u});await sleep(1800)};
 const go=async hash=>{await js(`location.hash=${JSON.stringify(hash)}`);await sleep(450)};
 const shot=async f=>fs.writeFileSync(f,Buffer.from((await send('Page.captureScreenshot')).data,'base64'));
 const close=()=>{ch.kill();setTimeout(()=>fs.rmSync(tmp,{recursive:true,force:true}),500)};
 return {js,go,nav,shot,size,send,errors,close};
}
const [,,sizesArg='all',routesArg='',shots='',port='18810']=process.argv;
const ALL=['/','/learn','/guitar','/bass','/keys','/drums','/vocal','/theory','/practice','/technique','/technique/guitar','/guitar/voicings','/guitar/scales','/guitar/triads','/guitar/doublestops','/guitar/phrasing','/guitar/licks','/bass/chords','/bass/scales','/keys/voicings','/keys/scales','/drums/grooves','/vocal/chords','/vocal/scales','/theory/intervals','/theory/chords','/theory/scales','/theory/progressions','/theory/modes','/theory/reharm','/ear','/backing','/rhythm','/tools/finder','/tools/melody','/tools/harmony','/songs','/glossary','/bug','/chord/C/maj','/learn/notes','/technique/guitar/pent-box','/technique/bass/b-root58','/technique/keys/k-pop-comp','/technique/drums/d-8beat','/technique/vocal/v-five','/guitar/voicings/basic','/keys/voicings/advanced','/learn?tab=plan','/learn?tab=next','/learn/tuning','/learn/openchords','/learn/triad?s=vocal','/learn/bass-strings?s=bass','/ear?tab=interval','/ear?tab=rhythm','/rhythm?tab=tap','/rhythm?tab=strum','/drums/rudiments','/drums/chops','/guitar/voicings/advanced','/bass/arpeggios','/bass/finder','/keys/arpeggios','/keys/finder','/vocal/arpeggios','/technique/guitar/chroma-1234','/songs/@songs','/songs/@songs/bar/1','/guitar/licks/@licks','/theory/progressions/@progressions','/theory/reharm/@reharm','/theory/intervals/3','/theory/modes/dorian','/theory/scales/ionian'];   /* @이름 = 그 자료의 첫 항목 */
const SIZES=sizesArg==='all'?['360x640','412x860','800x360','1100x650','1366x700','1920x950']:sizesArg.split(',');
const R=routesArg&&routesArg!=='all'?routesArg.split(','):ALL; let bad=0;
const base=process.env.BASE||'http://127.0.0.1:8080/';
await Promise.all(SIZES.map(async(S,si)=>{
 const [w,h]=S.split('x').map(Number), touch=w<1000, b=await open({w,h,touch,port:Number(port)+si,base});
 await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 await b.nav('');
 await b.js(`localStorage.setItem('gh.guide.v1',JSON.stringify({profile:{level:'new',goals:['guitar','theory'],sessions:['guitar'],onboarded:true,skipped:false,showGuides:true},done:{},visits:{}}))`);
 await b.nav('?x=1'); const lines=[];
 for(const r0 of R){ const m=/@(\w+)/.exec(r0), r=m?r0.replace(m[0],await b.js(`encodeURIComponent(GH.data.${m[1]}[0].id)`)):r0; await b.go(r); await sleep(500); const t0=Date.now();
  const n=await b.js('GH.pager.main.count()'); const probs=new Set(); let minz=1, fill=[];
  for(let k=0;k<n;k++){ await b.js(`GH.pager.main.go(${k})`); await sleep(shots?420:30);
   const p=await b.js(`(()=>{const a=document.getElementById('app'),A=a.getBoundingClientRect(),W=innerWidth,out=[];a.classList.add('pg-measure');
     if(document.scrollingElement.scrollHeight>innerHeight+1||document.scrollingElement.scrollWidth>W+1)out.push('창 넘침 '+document.scrollingElement.scrollWidth+'x'+document.scrollingElement.scrollHeight);
     if(a.scrollHeight>a.clientHeight+1)out.push('본문 넘침 '+a.scrollHeight+'>'+a.clientHeight);
     let z=1,low=A.top;
     for(const e of a.querySelectorAll('*')){ if(e.closest('svg')&&e.tagName!=='svg')continue; if(!e.checkVisibility({visibilityProperty:true}))continue; const r=e.getBoundingClientRect(); if(!r.width||!r.height)continue;
       if(e.style.zoom)z=Math.min(z,+e.style.zoom); const cs=getComputedStyle(e); if(cs.position==='absolute'&&!e.children.length)continue; if(!e.closest('.band')||e.closest('.wrap'))low=Math.max(low,r.bottom);
       const n=e.tagName.toLowerCase()+'.'+String(e.className.baseVal??e.className).split(' ').slice(0,2).join('.');
       if(cs.overflowX!=='visible'&&e.scrollWidth>e.clientWidth+2&&cs.textOverflow!=='ellipsis')out.push('가로 스크롤 '+n+' '+e.scrollWidth+'>'+e.clientWidth);
       if(cs.overflowY!=='visible'&&e.scrollHeight>e.clientHeight+2&&e.clientHeight>20)out.push('안쪽 세로 '+n+' '+e.scrollHeight+'>'+e.clientHeight);
       if(r.right>W+1&&!e.closest('.marquee,.table-wrap,.fretboard-scroll,.band'))out.push('오른쪽 밖 '+n);
     }
     /* 글자끼리 겹침: 글줄마다 가운데 절반 높이만 견준다 (줄 간격이 좁으면 글자 상자의 위아래는 원래 겹친다) */
     const T=[]; for(const root of document.querySelectorAll('.top-bar,#side,#app,.dock-wrap')){const w=document.createTreeWalker(root,4);for(let x;x=w.nextNode();){const s=x.data.trim(),p=x.parentElement;if(!s||p.closest('svg,select,.sr-only,.skip-link')||!p.checkVisibility({visibilityProperty:true,opacityProperty:true}))continue;const g=document.createRange();g.selectNodeContents(x);const cut=getComputedStyle(p).textOverflow==='ellipsis'?p.getBoundingClientRect().right:1e9;for(const r of g.getClientRects())if(r.width>2)T.push({s,l:r.left,r:Math.min(r.right,cut),t:r.top+r.height/4,b:r.bottom-r.height/4,x})}}
     for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const p=T[i],q=T[j];if(p.x!==q.x&&Math.min(p.r,q.r)-Math.max(p.l,q.l)>3&&Math.min(p.b,q.b)-Math.max(p.t,q.t)>2){out.unshift('글자 겹침 '+p.s.slice(0,12)+' × '+q.s.slice(0,12));i=T.length;break}}
     a.classList.remove('pg-measure'); return {out:out.slice(0,4),z,fill:Math.round(100*(low-A.top)/A.height)}})()`);
   p.out.forEach(x=>probs.add((k+1)+'쪽 '+x)); minz=Math.min(minz,p.z); fill.push(p.fill);
   if(shots){fs.mkdirSync(shots,{recursive:true});await b.shot(`${shots}/${S}${r.replace(/\//g,'_')}-${String(k+1).padStart(2,'0')}.png`)}
  }
  /* '세부 설정' 창: 화면 안에 다 들어오고, 쪽마다 넘치지 않아야 한다 */
  (await b.js(`(async()=>{const o=[],b=document.querySelector('.more-btn');if(!b)return o;b.click();const d=document.getElementById('more-dlg'),y=document.getElementById('more-body'),nx=()=>document.querySelector('#more-bar .pg-next');for(let k=1;k<12;k++){await new Promise(r=>setTimeout(r,60));const r=d.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight||y.scrollHeight>y.clientHeight+2||d.scrollWidth>d.clientWidth+1)o.push('세부 설정 창 '+k+'쪽 넘침 '+Math.round(r.height)+'/'+innerHeight+' 안 '+y.scrollHeight+'/'+y.clientHeight);const n=nx();if(document.getElementById('more-bar').hidden||!n||n.disabled)break;n.click()}d.close();return o})()`)).forEach(x=>probs.add(x));
  bad+=probs.size; lines.push(`${S} ${r} · ${n}쪽 · 채움 ${fill.join(' ').slice(0,90)}${minz<1?' · 최소 배율 '+minz.toFixed(2):''}${probs.size?'\n    '+[...probs].slice(0,5).join('\n    '):''}`);
 }
 if(b.errors.length){bad+=b.errors.length;lines.push(S+' JS 오류 '+[...new Set(b.errors)].slice(0,4).join(' / '))}
 console.log(lines.join('\n')); b.close();
}));
console.log('합계 문제 '+bad); process.exit(bad?1:0);
