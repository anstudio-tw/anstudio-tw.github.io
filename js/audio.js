/* 背景音樂：解碼後用 Web Audio 無縫循環；不支援或讀取失敗時退回 <audio> */
(()=>{
  const snd=site.$('.snd'),bgm=site.$('#bgm'),VOL=.18;
  document.body.append(snd,bgm); // 排在右側導航與軌跡之後，維持鍵盤 Tab 順序
  const AC=window.AudioContext||window.webkitAudioContext;
  let ctx=null,gain=null,data=null,src=null,on=false,plain=!AC,stop=0,fader=0;
  try{navigator.audioSession&&(navigator.audioSession.type='playback')}catch{} // iPhone 靜音鍵下仍可播放
  const load=()=>data||(data=fetch(bgm.getAttribute('src')).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}));
  const show=v=>{on=v;snd.setAttribute('aria-pressed',v);snd.setAttribute('aria-label',v?'暫停背景音樂':'播放背景音樂')};
  const ramp=(to,s)=>{const t=ctx.currentTime;gain.gain.cancelScheduledValues(t);gain.gain.setValueAtTime(gain.gain.value,t);gain.gain.linearRampToValueAtTime(to,t+s)};
  // 檔案頭尾各多 1 秒重複內容，循環點取中間 64 秒，任何解碼偏移都接得上
  let making=null;
  const source=()=>making||(making=load().then(b=>new Promise((ok,no)=>ctx.decodeAudioData(b,ok,no))).then(buf=>{
    src=ctx.createBufferSource();src.buffer=buf;src.loop=true;src.loopStart=1;src.loopEnd=65;src.connect(gain);src.start(0,1);
  }));
  const fade=(to,done)=>{clearInterval(fader);fader=setInterval(()=>{
    const d=to-bgm.volume;
    if(Math.abs(d)<.02){bgm.volume=to;clearInterval(fader);done&&done()}else bgm.volume+=Math.sign(d)*.02;
  },60)};
  const playPlain=()=>{bgm.volume=0;return bgm.play().then(()=>{show(true);fade(VOL)})};
  const play=()=>{
    clearTimeout(stop);
    if(plain)return playPlain();
    if(!ctx){ctx=new AC();gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination)}
    // 瀏覽器未允許前 resume() 不會完成，等第一次點擊
    return ctx.resume().then(()=>source().then(()=>{show(true);hail();ramp(VOL,1.4)},()=>{plain=true;return playPlain()}));
  };
  const pause=()=>{
    show(false);try{voice&&voice.stop()}catch{}
    if(plain)return fade(0,()=>bgm.pause());
    ramp(0,1);stop=setTimeout(()=>{if(!on)ctx.suspend()},1100);
  };
  // 偶爾傳來很微弱的宇航員通訊：跟著背景音樂的開關，看作品內頁時不出聲
  const COMM=.018,clips=[];let at=0,voice=null;
  const later=s=>setTimeout(talk,s*1000);
  const talk=()=>{
    if(!on||!ctx||plain||document.hidden||document.querySelector('dialog[open]'))return later(8);
    const n=at++%4+1;
    (clips[n]||(clips[n]=fetch('audio/comm'+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>ctx.decodeAudioData(b,ok,no)))))
      .then(buf=>{
        if(!on)return;
        voice=ctx.createBufferSource();voice.buffer=buf;
        // 音量慢慢浮上來，不突然出現
        const g=ctx.createGain(),t=ctx.currentTime;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(COMM,t+.8);voice.connect(g);
        // 左右耳輪流，像從遠處飄過
        if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=n%2?-.4:.4;g.connect(p);p.connect(ctx.destination)}else g.connect(ctx.destination);
        voice.start();
      }).catch(()=>{clips[n]=null});
    later(20+Math.random()*10);
  };
  // 進站（音樂開始）後 10 秒第一次
  let heard=false;const hail=()=>{if(!heard){heard=true;later(10)}};
  snd.onclick=()=>on?pause():play().catch(()=>show(false));
  const start=()=>{if(!on)play().then(unhook).catch(()=>{})};
  const first=e=>{if(snd.contains(e.target))return unhook();start()};
  const evs=['pointerdown','keydown','touchend'];
  const unhook=()=>evs.forEach(t=>removeEventListener(t,first,true));
  evs.forEach(t=>addEventListener(t,first,true));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&on&&!plain)ctx.resume()});
  if(AC)load().catch(()=>{plain=true});
  start();
})();
