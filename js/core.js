/* 共用工具：全站只有一組滾動、縮放監聽與一個逐幀迴圈 */
window.site=(()=>{
  const scroll=[],resize=[],frames=new Set();
  const run=(list,v)=>list.forEach(f=>{try{f(v)}catch(e){console.error(e)}});
  addEventListener('scroll',()=>run(scroll),{passive:true});
  // 手機網址列伸縮只改變高度，不需要整頁重算；轉向或語言切換才算
  let wide=innerWidth;const touch=matchMedia('(pointer:coarse)').matches;
  addEventListener('resize',e=>{if(touch&&e.isTrusted&&innerWidth===wide)return;wide=innerWidth;run(resize)});
  const point=[];
  addEventListener('pointermove',e=>run(point,e),{passive:true});
  let looping=false;
  const loop=now=>{requestAnimationFrame(loop);run(frames,now)};
  return{
    pan:()=>0, // 橫向飛行吃掉的捲動距離（flight.js 提供）
    panMax:()=>0,
    view:function(){return scrollY-this.pan()},
    $:(q,c=document)=>c.querySelector(q),
    $$:(q,c=document)=>[...c.querySelectorAll(q)],
    clamp:x=>Math.max(0,Math.min(1,x)),
    calm:matchMedia('(prefers-reduced-motion:reduce)').matches,
    coarse:matchMedia('(pointer:coarse)').matches,
    onScroll:f=>scroll.push(f),
    onResize:f=>resize.push(f),
    onPointer:f=>point.push(f),
    // 不影響第一個畫面的素材：首屏載完的空檔先抓，或快滑到時立刻抓（只執行一次）
    later:(el,f)=>{
      let done=false;const go=()=>{if(done)return;done=true;io.disconnect();f()};
      const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))go()},{rootMargin:'200% 0px'});io.observe(el);
      const idle=()=>setTimeout(()=>window.requestIdleCallback?requestIdleCallback(go,{timeout:1500}):go(),600);
      document.readyState==='complete'?idle():addEventListener('load',idle);
    },
    onFrame:f=>{frames.add(f);if(!looping){looping=true;requestAnimationFrame(loop)}}
  };
})();
