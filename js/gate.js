/* 進入畫面：點一下，星芒放大散開 */
(()=>{const g=document.getElementById('gate'),h=document.documentElement,t=g.querySelector('span'),bg=g.querySelector('i'),ring=g.querySelector('b'),
[halo,star]=g.querySelectorAll('svg>path'),dust=g.querySelector('svg>g'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const label=()=>{const l=h.lang||'';t.textContent=l.startsWith('en')?'Tap to enter':l.startsWith('ja')?'タップして宇宙へ':'輕觸，進入宇宙';g.setAttribute('aria-label',t.textContent)};
// 進入前鎖住捲動：滾輪、觸控、按鍵都不作用，並固定從首屏開始
try{history.scrollRestoration='manual'}catch(e){}scrollTo(0,0);
const hold=e=>{
  if(!g.isConnected)return;
  if(e.type==='keydown'){
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown','Home','End',' ','Enter'].includes(e.key))return;
    if(e.key===' '||e.key==='Enter')g.click();
  }
  e.preventDefault();e.stopImmediatePropagation();
};
['wheel','touchmove','keydown'].forEach(n=>addEventListener(n,hold,{capture:true,passive:false}));
h.classList.add('gated');label();new MutationObserver(label).observe(h,{attributes:true,attributeFilter:['lang']});
// 四角星芒：直接用座標放大，線條粗細保持不變
const d=(x,y,r,a)=>{const c=Math.cos(a),s=Math.sin(a),p=(u,v)=>(x+(u*c-v*s)*r/30).toFixed(1)+' '+(y+(u*s+v*c)*r/30).toFixed(1);
  return 'M'+p(0,-30)+'C'+p(2,-8)+' '+p(8,-2)+' '+p(30,0)+'C'+p(8,2)+' '+p(2,8)+' '+p(0,30)+'C'+p(-2,8)+' '+p(-8,2)+' '+p(-30,0)+'C'+p(-8,-2)+' '+p(-2,-8)+' '+p(0,-30)+'Z'};
const clamp=v=>Math.max(0,Math.min(1,v)),span=(s,a,b)=>clamp((s-a)/(b-a)),ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const spots=[[-.62,-.5,7],[.55,-.66,5],[.86,-.12,9],[.7,.52,6],[.12,.82,4],[-.48,.66,8],[-.9,.14,5],[-.2,-.86,6],[.34,-.34,4],[-.4,-.22,3]];
const flecks=spots.map(()=>dust.appendChild(document.createElementNS('http://www.w3.org/2000/svg','path')));
let t0=0,r0=23;
const frame=now=>{
  if(!g.isConnected)return;
  const W=g.clientWidth,H=g.clientHeight,x=W/2,y=H*.46,s=t0?(now-t0)/1000:0;
  if(!t0){r0=still?23:23*(.95+.11*Math.sin(now/450));star.setAttribute('d',d(x,y,r0,0));halo.setAttribute('d',d(x,y,r0,0));ring.style.transform='rotate('+(now/40%360)+'deg)';}
  else{
    const grow=ease(span(s,.3,1.55)),end=Math.hypot(W,H)*.62/.353,r=r0*Math.pow(end/r0,grow),a=grow*Math.PI/18,path=d(x,y,r,a);
    star.setAttribute('d',path);halo.setAttribute('d',path);
    star.setAttribute('fill-opacity',1-ease(span(s,0,.42)));
    const out=1-ease(span(s,1.15,1.7));star.style.opacity=halo.style.opacity=out;
    t.style.opacity=.72*(1-span(s,0,.35));
    ring.style.opacity=1-ease(span(s,.2,1.1));ring.style.transform='rotate('+(ring._a-10*ease(span(s,0,1.2)))+'deg) scale('+(1+.35*ease(span(s,.2,1.2)))+')';
    const R=Math.min(W,H)*.44;
    spots.forEach(([u,v,size],i)=>{const k=span(s,.45+(i*7%10)*.065,1.05+(i*7%10)*.065);
      flecks[i].setAttribute('d',d(x+u*R*Math.max(1,W/H*.75),y+v*R,size*(.5+.7*Math.sin(k*Math.PI)),a));flecks[i].style.opacity=(Math.sin(k*Math.PI)*.75).toFixed(2)});
    bg.style.opacity=1-ease(span(s,.8,1.8));
    if(s>.95)h.classList.remove('gated');
    if(s>1.85){g.remove();return}
  }
  requestAnimationFrame(frame);
};
spots.forEach((_,i)=>flecks[i].style.opacity=0);
g.onclick=()=>{
  if(g.classList.contains('go'))return;g.classList.add('go');
  if(still){h.classList.remove('gated');g.remove();return}
  ring._a=performance.now()/40%360;t0=performance.now();
};
requestAnimationFrame(frame);g.focus({preventScroll:true})})();
