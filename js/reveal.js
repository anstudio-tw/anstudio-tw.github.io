/* 進場：進入畫面時加上 .seen；卡片由中線往兩側展開 */
(()=>{
  const {$,$$}=site;
  const io=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.intersectionRatio>=.2)e.target.classList.add('seen');
    else if(!e.isIntersecting&&e.target.tagName!=='HEADER')e.target.classList.remove('seen');
  }),{threshold:[0,.2]});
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
  // 詩句一行一行出現
  $$('.verse span').forEach((sp,n)=>sp.style.setProperty('--t',(.3+n*.6).toFixed(1)+'s'));
})();
