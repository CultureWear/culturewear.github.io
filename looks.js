/* CultureWear looks: spotlight, logo shine, floor under the avatar, items rising out of the smoke, season cursor.
   Each one can be switched off in Settings (added to window.CWX). */
(function(){
  const root=document.documentElement, B=document.body, stage=document.getElementById('stage'), rnd=(a,b)=>a+Math.random()*(b-a);
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches, mouse=matchMedia('(hover:hover) and (pointer:fine)').matches;
  document.head.insertAdjacentHTML('beforeend',`<style>
.card .ph::after,.fitcard .mosaic::after{content:'';position:absolute;inset:0;z-index:2;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .4s;background:radial-gradient(ellipse at 50% 46%,rgba(0,0,0,.1) 30%,rgba(0,0,0,.55) 100%)}.spot .card:not(.lit) .ph::after,.spot .fitcard:not(.lit) .mosaic::after{opacity:1}
@media(max-width:900px){.topbar .wordmark{position:relative;width:max-content;margin-inline:auto}}
.shine .wordmark::after{content:'CULTUREWEAR';position:absolute;inset:0;color:transparent;background:linear-gradient(105deg,transparent 40%,rgba(12,14,18,.5) 46%,rgba(236,241,247,.86) 49%,rgba(236,241,247,.86) 51%,rgba(12,14,18,.5) 54%,transparent 60%) 120% 0/300% 100% no-repeat;-webkit-background-clip:text;background-clip:text;animation:cwshine 1.6s ease-in-out both;pointer-events:none}
@keyframes cwshine{0%{background-position:120% 0}100%{background-position:-20% 0}}
#chip{z-index:4}#cwfloor{display:none;position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none}.floor #cwfloor{display:block}
.floor .stage img.av,.floor .stage img.layer,.floor #cwav{height:88%;bottom:auto}.cwghost{background:none}.stage.noback #cwfloor{opacity:.3}
.wait .ph img,.wait .mosaic img{opacity:0}.rise .ph img,.rise .mosaic img{animation:cwrise .85s cubic-bezier(.2,.7,.2,1) var(--d,0s) both}.rise .mosaic img:nth-child(2){animation-delay:calc(var(--d,0s) + .12s)}
@keyframes cwrise{from{opacity:0;translate:0 26%}to{opacity:1;translate:0 0}}
#cwtrail{position:fixed;inset:0;z-index:95;pointer-events:none;display:none}
.cwcur,.cwcur *{cursor:var(--cur),auto}.cwcur :is(a,button,label,select,.card,.fitcard,.cat),.cwcur :is(a,button,label,select,.card,.fitcard,.cat) *{cursor:var(--curp),pointer}.cwcur :is(input,textarea){cursor:text}
@media(hover:none){#setbox [data-t=spot],#setbox [data-t=cursor]{display:none}}
</style>`);

  /* ---- spotlight: the item you point at stays bright, the others get a light black vignette ---- */
  let spot=false, lit=null, wait=0;
  const light=c=>{ if(c===lit) return; clearTimeout(wait); wait=setTimeout(()=>{ if(lit) lit.classList.remove('lit'); lit=c; if(c) c.classList.add('lit'); B.classList.toggle('spot',!!c); },c?140:220); };
  if(mouse){ document.addEventListener('pointerover',e=>{ if(spot) light(e.target.closest&&e.target.closest('.card,.fitcard')); },{passive:true}); root.addEventListener('pointerleave',()=>light(null)); }

  /* ---- floor: dark glossy ground with his reflection, and the season slowly piling up around his feet ---- */
  const cv=document.createElement('canvas'), g=cv.getContext('2d'), P=2, W=240*P, H=320*P; cv.id='cwfloor'; stage.insertBefore(cv,document.getElementById('pins'));
  let floor=false, man=null, feet=H, mid=W/2, turn=0, grown=0, key='', seed=[];
  const sow=()=>{ seed=Array.from({length:46},()=>{ const side=Math.random()<.5?-1:1; return {x:side*Math.pow(Math.random(),.8),y:Math.random(),r:rnd(.8,1.3),a:rnd(-.5,.5),k:Math.random(),at:Math.random()}; }); grown=0; };
  async function cut(){ const me=++turn, im=[...stage.querySelectorAll('#avatar,img.layer:not(.acc)')].filter(i=>!i.closest('.cwghost')), k=im.map(i=>i.src.length+i.src.slice(-40)).join(); if(k===key&&man) return draw(); await Promise.all(im.map(i=>i.decode().catch(()=>{}))); if(me!==turn) return; key=k;
    const c=document.createElement('canvas'); c.width=W; c.height=H; const q=c.getContext('2d',{willReadFrequently:true}); q.fillStyle='#fff'; q.fillRect(0,0,W,H); im.forEach(i=>{ if(!i.naturalWidth) return; const p=i.classList.contains('half')?.5:1; q.drawImage(i,0,0,i.naturalWidth,i.naturalHeight*p,0,0,W,H*p); });
    const y0=Math.round(H*.7), d=q.getImageData(0,y0,W,H-y0), h=H-y0, p=d.data, out=new Uint8Array(W*h), st=[], white=i=>Math.min(p[i*4],p[i*4+1],p[i*4+2])>150;   // white that touches the edge is paper, the rest is him
    const add=i=>{ if(!out[i]&&white(i)){ out[i]=1; st.push(i); } }; for(let y=0;y<h;y++){ add(y*W); add(y*W+W-1); } for(let x=0;x<W;x++) add((h-1)*W+x);
    while(st.length){ const i=st.pop(), x=i%W; if(x) add(i-1); if(x<W-1) add(i+1); if(i>=W) add(i-W); if(i<W*(h-1)) add(i+W); }
    let low=0, a=W, b=0; for(let i=0;i<out.length;i++) if(out[i]) p[i*4+3]=0; else if(p[i*4]+p[i*4+1]+p[i*4+2]<500){ const y=i/W|0; if(y>low) low=y; if(y>h*.75){ const x=i%W; if(x<a) a=x; if(x>b) b=x; } }
    q.clearRect(0,0,W,H); q.putImageData(d,0,y0); man=c; feet=y0+low; mid=b>a?(a+b)/2:W/2; draw(); }
  function draw(){ if(!floor||!man) return; const w=stage.clientWidth, h=stage.clientHeight; if(!w||!h) return; const D=Math.min(2,devicePixelRatio||1); if(cv.width!==Math.round(w*D)||cv.height!==Math.round(h*D)){ cv.width=Math.round(w*D); cv.height=Math.round(h*D); } g.setTransform(D,0,0,D,0,0); g.clearRect(0,0,w,h);
    const s=Math.min(w/W,h*.88/H), x0=(w-W*s)/2, y0=(h*.88-H*s)/2, fy=y0+feet*s, top=fy-h*.055, cx=x0+mid*s, S=CWSeason.look(), u=W*s;
    let f=g.createLinearGradient(0,top,0,h); f.addColorStop(0,'rgba(44,49,57,0)'); f.addColorStop(.16,'rgba(44,49,57,.72)'); f.addColorStop(.34,'#23272d'); f.addColorStop(1,'#0d0f12'); g.fillStyle=f; g.fillRect(0,top,w,h-top);
    f=g.createRadialGradient(0,0,0,0,0,1); f.addColorStop(0,'rgba(214,224,236,.3)'); f.addColorStop(1,'rgba(214,224,236,0)'); g.save(); g.translate(cx,fy+h*.02); g.scale(u*.62,h*.05); g.fillStyle=f; g.fillRect(-1,-1,2,2); g.restore();
    const r=document.createElement('canvas'); r.width=Math.ceil(W*s); r.height=Math.ceil(h-fy)+2; const q=r.getContext('2d'); q.save(); q.translate(0,feet*s); q.scale(1,-1); q.drawImage(man,0,0,W*s,H*s); q.restore(); q.globalCompositeOperation='destination-in'; f=q.createLinearGradient(0,0,0,r.height); f.addColorStop(0,'rgba(0,0,0,.42)'); f.addColorStop(1,'rgba(0,0,0,0)'); q.fillStyle=f; q.fillRect(0,0,r.width,r.height);
    g.drawImage(r,x0,fy-2);
    const pile=front=>{ if(!grown) return; if(S.soft){ const half=u*(front?.2:.34)*(.5+.5*grown), hi=h*(front?.02:.036)*grown, by=fy+h*(front?.022:.012), at=p=>Math.pow(Math.cos(p*Math.PI/2),1.3)*(.8+.2*Math.sin(p*7+(front?2:0))+.1*Math.sin(p*17)), m=cx-(front?u*.02:0);   // a low drift, higher in the middle
          g.beginPath(); g.moveTo(m-half,by); for(let i=-20;i<=20;i++) g.lineTo(m+half*i/20,by-hi*at(i/20)); g.quadraticCurveTo(m,by+hi*.45,m-half,by); f=g.createLinearGradient(0,by-hi,0,by+hi*.4); f.addColorStop(0,S.soft.fill); f.addColorStop(1,CWSeason.name==='winter'?'#9aa3ad':'#a87c2c'); g.fillStyle=f; g.fill(); }
      if(S.pieces) for(const b of seed) if((b.y>.5)===front&&b.at<grown*(S.soft?.3:1)){ g.save(); g.translate(cx+b.x*u*.42,fy+(front?h*(.008+.05*(b.y-.5)):-h*.02*(1-b.y*2))); g.rotate(b.a); const z=u*.013*b.r; g.fillStyle=S.pieces.colors[b.k*S.pieces.colors.length|0]; g.strokeStyle='rgba(60,20,16,.45)'; g.lineWidth=.6; g.beginPath(); g.ellipse(0,0,z,z*.5,0,0,7); g.fill(); g.stroke(); g.restore(); } };
    pile(false); g.save(); g.globalCompositeOperation='destination-out'; g.drawImage(man,x0,y0,W*s,H*s); g.drawImage(man,x0,y0,W*s,H*s); g.restore(); pile(true); }
  const r0=window.render; window.render=function(){ r0(); if(floor) cut(); };
  new ResizeObserver(()=>draw()).observe(stage); addEventListener('cw-season',()=>{ sow(); draw(); paint(); });
  setInterval(()=>{ if(!floor||grown>=1||document.hidden||B.classList.contains('no-fall')) return; const r=stage.getBoundingClientRect(); if(r.bottom>0&&r.top<innerHeight){ grown=Math.min(1,grown+.03); draw(); } },1500);

  /* ---- items come up out of their smoke the first time you scroll to them ---- */
  let io=null; const cards=()=>document.querySelectorAll('.card,.fitcard');
  function rise(v){ if(io){ io.disconnect(); io=null; } cards().forEach(c=>c.classList.remove('wait','rise')); if(!v||calm||!window.IntersectionObserver) return;
    io=new IntersectionObserver(es=>{ let n=0; es.forEach(e=>{ if(!e.isIntersecting) return; const c=e.target; io.unobserve(c); if(!c.classList.contains('wait')) return; c.style.setProperty('--d',(n++%4*.09).toFixed(2)+'s'); Promise.all([...c.querySelectorAll('img')].map(i=>i.complete||new Promise(r=>{ i.onload=i.onerror=r; }))).then(()=>{ if(c.classList.replace('wait','rise')) setTimeout(()=>c.classList.remove('rise'),1500); }); }); },{rootMargin:'0px 0px -8% 0px'});
    const low=innerHeight; cards().forEach(c=>{ if(c.getBoundingClientRect().top>low*.92){ c.classList.add('wait'); io.observe(c); } }); }

  /* ---- season cursor with a faint trail (only with a mouse) ---- */
  let cur=false, bits=[], lx=0, ly=0, run=false, last=0; const tr=document.createElement('canvas'), t=tr.getContext('2d'); tr.id='cwtrail'; B.appendChild(tr);
  const tint=()=>{ const S=CWSeason.look(); return CWSeason.name==='winter'?['#b9c6d6']:S.pieces?S.pieces.colors:[S.soft.fill]; };
  function paint(){ if(!mouse) return; const c=tint()[0], svg=(a,b)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><path d="M3 2l15 7.2-6.3 2.1L9 17.6z" fill="${a}" stroke="${b}" stroke-width="1.6" stroke-linejoin="round"/></svg>`)}") 3 2`; root.style.setProperty('--cur',svg('#111','#fff')); root.style.setProperty('--curp',svg(c,'#111')); }
  function step(now){ const dt=Math.min(.05,(now-last)/1000); last=now; t.clearRect(0,0,innerWidth,innerHeight); bits=bits.filter(b=>(b.t+=dt)<b.l);
    for(const b of bits){ b.x+=b.vx*dt; b.y+=b.vy*dt; b.a+=b.va*dt; t.globalAlpha=.55*(1-b.t/b.l); t.fillStyle=b.c; t.beginPath(); t.ellipse(b.x,b.y,b.r,b.r*b.q,b.a,0,7); t.fill(); }
    if(bits.length) requestAnimationFrame(step); else { run=false; tr.style.display='none'; } }
  if(mouse&&!calm) addEventListener('pointermove',e=>{ if(!cur||e.pointerType!=='mouse'||Math.hypot(e.clientX-lx,e.clientY-ly)<30) return; lx=e.clientX; ly=e.clientY; if(e.target.closest&&e.target.closest('.stage,#setbox')) return;   // nothing falls in the avatar's box
    const c=tint(), leaf=!!CWSeason.look().pieces&&CWSeason.name!=='winter'; bits.push({x:lx+rnd(2,8),y:ly+rnd(8,16),vx:rnd(-8,8),vy:rnd(14,30),a:rnd(0,6),va:rnd(-2,2),r:leaf?rnd(2.4,3.8):rnd(1.2,2.4),q:leaf?.55:1,c:c[Math.random()*c.length|0],l:rnd(.5,.9),t:0}); if(bits.length>24) bits.shift();
    if(!run){ run=true; if(tr.width!==innerWidth||tr.height!==innerHeight){ tr.width=innerWidth; tr.height=innerHeight; } tr.style.display='block'; last=performance.now(); requestAnimationFrame(step); } },{passive:true});

  let gleam=0; sow(); Object.assign(window.CWX,{ spot(v){ spot=v; if(!v){ clearTimeout(wait); if(lit) lit.classList.remove('lit'); lit=null; B.classList.remove('spot'); } }, shine(v){ clearInterval(gleam); root.classList.remove('shine'); if(v&&!calm){ const go=()=>{ if(document.hidden) return; root.classList.add('shine'); setTimeout(()=>root.classList.remove('shine'),1700); }; gleam=setInterval(go,8000); } }, floor(v){ floor=v; B.classList.toggle('floor',v); if(v) cut(); }, rise, cursor(v){ cur=v; root.classList.toggle('cwcur',v&&mouse); paint(); } });
})();
