/* 背景音樂 */
(()=>{
  const snd=site.$('.snd'),bgm=site.$('#bgm');
  document.body.append(snd,bgm); // 排在右側導航與軌跡之後，維持鍵盤 Tab 順序
  let on=false,fader=0;
  const fade=(to,done)=>{clearInterval(fader);fader=setInterval(()=>{
    const d=to-bgm.volume;
    if(Math.abs(d)<.02){bgm.volume=to;clearInterval(fader);done&&done()}else bgm.volume+=Math.sign(d)*.02;
  },60)};
  const show=v=>{on=v;snd.setAttribute('aria-pressed',v);snd.setAttribute('aria-label',v?'暫停背景音樂':'播放背景音樂')};
  snd.onclick=()=>{
    if(on){show(false);fade(0);setTimeout(()=>{if(!on)bgm.pause()},1100)}
    else{show(true);bgm.volume=0;bgm.play().then(()=>fade(.18)).catch(()=>show(false))}
  };
  const start=()=>{if(on)return;bgm.volume=0;bgm.play().then(()=>{show(true);fade(.18);unhook()}).catch(()=>{})};
  const first=e=>{if(snd.contains(e.target))return unhook();start()};
  const evs=['pointerdown','keydown','touchend'];
  const unhook=()=>evs.forEach(t=>removeEventListener(t,first,true));
  evs.forEach(t=>addEventListener(t,first,true));
  start();
})();
