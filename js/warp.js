/* 跨區躍遷：星點由中心向外拉成細絲，跟著捲動速度加速、減速，到站即收 */
(()=>{
  if(site.calm)return;
  const {$$,clamp,coarse}=site,pages=$$('header,section,footer');
  const cv=document.createElement('canvas'),g=cv.getContext('2d');
  cv.className='warp';cv.setAttribute('aria-hidden','true');document.body.append(cv);
  let w=0,h=0,tops=[];
  const size=()=>{
    const d=Math.min(devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;
    cv.width=w*d;cv.height=h*d;g.setTransform(d,0,0,d,0,0);
  };
  const measure=()=>tops=pages.map(p=>p.offsetTop);
  size();measure();
  site.onResize(()=>{size();measure()});addEventListener('load',measure);
  new ResizeObserver(measure).observe(document.body);

  let seed=7;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const stars=Array.from({length:coarse?48:110},(_,i)=>({a:(i*2.39996)%6.28319,r:r(),l:.35+r()*.65,s:.6+r()*.8}));
  let last=scrollY,then=performance.now(),power=0,dir=1,drawn=false,rgb=[170,190,255];
  site.onFrame(now=>{
    const y=scrollY,dt=Math.min(64,Math.max(1,now-then))/1000,dy=y-last;last=y;then=now;
    if(dy)dir=Math.sign(dy);
    // 只有區塊交界正穿過畫面時才出現，停在任一區塊時為零
    let cross=0;
    for(const t of tops){const q=(t-y)/h;if(q>0&&q<1)cross=Math.max(cross,Math.sin(Math.PI*q))}
    const want=cross*clamp((Math.abs(dy)/h/dt-.12)/.9);
    power+=(want-power)*(1-Math.exp(-dt/(want>power?.09:.16)));
    if(power<.01){if(drawn){g.clearRect(0,0,w,h);drawn=false}return}
    if(!drawn){
      const c=document.querySelector('.tint')?.style.backgroundColor.match(/\d+/g);
      if(c)rgb=c.slice(0,3).map(v=>Math.round(+v*.4+255*.6));
      drawn=true;
    }
    g.clearRect(0,0,w,h);g.lineCap='round';g.lineWidth=1;
    const cx=w/2,cy=h/2,max=Math.hypot(cx,cy),col=rgb.join();
    for(const s of stars){
      s.r=(s.r+dir*dt*power*s.s*.55+1)%1;
      const d=(.16+.84*s.r*s.r)*max,len=power*s.l*(24+190*s.r),x=Math.cos(s.a),z=Math.sin(s.a);
      const x1=cx+x*d,y1=cy+z*d,x2=cx+x*(d+len),y2=cy+z*(d+len);
      const al=power*Math.sin(Math.PI*Math.min(.92,s.r+.06))*(coarse?.42:.6);
      const grad=g.createLinearGradient(x1,y1,x2,y2);
      grad.addColorStop(0,`rgba(${col},0)`);grad.addColorStop(1,`rgba(${col},${al.toFixed(3)})`);
      g.strokeStyle=grad;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
    }
  });
})();
