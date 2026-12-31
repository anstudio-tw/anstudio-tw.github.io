/* 每個單元像它的名字：行星、星環、黑洞與衛星、流星、星雲；背景色溫跟著航程走 */
(()=>{
  const {$,calm}=site;
  const div=(cls,css)=>{const d=document.createElement('div');d.className=cls;if(css)d.style.cssText=css;return d};
  const svg=(cls,inner)=>`<svg class="${cls}" viewBox="-500 -250 1000 500">${inner}</svg>`;
  let seed=29;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;

  // 星環：一組斜切的細環與環上的微粒
  const rings=()=>{
    let s='<defs><linearGradient id="rg" gradientUnits="userSpaceOnUse" x1="-480" x2="480"><stop stop-color="#c8a8ff" stop-opacity="0"/><stop offset=".22" stop-color="#d9c4ff"/><stop offset=".5" stop-color="#c8a8ff" stop-opacity=".25"/><stop offset=".8" stop-color="#8fdcff"/><stop offset="1" stop-color="#8fdcff" stop-opacity="0"/></linearGradient></defs><g transform="rotate(-17)">';
    [[470,118,1,.42],[446,108,1,.2],[420,99,7,.05],[388,88,1,.3]].forEach(([x,y,w,o])=>s+=`<ellipse rx="${x}" ry="${y}" stroke="url(#rg)" stroke-width="${w}" opacity="${o}"/>`);
    for(let k=0;k<90;k++){const a=r()*6.283,q=.83+r()*.2;s+=`<circle cx="${(Math.cos(a)*470*q).toFixed(1)}" cy="${(Math.sin(a)*118*q).toFixed(1)}" r="${(.5+r()*1.3).toFixed(1)}" fill="#e6dcff" opacity="${(.15+r()*.45).toFixed(2)}"/>`}
    return svg('rings',s+'</g>');
  };
  // 黑洞的大小與位置（flight.js 用同一組數字安排星芒繞行）
  site.holeBase=(w,h)=>({R:Math.round(site.clamp((Math.min(w,h)-380)/520)*40+44),x:w*(w<h?.2:.14),y:h*(w<h?.28:.33)});
  // 黑洞：三層絲狀吸積盤（內快外慢）、重力彎到上方的光弧、光子環；吞下作品時亮一下
  // 固定在畫面上：網頁設計時在近景，往 Rich Media 緩緩退到左上遠景，離開 Rich Media 才跟著捲動離場
  const hole=()=>{
    const c=document.createElement('canvas');c.className='hole';c.setAttribute('aria-hidden','true');document.body.append(c);
    const web=$('#web'),rm=$('#motion');
    const g=c.getContext('2d'),TAU=Math.PI*2,K=.19,TILT=.16,OUT=5.4,LENS=2.25;
    const HUE=[[1.45,[255,255,255]],[1.9,[214,234,255]],[2.7,[132,178,255]],[3.8,[138,112,255]],[OUT,[190,100,230]]];
    const col=(q,al)=>{let i=0;while(i<HUE.length-2&&q>HUE[i+1][0])i++;const[x,m]=HUE[i],[y,n]=HUE[i+1],k=site.clamp((q-x)/(y-x));
      return`rgba(${m.map((v,j)=>Math.round(v+(n[j]-v)*k)).join()},${al})`};
    // 絲流：半徑、起點、長度、亮度、粗細；分內中外三層
    const bands=[[1.45,2.3,150,.5],[2.3,3.5,130,.28],[3.5,OUT,100,.16]].map(([x,y,n,v])=>({v,x,y,
      f:Array.from({length:n},()=>({q:x-.12+r()*(y-x+.24),a:r()*TAU,l:.5+r()*r()*2.6,o:.12+r()*r()*.75,w:.5+r()*r()*2.4}))}));
    // 盤面貼圖只畫一次，之後整張旋轉
    const bake=(band,R,map,max,d,soft)=>{
      const t=document.createElement('canvas'),S=R*max;t.width=t.height=Math.ceil(S*2*d);
      const x=t.getContext('2d');x.scale(d,d);x.translate(S,S);x.lineCap='round';x.globalCompositeOperation='lighter';
      const fade=q=>Math.min(1,(q-1.3)/.35)*Math.pow(1-site.clamp((q-1.45)/(OUT-1.3)),.8);
      for(let q=band.x;q<band.y;q+=.07){x.beginPath();x.arc(0,0,map(q)*R,0,TAU);x.lineWidth=(map(q+.09)-map(q))*R;x.strokeStyle=col(q,Math.max(0,fade(q))*soft);x.stroke()}
      for(const f of band.f){
        const al=f.o*Math.max(0,fade(f.q));if(al<.02)continue;
        x.lineWidth=f.w*R/52;
        for(let k=0;k<10;k++){x.beginPath();x.arc(0,0,map(f.q)*R,f.a+f.l*k/10,f.a+f.l*(k+1.15)/10);x.strokeStyle=col(f.q,al*Math.sin(Math.PI*(k+.5)/10));x.stroke()}
      }
      return{t,S,v:band.v};
    };
    const motes=Array.from({length:site.coarse?26:54},()=>({p:r(),a:r()*TAU,s:.03+r()*.05,w:.6+r()*1.2}));
    let w=0,h=0,R=50,cx=0,cy=0,last=0,busy=false,t=0,glow=0,cam=0,made='',disk=[],up=[],down=[];
    const fit=()=>{
      w=document.documentElement.clientWidth;h=innerHeight;const d=Math.min(devicePixelRatio||1,site.coarse?1.25:1.5);
      c.width=w*d;c.height=h*d;g.setTransform(d,0,0,d,0,0);
      ({R,x:cx,y:cy}=site.holeBase(w,h));
      if(made!==R+'/'+d){made=R+'/'+d;
        disk=bands.map(b=>bake(b,R,q=>q,OUT+.2,d,.1));
        up=bands.map(b=>bake(b,R,q=>1.1+(q-1.45)*.27,LENS,d,.085));
        down=bands.slice(0,2).map(b=>bake(b,R,q=>1.06+(q-1.45)*.11,LENS,d,.06));}
      paint();
    };
    const spin=(list,alpha,squash,x=g)=>list.forEach(({t:img,S,v})=>{const g=x;g.save();g.scale(1,squash);g.rotate(t*v%TAU);g.globalAlpha=alpha;g.drawImage(img,-S,-S,S*2,S*2);g.restore()});
    // 暫存層：先畫好再用漸層修邊，接縫才會柔和
    const layer=(W,H,fn)=>{
      const b=document.createElement('canvas'),x=b.getContext('2d');
      return()=>{
        const d=Math.min(devicePixelRatio||1,site.coarse?1.25:1.5),pw=Math.ceil(W*R*d),ph=Math.ceil(H*R*d);
        if(b.width!==pw||b.height!==ph){b.width=pw;b.height=ph}
        x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,pw,ph);
        x.setTransform(d,0,0,d,pw/2,ph/2);x.globalCompositeOperation='lighter';fn(x);
        g.drawImage(b,-W*R/2,-H*R/2,W*R,H*R);
      };
    };
    const ramp=(x,y0,y1,a0,a1)=>{const f=x.createLinearGradient(0,y0*R,0,y1*R);f.addColorStop(0,`rgba(0,0,0,${a0})`);f.addColorStop(1,`rgba(0,0,0,${a1})`);return f};
    // 整片盤面一次畫完，只挖掉被黑洞擋住的後半（邊緣漸層）
    const flat=layer(11.6,3.4,x=>{
      spin(disk,1,K,x);spin(disk,.4,K*.93,x);
      x.globalCompositeOperation='destination-out';x.fillStyle=ramp(x,-.3,.12,1,0);x.beginPath();x.arc(0,0,R*1.03,0,TAU);x.fill();
    });
    // 上方光弧與下方倒影：往兩側漸漸淡進盤面
    const arc=(list,times,y0,y1,a0,a1)=>layer(LENS*2,LENS*2,x=>{
      times.forEach(al=>spin(list(),al,1,x));
      x.globalCompositeOperation='destination-in';x.fillStyle=ramp(x,y0,y1,a0,a1);x.fillRect(-R*LENS,-R*LENS,R*LENS*2,R*LENS*2);
    });
    const crown=arc(()=>up,[.95,.3],-1.25,.12,1,0),under=arc(()=>down,[.55],0,1.1,0,1);
    const bloom=(x,y,rad,sq,stops)=>{g.save();g.translate(x,y);g.scale(1,sq);const f=g.createRadialGradient(0,0,0,0,0,rad);
      stops.forEach(([k,c])=>f.addColorStop(k,c));g.fillStyle=f;g.beginPath();g.arc(0,0,rad,0,TAU);g.fill();g.restore()};
    const orbit=front=>{
      const rx=R*6.6,ry=R*1.75,a=(t*.17+.9)%TAU;
      const f=g.createLinearGradient(-rx,0,rx,0);f.addColorStop(0,'rgba(143,180,255,0)');f.addColorStop(.3,'rgba(143,180,255,.7)');f.addColorStop(.75,'rgba(190,160,255,.5)');f.addColorStop(1,'rgba(143,180,255,0)');
      g.strokeStyle=f;g.lineWidth=.8;g.globalAlpha=front?.45:.22;g.beginPath();g.ellipse(0,0,rx,ry,0,front?0:Math.PI,front?Math.PI:TAU);g.stroke();
      if((a<Math.PI)===front){
        const x=Math.cos(a)*rx,y=Math.sin(a)*ry;g.globalAlpha=1;
        bloom(x,y,11,1,[[0,'rgba(234,241,255,.95)'],[.2,'rgba(160,195,255,.4)'],[1,'rgba(143,180,255,0)']]);
        g.strokeStyle='#cfe0ff';g.globalAlpha=.6;g.beginPath();g.moveTo(x-12,y);g.lineTo(x+12,y);g.moveTo(x,y-7);g.lineTo(x,y+7);g.stroke();
      }
      g.globalAlpha=1;
    };
    // 三種位置：進場淡入、退到遠景（far 0→1）、離開 Rich Media 時往上帶走
    let far=0,rush=0,at0=scrollY;
    const smooth=x=>x*x*(3-2*x);
    const pose=()=>{
      const e=smooth(far),up=Math.min(0,rm.getBoundingClientRect().bottom-h);
      return{x:(cx+(.5-cam)*.07*w)*(1-e)+w*.085*e,y:cy*(1-e)+h*.2*e+up,k:1-.66*e,
        a:(1-.25*e)*site.clamp(1-web.getBoundingClientRect().top/(h*.6))*site.clamp(1+up/(h*.7))};
    };
    const paint=()=>{
      g.clearRect(0,0,w,h);const at=pose();c.style.opacity=at.a.toFixed(3);
      g.save();g.translate(at.x,at.y);g.scale(at.k,at.k);g.rotate(TILT);g.globalCompositeOperation='lighter';
      const lit=1+glow*.7,breathe=1+Math.sin(t*.8)*.06;
      bloom(0,0,R*5.6,.62,[[0,`rgba(110,140,255,${.22*lit})`],[.3,`rgba(105,85,230,${.1*lit})`],[1,'rgba(90,50,200,0)']]);
      orbit(false);
      g.globalCompositeOperation='source-over';
      bloom(0,0,R*1.16,1,[[0,'#000003'],[.86,'#000003'],[1,'rgba(0,0,3,0)']]);
      g.globalCompositeOperation='lighter';
      bloom(0,0,R*1.9,1,[[0,'rgba(0,0,0,0)'],[.52,'rgba(0,0,0,0)'],[.57,`rgba(170,200,255,${.34*lit*breathe})`],[1,'rgba(100,90,255,0)']]);
      crown();under();
      // 光子環：上緣最亮
      const ring=g.createLinearGradient(0,-R,0,R);ring.addColorStop(0,'#fff');ring.addColorStop(.5,'rgba(190,215,255,.75)');ring.addColorStop(1,'rgba(150,130,255,.35)');
      g.strokeStyle=ring;g.shadowColor='#8fb0ff';g.shadowBlur=16+glow*22;g.lineWidth=1.3+glow;g.beginPath();g.arc(0,0,R*1.045,0,TAU);g.stroke();g.shadowBlur=0;
      // 盤面蓋過黑洞前方，左側朝鏡頭轉來所以更亮
      flat();
      bloom(-R*2.1,0,R*2.4,.2,[[0,`rgba(225,240,255,${.5*lit*breathe})`],[.45,'rgba(130,170,255,.16)'],[1,'rgba(120,100,255,0)']]);
      bloom(0,R*.36,R*7,.011,[[0,`rgba(235,244,255,${.6*lit})`],[.3,'rgba(150,185,255,.3)'],[1,'rgba(150,120,255,0)']]);
      // 被吸入的微塵
      g.fillStyle='#dfeaff';
      for(const m of motes){const k=(m.p+t*m.s)%1,q=(OUT+.6-k*(OUT-.7))*R,a=m.a+k*k*9,x=Math.cos(a)*q,y=Math.sin(a)*q*K;
        if(Math.sin(a)<0&&Math.hypot(x,y)<R*1.1)continue;
        g.globalAlpha=Math.sin(Math.PI*k)*.8;g.beginPath();g.arc(x,y,m.w,0,TAU);g.fill()}
      g.globalAlpha=1;orbit(true);g.restore();
    };
    // 網頁設計進畫面到 Rich Media 離開畫面之間才畫
    const shown=()=>web.getBoundingClientRect().top<h&&rm.getBoundingClientRect().bottom>0;
    const step=now=>{
      if(!shown()||document.hidden){busy=false;c.style.opacity=0;return}
      if(now-last>30){const dt=Math.min(.12,(now-last)/1000);last=now;
        // 捲得越快，盤面轉得越快；停下來慢慢恢復
        const speed=Math.min(3,Math.abs(scrollY-at0)/dt/500);at0=scrollY;
        rush+=(speed-rush)*Math.min(1,dt*(speed>rush?4:1.2));t+=dt*(1+rush);
        // 往下離開網頁設計的中途：剩下的作品被吸走（快），黑洞緩緩退遠（慢）；照時間播放
        const leave=web.getBoundingClientRect().bottom<h*.9?1:-1;
        site.gone=site.clamp((site.gone||0)+leave*dt/1.3);far=site.clamp(far+leave*dt/3.2);
        glow+=(Math.max(site.fed||0,site.near||0)-glow)*Math.min(1,dt*5);paint()}
      requestAnimationFrame(step);
    };
    const run=()=>{
      if(!shown()){c.style.opacity=0;return}
      if(calm)return paint();
      if(!busy){busy=true;last=performance.now();requestAnimationFrame(step)}
      else paint(); // 捲動時立刻跟上
    };
    // 給橫飛的作品知道黑洞現在在哪（k 是鏡頭走了多少）
    site.hole=k=>{cam=k;if(!w)return null;const at=pose();return{x:at.x,y:at.y+(site.lag||0),R}};
    site.onResize(()=>{fit();run()});site.onScroll(run);requestAnimationFrame(()=>{fit();run()});
    addEventListener('visibilitychange',()=>{if(!document.hidden)run()});
  };

  const make={
    works:o=>o.append(div('planet')),
    brand:o=>o.innerHTML=rings(),
    motion:o=>{for(let k=0;k<11;k++)o.append(div('shoot',`--x:${(8+(k*.618%1)*84).toFixed(1)}%;--y:${(6+(k+r())/11*78).toFixed(1)}%;--l:${(90+r()*190).toFixed(0)}px;--d:${(5+r()*5).toFixed(1)}s;--w:${(-r()*10).toFixed(1)}s`))},
    illust:o=>[['-12%','8%','62vw','rgba(255,90,180,.22)',23],['52%','36%','66vw','rgba(120,90,255,.24)',29],['18%','58%','52vw','rgba(60,200,220,.13)',34],['62%','2%','36vw','rgba(255,180,110,.13)',26]]
      .forEach(([x,y,w,c,d])=>o.append(div('mist',`--x:${x};--y:${y};--w:max(${w},320px);--c:${c};--d:${d}s`)))
  };
  const io=new IntersectionObserver(es=>es.forEach(e=>{
    const o=e.target.querySelector(':scope>.orb');o.classList.toggle('live',e.isIntersecting);
    o.querySelectorAll('svg').forEach(s=>e.isIntersecting?s.unpauseAnimations():s.pauseAnimations());
  }),{rootMargin:'10% 0px'});
  hole();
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
