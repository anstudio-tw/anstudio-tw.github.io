/* 網頁設計：往下捲動＝星芒橫向飛行；作品分遠近散落在航道兩旁 */
(()=>{
  if(site.calm)return;
  const {$,$$,clamp,coarse}=site,sec=$('#web'),box=$('.works',sec),cards=$$('.work',box);
  const pin=document.createElement('div');pin.className='pin';
  pin.append($('h2',sec),box);sec.append(pin);sec.classList.add('flight');
  // 每件作品：[航程中經過正中央的時間, 高度(0 上 1 下), 遠近]；刻意不整齊，件數增加時循環使用
  const seat=[[0.04,0.08,0.86],[0.125,0.91,0.76],[0.188,0.45,0.9],[0.255,0.92,1.3],[0.314,0.09,1.18],[0.376,0.66,1.02],[0.416,0.91,0.72],[0.454,0.08,0.8],[0.506,0.66,0.66],[0.551,0.09,0.55],[0.598,0.9,0.6],[0.64,0.4,0.58],[0.695,0.45,0.94],[0.767,0.92,1.22],[0.852,0.09,1.08],[0.95,0.46,1.32]];
  const list=cards.map((el,i)=>{
    const [t,y,d]=seat[i%seat.length];
    el.style.zIndex=Math.round(d*100);
    el.style.setProperty('--dim',(.55+.45*clamp((d-.55)/.6)).toFixed(2));
    el.style.setProperty('--blur',d<.62?'1.2px':'0px');
    el.addEventListener('focus',()=>{if(el.matches(':focus-visible'))scrollTo(0,sec.offsetTop+t*(sec.offsetHeight-innerHeight))});
    return{el,t,y,d,calm:1,rate:.75+(i*.618%1)*.6,ph:i*2.4};
  });
  const ease=x=>{x=clamp(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
  let p=0,mx=0,my=0,gx=0,gy=0,busy=false,then=0,w=0,h=0,cw=0,head=0,y0=0;
  // 航道（畫面停住時的座標，x 以畫面中線為 0）：由上直下 → 向左繞弧 → 橫向長飛 → 轉回直下
  let way=[],len=[],total=0,turned=0,END=0;
  // 橫飛時忽遠忽近：-1 遠、1 近（兩端歸零，接得上前後的弧線）
  let from=0,across=1;
  const depth=u=>u<=0||u>=1?0:Math.sin(u*Math.PI*6)*Math.sin(u*Math.PI)**.6;
  const build=()=>{
    way=[[0,-h]];
    const to=(x,y)=>way.push([x,y]);
    const curve=(a,b,c,d,n=60)=>{for(let i=1;i<=n;i++){const t=i/n,u=1-t,f=k=>u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k];to(f(0),f(1))}};
    const top=y0-h*.5;
    for(let i=1;i<=40;i++)to(0,-h+(top+h)*i/40);
    // 重力彈弓：朝黑洞落下，繞過半圈被甩出去；接點切線一致，看起來是一筆畫成
    const b=site.holeBase(w,h),hx=b.x+w*.035-w/2,hy=b.y,qx=Math.min(b.R*2.5,b.x+w*.02),qy=Math.min(b.R*2,y0-hy-h*.03),K=.5523;
    curve([0,top],[0,top+h*.14],[hx+w*.17,hy-qy],[hx,hy-qy]);
    curve([hx,hy-qy],[hx-qx*K,hy-qy],[hx-qx,hy-qy*K],[hx-qx,hy]);
    curve([hx-qx,hy],[hx-qx,hy+qy*K],[hx-qx*K,hy+qy],[hx,hy+qy]);
    const x1=w*.04;
    curve([hx,hy+qy],[hx+w*.14,hy+qy],[x1-w*.15,y0],[x1,y0]);
    const joint=way.length-1;
    const run=w*(w<h?4.6:3.1);
    for(let i=1;i<=240;i++){const u=i/240;to(x1+run*u,y0+depth(u)*h*.007)}
    from=x1;across=run;
    const x2=x1+run,R=w*(w<h?.34:.24);
    END=x2+R;
    curve([x2,y0],[x2+R*.6,y0],[END,y0+h*.06],[END,y0+h*.24]);
    const tail=way.length-1;
    for(let i=1;i<=60;i++)to(END,y0+h*.24+h*1.5*i/60);
    len=[0];for(let i=1;i<way.length;i++)len[i]=len[i-1]+Math.hypot(way[i][0]-way[i-1][0],way[i][1]-way[i-1][1]);
    turned=len[joint];total=len[tail];
  };
  // 航道上距離起點 d 的點
  const at=d=>{
    let lo=1,hi=way.length-1;
    while(lo<hi){const m=(lo+hi)>>1;len[m]<d?lo=m+1:hi=m}
    const a=way[lo-1],b=way[lo],k=clamp((d-len[lo-1])/(len[lo]-len[lo-1]||1));
    return{i:lo,x:mix(a[0],b[0],k),y:mix(a[1],b[1],k),ang:Math.atan2(b[1]-a[1],b[0]-a[0])};
  };
  const size=()=>{
    w=document.documentElement.clientWidth;h=innerHeight;
    cw=w<h?w*.46:Math.min(w*.19,h*.34,330);
    y0=h*.53;
    const t=$('h2',pin);head=t.offsetTop+t.offsetHeight+16;
    for(const o of list){o.el.style.width=cw*o.d+'px';o.cw=cw*o.d;o.ch=o.cw*2/3}
    build();
  };
  // 航程 p：0 是離單元還有半個畫面（星芒開始轉彎），1 是畫面放開
  const span=()=>sec.offsetHeight-h+h*.5;
  const goal=()=>Math.max(-1,Math.min(1,(scrollY-sec.offsetTop+h*.5)/span()));
  // 目前的星芒位置與鏡頭位置
  const now_=()=>{
    const r=sec.getBoundingClientRect();
    if(r.top>=h||r.bottom<=0)return null;
    const s0=y0+h*.5; // 直下段到開始轉彎的距離
    let d=p<=0?s0+p*span():mix(s0,total,p);
    const off=Math.min(0,r.bottom-h);
    if(off<0&&p>.999)d=total-off*clamp((-off-h*.24)/(h*.2)); // 離開時星芒沿直線繼續往下
    const star=at(d);
    // 鏡頭：繞弧時不動讓弧線完整入鏡，之後跟著星芒橫移，最後停在出口正中
    const ua=(turned-s0)/(total-s0);
    let cam=ease((p-ua*.7)/.2)*(star.x-w*(w<h?.12:.15));
    cam=mix(cam,star.x,ease((p-.84)/.16));
    return{r,star,cam,off,top:r.bottom<h?off:Math.max(0,r.top)};
  };
  let at0=0,run0=0;
  const measure=()=>{at0=sec.offsetTop;run0=sec.offsetHeight-innerHeight};
  site.onResize(measure);addEventListener('load',measure);new ResizeObserver(measure).observe(document.body);measure();
  site.pan=()=>Math.max(0,Math.min(run0,scrollY-at0));
  site.panMax=()=>run0;
  // 星芒位置與尾跡（timeline.js 取用）；base 是原本在中線上的高度
  site.flight=base=>{
    const s=now_();if(!s)return null;
    // 橫飛經過黑洞下方時，軌跡被引力微微拉彎
    const hp=site.hole?.(clamp(s.cam/END)),grip=hp?clamp((p-.3)/.15)*(1-clamp((p-.9)/.1)):0;
    const bend=(sx,sy)=>{const u=(sx+w/2-(hp?.x||0))/(w*.13);return grip?(hp.y-sy)*.16*grip*Math.exp(-u*u):0};
    const px=gx*46,lift=(base-y0)*clamp(s.r.top/h); // 進場前與原本的高度銜接
    const x=s.star.x-s.cam+px*clamp(p*6)*(1-ease((p-.9)/.1)),y=s.star.y+s.top+lift;
    return{x,y,pinned:s.r.top<=0&&s.r.bottom>=h,turn:s.star.ang*180/Math.PI-90,z:1+.5*depth((s.star.x-from)/across),layer:p<.22?1:Math.round(96+38*depth((s.star.x-from)/across)),
      trail:dy=>{ // dy：畫面座標換算成直線座標的位移
        let d='';
        for(let i=0;i<s.star.i;i++){
          const q=way[i],k=clamp(p*6)*(1-ease((p-.9)/.1));
          const sx=q[0]-s.cam+px*k,sy=q[1]+s.top+lift;
          d+=` L${sx.toFixed(1)} ${(sy+bend(sx,sy)+dy).toFixed(1)}`;
        }
        return d+` L${x.toFixed(1)} ${(y+dy).toFixed(1)}`;
      }};
  };
  let clock=0,swayed='';
  // 鏡頭走了多少（0~1），背景與衛星環依遠近跟著移一點
  const sway=k=>{const t=clamp(k).toFixed(4);if(t!==swayed)document.body.style.setProperty('--sway',swayed=t)};
  const draw=()=>{
    clock=performance.now()/1000;
    const s=now_();if(!s)return;
    sway(s.cam/END);
    const starX=w/2+s.star.x-s.cam,top=head,bottom=h-18,pace=w*(w<h?3.6:2.15)/END;
    // 單元抵達時整批淡入；之後從右側進場的作品也一件件淡入
    const arrive=ease(1-s.r.top/(h*.6));
    let fed=0;
    // 黑洞固定在畫面上，作品那層往下走時會上移，座標要補回來；退場進度由 cosmos.js 計時
    site.lag=Math.min(h,-s.off);
    const gone=site.gone||0;
    // 星芒繞到黑洞旁時，黑洞亮起來
    const b=site.hole?.(clamp(s.cam/END));
    if(b){const d=Math.hypot(w/2+s.star.x-s.cam-b.x,(s.star.y+s.top-(b.y-site.lag))*1.2);site.near=s.r.top<h*.3?clamp(1-(d-b.R*2.2)/(b.R*2.5)):0}
    for(const o of list){
      const x=w/2+(o.t*END*.86-s.cam)*pace*o.d+gx*46*o.d;
      const seen=x<-o.cw||x>w+o.cw?0:arrive*ease((w+o.cw*.3-x)/(w*.22));
      // 隱藏與否一次決定，避免每一格在顯示／隱藏間來回切換
      if(seen<.02){o.el.style.visibility='hidden';continue}
      o.el.style.visibility='';
      o.el.style.opacity=seen.toFixed(3);
      const y=y0+(o.y-.5)*.74*Math.max(0,Math.min(y0-top,bottom-y0)*2-o.ch)+gy*30*o.d;
      // 各自緩慢漂浮：左右、上下、前後（大小），週期都不同；指到的那件慢慢停下
      o.calm+=((o.el.matches(':hover,:focus-visible')?0:1)-o.calm)*.06;
      const t=clock*o.rate+o.ph,a=o.calm*o.d;
      const fx=x+Math.sin(t*.53)*16*a,fy=y+Math.sin(t*.71+2)*13*a,fz=1+Math.sin(t*.39+4)*.085*o.calm;
      // 往左離場：被黑洞吸進去——繞著彎靠近、朝中心拉長、縮小後消失
      const hp=site.hole?.(clamp(s.cam/END)),pull=hp?Math.max(ease((hp.x+w*.27-fx)/(w*.3)),ease((gone-(1-o.t)*.22)/.5)):0;
      let tx=fx,ty=fy,warp='';
      if(pull>0){
        const dx=fx-hp.x,dy=fy-hp.y,far=1-pull*pull,turn=-pull*pull*1.5,c=Math.cos(turn),n=Math.sin(turn);
        tx=hp.x+(dx*c-dy*n)*far;ty=hp.y+(dx*n+dy*c)*far;
        const to=Math.atan2(hp.y-ty,hp.x-tx),small=1-.95*pull;
        warp=` rotate(${to.toFixed(3)}rad) scale(${(small*(1+.7*pull)).toFixed(3)},${(small*(1-.3*pull)).toFixed(3)}) rotate(${(-to-pull*pull*1.2).toFixed(3)}rad)`;
        const left=seen*(1-ease((pull-.68)/.3));
        fed=Math.max(fed,Math.sin(Math.PI*clamp((pull-.35)/.65))*seen);
        o.el.style.opacity=left.toFixed(3);
        if(left<.02){o.el.style.visibility='hidden';continue}
      }
      o.el.style.transform=`translate3d(${(tx-o.cw/2).toFixed(1)}px,${(ty-o.ch/2).toFixed(1)}px,0) scale(${fz.toFixed(3)})`+warp;
      o.el.classList.toggle('near',s.r.top<=0&&Math.abs(x-starX)<Math.max(o.cw*.6,w*.07));
    }
    site.fed=fed;
  };
  let v=0;
  const step=t=>{
    const dt=Math.min(.05,Math.max(0,t-then)/1000);then=t;
    const to=goal(),W=6.5;
    for(let n=0;n<4;n++){const q=dt/4;v+=(W*W*(to-p)-2*W*v)*q;p+=v*q}
    const k=1-Math.exp(-dt*6);gx+=(mx-gx)*k;gy+=(my-gy)*k;
    const rest=Math.abs(to-p)<.0002&&Math.abs(v)<.002&&Math.abs(mx-gx)+Math.abs(my-gy)<.002;
    if(rest){p=to;v=0;gx=mx;gy=my}
    draw();site.redraw?.();
    if(rest||!now_())busy=false;else requestAnimationFrame(step);
  };
  const wake=()=>{
    if(!now_()){p=goal();v=0;sway(p>.5?1:0);return}
    draw();
    if(!busy){busy=true;then=performance.now();requestAnimationFrame(step)}
  };
  // 手機點按：自己判斷點到哪張卡片並開啟，不依賴瀏覽器合成的 click（iPhone 上飛行中的卡片會收不到）
  let tap=null;
  sec.addEventListener('touchstart',e=>{const f=e.touches[0];tap=e.touches.length===1?{x:f.clientX,y:f.clientY,s:scrollY,t:performance.now()}:null},{passive:true});
  sec.addEventListener('touchcancel',()=>tap=null,{passive:true});
  sec.addEventListener('touchend',e=>{
    const a=tap,f=e.changedTouches[0];tap=null;
    if(!a||performance.now()-a.t>700||Math.hypot(f.clientX-a.x,f.clientY-a.y)>12||Math.abs(scrollY-a.s)>4)return;
    let hit=null;
    for(const o of list){
      if(o.el.style.visibility==='hidden'||+o.el.style.opacity<.25)continue;
      const r=o.el.getBoundingClientRect();
      if(f.clientX>=r.left&&f.clientX<=r.right&&f.clientY>=r.top&&f.clientY<=r.bottom&&(!hit||o.d>hit.d))hit=o;
    }
    if(hit){e.preventDefault();hit.el.click()}
  },{passive:false});
  size();
  // 停住不捲時作品仍持續漂浮
  site.onFrame(()=>{if(!busy){const r=sec.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)draw()}});
  site.onScroll(wake);
  site.onResize(()=>{size();wake()});
  addEventListener('load',()=>{size();wake()});
  if(!coarse)site.onPointer(e=>{if(e.pointerType==='touch'||!now_())return;mx=.5-e.clientX/innerWidth;my=.5-e.clientY/innerHeight;wake()});
  wake();
})();
