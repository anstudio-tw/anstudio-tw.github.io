/* 中文／English／日本語 切換；字典在 i18n-dict.js */
{
const D=site.dict;
const key=t=>t.replace(/\s/g,''),root=document.documentElement;
const fonts=document.createElement('link');fonts.rel='stylesheet';fonts.href='https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500&family=Noto+Serif+JP:wght@700&display=swap';
const bar=document.createElement('nav');bar.className='lang';bar.setAttribute('aria-label','Language');
bar.innerHTML=[['zh-Hant','中文'],['en','ENGLISH'],['ja','日本語']].map(([l,n])=>`<button type="button" lang="${l}" data-l="${l}">${n}</button>`).join('');
document.body.append(bar);
let lang='zh-Hant';
const nbsp=t=>t.split('/').map(x=>`<span class="nb">${x}</span>`).join('');
// 字典裡的 / 是可換行點，| 是固定換行（行尾不寫標點）
// 英文的逗號和下一個字黏在一起，避免換行後停在行尾
const soft=(t,ja)=>ja?(t.includes('/')?nbsp(t):t):t.replaceAll('/','').replace(/([,;:—]) /g,'$1\u00a0');
const out=(k,zh)=>lang==='zh-Hant'?zh:D[k][lang==='en'?0:1];
// 整段翻譯（原文裡有換行標記的段落）
const blocks=[...document.querySelectorAll('h1.sr,.cue,.verse span,.tag span,.me h2,.me .line,.meta>span:first-child,.concept h3,.concept p,main h2,footer h2,.tl h3,.tl p,footer .in>p,.work strong,.work small,.dots span')]
  .map(e=>({e,k:key(e.textContent),html:e.innerHTML})).filter(b=>D[b.k]);
// 彈窗內容是開啟時才寫入的，逐一比對文字節點
const src=new WeakMap();
const tr=n=>{
  let s=src.get(n);
  if(!s||(n.nodeValue!==s.shown)){const k=key(n.nodeValue);if(!D[k]){src.delete(n);return}s={k,zh:n.nodeValue}}
  const v=out(s.k,s.zh).replaceAll('/','').replaceAll('|',' ');s.shown=v;src.set(n,s);
  if(n.nodeValue!==v)n.nodeValue=v;
};
const walk=r=>{const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())tr(n)};
const dialogs=[...document.querySelectorAll('dialog')];
const mo=new MutationObserver(()=>dialogs.forEach(walk));
dialogs.forEach(d=>mo.observe(d,{subtree:true,childList:true,characterData:true}));
const meName=document.querySelector('.me .en');
const set=l=>{
  lang=l;root.lang=l;
  if(l==='ja'&&!fonts.isConnected)document.head.append(fonts);
  blocks.forEach(b=>{
    if(l==='zh-Hant')b.e.innerHTML=b.html;
    else{const L=out(b.k).split('|'),ja=l==='ja';b.e.innerHTML=L.length>1?L.map(t=>`<span class="ln">${soft(t,ja)}</span>`).join(''):soft(L[0],ja)}
  });
  meName.textContent=l==='en'?'陳俊安':'Justan Chen';
  dialogs.forEach(walk);
  bar.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.l===l));
  dispatchEvent(new Event('resize'));dispatchEvent(new Event('scroll'));
};
bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;set(b.dataset.l);try{localStorage.setItem('lang',b.dataset.l)}catch{}});
let saved;try{saved=localStorage.getItem('lang')}catch{}
set(['en','ja'].includes(saved)?saved:'zh-Hant');
}
