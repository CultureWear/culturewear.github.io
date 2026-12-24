/* CultureWear flow: gliding mouse wheel, photos that fade in, season accent color, glass cart that slides in.
   The first three can be switched off in Settings (added to window.CWX). The styles are in index.html. */
(function(){
  const root=document.documentElement, B=document.body, calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- mouse wheel: glide to where the wheel points instead of jumping. Touch pads and phones already glide, so they are left alone ---- */
  let glide=false, run=false, to=0, at=0, put=0, prev=0;
  const end=()=>Math.max(0,root.scrollHeight-innerHeight);
  function step(now){ if(!run) return; if(Math.abs(scrollY-put)>3){ run=false; return; }   // something else moved the page (keys, scroll bar, a menu button): let it
    const dt=Math.min(50,now-prev); prev=now; to=Math.min(to,end()); at+=(to-at)*(1-Math.exp(-dt/95)); if(Math.abs(to-at)<.5){ at=to; run=false; }
    scrollTo({top:at,behavior:'instant'}); put=scrollY; if(run) requestAnimationFrame(step); }
  const inner=(e,d)=>{ for(let n=e;n&&n!==B&&n.nodeType===1;n=n.parentElement){ if(n.matches('#cartbox,#setbox,.co,.langpick')) return true; if(n.scrollHeight>n.clientHeight+2&&/auto|scroll/.test(getComputedStyle(n).overflowY)) return true; } return false; };
  function wheel(e){ const w=Math.abs(e.wheelDeltaY||0); if(e.defaultPrevented||e.ctrlKey||e.shiftKey||e.deltaX||!e.deltaY||w<120||w%120||inner(e.target)) return;
    e.preventDefault(); const d=e.deltaMode===1?e.deltaY*34:e.deltaMode===2?e.deltaY*innerHeight*.9:e.deltaY;
    if(!run||Math.sign(d)!==Math.sign(to-at)){ to=at=put=scrollY; } to=Math.max(0,Math.min(end(),to+d)); if(!run){ run=true; prev=performance.now()-16; requestAnimationFrame(step); } }
  addEventListener('pointerdown',()=>{ run=false; },{passive:true,capture:true});

  /* ---- photos fade in as they arrive ---- */
  let fade=false; const seen=new WeakSet();
  document.addEventListener('load',e=>{ const i=e.target; if(!fade||i.tagName!=='IMG'||seen.has(i)||!i.closest('.ph,.mosaic,.pins')) return; seen.add(i); if(i.closest('.wait')) return;   // those come up out of the smoke instead
    i.animate([{opacity:0},{opacity:1}],{duration:700,easing:'cubic-bezier(.3,0,.3,1)'}); },true);

  /* ---- accent: prices, small lines and buttons take a touch of the season ---- */
  const tint=()=>{ root.dataset.season=CWSeason.name; }; addEventListener('cw-season',tint);

  /* ---- the cart: a sheet of the same glass, sliding in from the side ---- */
  const box=document.querySelector('.cartbox'), btn=document.getElementById('cartbtn'), x=box.querySelector('.x'), veil=document.createElement('div'); box.id='cartbox'; veil.id='cartveil';
  box.insertAdjacentHTML('afterbegin','<i class="rim" aria-hidden="true"></i><i class="sheen" aria-hidden="true"></i>'); box.setAttribute('role','dialog'); box.setAttribute('aria-labelledby','carthead'); box.querySelector('h3').id='carthead'; box.inert=true; x.setAttribute('aria-label',x.title); btn.setAttribute('aria-controls','cartbox'); btn.setAttribute('aria-expanded','false');
  B.append(veil,box);
  function open(v){ if(v===B.classList.contains('cart-open')) return; run=false; B.classList.toggle('cart-open',v); box.inert=!v; btn.setAttribute('aria-expanded',v); (v?x:btn).focus({preventScroll:true}); }
  btn.addEventListener('click',()=>open(true)); x.addEventListener('click',()=>open(false)); veil.addEventListener('click',()=>open(false));
  addEventListener('keydown',e=>{ if(e.key==='Escape'&&!document.querySelector('.co.show')) open(false); });
  let n=(window.__cart||[]).length; const r=window.render; window.render=function(){ r(); const m=(window.__cart||[]).length; if(m>n&&!calm) btn.animate([{scale:1},{scale:1.1},{scale:1}],{duration:380,easing:'ease-out'}); n=m; };

  Object.assign(window.CWX,{ glide(v){ if(v===glide||calm||!matchMedia('(hover:hover) and (pointer:fine)').matches) return; glide=v; run=false; window[v?'addEventListener':'removeEventListener']('wheel',wheel,{passive:false}); }, fade(v){ fade=v; }, accent(v){ tint(); root.classList.toggle('accent',v); } });
})();
