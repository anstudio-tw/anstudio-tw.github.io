/* 天空：星雲緩移、遠景星球、閃爍星點、星座、流星 */
(()=>{
  const {$,calm,coarse}=site,body=document.body,root=document.documentElement;
  const progress=()=>site.view()/Math.max(1,root.scrollHeight-innerHeight);
  const set=(k,v)=>body.style.setProperty(k,v);

  // 星雲隨捲動緩緩漂移（觸控裝置只在捲動時更新）
  const place=(p,d)=>{
    set('--fy',((.5-p)*innerHeight*.16).toFixed(d)+'px');
    set('--fx',((p-.5)*innerWidth*.07).toFixed(d)+'px');
    set('--bs',(1+p*.09).toFixed(4));
    set('--br',((p-.5)*4).toFixed(d+1)+'deg');
  };
  if(!calm&&!coarse){
    let c=0,v=0;
    const drift=()=>{v=(v+(progress()-c)*.004)*.92;c+=v;place(c,2)};
    drift();site.onFrame(drift);
  }else if(!calm){
    const drift=()=>place(progress(),1);
    site.onScroll(drift);site.onResize(drift);drift();
  }
  // 封面星雲最亮，往下稍微收暗
  const neb=()=>set('--neb',(1-.44*Math.min(1,scrollY/innerHeight)).toFixed(3));
  site.onScroll(neb);site.onResize(neb);neb();

  // 遠景星球：x 水平位置(vw)、y 起始高度(畫面比例)、d 捲動速度(越小越遠)
  {
    const far=document.createElement('div');far.className='far';far.setAttribute('aria-hidden','true');
    const list=[
      {x:92,y:.82,d:.025,s:'38vmax',b:'11px',o:.55,a:'#9db4ff',c:'#3b3f8f'},
      {x:11,y:.3,d:.085,s:'8vmax',b:'3px',o:.7,a:'#ffd9a8',c:'#b4603f'},
      {x:7,y:1.15,d:.06,s:'13vmax',b:'5px',o:.55,a:'#bffaf0',c:'#247a80',rg:1},
      {x:83,y:1.25,d:.1,s:'7vmax',b:'3px',o:.65,a:'#ffc4e6',c:'#8a3a7c'},
      {x:30,y:1.75,d:.07,s:'4vmax',b:'2px',o:.6,a:'#e6ecff',c:'#5a648f'}
    ];
    const el=list.map(q=>{
      const i=document.createElement('i');if(q.rg)i.className='rg';
      for(const k of ['s','b','o','a','c','x','d'])i.style.setProperty('--'+k,q[k]);
      far.append(i);return i;
    });
    body.append(far);
    const still=calm||coarse;
    let sy=site.view(),mx=0,my=0,tx=0,ty=0,last=0;
    site.onPointer(e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5});
    const draw=t=>{
      const k=still?1:1-Math.exp(-Math.min(64,t-last)/420);last=t;
      sy+=(site.view()-sy)*k;mx+=(tx-mx)*k;my+=(ty-my)*k;
      el.forEach((e,n)=>{
        const q=list[n],w=still?0:t/1000;
        const x=-mx*q.d*380+Math.sin(w*.09+n*2)*10;
        const y=q.y*innerHeight-sy*q.d-my*q.d*260+Math.cos(w*.07+n)*12-e.offsetWidth/2;
        e.style.transform=`translate3d(${x}px,${y}px,0)`;
      });
    };
    if(still){requestAnimationFrame(draw);site.onScroll(()=>requestAnimationFrame(draw))}else site.onFrame(draw);
  }

  // 少量星星微微閃爍
  {
    let seed=11;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
    const make=n=>{
      const d=document.createElement('div');d.className='tw';d.setAttribute('aria-hidden','true');
      for(let k=0;k<n;k++){
        const i=document.createElement('i');if(k%6===0)i.className='g';
        // 分格散佈，避免擠在一起
        i.style.cssText=`left:${((k*.618)%1*96+2).toFixed(1)}%;top:${((k+r())/n*94+2).toFixed(1)}%;--s:${(1.4+r()*1.4).toFixed(1)}px;--d:${(4+r()*5).toFixed(1)}s;--w:${(-r()*9).toFixed(1)}s`;
        d.append(i);
      }
      return d;
    };
    body.prepend(make(32));
    const stage=$('.stage');stage.insertBefore(make(21),stage.firstElementChild);
  }

  // 星座連線：[點座標(0~100), 連線順序]
  {
    const S={
      dipper:[[[2,30],[20,26],[36,34],[52,44],[56,66],[84,72],[90,46]],[[0,1,2,3,4,5,6,3]]],
      cass:[[[4,28],[26,62],[48,42],[70,70],[94,30]],[[0,1,2,3,4]]],
      orion:[[[24,8],[72,14],[42,46],[52,50],[62,54],[30,92],[80,86]],[[0,2,3,4,1,0],[2,5],[4,6]]],
      cygnus:[[[50,4],[50,34],[50,62],[50,96],[12,46],[88,24]],[[0,1,2,3],[4,1,5]]],
      lyra:[[[50,6],[40,32],[62,36],[34,78],[58,82]],[[0,1,2,0],[1,3,4,2]]],
      leo:[[[14,66],[34,44],[30,22],[46,10],[58,24],[48,44],[86,52],[70,72]],[[3,4,5,1,2,3],[1,0,7,6,5]]]
    };
    // [星座, 出現位置(捲動比例), 水平%, 遠近 0遠~1近]
    const L=[['dipper',.13,6,.9],['lyra',.17,80,.15],['cass',.25,70,.55],['orion',.33,3,.3],['cygnus',.40,83,.95],['leo',.48,16,.1],
      ['lyra',.55,4,.7],['dipper',.62,72,.25],['orion',.70,84,.75],['cass',.77,10,.1],['leo',.84,66,.5],['cygnus',.93,8,.35]];
    const NS='http://www.w3.org/2000/svg',box=document.createElement('div');
    box.className='zod';box.setAttribute('aria-hidden','true');
    const items=L.map(([name,at,x,d])=>{
      const [pts,lines]=S[name],v=document.createElementNS(NS,'svg');
      v.setAttribute('viewBox','0 0 100 100');v.style.opacity=(.16+d*.4).toFixed(2);
      if(d<.3)v.style.filter='blur(.8px)';
      lines.forEach(l=>{const q=document.createElementNS(NS,'polyline');q.setAttribute('points',l.map(i=>pts[i].join(',')).join(' '));q.setAttribute('pathLength','1');q.setAttribute('vector-effect','non-scaling-stroke');v.append(q)});
      pts.forEach(([cx,cy],i)=>{const c=document.createElementNS(NS,'circle');c.setAttribute('cx',cx);c.setAttribute('cy',cy);c.dataset.r=(i%3?1:1.6)*(1.1+d*1.6);c.style.animationDelay=(-i*.9)+'s';v.append(c)});
      box.append(v);return{v,at,x,d};
    });
    body.prepend(box);
    let busy=false;
    const move=()=>{
      busy=false;
      const h=innerHeight,max=root.scrollHeight-h,pan=site.pan(),wide=innerWidth;
      items.forEach(o=>{
        const y=h*.5-o.w/2+(o.at*max-site.view())*(.18+o.d*.6),span=wide+o.w;
        let x=Math.min(o.x/100*wide,wide-o.w-24)-pan*(.05+o.d*.16);
        x=((x+o.w)%span+span)%span-o.w;
        o.v.style.transform=`translate(${x}px,${y}px)`;
        o.v.classList.toggle('on',y+o.w>h*.12&&y<h*.82);
      });
    };
    const lay=()=>{
      const m=Math.min(innerWidth,innerHeight);
      items.forEach(o=>{
        const w=m*(.09+o.d*.2);o.w=w;o.v.setAttribute('width',w);o.v.setAttribute('height',w);
        o.v.querySelectorAll('circle').forEach(c=>c.setAttribute('r',c.dataset.r*100/w));
      });
      move();
    };
    site.onScroll(()=>{if(!busy){busy=true;requestAnimationFrame(move)}});
    site.onResize(lay);addEventListener('load',lay);lay();
  }

  // 偶爾劃過的長流星
  if(!calm){
    const m=document.createElement('i');m.className='meteor';m.setAttribute('aria-hidden','true');body.append(m);
    const rnd=(a,b)=>a+Math.random()*(b-a);
    const shoot=()=>{
      if(!document.hidden&&!$('dialog[open]')){
        const w=innerWidth,h=innerHeight,len=Math.max(180,w*rnd(.22,.36));
        const left=Math.random()<.5,ang=left?rnd(148,162):rnd(18,32),r=ang*Math.PI/180;
        const dist=Math.max(w*.75,520);
        // 頭端起點：上半部，朝另一側斜向劃下
        const x=(left?rnd(.62,1.05):rnd(-.05,.38))*w-len,y=rnd(.02,.42)*h;
        m.style.width=len+'px';
        const at=(d,sc)=>`translate(${x+Math.cos(r)*d}px,${y+Math.sin(r)*d}px) rotate(${ang}deg) scaleX(${sc})`;
        m.animate([{opacity:0,transform:at(0,.05)},{opacity:.85,transform:at(dist*.35,1),offset:.4},{opacity:.6,transform:at(dist*.75,.9),offset:.75},{opacity:0,transform:at(dist,.25)}],{duration:rnd(1500,2100),easing:'cubic-bezier(.45,0,.3,1)'});
      }
      setTimeout(shoot,rnd(7000,14000));
    };
    setTimeout(shoot,3500);
  }
})();
