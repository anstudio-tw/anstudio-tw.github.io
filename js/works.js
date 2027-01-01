/* 依 data.js 建立 Rich Media 卡片與各類作品卡片；作品內頁彈窗 */
(()=>{
  const {$,$$}=site,rmw=$('#rmw'),dlg=$('dialog.pv');
  site.videos.forEach((name,i)=>{
    const a=document.createElement('a');
    a.className='work motion';a.href='#';a.style.textDecoration='none';
    a.innerHTML=`<span class="art"><video muted loop playsinline preload="none" data-poster="v/${i}.webp" src="v/${i}.mp4"></video></span><strong></strong><small>Rich Media 動態</small>`;
    a.querySelector('strong').textContent=name;
    a.draggable=false;
    const v=a.querySelector('video');
    v.onloadedmetadata=()=>{if(v.videoWidth>v.videoHeight)v.style.objectFit='contain'};
    if(i===4||i===5){v.style.objectFit='contain';v.style.background='#000'}
    rmw.append(a);
  });
  rmw.prepend(rmw.children[2]); // 一進來的主畫面：PUMA Teveris Nitro
  site.later($('#motion'),()=>$$('video',rmw).forEach(v=>v.poster=v.dataset.poster));

  $$('.works[data-g]').forEach(box=>site.works[box.dataset.g].forEach(([key,title,kind,imgs])=>{
    const b=document.createElement('button');
    b.type='button';b.className='work pj';
    b.innerHTML=`<span class="art"><img src="w/${key}.webp" alt="" loading="lazy"></span><strong>${title}</strong><small>${kind}</small>`;
    b.onclick=()=>{
      dlg.classList.toggle('web',box.dataset.g==='web');
      dlg.classList.toggle('quad',key==='double11'||key==='promessa'||key==='tdf');
      $('#dt',dlg).textContent=title;
      $('#dm',dlg).textContent=kind;
      // 手機另有版本的圖：安吉星兩頁改上下排、Innodisk 手機畫面收掉白邊放大
      const small=matchMedia('(max-width:700px)').matches;
      $('.gal',dlg).innerHTML=imgs.map(u=>small?u.replace(/(onstar3|innodisk[789])\.webp$/,'$1m.webp'):u).map((u,n)=>`<img src="${u}" alt="${title} ${n+1}"${key==='olay'||key==='taishin'?' data-long':''}>`).join('');
      dlg.showModal();$('.gal',dlg).scrollLeft=0;
    };
    box.append(b);
  }));
})();
