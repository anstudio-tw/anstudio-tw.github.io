/* 首屏標題偶爾局部錯位：抽一兩個字，切一條橫帶左右錯開，一瞬間接回 */
if(!site.calm){
  const word=document.querySelector('header .word'),header=word.closest('header');
  const glyphs=[...word.querySelectorAll('.g')],haze=word.querySelector('.haze');
  const rnd=(a,b)=>a+Math.random()*(b-a),mask=(el,v)=>{el.style.maskImage=el.style.webkitMaskImage=v};
  let parts=[];
  const clear=()=>{parts.forEach(e=>e.remove());parts=[];[...glyphs,haze].forEach(e=>mask(e,''))};
  // 一格畫面：原字挖掉橫帶，複製的那一條移位補上
  const frame=()=>{
    clear();
    const a=rnd(42,52.5),b=a+rnd(1.2,3.6),cut=`linear-gradient(#000 ${a}%,transparent ${a}%,transparent ${b}%,#000 ${b}%`;
    const shift=(Math.random()<.5?-1:1)*rnd(.45,1.3);
    const first=Math.floor(Math.random()*glyphs.length),pick=glyphs.slice(first,first+(Math.random()<.35?2:1));
    for(const g of pick){
      const c=g.cloneNode();c.className='slice';
      mask(g,cut+')');
      mask(c,`linear-gradient(transparent ${a}%,#000 ${a}%,#000 ${b}%,transparent ${b}%)`);
      c.style.translate=shift+'% 0';
      word.append(c);parts.push(c);
    }
    mask(haze,cut+',#000 66%,transparent 76%)');
  };
  const burst=()=>{
    const r=header.getBoundingClientRect();
    if(header.classList.contains('seen')&&r.bottom>innerHeight*.3&&!document.hidden&&!document.querySelector('dialog[open]')){
      const n=2+Math.floor(Math.random()*3);
      for(let i=0;i<n;i++)setTimeout(frame,i*85);
      setTimeout(clear,n*85);
    }
    setTimeout(burst,rnd(3200,6500));
  };
  // 等進場動畫走完再開始
  new MutationObserver((m,o)=>{if(header.classList.contains('seen')){o.disconnect();setTimeout(burst,5500)}}).observe(header,{attributes:true,attributeFilter:['class']});
  if(header.classList.contains('seen'))setTimeout(burst,5500);
}
