/* 平面設計：傾斜的雙層圓環與土星環微粒 */
{
  const box=document.querySelector('#works .works'),src=[...box.querySelectorAll(':scope>.work')];
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches,dlg=document.querySelector('dialog.pv');
  const half=Math.ceil(src.length/2),STEP=Math.PI/6;
  const rows=[src,[...src.slice(half),...src.slice(0,half)]].map((list,r)=>{
    const el=document.createElement('div');el.className='wring';
    const cards=[];
    for(let c=0;c<Math.ceil(24/list.length);c++)list.forEach(o=>{
      const k=o.cloneNode(true);k.classList.remove('pj');
      if(c||r){k.tabIndex=-1;k.setAttribute('aria-hidden','true')}
      k.onclick=()=>{if(!row.moved)o.click()};el.append(k);cards.push(k);
    });
    box.append(el);
    // 上排順時針、下排逆時針（由上方俯視）
    const row={el,cards,dir:r?-1:1,pos:0,v:1,hover:false,drag:null,moved:false,lift:r?1:-1};
    el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')row.hover=true});
    el.addEventListener('pointerleave',()=>row.hover=false);
    el.addEventListener('pointerdown',e=>{row.drag={x:e.clientX,p:angle};row.moved=false});
    addEventListener('pointermove',e=>{if(!row.drag)return;const d=e.clientX-row.drag.x;if(Math.abs(d)>6)row.moved=true;if(row.moved){angle=row.drag.p+row.dir*d/(el.firstChild.offsetWidth*.9)}});
    addEventListener('pointerup',()=>row.drag=null);addEventListener('pointercancel',()=>row.drag=null);
    return row;
  });
  const sec=document.getElementById('works');let on=false,last=0,v=1;
  site.later(sec,()=>sec.querySelectorAll('.wring img').forEach(i=>i.loading='eager'));
  new IntersectionObserver(es=>{const s=es[0].isIntersecting;if(s&&!on){last=0;requestAnimationFrame(tick)}on=s},{threshold:.05}).observe(sec);
  // 站在圓柱中心往外看：相鄰作品共用邊線
  const draw=row=>{
    const n=row.cards.length,w=row.cards[0].offsetWidth||240,R=w*3,D=w*3.4,step=2*Math.atan((w/2-.6)/R);
    row.cards.forEach((k,i)=>{
      const u=((i+row.pos+n/2)%n+n)%n-n/2,a=u*step,m=Math.abs(a),b=m-step/2,on=b<=0||(m<1.75&&R*(1-Math.cos(m))+w/2*Math.sin(m)<R*1.09&&R*Math.sin(b)*D/(D-R*(1-Math.cos(b)))<innerWidth*.62);
      k.style.transform=!on?'scale(0)':`translate3d(${(R*Math.sin(a)).toFixed(2)}px,0,${(R*(1-Math.cos(a))).toFixed(2)}px) rotateY(${(-a*180/Math.PI).toFixed(3)}deg)`;
      k.style.visibility=on?'visible':'hidden';
    });
  };
  // 土星環的碎屑：沿著兩環的外緣與中縫，跟著環一起轉
  const dusts=rows.map((row,r)=>{
    const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');cv.className='dust';row.el.append(cv);
    let seed=11+r*97;const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647;
    const out=r?1:-1,bits=[];
    for(let i=0;i<2200;i++){
      const gap=!r&&i%5===0,rock=i%14===0;
      bits.push({a:rnd()*4.4,
        // 離環緣多遠（以卡片寬為單位）：越靠近環越密
        y:gap?1/3+.012+rnd()*.066:out*(1/3+.018+Math.pow(rnd(),2.1)*(rock?.55:.75)),
        s:rock?3+Math.pow(rnd(),2)*6:.8+Math.pow(rnd(),3)*1.7,
        o:rock?.6+rnd()*.4:.3+rnd()*.65,rock,spin:(rnd()-.5)*1.4,ph:rnd()*6.28,
        c:['255,255,255','196,214,255','219,190,255','255,226,196'][(rnd()*4)|0],
        n:3+(rnd()*3|0),k:[rnd(),rnd(),rnd(),rnd(),rnd()]});
    }
    // 轉速分三層，不與前面的作品同步：大顆靠前走得快，細塵在後面慢慢飄
    for(const p of bits){const u=(p.ph*7.31)%1;p.v=p.rock?1.55+u*.9:p.s>1.5?1.2+u*.5:p.s>1?.7+u*.3:.28+u*.32}
    return {cv,g:cv.getContext('2d'),bits,row,r};
  });
  const sprinkle=(d,t)=>{
    const w=d.row.cards[0].offsetWidth||240,R=w*3,D=w*3.4,step=2*Math.atan((w/2-.6)/R);
    const W=d.row.el.offsetWidth,H=w*2/3,top=w*2.2,CH=H+top*2,dpr=Math.min(1.5,devicePixelRatio||1),g=d.g;
    if(d.cv.width!==Math.round(W*dpr)||d.cv.height!==Math.round(CH*dpr)){d.cv.width=Math.round(W*dpr);d.cv.height=Math.round(CH*dpr);d.cv.style.height=CH+'px';d.cv.style.top=-top+'px'}
    g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,CH);g.lineWidth=.7;
    const oy=d.r?-w*.045:H+w*.045,turn=d.row.pos*step;
    for(const p of d.bits){
      const a=(((p.a+turn*p.v)%4.4)+4.4)%4.4-2.2;if(Math.abs(a)>1.6)continue;
      const z=R*(1-Math.cos(a));if(z>D*.8)continue;
      const s=D/(D-z),x=W/2+R*Math.sin(a)*s;if(x<-20||x>W+20)continue;
      const y=top+oy+(H/2+p.y*w+Math.sin(t*.6+p.ph)*w*.006-oy)*s,size=p.s*Math.min(s,3.2)*Math.max(.95,w/220);
      const o=p.o*(.82+.18*Math.sin(t*1.7+p.ph*3));
      if(p.rock){
        const turnR=p.ph+t*p.spin;g.beginPath();
        for(let i=0;i<p.n;i++){const q=turnR+i*6.283/p.n,m=size*(.55+p.k[i]*.75);g[i?'lineTo':'moveTo'](x+Math.cos(q)*m,y+Math.sin(q)*m*.78)}
        g.closePath();g.fillStyle=`rgba(9,10,28,${o*.9})`;g.fill();g.strokeStyle=`rgba(${p.c},${o})`;g.stroke();
      }else{g.fillStyle=`rgba(${p.c},${o})`;g.beginPath();g.arc(x,y,size*.8,0,6.283);g.fill()}
    }
  };
  // 兩個環共用同一個角度，方向相反：同速、同步起停
  let angle=0;
  function tick(now){
    if(!on)return;
    const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
    const goal=still||dlg.open||rows.some(r=>r.hover||r.drag)?0:1;
    v+=(goal-v)*Math.min(1,dt*4);angle+=v*dt*.22;
    rows.forEach(row=>{row.pos=row.dir*angle;draw(row)});dusts.forEach(d=>sprinkle(d,now/1000));
    requestAnimationFrame(tick);
  }
  // 兩環傾斜 10 度：依螢幕高度調整大小與位置，讓斜出去的兩端完整入鏡
  const fit=()=>{
    const k=rows[0]&&rows[0].cards[0];if(!k)return;
    const box=k.closest('.works'),sec=box.parentElement,h=sec.querySelector('h2'),t=10*Math.PI/180;
    box.style.removeProperty('--w');sec.style.height='';
    let w=k.offsetWidth,pivot;if(!w)return;
    const H=sec.clientHeight,head=h.offsetTop+h.offsetHeight;
    for(;;){
      const R=w*3,D=w*3.4;let a=0,sc=1;
      while(a<1.3){a+=.01;sc=D/(D-R*(1-Math.cos(a)));if(R*Math.sin(a)*sc>=innerWidth/2)break}
      pivot=Math.max(H/2+8,head+14+w*.72);
      if(pivot+innerWidth/2*Math.tan(t)+w*.72*sc/Math.cos(t)<=H-4||w<=150)break;
      w-=4;
    }
    // 橫式手機太矮放不下：把單元加高，讓兩端完整露出
    if(innerHeight<500){
      let a=0,sc=1;const R=w*3,D=w*3.4;
      while(a<1.3){a+=.01;sc=D/(D-R*(1-Math.cos(a)));if(R*Math.sin(a)*sc>=innerWidth/2)break}
      pivot=head+14+w*.72;
      sec.style.height=Math.max(H,Math.ceil(pivot+innerWidth/2*Math.tan(t)+w*.72*sc/Math.cos(t)+12))+'px';
    }
    box.style.setProperty('--w',w+'px');
    box.style.top=pivot-box.offsetHeight/2+'px';
  };
  fit();rows.forEach(draw);
  site.onResize(()=>{fit();rows.forEach(draw)});
}
