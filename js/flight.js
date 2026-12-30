/* 網頁設計：往下捲動＝星芒橫向飛行；作品分遠近散落在航道兩旁 */
(()=>{
  if(site.calm)return;
  const {$,$$,clamp,coarse}=site,sec=$('#web'),box=$('.works',sec),cards=$$('.work',box);
  const pin=document.createElement('div');pin.className='pin';
  pin.append($('h2',sec),box);sec.append(pin);sec.classList.add('flight');
  // 每件作品：[航程中經過正中央的時間, 高度(0 上 1 下), 遠近]；刻意不整齊，件數增加時循環使用
  const seat=[[.04,.22,1.08],[.1,.86,.72],[.15,.42,.58],[.21,.7,1.3],[.27,.06,.8],[.34,.52,1.18],[.39,.96,.6],[.44,.2,.94],
    [.51,.78,.66],[.57,.1,1.22],[.63,.92,.86],[.68,.46,.55],[.74,.16,1.32],[.81,.8,.76],[.88,.36,1.02],[.95,.68,.9]];
  const list=cards.map((el,i)=>{
    const [t,y,d]=seat[i%seat.length];
    el.style.zIndex=Math.round(d*100);
    el.style.setProperty('--dim',(.55+.45*clamp((d-.55)/.6)).toFixed(2));
    el.style.setProperty('--blur',d<.62?'1.2px':'0px');
    el.addEventListener('focus',()=>{if(el.matches(':focus-visible'))scrollTo(0,sec.offsetTop+t*(sec.offsetHeight-innerHeight))});
    return{el,t,y,d};
  });
  const ease=x=>x*x*(3-2*x),mix=(a,b,k)=>a+(b-a)*k;
  let p=0,mx=0,my=0,gx=0,gy=0,busy=false,then=0,w=0,h=0,cw=0,L=0,head=0;
  const size=()=>{
    w=document.documentElement.clientWidth;h=innerHeight;
    const tall=w<h;
    cw=tall?w*.46:Math.min(w*.19,h*.34,330);
    L=w*(tall?7:4);
    const t=$('h2',pin);head=t.offsetTop+t.offsetHeight+16;
    for(const o of list){o.el.style.width=cw*o.d+'px';o.cw=cw*o.d;o.ch=o.cw*2/3}
  };
  const waveY=q=>h*(.6+.09*Math.sin(q*Math.PI*3.2));
  const half=()=>w*(w<h?.34:.38);
  // 目前的航行狀態：in 進場、q 離場（依實際捲動位置）
  const state=()=>{
    const r=sec.getBoundingClientRect();
    if(r.top>=h||r.bottom<=0)return null;
    return{top:r.top,in:ease(clamp(1-r.top/h)),q:ease(clamp((h-r.bottom)/h)),off:Math.min(0,r.bottom-h)};
  };
  // 星芒位置與尾跡（timeline.js 取用）；base 是原本在中線上的高度
  site.flight=base=>{
    const s=state();if(!s)return null;
    const X=half(),m=s.in*(1-s.q),x=(s.q>0?X*(1-s.q):s.in<1?-X*s.in:mix(-X,X,p));
    const y=mix(base,waveY(s.in<1?0:p),m);
    return{x,y,turn:clamp(p*14)*(1-s.q)*(s.in>=1?1:0),
      trail:dy=>{ // dy：畫面座標換算成直線座標的位移
        const f=(a,b)=>a.toFixed(1)+' '+(b+dy).toFixed(1),from=Math.max(s.top,-h*.1);
        let d=` L${f(0,from)}`;
        if(s.in<1)return d+` C${f(0,mix(from,y,.7))} ${f(x,mix(from,y,.4))} ${f(x,y)}`;
        const y0=waveY(0)+s.off;
        d+=` C${f(0,mix(from,y0,.75))} ${f(-X,mix(from,y0,.35))} ${f(-X,y0)}`;
        for(let k=1;k<=48;k++){const u=p*k/48;d+=` L${f(mix(-X,X,u),waveY(u)+s.off)}`}
        if(s.q>0){const a=waveY(p)+s.off;d+=` C${f(X*mix(1,1.15,s.q),mix(a,y,.45))} ${f(x,mix(a,y,.6))} ${f(x,y)}`}
        return d;
      }};
  };
  const draw=()=>{
    const s=state();if(!s)return;
    const star=w/2+(s.q>0?half()*(1-s.q):mix(-half(),half(),p)),top=head,bottom=h-18;
    for(const o of list){
      const x=w/2+(o.t-p)*L*o.d+gx*46*o.d;
      const out=x<-o.cw||x>w+o.cw;
      o.el.style.visibility=out?'hidden':'';
      if(out)continue;
      const y=top+o.ch/2+o.y*Math.max(0,bottom-top-o.ch)+gy*30*o.d;
      o.el.style.transform=`translate3d(${(x-o.cw/2).toFixed(1)}px,${(y-o.ch/2).toFixed(1)}px,0)`;
      o.el.classList.toggle('near',s.in>=1&&Math.abs(x-star)<Math.max(o.cw*.6,w*.07));
    }
  };
  const goal=()=>clamp((scrollY-sec.offsetTop)/(sec.offsetHeight-innerHeight));
  const step=now=>{
    const k=1-Math.exp(-Math.min(50,Math.max(0,now-then))/170);then=now;
    const to=goal();p+=(to-p)*k;gx+=(mx-gx)*k;gy+=(my-gy)*k;
    const rest=Math.abs(to-p)<.0004&&Math.abs(mx-gx)+Math.abs(my-gy)<.002;
    if(rest){p=to;gx=mx;gy=my}
    draw();site.redraw?.();
    if(rest||!state())busy=false;else requestAnimationFrame(step);
  };
  const wake=()=>{
    if(!state()){p=goal();return}
    draw();
    if(!busy){busy=true;then=performance.now();requestAnimationFrame(step)}
  };
  size();
  site.onScroll(wake);
  site.onResize(()=>{size();wake()});
  addEventListener('load',()=>{size();wake()});
  if(!coarse)site.onPointer(e=>{if(e.pointerType==='touch'||!state())return;mx=.5-e.clientX/innerWidth;my=.5-e.clientY/innerHeight;wake()});
  wake();
})();
