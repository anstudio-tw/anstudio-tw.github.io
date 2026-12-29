/* 共用工具：全站只有一組滾動、縮放監聽與一個逐幀迴圈 */
window.site=(()=>{
  const scroll=[],resize=[],frames=new Set();
  const run=(list,v)=>list.forEach(f=>{try{f(v)}catch(e){console.error(e)}});
  addEventListener('scroll',()=>run(scroll),{passive:true});
  addEventListener('resize',()=>run(resize));
  let looping=false;
  const loop=now=>{requestAnimationFrame(loop);run(frames,now)};
  return{
    $:(q,c=document)=>c.querySelector(q),
    $$:(q,c=document)=>[...c.querySelectorAll(q)],
    clamp:x=>Math.max(0,Math.min(1,x)),
    calm:matchMedia('(prefers-reduced-motion:reduce)').matches,
    coarse:matchMedia('(pointer:coarse)').matches,
    onScroll:f=>scroll.push(f),
    onResize:f=>resize.push(f),
    onFrame:f=>{frames.add(f);if(!looping){looping=true;requestAnimationFrame(loop)}}
  };
})();
