/* CultureWear glass menu bar and soft shadows under the clothes.
   Both can be switched off in Settings (added to window.CWX). */
(function(){
  const B=document.body, root=document.documentElement, bar=document.querySelector('.topbar'), cats=document.getElementById('cats'), wide=matchMedia('(min-width:901px)');
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches, bend=!!(navigator.userAgentData&&navigator.userAgentData.brands.some(b=>b.brand==='Chromium'))&&matchMedia('(hover:hover) and (pointer:fine)').matches;
  document.head.insertAdjacentHTML('beforeend',`<style>
/* soft shadows: the piece floats a little above its box */
.ph,.mosaic{isolation:isolate}.card .ph::after,.fitcard .mosaic::after{z-index:7}
.cwsh{display:none;position:absolute;object-fit:contain;box-sizing:border-box;pointer-events:none;transform:scale(1.3);transition:opacity .5s}.floaty.all img.cut~.cwsh{display:block}
.ph .cwsh{inset:0;width:100%;height:100%;padding:7% 5%}.mosaic .cwsh{width:70%;height:66%}.mosaic .cwsh.n0{left:0;top:0}.mosaic .cwsh.n1{right:0;bottom:0}.mosaic .cwsh.n2{width:30%;height:26%;right:4%;top:5%}
.wait .cwsh{opacity:0}
/* glass: tinted like iOS 27, darker at the edge, bright where the light hits */
#cwglass{display:none;position:absolute;z-index:-1;border-radius:999px;overflow:hidden;pointer-events:none;background:rgba(214,223,231,.6);
  -webkit-backdrop-filter:blur(9px) saturate(1.7);backdrop-filter:blur(9px) saturate(1.7);box-shadow:inset 0 0 0 1px rgba(20,28,38,.16),inset 0 -7px 12px -8px rgba(20,28,38,.3),inset 0 8px 12px -9px rgba(255,255,255,.95)}
.glass #cwglass{display:block}
#cwglass.lens{-webkit-backdrop-filter:blur(4px) url(#cwlens) saturate(1.7);backdrop-filter:blur(4px) url(#cwlens) saturate(1.7)}
#cwglass .rim{position:absolute;inset:0;border-radius:inherit;padding:1.6px;background:linear-gradient(100deg,rgba(255,255,255,.35),rgba(255,255,255,.35) calc(var(--at) - 26%),#fff var(--at),rgba(255,255,255,.35) calc(var(--at) + 26%),rgba(255,255,255,.35));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
#cwglass .sheen{position:absolute;top:0;bottom:0;left:0;width:34%;opacity:var(--on);transform:translateX(var(--go)) skewX(-24deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.12) 25%,rgba(255,255,255,.72) 46%,rgba(255,255,255,.72) 50%,rgba(255,255,255,.14) 62%,transparent)}
.glass .cats{background:none;position:relative}
body.glass .topbar,body.glass.scrolled .topbar::before{background:none}
.night .glass #cwglass{background:rgba(26,31,38,.62);box-shadow:inset 0 0 0 1px rgba(0,0,0,.4),inset 0 -7px 12px -8px rgba(0,0,0,.6),inset 0 8px 12px -9px rgba(255,255,255,.45),0 0 0 1px rgba(255,255,255,.07)}
.night .glass .cat:not(.now){color:#f3f6f9}.night .glass .cat:not(.now):hover{background:rgba(255,255,255,.16)}
.night #cwglass .rim{opacity:.6}.night #cwglass .sheen{opacity:calc(var(--on)*.45)}
@media(max-width:900px){body.glass .topbar{top:-32px}}
@media(prefers-reduced-transparency:reduce){#cwglass{background:#d6dfe7!important}.night #cwglass{background:#1a1f26!important}}
</style>`);
  const el=document.createElement('div'); el.id='cwglass'; el.setAttribute('aria-hidden','true'); el.innerHTML='<i class="sheen"></i><i class="rim"></i>'; bar.appendChild(el);

  /* ---- each piece gets its own shadow, drawn once as a tiny picture so that scrolling stays smooth ---- */
  let soft=false; const Z=.15;   // room around the piece for the blur
  function shade(im){ if(!im.naturalWidth||!im.classList.contains('cut')) return; const box=im.parentElement, k=[...box.querySelectorAll('img')].indexOf(im), key=im.currentSrc||im.src; let c=box.querySelector('.cwsh.n'+k);
    if(!c){ c=document.createElement('canvas'); c.className='cwsh n'+k; c.setAttribute('aria-hidden','true'); c.style.zIndex=k*2; im.style.zIndex=k*2+1; box.appendChild(c); } if(c.key===key) return; c.key=key;
    const w=110, h=Math.round(w*im.naturalHeight/im.naturalWidth), W=c.width=Math.round(w*(1+2*Z)), H=c.height=Math.round(h*(1+2*Z)), q=c.getContext('2d');
    for(const [y,b,a] of [[2.5,3,.5],[8,10,.62]]){ q.shadowColor=`rgba(0,0,0,${a})`; q.shadowBlur=b; q.shadowOffsetX=2000; q.shadowOffsetY=y; q.drawImage(im,(W-w)/2-2000,(H-h)/2,w,h); } }
  const PIECES='.ph img,.mosaic img'; document.addEventListener('load',e=>{ if(soft&&e.target.matches&&e.target.matches(PIECES)) shade(e.target); },true);

  /* ---- the edge of the glass bends what is behind it (computers with Chrome or Edge; elsewhere it is frosted) ---- */
  let W=0, H=0;
  function lens(){ const c=document.createElement('canvas'), w=c.width=Math.round(W), h=c.height=Math.round(H), q=c.getContext('2d'), d=q.createImageData(w,h), p=d.data, R=h/2, rim=h*.42;
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const cx=Math.max(R,Math.min(w-R,x+.5)), dx=x+.5-cx, dy=y+.5-R, l=Math.hypot(dx,dy)||1, k=Math.max(0,Math.min(1,1-(R-l)/rim)), f=k*k*k, i=(y*w+x)*4;
      p[i]=128-dx/l*f*127; p[i+1]=128-dy/l*f*127; p[i+2]=128; p[i+3]=255; }
    q.putImageData(d,0,0); let s=document.getElementById('cwlenses'); if(!s){ s=document.createElement('div'); s.id='cwlenses'; s.style.cssText='position:absolute;width:0;height:0;overflow:hidden'; B.appendChild(s); }
    s.innerHTML=`<svg width="0" height="0" aria-hidden="true"><filter id="cwlens" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="34" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`;
    el.classList.add('lens'); }
  function fit(){ if(!B.classList.contains('glass')) return; el.style.left=cats.offsetLeft+'px'; el.style.top=cats.offsetTop+'px'; const w=cats.offsetWidth, h=cats.offsetHeight; if(!w||(w===W&&h===H)) return; W=w; H=h; el.style.width=w+'px'; el.style.height=h+'px'; if(bend) lens(); move(); }
  const ro=new ResizeObserver(fit); ro.observe(cats); ro.observe(bar);
  new MutationObserver(fit).observe(B,{attributes:true,attributeFilter:['class']});   // the bar slides left once you leave the banner

  /* ---- the reflection glides along the bar while you scroll, and fades to almost nothing when you stop ---- */
  let on=.16, last=scrollY, req=0, push=0;
  function move(){ const t=(scrollY/1100)%2, k=t<1?t:2-t, e=k*k*(3-2*k); el.style.setProperty('--at',(4+92*e).toFixed(1)+'%'); el.style.setProperty('--go',((-.17+1*e)*W).toFixed(1)+'px'); el.style.setProperty('--on',on.toFixed(3)); }
  function step(){ const y=scrollY, v=Math.min(1,Math.abs(y-last)/26); last=y; push=Math.max(v,push*.94); on+=((.16+.6*push)-on)*.16; move(); req=push>.01||Math.abs(on-.16)>.01?requestAnimationFrame(step):0; }
  addEventListener('scroll',()=>{ if(calm||req||!B.classList.contains('glass')) return; req=requestAnimationFrame(step); },{passive:true});

  Object.assign(window.CWX,{ soft(v){ soft=v; B.classList.toggle('floaty',v); if(v) document.querySelectorAll(PIECES).forEach(shade); }, glass(v){ B.classList.toggle('glass',v); W=0; if(v) fit(); } });
})();
