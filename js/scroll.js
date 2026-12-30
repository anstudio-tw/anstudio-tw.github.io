/* 滾輪、鍵盤、錨點的翻頁；封面到關於、時間軸兩段改為平順連續捲動 */
(()=>{
  if(site.calm)return;
  const {$,$$}=site,root=document.documentElement,pages=$$('header,section,footer'),story=$('#story'),about=$('#about'),web=$('#web');
  let flying=false,quiet=0,glide=null;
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
      flying=false;root.style.scrollSnapType='';root.style.scrollBehavior='';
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
    if(e.ctrlKey||$('dialog[open]')||Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;
    const now=performance.now(),tail=now<quiet;
    if(flying){e.preventDefault();quiet=now+180;return}
    const dy=e.deltaY*(e.deltaMode===1?32:1),from=glide===null?scrollY:glide;
    // 連續捲動的兩段：封面→概念→關於、時間軸
    const inFirst=from<=about.offsetTop+2,inWeb=web.classList.contains('flight')&&from>=web.offsetTop-2&&from<=web.offsetTop+web.offsetHeight-innerHeight+2;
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
    const to=next(Math.sign(e.deltaY));
    if(to===null)return;
    e.preventDefault();quiet=now+180;fly(to);
  },{passive:false});
  addEventListener('keydown',e=>{
    const dir={ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1}[e.key];
    if(!dir||e.target.closest('#rmw')||$('dialog[open]'))return;
    if(flying)return e.preventDefault();
    const to=next(dir);
    if(to!==null){e.preventDefault();fly(to)}
  });
  addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]:not(.work)');
    const t=a&&a.hash.length>1&&$(a.hash);
    if(t){e.preventDefault();if(!flying)fly(t.offsetTop)}
  });
})();
