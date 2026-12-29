/* 各單元隨滑鼠的立體位移（樣式在 depth-and-lang.css） */
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
  const parts=[...document.querySelectorAll('main section,footer')];
  let tx=0,ty=0,x=0,y=0,run=false,last=0;
  const step=t=>{
    const k=1-Math.exp(-Math.min(50,t-last)/260);last=t;x+=(tx-x)*k;y+=(ty-y)*k;
    parts.forEach(p=>{const r=p.getBoundingClientRect();if(r.bottom<-50||r.top>innerHeight+50)return;const m=Math.hypot(x,y),s=p.style;s.setProperty('--px',x.toFixed(4));s.setProperty('--py',y.toFixed(4));s.setProperty('--pz',(.3-m).toFixed(4));s.setProperty('--ax',(m?y/m:0).toFixed(3));s.setProperty('--ay',(m?-x/m:1).toFixed(3));s.setProperty('--ang',(m*11).toFixed(2)+'deg')});
    document.body.style.setProperty('--gx',(x*26).toFixed(2)+'px');document.body.style.setProperty('--gy',(y*18).toFixed(2)+'px');
    if(Math.abs(tx-x)+Math.abs(ty-y)>.001)requestAnimationFrame(step);else run=false;
  };
  const at=e=>{let l=0,t=0;for(;e;e=e.offsetParent){l+=e.offsetLeft;t+=e.offsetTop}return[l,t]};
  const pivot=()=>parts.forEach(p=>{const[L,T]=at(p);p.querySelectorAll('.verse,.me,.concept,:scope>.works,:scope>.arrows,.in>:not(h2)').forEach(c=>{const[l,t]=at(c);c.style.transformOrigin=(L+p.offsetWidth/2-l)+'px '+(T+p.offsetHeight/2-t)+'px'})});
  const wake=()=>{if(!run){pivot();run=true;last=performance.now();requestAnimationFrame(step)}};
  addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;tx=.5-e.clientX/innerWidth;ty=.5-e.clientY/innerHeight;wake()},{passive:true});
  site.onScroll(wake);
}
