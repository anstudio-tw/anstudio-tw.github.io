/* 作品內頁：左右捲動、長圖、切換案例、觸控滑動 */
(()=>{
  const {$,$$,calm}=site,dlg=$('dialog.pv'),gal=$('.gal',dlg);
  gal.addEventListener('load',e=>{
    const im=e.target;
    // 超長的網頁截圖保留原寬度，在自己的框內上下捲
    if((im.hasAttribute('data-long')||im.naturalHeight>im.naturalWidth*2.6)&&!im.closest('.long')){
      const box=document.createElement('div');box.className=im.classList.contains('on')?'long on':'long';
      im.classList.remove('on');
      box.style.setProperty('--nw',im.naturalWidth+'px');
      im.replaceWith(box);box.append(im);
    }
    // 方形圖占的面積大，縮一級
    if(Math.abs(im.naturalWidth/im.naturalHeight-1)<.12)im.classList.add('sq');
    // 直式手機畫面：小螢幕上直接撐滿可用空間
    if(im.naturalHeight>im.naturalWidth*1.7)im.classList.add('tall');
    // 橫幅長圖給較寬的顯示空間
    if(im.naturalWidth>im.naturalHeight*2)im.classList.add('pano');
  },true);
  gal.addEventListener('wheel',e=>{
    if(e.target.closest('.long')||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
    e.preventDefault();gal.scrollLeft+=e.deltaY*(e.deltaMode?40:1.6);
  },{passive:false});

  // 2 張以上：一張大圖＋下方縮圖，慢速輪播（四宮格作品維持一眼看完）
  const strip=document.createElement('div');strip.className='thumbs';gal.after(strip);
  let at=0,timer=0,auto=false;
  const show=k=>{
    const list=gal.children;at=(k+list.length)%list.length;
    [...list].forEach((e,i)=>e.classList.toggle('on',i===at));
    [...strip.children].forEach((b,i)=>b.setAttribute('aria-current',i===at));
    strip.children[at]?.scrollIntoView({block:'nearest',inline:'nearest'});
  };
  const stop=()=>{clearInterval(timer);timer=0};
  // 滑鼠停在圖或縮圖上、或正在捲長圖時先不換
  const tick=()=>{if(!gal.querySelector('.on:hover')&&!strip.matches(':hover')&&!gal.querySelector('.on')?.scrollTop&&!document.hidden)show(at+1)};
  const slides=()=>{
    stop();
    const urls=$$('img',gal),many=!dlg.classList.contains('quad')&&urls.length>=2;
    dlg.classList.toggle('slides',many);strip.replaceChildren();
    if(!many)return;
    urls.forEach((im,i)=>{
      const b=document.createElement('button'),t=new Image();
      b.type='button';b.setAttribute('aria-label',im.alt);t.src=im.getAttribute('src');t.alt='';b.append(t);
      b.onclick=()=>{stop();show(i)};
      strip.append(b);
    });
    show(0);
    if(!calm)timer=setInterval(tick,4500);
  };
  dlg.addEventListener('close',stop);
  // 兩側箭頭：換同一案例的上一張／下一張
  const arrows=document.createElement('div');arrows.className='ia';
  [-1,1].forEach(k=>{
    const b=document.createElement('button');
    b.type='button';b.setAttribute('aria-label',k<0?'上一張':'下一張');
    b.onclick=()=>{stop();show(at+k)};
    arrows.append(b);
  });
  strip.after(arrows);

  const bar=document.createElement('div'),prev=document.createElement('button'),next=document.createElement('button');
  bar.className='pn';prev.type=next.type='button';bar.append(prev,next);$('form',dlg).before(bar);
  let now=null;
  const near=k=>{const list=$$('.pj',now.parentNode);return list[(list.indexOf(now)+k+list.length)%list.length]};
  const label=()=>{
    bar.hidden=!now||near(1)===now;
    if(bar.hidden)return;
    prev.textContent=$('strong',near(-1)).textContent;
    next.textContent=$('strong',near(1)).textContent;
  };
  $$('.pj').forEach(b=>b.addEventListener('click',()=>{now=b;label();slides()}));
  const move=k=>{
    near(k).click();
    if(!calm)gal.animate([{opacity:0,translate:k*120+'px'},{opacity:1,translate:'0'}],{duration:700,easing:'cubic-bezier(.8,0,.15,1)'});
  };
  prev.onclick=()=>move(-1);next.onclick=()=>move(1);
  // 方向鍵：先看完本案的圖，到底了再換下一個案例
  dlg.addEventListener('keydown',e=>{
    const k={ArrowLeft:-1,ArrowRight:1}[e.key];
    if(!k)return;
    const many=dlg.classList.contains('slides');
    const end=many?at===(k>0?gal.children.length-1:0):k>0?gal.scrollLeft+gal.clientWidth>=gal.scrollWidth-4:gal.scrollLeft<4;
    e.preventDefault();
    if(now&&end&&!bar.hidden)move(k);
    else if(many){stop();show(at+k)}
    else gal.scrollBy({left:k*gal.clientWidth*.7,behavior:'smooth'});
  });
})();

/* 兩種彈窗共用：觸控左右滑動切換案例（在 rich-media.js 建立影片彈窗後呼叫） */
site.swipe=()=>site.$$('dialog').forEach(d=>{
  let x=null,y=0;
  d.addEventListener('touchstart',e=>{
    x=e.touches.length===1?e.touches[0].clientX:null;y=e.touches[0].clientY;
    for(let n=e.target;n&&n!==d;n=n.parentElement)if(n.scrollWidth>n.clientWidth+8&&/auto|scroll/.test(getComputedStyle(n).overflowX))x=null;
  },{passive:true});
  d.addEventListener('touchend',e=>{
    if(x===null)return;
    const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;x=null;
    if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.6)return;
    const b=d.querySelectorAll(d.classList.contains('slides')?'.ia button':'.pn button');if(b.length>1)b[dx<0?1:0].click();
  },{passive:true});
});
