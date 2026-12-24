/* CultureWear extras: season picks, avatar in the weather, smoke puff, shake off, shuffle, day and night.
   Each one can be switched off in Settings (window.CWX is called from there). */
(function(){
  const $=s=>document.querySelector(s), root=document.documentElement, stage=$('#stage'), pins=$('#pins'), on={}, rnd=(a,b)=>a+Math.random()*(b-a);
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.head.insertAdjacentHTML('beforeend',`<style>
.picks h2,#sec-trending h2{position:static;width:auto;height:auto;overflow:visible;clip-path:none;margin:0 0 14px}
#sec-trending{margin-top:var(--gap)}.no-picks .picks{display:none}.no-picks #sec-trending{margin-top:0}
#cwav,#cwpuff,.cwghost,.cwghost img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none}
#cwav{z-index:2;image-rendering:pixelated}#cwpuff{z-index:3}.cwghost{z-index:1;background:#fff}
#shuf{position:absolute;right:16px;bottom:14px;z-index:6;display:flex;align-items:center;gap:6px;border:1px solid var(--ink);background:#fff;color:var(--ink);border-radius:999px;padding:9px 13px;font:700 11px 'Archivo Narrow',sans-serif;letter-spacing:.1em;text-transform:uppercase;cursor:pointer}
#shuf:hover{background:var(--ink);color:#fff}#shuf:focus-visible{outline:3px solid #2f6fa3;outline-offset:2px}.no-shuf #shuf,.stage.noback #shuf{display:none}
.cwcap.slide{animation:cwslide .55s ease-in forwards}@keyframes cwslide{to{transform:translateY(38px);opacity:0}}
.gusting .cwcap{transition:transform .75s ease-in,opacity .75s ease-in;transform:translateX(110px);opacity:0}
html,body,.topbar,.cartbox{transition:background-color .6s}
html.night{--bg:#15181d}
.night .shop,.night .cartbox{color:#eef1f4}.night .card .name,.night .card .price,.night .fitcard .name,.night .fitcard .price{color:#eef1f4}
.night .card .addb,.night .fitcard .wear{color:#eef1f4!important}.night .card.sel .ph,.night .fitcard.sel .mosaic{box-shadow:0 0 0 3px #fff}
.night .cartbox{background:#1e2329;border-color:#4a545f}.night .cartbox .line,.night .cartbox .foot{border-color:#39424c}.night .cartbox .c,.night .cartbox .note,.night .cartbox .empty,.night #count{color:#aeb8c2}.night .side-head .x{color:#eef1f4}
.night .stage{border-color:#4a545f}.night .stage::after{content:'';position:absolute;inset:0;z-index:3;pointer-events:none;mix-blend-mode:multiply;background:radial-gradient(ellipse 62% 58% at 50% 42%,#f1f3f6,#76828f)}
.night .topbar .wordmark{color:#fff}.night .buy:not(:disabled){box-shadow:inset 0 0 0 1px #5a6570}
.night.night body.deeptext .hero h1{filter:drop-shadow(0 0 14px var(--glow))}
.night.night body.deeptext .wordmark{filter:drop-shadow(0 0 7px var(--glow))}
</style>`);

  /* ---- season picks: four pieces that fit the weather ---- */
  const PICKS={winter:['Winter Picks','i17','i95','i54','i137'],spring:['Spring Picks','i49','i42','i133','i145'],summer:['Summer Picks','i08','i101','i113','i81'],fall:['Fall Picks','i134','i55','i48','i69']};
  const row=document.createElement('section'); row.className='section trending picks'; row.id='sec-picks'; row.innerHTML='<h2></h2><div class="grid">'+'<button class="card"><span class="ph"><img alt=""></span><span class="meta"><span class="name"></span><span class="price"></span></span><span class="addb">Add to cart</span></button>'.repeat(4)+'</div>';
  function picks(name){ const [t,...ids]=PICKS[name]; row.querySelector('h2').textContent=t;
    row.querySelectorAll('.card').forEach((c,k)=>{ const i=ITEMS.find(x=>x.id===ids[k]), im=c.querySelector('img'); c.dataset.id=i.id; c.querySelector('.name').textContent=i.name; c.querySelector('.price').textContent=money(i.price);
      const cut=im.classList.contains('cut')&&window.CUTOUTS&&CUTOUTS[i.id]; if(cut) im.dataset.photo=i.img; im.src=cut||i.img; });
    window.render(); }
  $('#sections').prepend(row); picks('winter');

  /* ---- what he wears right now, as one small picture: the weather settles on its outline ---- */
  const W=240, H=320, av=document.createElement('canvas'), g=av.getContext('2d'); av.id='cwav'; av.width=W; av.height=H; stage.insertBefore(av,pins);
  let top=null, cap=null, lay=null, bits=[], turn=0, born=0, breath=-1;
  async function outline(){ const me=++turn, im=[...stage.querySelectorAll('#avatar,img.layer:not(.acc)')]; await Promise.all(im.map(i=>i.decode().catch(()=>{}))); if(me!==turn) return;
    const c=document.createElement('canvas'); c.width=W; c.height=H; const q=c.getContext('2d',{willReadFrequently:true}); q.fillStyle='#fff'; q.fillRect(0,0,W,H); im.forEach(i=>{ if(i.naturalWidth) q.drawImage(i,0,0,W,H); });
    const d=q.getImageData(0,0,W,H).data, dark=(x,y)=>{ const k=(y*W+x)*4; return Math.min(d[k],d[k+1],d[k+2])<190; }, t=new Int16Array(W).fill(999), z=new Float32Array(W);
    for(let x=0;x<W;x++) for(let y=2;y<105;y++) if(dark(x,y)&&dark(x,y+1)){ t[x]=y; break; }
    const flat=x=>x>2&&x<W-3&&t[x]<999&&Math.abs(t[x+2]-t[x-2])<=4;
    for(let x=0;x<W;x++) if(flat(x)){ let n=0; while(n<7&&flat(x-n)&&flat(x+n)) n++; z[x]=(t[x]<30?5.5:3.6)*Math.min(1,n/6)*(.8+.2*Math.sin(x*.7)+.12*Math.sin(x*1.9)); }
    top=t; cap=z; if(!lay) lay=new Float32Array(W); for(let x=0;x<W;x++) lay[x]=Math.min(lay[x]*.35,z[x]); bits=bits.slice(0,2).map(spot).filter(Boolean); show(); }
  function spot(b){ const xs=[]; for(let x=0;x<W;x++) if(cap[x]>1.6) xs.push(x); if(!xs.length) return null; const x=xs[Math.random()*xs.length|0]; return {...b,x,y:top[x]}; }
  function show(){ g.clearRect(0,0,W,H); if(!on.avatar||!top||stage.classList.contains('noback')) return; const S=CWSeason.look();
    if(S.soft){ const win=CWSeason.name==='winter'; for(let x=0;x<W;x++){ const n=Math.round(lay[x]*(win?1:.55)); if(n<1) continue; g.fillStyle=S.soft.fill; g.fillRect(x,top[x]-n+1,1,n+1); g.fillStyle=win?'#8f99a4':'#b98a30'; g.fillRect(x,top[x]-n,1,1); } }
    for(const b of bits){ g.save(); g.translate(b.x,b.y-1); g.rotate(b.a); g.fillStyle=b.c; g.strokeStyle='rgba(70,25,20,.55)'; g.lineWidth=.7; g.beginPath(); g.ellipse(0,0,b.r,b.r*.55,0,0,7); g.fill(); g.stroke(); g.restore(); }
    if(breath>=0&&CWSeason.name==='winter') for(let k=0;k<3;k++){ const t=breath-k*.13; if(t<=0||t>=1) continue; g.globalAlpha=.42*Math.sin(Math.PI*Math.sqrt(t)); g.fillStyle='#aab6c3'; g.beginPath(); g.arc(136+t*19+k*2,45-t*7+k*1.5,1.5+t*5,0,7); g.fill(); g.globalAlpha=1; } }
  const inView=()=>{ if(document.hidden||!on.avatar||!top) return false; const r=stage.getBoundingClientRect(); return r.bottom>0&&r.top<innerHeight; };
  setInterval(()=>{ if(!inView()||document.body.classList.contains('no-fall')) return; const S=CWSeason.look(); born++;
    if(S.soft) for(let x=0;x<W;x++) lay[x]=Math.min(cap[x],lay[x]+cap[x]*rnd(0,.034));
    if(S.pieces&&born%7===0){ const b=spot({a:rnd(-.6,.6),r:rnd(3,4.4),c:S.pieces.colors[Math.random()*S.pieces.colors.length|0]}); if(b) bits.push(b); if(bits.length>(S.soft?3:9)) bits.shift(); }
    if(!calm&&breath<0&&born%13===0&&CWSeason.name==='winter'){ const t0=performance.now(), go=t=>{ breath=(t-t0)/1900; if(breath>=1.3) breath=-1; show(); if(breath>=0) setTimeout(()=>requestAnimationFrame(go),50); }; requestAnimationFrame(go); }
    else if(breath<0) show(); },500);

  /* ---- a puff of smoke when he changes clothes ---- */
  const pf=document.createElement('canvas'); pf.id='cwpuff'; stage.insertBefore(pf,pins); let run=0, ghost=null, old='';
  const worn=()=>[...stage.querySelectorAll('img.av')], drop=()=>{ if(ghost){ ghost.remove(); ghost=null; } };
  function puff(){ const me=++run, w=pf.width=stage.clientWidth, h=pf.height=stage.clientHeight, q=pf.getContext('2d'), col=CWDepth.colors(), t0=performance.now(), u=Math.min(w,h*.75);
    const B=Array.from({length:30},(_,i)=>({x:w/2+rnd(-.2,.2)*u,y:h*(.16+.74*i/30),r:rnd(.17,.25)*u,vx:rnd(-.16,.16)*u,vy:-rnd(.04,.16)*u,d:rnd(0,.1),c:col[i%3]}));
    const go=t=>{ if(me!==run) return; const p=(t-t0)/900; if(p>.3) drop(); q.clearRect(0,0,w,h); if(p>=1){ drop(); return; }
      for(const b of B){ const k=Math.max(0,Math.min(1,(p-b.d)/(1-b.d))); if(!k) continue; const a=k<.22?k/.22:1-(k-.22)/.78, r=b.r*(.5+1.05*Math.sqrt(k)), x=b.x+b.vx*k, y=b.y+b.vy*k, f=q.createRadialGradient(x,y,0,x,y,r); f.addColorStop(0,`rgba(${b.c},${.92*a})`); f.addColorStop(.5,`rgba(${b.c},${.6*a})`); f.addColorStop(1,`rgba(${b.c},0)`); q.fillStyle=f; q.fillRect(x-r,y-r,r*2,r*2); }
      requestAnimationFrame(go); }; requestAnimationFrame(go); }
  const r0=window.render; window.render=function(){ const was=worn().map(i=>{ const c=new Image(); c.src=i.src; c.style.cssText=i.style.cssText; return c; }); r0(); const now=worn().map(i=>i.src).join('|'); if(now===old) return; const first=!old; old=now; outline();
    if(first||calm||!on.puff||stage.classList.contains('noback')) return; drop(); ghost=document.createElement('div'); ghost.className='cwghost'; ghost.append(...was); stage.insertBefore(ghost,av); puff(); };

  /* ---- shuffle: a random ready-made fit ---- */
  const sh=document.createElement('button'); sh.id='shuf'; sh.type='button'; sh.innerHTML='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/></svg><span>Shuffle</span>'; stage.appendChild(sh);
  sh.addEventListener('click',e=>{ e.stopPropagation(); const f=[...document.querySelectorAll('.fitcard:not(.sel)')]; f[Math.random()*f.length|0].click(); });

  /* ---- pointing at an item shakes off what piled up on it ---- */
  const shake=e=>{ const c=on.shake&&e.target.closest&&e.target.closest('.card,.fitcard'); if(c&&c!==shake.c) CWSeason.shake(c.querySelector('.ph,.mosaic')); shake.c=c; };
  document.addEventListener('pointerover',e=>{ if(e.pointerType==='mouse') shake(e); },{passive:true}); document.addEventListener('click',e=>{ if(e.isTrusted){ shake.c=null; shake(e); } },true);

  /* ---- day and night: dark from 7 in the evening to 6 in the morning, on the visitor's own clock ---- */
  let mode='auto'; const dark=()=>{ const h=new Date().getHours(), v=mode==='auto'?h>=19||h<6:mode==='night'; root.classList.toggle('night',v); CWDepth.night(v); }; setInterval(()=>{ if(mode==='auto') dark(); },60000);

  addEventListener('cw-season',()=>{ if(row.dataset.s!==CWSeason.name){ row.dataset.s=CWSeason.name; picks(CWSeason.name); } if(lay) lay.fill(0); bits=[]; show(); });
  const cls=(k,c)=>v=>{ on[k]=v; document.body.classList.toggle(c,!v); };
  window.CWX={ picks:cls('picks','no-picks'), shuffle:cls('shuffle','no-shuf'), avatar(v){ on.avatar=v; show(); }, puff(v){ on.puff=v; }, shake(v){ on.shake=v; }, gust(v){ on.gust=v; }, night(v){ mode=v; dark(); },
    season(v){ const n=v==='auto'?CWSeason.today():v; if(on.gust&&!calm&&n!==CWSeason.name) CWSeason.gust(n,v!=='auto'); else v==='auto'?CWSeason.auto():CWSeason.set(v); },
    start(auto){ row.dataset.s=CWSeason.name; picks(CWSeason.name); outline();   // on the first day of a season, the first visit sees the old one blown away
      const d=new Date(), k=d.getFullYear()+CWSeason.today(); let seen=k; try{ seen=localStorage.getItem('cw-gust'); }catch(e){}
      if(auto&&on.gust&&!calm&&d.getDate()===21&&d.getMonth()%3===2&&seen!==k){ try{ localStorage.setItem('cw-gust',k); }catch(e){} const n=CWSeason.today(), o=['winter','spring','summer','fall']; CWSeason.prep(o[(o.indexOf(n)+3)%4]); setTimeout(()=>CWSeason.gust(n,false),1600); } } };
})();
