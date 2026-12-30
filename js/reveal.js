/* 進場：進入畫面時加上 .seen；卡片由中線往兩側展開 */
(()=>{
  const {$,$$}=site;
  const io=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.intersectionRatio>=.2||e.intersectionRect.height>=innerHeight*.5)e.target.classList.add('seen');
    else if(!e.isIntersecting&&e.target.tagName!=='HEADER')e.target.classList.remove('seen');
  }),{threshold:[0,.05,.1,.15,.2]});
  $$('header,section,footer').forEach(x=>io.observe(x));
  // 畫面外的循環動畫先暫停，回來時從原處接著走
  const rest=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('off',!e.isIntersecting)),{rootMargin:'10% 0px'});
  $$('header,section,footer').forEach(x=>rest.observe(x));
  // 依每個物件離畫面中線的距離，決定起點與先後
  const aim=()=>{
    const cx=document.documentElement.clientWidth/2;
    $$('.concept>div,#works .work,#brand .work,#web .work,#illust .work').forEach(e=>{
      let x=e.offsetWidth/2;for(let n=e;n;n=n.offsetParent)x+=n.offsetLeft;
      e.style.setProperty('--dx',(cx-x)*.75+'px');
      e.style.setProperty('--d',(Math.abs(cx-x)/cx*.45).toFixed(2)+'s');
    });
  };
  site.onResize(aim);addEventListener('load',aim);aim();
  const m=$('#motion');let was=false;
  new MutationObserver(()=>{
    const now=m.classList.contains('seen');
    if(now&&!was)site.spreadCarousel();
    was=now;
  }).observe(m,{attributes:true,attributeFilter:['class']});
  // 詩句跟著捲動一行一行出現，往回捲就收回
  if(!site.calm){
    const sec=$('#concept'),lines=$$('.verse span'),was=[];
    let busy=false;
    const pin=$('.pin',sec);
    const draw=()=>{
      busy=false;const h=pin.offsetHeight;
      // 從段落進場約一半開始，到停住結束前留一小段完整閱讀的距離
      const p=site.clamp((scrollY-sec.offsetTop+h*.45)/(h*1.6)),n=lines.length,w=1.7;
      lines.forEach((sp,i)=>{
        const x=site.clamp((p*(n-1+w)-i)/w),o=(x*x*(3-2*x)).toFixed(3);
        if(o!==was[i])sp.style.setProperty('--o',was[i]=o);
      });
    };
    const ask=()=>{if(!busy){busy=true;requestAnimationFrame(draw)}};
    site.onScroll(ask);site.onResize(ask);addEventListener('load',ask);draw();
  }
})();
/* 封面的滾輪與方向鍵圖示：一開始往下滑就淡出，回到頂端再出現 */
(()=>{
  const k=site.$('.keys');
  const draw=()=>k.classList.toggle('gone',scrollY>8);
  site.onScroll(draw);addEventListener('load',draw);draw();
})();
