/* 滾輪、觸控板、鍵盤、錨點的翻頁；封面到關於、時間軸、網頁設計橫飛改為平順連續捲動 */
(()=>{
  if(site.calm)return;
  const {$,$$}=site,root=document.documentElement,pages=$$('header,section,footer'),story=$('#story'),about=$('#about'),web=$('#web');
  let flying=false,quiet=0,glide=null;
  // 觸控板判讀：累積幅度、這一下的最大值、減弱後的最小值、是否已在慣性中
  let sum=0,low=0,peak=0,then=0,way=0,fading=false;
  const flightZone=y=>web.classList.contains('flight')&&y>=web.offsetTop-2&&y<=web.offsetTop+web.offsetHeight-innerHeight+2;
  const ease=x=>x<.5?16*x**5:1-(-2*x+2)**5/2;
  const free=()=>{root.style.scrollSnapType='none';root.style.scrollBehavior='auto'};
  const fly=(to,ms)=>{
    to=Math.max(0,Math.min(to,root.scrollHeight-innerHeight));
    const from=scrollY,d=to-from;
    if(Math.abs(d)<2)return;
    glide=null;flying=true;free();
    const dur=ms||Math.min(1900,1200+Math.abs(d)*.15),t0=performance.now();
    (function step(now){
      const x=Math.min(1,Math.max(0,(now-t0)/dur));
      scrollTo(0,from+d*ease(x));
      if(x<1)return requestAnimationFrame(step);
      // 停在單元中途時先不吸附，避免被拉走
      flying=false;root.style.scrollSnapType=pages.some(p=>Math.abs(p.offsetTop-to)<3)?'':'none';root.style.scrollBehavior='';
    })(t0);
  };
  // 回傳目的地；區塊比畫面高、還沒看完時回傳 null，交給瀏覽器捲動
  const next=dir=>{
    const y=scrollY,h=innerHeight;
    let i=0;pages.forEach((p,n)=>{if(p.offsetTop<=y+2)i=n});
    const top=pages[i].offsetTop,end=top+pages[i].offsetHeight;
    if(dir>0)return end>y+h+4?null:pages[i+1]?pages[i+1].offsetTop:null;
    if(y>top+4)return pages[i].offsetHeight>h+4?null:top;
    const p=pages[i-1];
    return p?Math.max(p.offsetTop,p.offsetTop+p.offsetHeight-h):null;
  };
  addEventListener('wheel',e=>{
    if(e.ctrlKey||$('dialog[open]'))return;
    // 橫飛段左右滑也能前進後退
    const side=Math.abs(e.deltaX)>Math.abs(e.deltaY);
    if(side&&!flightZone(scrollY))return;
    const raw=side?e.deltaX:e.deltaY;
    if(!raw)return;
    const now=performance.now(),dy=raw*(e.deltaMode===1?32:1),size=Math.abs(dy);
    // 停頓或反向是新的一下；慣性減弱後又突然變大，也是新的一下
    const again=fading&&size>low*2.5+8;
    if(now-then>180||Math.sign(dy)!==way||again){sum=0;fading=false;peak=0;if(again)quiet=0}
    peak=Math.max(peak,size);
    if(!fading&&size<peak*.5){fading=true;low=size}
    else if(fading)low=Math.min(low,size);
    then=now;way=Math.sign(dy);
    const tail=now<quiet;
    if(flying){e.preventDefault();quiet=now+180;return}
    const from=glide===null?scrollY:glide;
    // 連續捲動的兩段：封面→概念→關於、時間軸
    const inFirst=from<=about.offsetTop+2,inWeb=flightZone(from);
    const a=inFirst?0:inWeb?web.offsetTop:story.offsetTop,z=inFirst?about.offsetTop:a+(inWeb?web:story).offsetHeight-innerHeight;
    if(tail){e.preventDefault();quiet=now+180;return}
    if(from>=a-2&&from<=z+2&&(dy>0?from<z-2:from>a+2)){
      e.preventDefault();
      const idle=glide===null;
      glide=Math.max(a,Math.min(z,from+dy*1.25));
      if(idle){
        free();
        let y=scrollY,last=performance.now();
        (function run(t){
          if(glide===null)return;
          y+=(glide-y)*(1-Math.exp(-Math.max(0,t-last)/110));last=t;
          if(Math.abs(glide-y)<.6)y=glide;
          scrollTo(0,y);
          if(y!==glide)return requestAnimationFrame(run);
          glide=null;root.style.scrollSnapType=y>a+2&&y<z-2?'none':'';root.style.scrollBehavior='';
        })(last);
      }
      return;
    }
    if(glide!==null){e.preventDefault();quiet=now+180;return}
    if(side)return e.preventDefault();
    const to=next(Math.sign(dy));
    if(to===null)return;
    e.preventDefault();
    // 滑鼠滾一格立刻翻頁；觸控板要滑超過一小段，輕碰不會飛走
    const w=Math.abs(e.wheelDeltaY||0),notch=e.deltaMode!==0||(w>=120&&w%120===0);
    sum+=dy;
    if(!notch&&Math.abs(sum)<40)return;
    sum=0;quiet=now+180;fly(to);
  },{passive:false});
  // 上下鍵、翻頁鍵、空白鍵；橫飛段左右鍵也可以
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||$('dialog[open]')||e.target.closest('#rmw,input,textarea,select'))return;
    if(e.key===' '&&e.target.closest('a,button'))return;
    let dir={ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1,' ':e.shiftKey?-1:1}[e.key];
    if(!dir&&flightZone(scrollY))dir={ArrowRight:1,ArrowLeft:-1}[e.key];
    if(!dir)return;
    e.preventDefault();
    if(flying)return;
    glide=null;
    const to=next(dir);
    if(to!==null)return fly(to);
    // 單元比畫面高：每按一下走大半個畫面，不超出這個單元
    const y=scrollY,h=innerHeight,p=pages.filter(p=>p.offsetTop<=y+2).pop()||pages[0],end=p.offsetTop+p.offsetHeight-h;
    fly(dir>0?Math.min(y+h*.6,end):Math.max(y-h*.6,p.offsetTop),750);
  });
  addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]:not(.work)');
    const t=a&&a.hash.length>1&&$(a.hash);
    if(t){e.preventDefault();if(!flying)fly(t.offsetTop)}
  });
})();
