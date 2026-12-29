/* 軌跡線與星芒、時間軸、公司標誌、菱形碎裂 */
(()=>{
  const {$,$$,clamp,calm}=site;
  const NS='http://www.w3.org/2000/svg';
  const make=(tag,attr,to)=>{const e=document.createElementNS(NS,tag);for(const k in attr)e.setAttribute(k,attr[k]);if(to)to.append(e);return e};
  const header=$('header'),footer=$('footer'),concept=$('#concept'),about=$('#about'),story=$('#story');
  const en=$('.en',about),line=$('.line',about),li=$$('.tl li',story); // 增加經歷只要在 .tl 裡多放一個 li
  const topOf=e=>{let y=0;for(;e;e=e.offsetParent)y+=e.offsetTop;return y};

  // 節點位置：左右交替，數量不限
  const nodes=()=>{const A=innerWidth>700?52:0;return li.map((e,i)=>({y:15+topOf(e),x:i%2?A:-A}))};
  // 軌跡在高度 y 的水平偏移（簡歷段走 S 型）
  const xAt=(y,n=nodes())=>{
    if(!n.length)return 0;
    const pts=[{y:n[0].y-200,x:0},...n,{y:n[n.length-1].y+200,x:0}];
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i];
      if(y>=a.y&&y<=b.y)return a.x+(b.x-a.x)*(1-Math.cos(Math.PI*(y-a.y)/(b.y-a.y)))/2;
    }
    return 0;
  };
  // 星芒在畫面上的高度：時間軸區偏下，概念屏停在正中央，關於屏停在英文名與職稱中間
  const toward=(v,sec,target)=>{
    const h=innerHeight,r=sec.getBoundingClientRect(),off=r.top>0?r.top:Math.max(0,h-r.bottom);
    return v+(target-v)*Math.max(0,1-off/h);
  };
  const dotY=()=>{
    const h=innerHeight,r=story.getBoundingClientRect(),mob=innerWidth<=700;
    let v=h*((mob?.88:.75)-(mob?.08:.13)*Math.min(clamp((h-r.top)/h),clamp(r.bottom/h)));
    v=toward(v,concept,h*.5);
    return toward(v,about,(topOf(en)+en.offsetHeight+topOf(line))/2-topOf(about));
  };

  // 直線與星芒
  const spine=document.createElement('div');
  spine.className='spine';spine.setAttribute('aria-hidden','true');
  document.body.append(spine);
  const svg=make('svg',{width:1,height:1,style:'overflow:visible;display:block'},spine);
  const grad=make('linearGradient',{id:'spfade',gradientUnits:'userSpaceOnUse',x1:0,x2:0},svg); // 靠近畫面上緣淡出
  grad.innerHTML='<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".35" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity=".85"/>';
  const path=make('path',{fill:'none',stroke:'url(#spfade)','stroke-width':1},svg);
  const grow=()=>{
    // 聯絡屏的終點：引言與信箱之間的空位，圓環也以這一點為中心
    const hi=$('.in>p',footer),mail=$('.in>a',footer),mid=(topOf(hi)+hi.offsetHeight+topOf(mail))/2-topOf(footer);
    // 讓中心點上下的文字等高：差多少就補在聯絡列上方
    const ways=$('.ways',footer),title=$('.in>h2',footer),cur=parseFloat(ways.dataset.extra)||0;
    const extra=Math.max(0,(mid+topOf(footer)-topOf(title))-(topOf(ways)+ways.offsetHeight-topOf(footer)-mid-cur));
    if(Math.abs(extra-cur)>1){ways.dataset.extra=extra;ways.style.marginTop=28+extra+'px';return grow()}
    footer.style.setProperty('--cy',mid.toFixed(1)+'px');
    const top=header.offsetHeight,end=footer.offsetTop+mid;
    spine.style.top=top+'px';
    const len=Math.max(0,Math.min(end,scrollY+dotY())-top),n=nodes();
    spine.style.height=len+'px';
    let d='M0 0';
    if(n.length){
      const a=n[0].y-top-200,b=n[n.length-1].y-top+200;
      for(let y=a;y<Math.min(b,len);y+=6)d+=` L${xAt(y+top,n).toFixed(1)} ${y.toFixed(1)}`;
    }
    const tip=xAt(top+len,n);
    path.setAttribute('d',d+` L${tip.toFixed(1)} ${len}`);
    grad.setAttribute('y1',scrollY-top);grad.setAttribute('y2',scrollY-top+innerHeight*.4);
    spine.style.setProperty('--sx',tip+'px');
    const r=concept.getBoundingClientRect(),h=innerHeight;
    spine.classList.toggle('hero',r.top<h*.4&&r.bottom>h*.6);
  };

  // 星芒尾跡：微弱光點不斷向上噴發，捲動時亮一點
  if(!calm){
    const box=document.createElement('b');box.className='sparks';
    for(let k=0;k<16;k++){
      const q=n=>(k*n)%1,d=1.8+q(.618)*1.9,i=document.createElement('i');
      i.style.cssText=`--x:${((q(.754)-.5)*44).toFixed(1)}px;--h:${(55+q(.381)*105).toFixed(0)}px;--s:${(2+q(.273)*2).toFixed(1)}px;--d:${d.toFixed(2)}s;--w:${(-d*q(.143*3)).toFixed(2)}s`;
      box.append(i);
    }
    spine.append(box);
    let t=0;site.onScroll(()=>{box.classList.add('go');clearTimeout(t);t=setTimeout(()=>box.classList.remove('go'),220)});
  }

  // 公司標誌：飄在經歷的另一側
  for(const i in site.logos){
    const o=site.logos[i],c=document.createElement('div'),f=document.createElement('div');
    c.className='co';c.setAttribute('aria-hidden','true');c.style.setProperty('--d',(-i*1.37)+'s');
    f.style.setProperty('--h',o.h+'px');
    for(let k=0;k<5;k++){const im=new Image();im.src=o.src;im.alt='';im.style.transform=`translateZ(${(k-2)*4}px)`;if(k===0||k===4)im.className='face';f.append(im)}
    c.append(f);li[i].append(c);
  }

  // 經歷文字：沿著樓梯轉進、轉出
  const show=()=>{
    // 時間軸還沒靠近畫面時不計算，讓前面的段落滑得順
    const s=story.getBoundingClientRect();if(s.top>innerHeight*1.3||s.bottom<-innerHeight*.3)return;
    const v=dotY(),mob=innerWidth<=700,n=nodes();
    li.forEach(e=>{
      const y=15+topOf(e),yv=y-scrollY,p=clamp((v-yv)/(innerHeight*.14)),k=1-(1-p)*(1-p);
      const q=clamp((innerHeight*(mob?.14:.26)-yv)/(innerHeight*(mob?.12:.24)));
      e.style.opacity=clamp(p*1.6)*(1-q);
      const x=xAt(y,n)+'px';
      e.style.transform=calm?`translateX(${x})`:`translateX(${x}) perspective(1400px) translateY(${(1-k)*70}px) rotateY(${(k-1)*105+q*q*85}deg)`;
    });
  };

  const update=()=>{grow();show()};
  site.onScroll(update);site.onResize(update);addEventListener('load',update);update();

  // 菱形：比星芒早一點浮現，星芒穿過時擊碎，碎片留在原處漂浮
  addEventListener('load',()=>{
    if(calm)return;
    const R=12,P=[1,-2],rim=[[0,-R],[R*.55,-R*.45],[R,0],[R*.45,R*.55],[0,R],[-R*.55,R*.45],[-R,0],[-R*.45,-R*.55]];
    const skin={fill:'#070916',stroke:'#fff','stroke-width':1,'stroke-linejoin':'round'};
    const rnd=(i,j)=>{const v=Math.sin(i*91.7+j*47.3)*43758.5;return v-Math.floor(v)};
    story.classList.add('gems');
    const gems=nodes().map((_,n)=>{
      const g=make('g',{},svg);g.style.filter='drop-shadow(0 0 5px #b78cff)';
      const whole=make('polygon',{...skin,points:`0,${-R} ${R},0 0,${R} ${-R},0`},g);
      const ring=make('circle',{r:1,fill:'none',stroke:'#cfe9ff','stroke-width':1,opacity:0},g);
      const bits=rim.map((a,i)=>{
        const b=rim[(i+1)%rim.length],cx=(a[0]+b[0]+P[0])/3,cy=(a[1]+b[1]+P[1])/3;
        const el=make('polygon',{...skin,points:[a,b,P].map(q=>((q[0]-cx)*1.1).toFixed(1)+','+((q[1]-cy)*1.1).toFixed(1)).join(' ')},g);
        const dir=Math.atan2(cy-P[1],cx-P[0])+(rnd(n,i)-.5)*.6,far=13+rnd(i,n)*23;
        return{el,cx,cy,dx:Math.cos(dir)*far,dy:Math.sin(dir)*far,rot:(rnd(i+2,n)-.5)*280,ph:rnd(n+3,i)*6.28,s:.6+rnd(i+5,n)*.4};
      });
      return{g,whole,ring,bits,see:0,p:0};
    });
    let last=0;
    site.onFrame(now=>{
      const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
      const r=story.getBoundingClientRect(),h=innerHeight;
      if(r.bottom<-h||r.top>h*2)return;
      const at=nodes(),top=header.offsetHeight,lead=dotY(),t=now/1000;
      gems.forEach((m,i)=>{
        const d=at[i],yv=d.y-scrollY,gap=yv-lead,fade=clamp((yv-h*.14)/(h*.12));
        m.see+=((gap<h*.17?1:0)-m.see)*Math.min(1,dt*7);
        if(gap<=0)m.p=Math.min(1,m.p+dt/1.1);else if(gap>16)m.p=Math.max(0,m.p-dt/.5);
        const o=m.see*fade;
        if(o<.01){m.g.style.display='none';return}
        m.g.style.display='';m.g.style.opacity=o.toFixed(3);
        m.g.setAttribute('transform',`translate(${d.x} ${(d.y-top).toFixed(1)})`);
        const broke=m.p>0,e=1-Math.pow(1-m.p,4);
        m.whole.style.display=broke?'none':'';
        m.whole.setAttribute('transform',`scale(${(.5+.5*m.see).toFixed(3)})`);
        m.ring.setAttribute('r',(4+e*34).toFixed(1));
        m.ring.setAttribute('opacity',broke?(Math.max(0,1-m.p*2.4)*.9).toFixed(2):0);
        m.bits.forEach(k=>{
          k.el.style.display=broke?'':'none';if(!broke)return;
          const x=k.cx+e*(k.dx+Math.sin(t*.6+k.ph)*5),y=k.cy+e*(k.dy+Math.cos(t*.75+k.ph)*6);
          k.el.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(e*(k.rot+Math.sin(t*.4+k.ph)*35)).toFixed(1)}) scale(${(1-e*(1-k.s)).toFixed(3)})`);
        });
      });
    });
  });
})();
