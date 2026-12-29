/* 每個單元像它的名字：行星、星環、衛星、流星、星雲；背景色溫跟著航程走 */
(()=>{
  const {$,calm}=site;
  const div=(cls,css)=>{const d=document.createElement('div');d.className=cls;if(css)d.style.cssText=css;return d};
  const svg=(cls,inner)=>`<svg class="${cls}" viewBox="-500 -250 1000 500">${inner}</svg>`;
  let seed=29;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const oval=(rx,ry)=>`M${-rx} 0a${rx} ${ry} 0 1 0 ${rx*2} 0a${rx} ${ry} 0 1 0 ${-rx*2} 0`;

  // 星環：一組斜切的細環與環上的微粒
  const rings=()=>{
    let s='<defs><linearGradient id="rg" gradientUnits="userSpaceOnUse" x1="-480" x2="480"><stop stop-color="#c8a8ff" stop-opacity="0"/><stop offset=".22" stop-color="#d9c4ff"/><stop offset=".5" stop-color="#c8a8ff" stop-opacity=".25"/><stop offset=".8" stop-color="#8fdcff"/><stop offset="1" stop-color="#8fdcff" stop-opacity="0"/></linearGradient></defs><g transform="rotate(-17)">';
    [[470,118,1,.42],[446,108,1,.2],[420,99,7,.05],[388,88,1,.3]].forEach(([x,y,w,o])=>s+=`<ellipse rx="${x}" ry="${y}" stroke="url(#rg)" stroke-width="${w}" opacity="${o}"/>`);
    for(let k=0;k<90;k++){const a=r()*6.283,q=.83+r()*.2;s+=`<circle cx="${(Math.cos(a)*470*q).toFixed(1)}" cy="${(Math.sin(a)*118*q).toFixed(1)}" r="${(.5+r()*1.3).toFixed(1)}" fill="#e6dcff" opacity="${(.15+r()*.45).toFixed(2)}"/>`}
    return svg('rings',s+'</g>');
  };
  // 衛星：三條軌道，各有一顆緩緩繞行
  const orbits=()=>{
    let s='';
    [[250,70,-12,26],[370,112,9,41],[478,150,-5,58]].forEach(([x,y,a,d],n)=>{
      s+=`<g transform="rotate(${a})"><path class="o" d="${oval(x,y)}" stroke="#8fb4ff" stroke-opacity="${.34-n*.07}" stroke-width="1"${n===1?' stroke-dasharray="2 7"':''}/>`
        +`<g><circle r="9" fill="#8fb4ff" opacity=".16"/><circle r="${3.2-n*.4}" fill="#eaf1ff" opacity=".85"/><path d="M-13 0H-5M5 0H13" stroke="#cfe0ff" stroke-opacity=".7"/>`
        +(calm?`<animateMotion dur="1s" path="M${x} 0" fill="freeze"/>`:`<animateMotion dur="${d}s" begin="${-d*(n*.37+.1)}s" repeatCount="indefinite" path="${oval(x,y)}"/>`)+'</g></g>';
    });
    return svg('orbits',s);
  };

  const make={
    works:o=>o.append(div('planet')),
    brand:o=>o.innerHTML=rings(),
    web:o=>o.innerHTML=orbits(),
    motion:o=>{for(let k=0;k<11;k++)o.append(div('shoot',`--x:${(8+(k*.618%1)*84).toFixed(1)}%;--y:${(6+(k+r())/11*78).toFixed(1)}%;--l:${(90+r()*190).toFixed(0)}px;--d:${(5+r()*5).toFixed(1)}s;--w:${(-r()*10).toFixed(1)}s`))},
    illust:o=>[['-12%','8%','62vw','rgba(255,90,180,.22)',23],['52%','36%','66vw','rgba(120,90,255,.24)',29],['18%','58%','52vw','rgba(60,200,220,.13)',34],['62%','2%','36vw','rgba(255,180,110,.13)',26]]
      .forEach(([x,y,w,c,d])=>o.append(div('mist',`--x:${x};--y:${y};--w:max(${w},320px);--c:${c};--d:${d}s`)))
  };
  const io=new IntersectionObserver(es=>es.forEach(e=>{
    const o=e.target.querySelector(':scope>.orb');o.classList.toggle('live',e.isIntersecting);
    o.querySelectorAll('svg').forEach(s=>e.isIntersecting?s.unpauseAnimations():s.pauseAnimations());
  }),{rootMargin:'10% 0px'});
  for(const id in make){
    const sec=$('#'+id),o=div('orb');o.setAttribute('aria-hidden','true');make[id](o);sec.prepend(o);io.observe(sec);
  }

  // 色溫：以畫面中心所在位置，在前後兩個單元的顏色間漸變
  const tint=div('tint');tint.setAttribute('aria-hidden','true');document.body.append(tint);
  const stops=[['header','#4a55d0',0],['#concept','#4a5cff',.14],['#about','#5a55ff',.14],['#story','#8a52ff',.18],['#works','#ff8a48',.24],['#brand','#a070ff',.22],['#web','#3f7cff',.26],['#motion','#14c8a8',.24],['#illust','#ff58b4',.22],['#contact','#ffb854',.28]]
    .map(([q,c,a])=>({el:$(q),c:[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),a}));
  let marks=[],busy=false;
  const paint=()=>{
    busy=false;
    const y=scrollY+innerHeight/2;let i=0;
    while(i<marks.length-2&&y>marks[i+1])i++;
    const p=stops[i],n=stops[i+1];let t=site.clamp((y-marks[i])/(marks[i+1]-marks[i]));t=t*t*(3-2*t);
    const mix=(a,b)=>a+(b-a)*t,soft=site.coarse?.4:1;
    tint.style.backgroundColor=`rgb(${p.c.map((v,k)=>Math.round(mix(v,n.c[k]))).join()})`;
    tint.style.opacity=(mix(p.a,n.a)*soft).toFixed(3);
  };
  const ask=()=>{if(!busy){busy=true;requestAnimationFrame(paint)}};
  const measure=()=>{marks=stops.map(s=>s.el.offsetTop+Math.min(s.el.offsetHeight,innerHeight)/2);ask()};
  site.onScroll(ask);site.onResize(measure);addEventListener('load',measure);
  new ResizeObserver(measure).observe(document.body);measure();
})();
