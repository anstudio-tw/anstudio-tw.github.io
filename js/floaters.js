/* 區塊之間漂浮的幾何物件；封面圖層隨滑鼠與捲動位移 */
(()=>{
  const {$,$$,calm,coarse}=site;
  if(calm)return;
  const secs=$$('section:not(#about),footer');
  // [交界, 類型, 水平位置%, 大小px, 速度, 樣式代號, 層級, 清晰度, 高度位置]
  // sharp 清楚、soft 模糊、ghost 半透明；靠中間的尺寸小、放在內容後面
  const items=[
    [0,'shard',-9,340,.6,'t0',-1,'ghost',.3],[0,'tri',29,64,1.25,'o0',-1,'sharp',.16],[0,'tri',63,190,.75,'f1',-1,'soft',.78],[0,'ring',57,38,1.5,'',-1,'ghost',.12],
    [1,'shard',87,250,.55,'t2',-1,'soft',.26],[1,'tri',21,130,.9,'o1',-1,'ghost',.84],[1,'tri',61,44,1.4,'f0',-1,'sharp',.13],
    [2,'arc',83,300,1.2,'',-1,'ghost',.72],[2,'tri',34,220,.65,'f1',-1,'soft',.1],[2,'tri',69,60,1.5,'o0',-1,'sharp',.87],
    [3,'tri',7,170,.7,'o1',-1,'sharp',.3],[3,'ring',28,84,1.3,'',-1,'ghost',.87],[3,'tri',53,250,.6,'f0',-1,'soft',.8],
    [4,'shard',-7,290,1.1,'t3',-1,'soft',.2],[4,'tri',71,120,.8,'o0',-1,'ghost',.12],[4,'tri',41,40,1.5,'o1',-1,'sharp',.85],
    [5,'tri',24,58,1.3,'o1',-1,'sharp',.14],[5,'tri',62,210,.65,'f0',-1,'soft',.86],[5,'ring',74,40,1.5,'',-1,'ghost',.13],[5,'shard',-8,260,.7,'t1',-1,'ghost',.8],
    [6,'tri',31,170,.7,'f1',-1,'soft',.22],[6,'tri',66,54,1.4,'o0',-1,'sharp',.26],[6,'tri',80,130,.9,'o1',-1,'ghost',.72]
  ].filter((o,n)=>!coarse||n%2===0).map(([s,type,x,size,speed,color,z,look,rest])=>{
    const el=document.createElement('div');
    el.className='fx '+type+' look-'+look;
    el.setAttribute('aria-hidden','true');
    const px=x>50&&type==='shard'?size*.6:size;
    el.style.cssText=`width:${px}px;height:${px}px;z-index:${z}`;
    const paint=svg=>el.style.background=`url("data:image/svg+xml,${encodeURIComponent(svg)}") center/contain no-repeat`;
    if(type==='shard'){
      const t=(pts,o,c)=>`<polygon points="${pts}" fill="url(#${c})" opacity="${o}" stroke="#d9c4ff" stroke-opacity=".25" stroke-width=".4"/>`;
      const g=(id,c)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`;
      const up={t0:false,t1:true,t2:false,t3:true}[color];
      const body=x>50?'<polygon points="50,8 88,74 12,74" fill="#b78cff" fill-opacity=".06" stroke="#d9c4ff" stroke-opacity=".4" stroke-width=".5"/>':t('40,4 76,66 4,66',.5,'a')+t('62,32 90,80 34,80',.42,'b')+t('28,52 50,90 6,90',.35,'a');
      paint(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>${g('a','#b78cff')}${g('b','#6f8cff')}</defs><g transform="${up?'':'rotate(180 50 50)'}">${body}</g></svg>`);
    }
    if(type==='tri'){
      const fill=color[0]==='f',down=color[1]==='1';
      paint(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b78cff"/><stop offset="1" stop-color="#6f8cff" stop-opacity="0"/></linearGradient><polygon points="${down?'6,14 94,14 50,90':'50,10 94,86 6,86'}" fill="${fill?'url(#g)':'none'}" stroke="#d9c4ff" stroke-width="${fill?0:1.2}"/></svg>`);
    }
    if(type==='ring')el.style.setProperty('--c','#d9c4ff');
    document.body.append(el);
    return{el,s,type,x,size,speed,rest,y:null,v:0};
  });
  const float=now=>{
    const h=innerHeight,k=Math.min(1,innerWidth/1100);
    for(const o of items){
      // 橫飛期間上下停住（用扣掉橫飛距離後的捲動位置），本單元的物件改往左後方退
      const flat=o.s===4,pan=site.pan(),top=secs[o.s].getBoundingClientRect().top+pan-(o.s>4?site.panMax():0);
      const goal=top*o.speed+h*o.rest;
      if(o.y===null)o.y=goal;
      // 橫飛中很快貼到定位，不讓彈簧的餘震上下晃
      if(pan>0&&pan<site.panMax()){o.v=0;o.y+=(goal-o.y)*.18}
      else{o.v=(o.v+(goal-o.y)*.012)*.88;o.y+=o.v}
      const out=o.y<-h||o.y>h*2;
      if(out&&o.out)continue;
      o.out=out;
      const bob=Math.sin((now||0)/1600+o.x)*8;
      const span=innerWidth+o.size;let x=o.x/100*innerWidth-(flat?site.pan()*o.speed*.3:0);
      if(flat&&site.pan())x=((x+o.size)%span+span)%span-o.size;
      o.el.style.transform=`translate(${x}px,${o.y-o.size/2+bob}px) scale(${Math.max(.5,k)}) rotate(${o.type==='arc'?o.y*.08:Math.sin(o.y/500)*8}deg)`;
    }
  };
  float();site.onFrame(float);

  const hd=$('header');
  site.onPointer(e=>{
    if(e.pointerType==='touch')return;
    hd.style.setProperty('--mx',.5-e.clientX/innerWidth);
    hd.style.setProperty('--my',.5-e.clientY/innerHeight);
  });
  site.onScroll(()=>hd.style.setProperty('--sy',Math.min(1,scrollY/innerHeight)));
})();
