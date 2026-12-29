/* 游標：星芒、流星尾跡、點擊波紋（僅滑鼠裝置） */
(()=>{
  if(site.calm||site.coarse)return;
  const c=document.createElement('canvas'),g=c.getContext('2d');
  c.setAttribute('aria-hidden','true');c.className='cur';
  document.body.append(c);
  document.documentElement.classList.add('has-cursor');
  const fit=()=>{const r=devicePixelRatio||1;c.width=innerWidth*r;c.height=innerHeight*r;g.setTransform(r,0,0,r,0,0)};
  fit();site.onResize(fit);
  let m=null,sm=null,trail=[],bursts=[],dirty=false;
  addEventListener('pointermove',e=>{m={x:e.clientX,y:e.clientY,t:performance.now()}});
  addEventListener('pointerdown',e=>{bursts.push({x:e.clientX,y:e.clientY,t:performance.now()});bursts=bursts.slice(-3)});
  document.documentElement.addEventListener('pointerleave',()=>m=null);
  // 星芒：四道漸細的光
  const star=(x,y,len,short,w,alpha,col)=>{
    g.save();g.translate(x,y);g.globalAlpha=alpha;g.fillStyle=col;g.shadowColor='#8fdcff';g.shadowBlur=8;
    g.beginPath();
    for(let j=0;j<4;j++){
      const t=j*Math.PI/2,l=j%2?len:short,u=t+Math.PI/4;
      g[j?'lineTo':'moveTo'](Math.cos(t)*l,Math.sin(t)*l);g.lineTo(Math.cos(u)*w,Math.sin(u)*w);
    }
    g.closePath();g.fill();g.restore();
  };
  // 缺口細環，呼應畫面上的圓形軌道
  const orbit=(x,y,r,turn,alpha,col,gap)=>{
    g.globalAlpha=alpha;g.strokeStyle=col;g.lineWidth=1;
    for(let j=0;j<2;j++){const t=turn+j*Math.PI;g.beginPath();g.arc(x,y,r,t+gap,t+Math.PI-gap);g.stroke()}
    g.globalAlpha=1;
  };
  site.onFrame(now=>{
    // 沒有游標、尾跡與波紋時不重畫
    if(!m&&!trail.length&&!bursts.length){if(dirty){g.clearRect(0,0,innerWidth,innerHeight);dirty=false}sm=null;return}
    dirty=true;
    g.clearRect(0,0,innerWidth,innerHeight);
    g.lineCap='round';
    if(m){
      sm=sm||{x:m.x,y:m.y};
      sm.x+=(m.x-sm.x)*.4;sm.y+=(m.y-sm.y)*.4;
      trail.push({x:sm.x,y:sm.y,t:now});
    }else sm=null;
    trail=trail.filter(p=>now-p.t<350);
    // 尾跡：越靠近頭端越亮、越粗
    for(let i=2;i<trail.length;i++){
      const a=trail[i-2],b=trail[i-1],d=trail[i],f=Math.max(0,1-(now-b.t)/350);
      g.globalAlpha=f*f*.85;g.lineWidth=.4+f*.9;g.strokeStyle=f>.75?'#fff':'#8fdcff';
      g.beginPath();g.moveTo((a.x+b.x)/2,(a.y+b.y)/2);
      g.quadraticCurveTo(b.x,b.y,(b.x+d.x)/2,(b.y+d.y)/2);g.stroke();
    }
    g.globalAlpha=1;
    if(m){
      const tw=.5+.5*Math.sin(now/420)*Math.sin(now/1130);
      star(m.x,m.y,9+tw*3,7+tw*2,1.5,1,'#fff');
      orbit(m.x,m.y,15,now/2600,.45,'#cfe8ff',.34);
    }
    bursts=bursts.filter(b=>now-b.t<1300);
    for(const b of bursts){
      // 顏色跟著點擊位置的區塊
      if(!b.col){const el=document.elementFromPoint(b.x,b.y),sec=el&&el.closest('section,footer,header');b.col=(sec&&getComputedStyle(sec).getPropertyValue('--ac').trim())||'#8fdcff';b.q={x:b.x,y:b.y,vx:0,vy:0}}
      const q=b.q;
      if(m){q.vx=(q.vx+(m.x-q.x)*.028)*.82;q.vy=(q.vy+(m.y-q.y)*.028)*.82;q.x+=q.vx;q.y+=q.vy}
      const x=Math.min(1,(now-b.t)/1300),e=x<.5?8*x*x*x*x:1-Math.pow(-2*x+2,4)/2,fade=Math.pow(1-x,1.6);
      const flash=Math.sin(Math.min(1,x/.55)*Math.PI);
      if(flash>0.01)star(q.x,q.y,10+flash*38,8+flash*24,1.4,flash*.9,'#fff');
      orbit(q.x,q.y,12+e*46,e*2.4,fade,b.col,.5-e*.3);
      orbit(q.x,q.y,8+e*27,-e*1.8,fade*.55,'#fff',.7);
      // 一顆沿軌道滑出的小光點
      const t=-Math.PI/2+e*3.4;
      g.globalAlpha=fade;g.fillStyle='#fff';g.beginPath();g.arc(q.x+Math.cos(t)*(12+e*46),q.y+Math.sin(t)*(12+e*46),1.8,0,7);g.fill();
    }
    g.globalAlpha=1;
  });
})();
