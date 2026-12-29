/* 右側導航：作品類收成一個「作品」，滑到作品區才展開 */
(()=>{
  const {$$}=site,pages=$$('header,section,footer');
  pages[0].id='top';
  const dots=document.createElement('nav');
  dots.className='dots';
  const links=['封面','概念','關於','軌跡','平面設計','品牌識別','網頁設計','Rich Media 動態','插畫','聯絡'].map((n,i)=>{
    const a=document.createElement('a');
    a.href='#'+pages[i].id;
    a.innerHTML=`<span>${n}</span>`;
    dots.append(a);
    return a;
  });
  const group=document.createElement('a'),subs=document.createElement('div'),inner=document.createElement('div');
  group.href='#works';group.className='grp';group.innerHTML='<span>作品</span>';
  subs.className='subs';
  links[4].before(group,subs);
  subs.append(inner);inner.append(...links.slice(4,9));
  document.body.append(dots);
  const mark=()=>{
    let k=0;pages.forEach((p,i)=>{if(p.getBoundingClientRect().top<=innerHeight*.5)k=i});
    links.forEach((a,i)=>i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
    const inWorks=k>=4&&k<=8;
    dots.classList.toggle('works-open',inWorks);
    inWorks?group.setAttribute('aria-current','location'):group.removeAttribute('aria-current');
  };
  site.onScroll(mark);site.onResize(mark);addEventListener('load',mark);mark();
})();
