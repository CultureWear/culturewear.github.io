/* CultureWear liquid glass (menu bar and banner) and soft shadows under the clothes.
   Both can be switched off in Settings (added to window.CWX). */
(function(){
  const B=document.body, root=document.documentElement, bar=document.querySelector('.topbar'), cats=document.getElementById('cats'), wide=matchMedia('(min-width:901px)');
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches, bend=!!(navigator.userAgentData&&navigator.userAgentData.brands.some(b=>b.brand==='Chromium'));
  document.head.insertAdjacentHTML('beforeend',`<style>
/* soft shadows: the piece floats a little above its box */
.ph,.mosaic{isolation:isolate}.card .ph::after,.fitcard .mosaic::after{z-index:7}
.cwsh{display:none;position:absolute;object-fit:contain;box-sizing:border-box;pointer-events:none;transform:scale(1.3);transition:opacity .5s}.floaty.all img.cut~.cwsh{display:block}
.ph .cwsh{inset:0;width:100%;height:100%;padding:7% 5%}.mosaic .cwsh{width:70%;height:66%}.mosaic .cwsh.n0{left:0;top:0}.mosaic .cwsh.n1{right:0;bottom:0}.mosaic .cwsh.n2{width:30%;height:26%;right:4%;top:5%}
.wait .cwsh{opacity:0}
/* liquid glass: clear and bent at the edge, a light tint in the middle so that the words stay easy to read */
#cwglass{display:none;position:absolute;z-index:-1;border-radius:999px;overflow:hidden;pointer-events:none;background:linear-gradient(rgba(222,230,237,.12),rgba(222,230,237,.54) 32%,rgba(222,230,237,.54) 68%,rgba(222,230,237,.12));
  -webkit-backdrop-filter:blur(5px) saturate(1.8);backdrop-filter:blur(5px) saturate(1.8);box-shadow:0 7px 20px -6px rgba(20,28,38,.34),0 1px 3px rgba(20,28,38,.16),inset 0 0 0 1px rgba(20,28,38,.2),inset 0 -9px 12px -8px rgba(20,28,38,.34),inset 0 9px 12px -8px #fff,inset 9px 0 12px -9px #fff,inset -9px 0 12px -9px #fff}
.glass #cwglass{display:block}
#cwglass.lens{-webkit-backdrop-filter:blur(2px) url(#cwlens) saturate(1.8);backdrop-filter:blur(2px) url(#cwlens) saturate(1.8)}
#cwglass .rim{position:absolute;inset:0;border-radius:inherit;padding:1.6px;background:linear-gradient(100deg,rgba(255,255,255,.35),rgba(255,255,255,.35) calc(var(--at) - 26%),#fff var(--at),rgba(255,255,255,.35) calc(var(--at) + 26%),rgba(255,255,255,.35));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
#cwglass .sheen{position:absolute;top:0;bottom:0;left:0;width:34%;opacity:var(--on);transform:translateX(var(--go)) skewX(-24deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.12) 25%,rgba(255,255,255,.72) 46%,rgba(255,255,255,.72) 50%,rgba(255,255,255,.14) 62%,transparent)}
.glass .cats{background:none;position:relative}html:not(.night) .glass .cat:not(.now){text-shadow:0 0 7px rgba(255,255,255,.75)}
body.glass .topbar,body.glass.scrolled .topbar::before{background:none}
.night .glass #cwglass{background:linear-gradient(rgba(26,31,38,.14),rgba(26,31,38,.56) 32%,rgba(26,31,38,.56) 68%,rgba(26,31,38,.14));box-shadow:0 7px 20px -6px rgba(0,0,0,.6),inset 0 0 0 1px rgba(0,0,0,.4),inset 0 -7px 12px -8px rgba(0,0,0,.6),inset 0 8px 12px -9px rgba(255,255,255,.45),0 0 0 1px rgba(255,255,255,.07)}
.night .glass .cat:not(.now){color:#f3f6f9}.night .glass .cat:not(.now):hover{background:rgba(255,255,255,.16)}
.night #cwglass .rim{opacity:.6}.night #cwglass .sheen{opacity:calc(var(--on)*.45)}
/* the banner is one thick piece of the same glass: its edge shows the smoke smaller and flipped, the way a thick edge bends it */
.hrim,.hshine,.hedge{display:none;position:absolute;inset:0;border-radius:inherit;pointer-events:none}.glass .hrim,.glass .hshine,.glass .hedge{display:block}
.hrim{transform:scaleX(-1);filter:brightness(1.7) saturate(1.2);-webkit-mask:var(--ring) 0 0/100% 100%;mask:var(--ring) 0 0/100% 100%}
.hedge{box-shadow:inset 0 0 0 1px rgba(255,255,255,.28),inset 0 3px 5px -1px rgba(255,255,255,.75),inset 0 -3px 5px -2px rgba(255,255,255,.5),inset 0 -22px 30px -20px rgba(0,0,0,.55),inset 0 0 clamp(16px,2.2vw,34px) rgba(255,255,255,.16)}
.hshine{overflow:hidden}.hshine i{position:absolute;top:0;bottom:0;left:0;width:26%;opacity:calc(var(--on)*.5);transform:translateX(var(--hgo)) skewX(-24deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.1) 25%,rgba(255,255,255,.6) 46%,rgba(255,255,255,.6) 50%,rgba(255,255,255,.1) 62%,transparent)}
.hbg::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(9,10,13,.72),rgba(9,10,13,.5) 32%,transparent 62%)}.hero h1{z-index:1}
@media(max-width:900px){body.glass .topbar{top:-32px}}
@media(prefers-reduced-transparency:reduce){#cwglass{background:#d6dfe7!important}.night #cwglass{background:#1a1f26!important}}
</style>`);
  const el=document.createElement('div'); el.id='cwglass'; el.setAttribute('aria-hidden','true'); el.innerHTML='<i class="sheen"></i><i class="rim"></i>'; bar.appendChild(el);
  const hero=document.querySelector('.hero'), shine=document.createElement('div'), edge=document.createElement('div'); shine.className='hshine'; shine.innerHTML='<i></i>'; edge.className='hedge'; hero.append(edge,shine);

  /* ---- each piece gets its own shadow, drawn once as a tiny picture so that scrolling stays smooth ---- */
  let soft=false; const Z=.15;   // room around the piece for the blur
  function shade(im){ if(!im.naturalWidth||!im.classList.contains('cut')) return; const box=im.parentElement, k=[...box.querySelectorAll('img')].indexOf(im), key=im.currentSrc||im.src; let c=box.querySelector('.cwsh.n'+k);
    if(!c){ c=document.createElement('canvas'); c.className='cwsh n'+k; c.setAttribute('aria-hidden','true'); c.style.zIndex=k*2; im.style.zIndex=k*2+1; box.appendChild(c); } if(c.key===key) return; c.key=key;
    const w=110, h=Math.round(w*im.naturalHeight/im.naturalWidth), W=c.width=Math.round(w*(1+2*Z)), H=c.height=Math.round(h*(1+2*Z)), q=c.getContext('2d');
    for(const [y,b,a] of [[2.5,3,.5],[8,10,.62]]){ q.shadowColor=`rgba(0,0,0,${a})`; q.shadowBlur=b; q.shadowOffsetX=2000; q.shadowOffsetY=y; q.drawImage(im,(W-w)/2-2000,(H-h)/2,w,h); } }
  const PIECES='.ph img,.mosaic img'; document.addEventListener('load',e=>{ if(soft&&e.target.matches&&e.target.matches(PIECES)) shade(e.target); },true);

  /* ---- the edge of the glass bends what is behind it and splits the light a little (Chrome and Edge; elsewhere it is clear glass with a bright edge) ---- */
  let W=0, H=0;
  function lens(){ const c=document.createElement('canvas'), w=c.width=Math.round(W), h=c.height=Math.round(H), q=c.getContext('2d'), d=q.createImageData(w,h), p=d.data, R=h/2, rim=h*.4;
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const cx=Math.max(R,Math.min(w-R,x+.5)), dx=x+.5-cx, dy=y+.5-R, l=Math.hypot(dx,dy)||1, k=Math.max(0,Math.min(1,1-(R-l)/rim)), f=k*k, i=(y*w+x)*4;
      p[i]=128-dx/l*f*127; p[i+1]=128-dy/l*f*127; p[i+2]=128; p[i+3]=255; }
    q.putImageData(d,0,0); let s=document.getElementById('cwlenses'); if(!s){ s=document.createElement('div'); s.id='cwlenses'; s.style.cssText='position:absolute;width:0;height:0;overflow:hidden'; B.appendChild(s); }
    s.innerHTML=`<svg width="0" height="0" aria-hidden="true"><filter id="cwlens" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="m"/>${['1 0 0 0 0 0 0 0 0 0 0 0 0 0 0','0 0 0 0 0 0 1 0 0 0 0 0 0 0 0','0 0 0 0 0 0 0 0 0 0 0 0 1 0 0'].map((v,i)=>`<feDisplacementMap in="SourceGraphic" in2="m" scale="${50+i*7}" xChannelSelector="R" yChannelSelector="G"/><feColorMatrix values="${v} 0 0 0 1 0" result="c${i}"/>`).join('')}<feBlend in="c0" in2="c1" mode="screen" result="d"/><feBlend in="d" in2="c2" mode="screen"/></filter></svg>`;
    el.classList.add('lens'); }
  function ring(){ const w=hero.offsetWidth, h=hero.offsetHeight; if(!w||ring.at===w+'x'+h) return; ring.at=w+'x'+h; const k=Math.max(1,w/480), c=document.createElement('canvas'), a=c.width=Math.round(w/k), b=c.height=Math.round(h/k), q=c.getContext('2d'), d=q.createImageData(a,b), R=(parseFloat(getComputedStyle(hero).borderTopLeftRadius)||0)/k, T=Math.max(20,Math.min(44,w*.03))/k;   // full at the outer edge, melting away inwards
    for(let y=0,i=3;y<b;y++) for(let x=0;x<a;x++,i+=4){ const u=Math.abs(x+.5-a/2)-a/2+R, v=Math.abs(y+.5-b/2)-b/2+R, dist=R-Math.hypot(Math.max(u,0),Math.max(v,0))-Math.min(Math.max(u,v),0), t=Math.max(0,Math.min(1,1-dist/T)); d.data[i]=255*Math.min(1,t*t*1.7); }
    q.putImageData(d,0,0); hero.style.setProperty('--ring','url('+c.toDataURL()+')'); }
  new ResizeObserver(ring).observe(hero);
  function fit(){ if(!B.classList.contains('glass')) return; el.style.left=cats.offsetLeft+'px'; el.style.top=cats.offsetTop+'px'; const w=cats.offsetWidth, h=cats.offsetHeight; if(!w||(w===W&&h===H)) return; W=w; H=h; el.style.width=w+'px'; el.style.height=h+'px'; if(bend) lens(); move(); }
  const ro=new ResizeObserver(fit); ro.observe(cats); ro.observe(bar);
  new MutationObserver(fit).observe(B,{attributes:true,attributeFilter:['class']});   // the bar slides left once you leave the banner

  /* ---- the reflection glides along the bar while you scroll, and fades to almost nothing when you stop ---- */
  let on=.3, last=scrollY, req=0, push=0;
  function move(){ const t=(scrollY/1100)%2, k=t<1?t:2-t, e=k*k*(3-2*k); el.style.setProperty('--at',(4+92*e).toFixed(1)+'%'); el.style.setProperty('--go',((-.17+1*e)*W).toFixed(1)+'px'); el.style.setProperty('--on',on.toFixed(3)); if(scrollY<700){ const u=Math.min(1,scrollY/520); shine.style.setProperty('--hgo',((.42+u*.62)*hero.offsetWidth).toFixed(1)+'px'); shine.style.setProperty('--on',on.toFixed(3)); } }
  function step(){ const y=scrollY, v=Math.min(1,Math.abs(y-last)/26); last=y; push=Math.max(v,push*.94); on+=((.3+.6*push)-on)*.16; move(); req=push>.01||Math.abs(on-.3)>.01?requestAnimationFrame(step):0; }
  addEventListener('scroll',()=>{ if(calm||req||!B.classList.contains('glass')) return; req=requestAnimationFrame(step); },{passive:true});

  Object.assign(window.CWX,{ soft(v){ soft=v; B.classList.toggle('floaty',v); if(v) document.querySelectorAll(PIECES).forEach(shade); }, glass(v){ B.classList.toggle('glass',v); W=0; if(v) fit(); } });
})();
