/* Rich Media：轉盤、自動輪播、影片彈窗（含重播鈕） */
(()=>{
  const {$,calm,coarse}=site,row=$('#rmw'),cards=[...row.children],n=cards.length;
  let pick=0,down=null,dragged=false,seen=false;
  const ar=document.createElement('div'),count=document.createElement('span');
  ar.className='arrows';
  const btn=(t,dir,label)=>{const b=document.createElement('button');b.textContent=t;b.setAttribute('aria-label',label);b.onclick=()=>go(pick+dir);return b};
  ar.append(btn('‹',-1,'上一件'),count,btn('›',1,'下一件'));
  row.after(ar);
  function go(i){
    pick=(i%n+n)%n;
    const w=cards[0].offsetWidth,S=[1.12,.94,.8,.68];
    const x=[0,w*.93,w*1.5,w*1.95];
    const fit=Math.max(.5,Math.min(1,(innerWidth-32)/(2*x[3]+w*.6)));
    cards.forEach((c,j)=>{
      const o=((j-pick+n+Math.floor(n/2))%n)-Math.floor(n/2),a=Math.abs(o),k=Math.min(a,3);
      c.style.transform=`translateX(calc(-50% + ${Math.sign(o)*x[k]*fit}px)) perspective(1100px) rotateY(${-Math.sign(o)*(k?34+k*4:0)}deg) scale(${S[k]})`;
      c.style.opacity=a>3?0:1;
      c.style.filter=`brightness(${[1,.62,.4,.24][k]})`;
      c.style.zIndex=10-Math.min(a,9);
      c.style.pointerEvents=a>2?'none':'auto';
      c.tabIndex=a?-1:0;
      c.classList.toggle('now',!a);
      c.querySelector('video').pause();
    });
    count.textContent=(pick+1)+' / '+n;
  }
  // 進場：先疊在中間，再向兩側展開
  site.spreadCarousel=()=>{
    cards.forEach(e=>{e.style.transition='none';e.style.transform='translateX(-50%) scale(.8)'});
    void row.offsetWidth;
    cards.forEach(e=>e.style.transition='');
    setTimeout(()=>go(pick),80);
  };

  // 影片彈窗
  const mk=document.createElement('dialog');
  mk.className='mock';
  mk.innerHTML='<form method="dialog"><button>關閉</button></form><div class="ph"><video controls playsinline></video><button type="button" class="rp" hidden><i aria-hidden="true"><svg viewBox="0 0 80 80"><circle class="o" cx="40" cy="40" r="34"/><g class="s"><circle cx="40" cy="6" r="2.6"/></g><path d="M34 29L52 40L34 51Z"/></svg></i><span>再看一次</span></button></div><div class="pn"><button type="button"></button><button type="button"></button></div>';
  const big=$('video',mk),again=$('.rp',mk),side=mk.querySelectorAll('.pn button');
  const show=()=>{
    const a=cards[pick],name=c=>c.querySelector('strong').textContent;
    mk.setAttribute('aria-label',name(a));
    big.src=a.querySelector('video').getAttribute('src');big.play().catch(()=>{});
    side.forEach((b,k)=>{const t=name(cards[(pick+(k?1:n-1))%n]);b.textContent=t;b.setAttribute('aria-label',(k?'下一個案例：':'上一個案例：')+t)});
  };
  const step=d=>{go(pick+d);show()};
  // 播完停兩秒自動跳下一個案例；倒數中點一下畫面就留在結尾，這時才出現「再看一次」
  let next=0;
  const stay=()=>{clearTimeout(next);next=0;mk.classList.remove('cd')};
  side.forEach((b,k)=>b.onclick=()=>step(k?1:-1));
  mk.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();step(d)}});
  mk.addEventListener('close',()=>{stay();big.pause();go(pick)});
  big.addEventListener('ended',()=>{
    if(calm){again.hidden=false;return}
    stay();void mk.offsetWidth;mk.classList.add('cd');
    next=setTimeout(()=>{stay();if(mk.open&&!document.hidden)step(1);else again.hidden=false},2000);
  });
  ['play','emptied','seeking'].forEach(t=>big.addEventListener(t,()=>{stay();again.hidden=true}));
  again.addEventListener('click',()=>{big.currentTime=0;big.play()});
  // 觸控裝置不顯示系統播放列，點畫面即可暫停／繼續
  if(coarse)big.controls=false;
  big.addEventListener('click',e=>{
    if(next){e.preventDefault();stay();again.hidden=false;return}
    if(coarse){if(big.paused)big.play().catch(()=>{});else big.pause()}
  });
  document.body.append(mk);

  row.addEventListener('pointerdown',e=>{down=e.clientX;dragged=false});
  addEventListener('pointerup',e=>{
    if(down===null)return;
    const dx=e.clientX-down;down=null;
    if(Math.abs(dx)>40){dragged=true;go(pick-Math.sign(dx)*Math.max(1,Math.round(Math.abs(dx)/200)))}
  });
  addEventListener('pointercancel',()=>down=null);
  row.addEventListener('click',e=>{
    const a=e.target.closest('a.work');
    if(!a)return;
    e.preventDefault();
    if(dragged)return;
    const i=cards.indexOf(a);
    if(i!==pick){go(i);return}
    a.querySelector('video').pause();
    mk.showModal();show();
  });
  row.addEventListener('keydown',e=>{
    const d={ArrowLeft:-1,ArrowRight:1}[e.key];
    if(d){e.preventDefault();go(pick+d);cards[pick].focus({preventScroll:true})}
  });
  site.onResize(()=>go(pick));
  go(0);
  new IntersectionObserver(es=>{seen=es[0].isIntersecting;go(pick)},{threshold:.3}).observe($('#motion'));
  // 靜止時自動輪播：每張停留 3.5 秒；操作中、滑鼠停在作品上或彈窗開啟時暫停
  if(!calm){
    let timer,over=false;
    const tick=()=>{if(seen&&!over&&!mk.open&&down===null&&!document.hidden)go(pick+1);wait()};
    const wait=()=>{clearTimeout(timer);timer=setTimeout(tick,3500)};
    ['pointerdown','pointerup','wheel','keydown','touchstart','touchend','scroll'].forEach(t=>addEventListener(t,wait,{passive:true,capture:true}));
    site.onPointer(e=>{over=e.pointerType==='mouse'&&!!e.target.closest('#rmw .work,.arrows');if(over)wait()});
    document.documentElement.addEventListener('pointerleave',()=>over=false);
    mk.addEventListener('close',()=>{over=false;wait()});
    wait();
  }
  site.swipe();
})();
